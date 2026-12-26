[CmdletBinding()]
param(
  [string[]]$AppFiles = @(,
  [switch]$Fix,
  [switch]$DryRun
),
  [string[]]$Urls = @(),
  [string]$UrlFile = "",
  [int]$Port = 4173,
  [int]$Concurrency = 2,
  [switch]$IncludeEmbed,
  [switch]$ScreenshotAll,
  [switch]$FailOnWarn,
  [switch]$SkipBrowser,
  [switch]$OpenReport
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $RepoRoot

function Get-RelativePathCompat([string]$BaseDir, [string]$TargetPath) {
  $baseFull = [IO.Path]::GetFullPath($BaseDir).TrimEnd('\', '/') + '\'
  $targetFull = [IO.Path]::GetFullPath($TargetPath)
  $baseUri = [Uri]::new($baseFull)
  $targetUri = [Uri]::new($targetFull)
  $rel = [Uri]::UnescapeDataString($baseUri.MakeRelativeUri($targetUri).ToString())
  return ($rel -replace '/', '\')
}

$ArtifactsDir = Join-Path $RepoRoot "qa-artifacts"

if ($Fix -or $DryRun) {
  foreach ($rel in $AppFiles) {
    $full = Join-Path $RepoRoot $rel
    if (Test-Path $full) {
      $res = Repair-HtmlFooterScriptIssues -FilePath $full -WhatIf:$DryRun
      if ($res.Changed) {
        Write-Host "[FIX] $($rel) (DryRun=$($DryRun.IsPresent))" -ForegroundColor Yellow
      }
    }
  }
}
New-Item -ItemType Directory -Force -Path $ArtifactsDir | Out-Null

# 1. Static Guard
$staticFindings = New-Object System.Collections.Generic.List[object]
$pwdAssignmentRegex = '(?i)\b(const|let|var)\s+[a-zA-Z0-9_]*(pass|pwd|secret|token|apikey|api_key)[a-zA-Z0-9_]*\s*=\s*[''"][^''"]{4,}[''"]'
$exportJsonRegex   = '(?i)\bexport\s+json\b'
$jsLeakRegex       = '\b(function\s*\(|const\s+|let\s+|document\.|window\.|=>|console\.)'

$filesToScan = if (@($AppFiles).Count -gt 0) {
  $AppFiles
} elseif (-not $UrlFile -and $Urls.Count -eq 0 -and (Test-Path (Join-Path $RepoRoot "apps"))) {
  Get-ChildItem -Path (Join-Path $RepoRoot "apps") -Filter "*.html" -File | ForEach-Object { $_.FullName }
} else { @() }

foreach ($f in $filesToScan) {
  $full = if ([IO.Path]::IsPathRooted($f)) { $f } else { Join-Path $RepoRoot $f }
  if (-not (Test-Path $full -PathType Leaf)) { Write-Warning "[STATIC] Missing file: $f"; continue }
  $raw = Get-Content -Path $full -Raw -Encoding UTF8
  $hits = New-Object System.Collections.Generic.List[string]
  if ($raw -match '(?is)</footer>(.*)') {
    $plainAfter = ($Matches[1] -replace '(?is)<script[^>]*>.*?</script>', '' -replace '<[^>]+>', ' ').Trim()
    if ($plainAfter -match $jsLeakRegex) { $hits.Add("FAIL:raw_js_below_footer") }
  }
  if ($raw -match $pwdAssignmentRegex) { $hits.Add("FAIL:hardcoded_password_or_secret") }
  if ($raw -match $exportJsonRegex)   { $hits.Add("WARN:export_json_reference") }
  if ($hits.Count -gt 0) {
    $rel = Get-RelativePathCompat $RepoRoot $full
    $staticFindings.Add([PSCustomObject]@{ File=$rel; Findings=($hits -join ", "); HasFail=(@($hits -like "FAIL:*").Count -gt 0) }) | Out-Null
    Write-Warning "[STATIC] $rel -> $($hits -join ', ')"
  }
}

$staticFindings | ConvertTo-Json -Depth 4 | Set-Content -Path (Join-Path $ArtifactsDir "static-guard.json") -Encoding UTF8
$staticFailCount = @($staticFindings | Where-Object { $_.HasFail }).Count
$staticWarnCount = @($staticFindings | Where-Object { -not $_.HasFail }).Count

if ($SkipBrowser) {
  if ($staticFailCount -gt 0 -or ($FailOnWarn -and $staticWarnCount -gt 0)) { exit 1 }
  exit 0
}

# 2. Ephemeral local server + Playwright audit
$serverJob = $null
$targetUrls = New-Object System.Collections.Generic.List[string]

function Start-ConvRankServer([string]$RootDir, [int]$ListenPort) {
  $jobScript = {
    param($root, $port,
  [switch]$Fix,
  [switch]$DryRun
)
    $listener = [System.Net.HttpListener]::new()
    $listener.Prefixes.Add("http://127.0.0.1:$port/")
    $listener.Start()
    $mime = @{
      ".html"="text/html; charset=utf-8"; ".js"="application/javascript; charset=utf-8"; ".mjs"="application/javascript; charset=utf-8"
      ".css"="text/css; charset=utf-8"; ".json"="application/json; charset=utf-8"; ".svg"="image/svg+xml"
      ".png"="image/png"; ".jpg"="image/jpeg"; ".webp"="image/webp"; ".woff2"="font/woff2"; ".xml"="application/xml; charset=utf-8"
    }
    try {
      while ($listener.IsListening) {
        $ctx = $listener.GetContext()
        $reqPath = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath)
        if ($reqPath -eq "/") { $reqPath = "/index.html" }
        $fullPath = Join-Path $root ($reqPath.TrimStart("/") -replace "/", "\")
        if (Test-Path $fullPath -PathType Container) { $fullPath = Join-Path $fullPath "index.html" }
        if (Test-Path $fullPath -PathType Leaf) {
          $ext = [IO.Path]::GetExtension($fullPath).ToLowerInvariant()
          $ctx.Response.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { "application/octet-stream" }
          $bytes = [IO.File]::ReadAllBytes($fullPath)
          $ctx.Response.ContentLength64 = $bytes.Length
          $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
          $ctx.Response.StatusCode = 404
          $bytes = [Text.Encoding]::UTF8.GetBytes("Not found")
          $ctx.Response.ContentLength64 = $bytes.Length
          $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        }
        $ctx.Response.OutputStream.Close()
      }
    } finally { $listener.Stop(); $listener.Dispose() }
  }
  return Start-Job -ScriptBlock $jobScript -ArgumentList $RootDir, $ListenPort
}

try {
  if (@($AppFiles).Count -gt 0) {
    $serverJob = Start-ConvRankServer -RootDir $RepoRoot -ListenPort $Port
    Start-Sleep -Milliseconds 600
    foreach ($f in $AppFiles) {
      $full = if ([IO.Path]::IsPathRooted($f)) { $f } else { Join-Path $RepoRoot $f }
      $rel = (Get-RelativePathCompat $RepoRoot $full -replace "\\", "/").TrimStart("/")
      $baseUrl = "http://127.0.0.1:$Port/$rel"
      $targetUrls.Add($baseUrl) | Out-Null
      if ($IncludeEmbed) {
        $sep = if ($baseUrl.Contains("?")) { "&" } else { "?" }
        $targetUrls.Add("$baseUrl${sep}embed=1") | Out-Null
      }
    }
  }
  foreach ($u in $Urls) { if ($u) { $targetUrls.Add($u) | Out-Null } }

  $auditArgs = @("qa-audit.mjs", "--out", "qa-artifacts", "--concurrency", "$Concurrency", "--header-token", "Share Contact =")
  foreach ($u in ($targetUrls | Select-Object -Unique)) { $auditArgs += @("--url", $u) }
  if ($UrlFile -and (Test-Path $UrlFile)) { $auditArgs += @("--file", $UrlFile) }
  elseif (@($targetUrls).Count -eq 0 -and (Test-Path (Join-Path $RepoRoot "urls.txt"))) { $auditArgs += @("--file", "urls.txt") }
  if ($ScreenshotAll) { $auditArgs += "--screenshot-all" }
  if ($FailOnWarn)    { $auditArgs += "--fail-on-warn" }

  & node @auditArgs
  $playwrightExit = $LASTEXITCODE

  $reportJson = Join-Path $ArtifactsDir "qa-report.json"
  if (Test-Path $reportJson) {
    $rows = Get-Content -Path $reportJson -Raw | ConvertFrom-Json
    $rows | Select-Object status, viewport, overflowPx, httpStatus, url | Format-Table -AutoSize
    if ($OpenReport) { Start-Process $reportJson }
  }

  if ($staticFailCount -gt 0 -or ($FailOnWarn -and $staticWarnCount -gt 0)) { exit 1 }
  exit $playwrightExit
} finally {
  if ($serverJob) {
    Stop-Job -Job $serverJob -ErrorAction SilentlyContinue | Out-Null
    Remove-Job -Job $serverJob -Force -ErrorAction SilentlyContinue | Out-Null
  }
}
function Repair-HtmlFooterScriptIssues([string]$FilePath, [switch]$WhatIf) {
  $enc = [Text.UTF8Encoding]::new($false)
  $raw = [IO.File]::ReadAllText($FilePath, $enc)
  $updated = [regex]::Replace($raw, '(?is)(<script(?![^>]*application/ld\+json)[^>]*>)(.*?)(</script>)', {
    param($m)
    $open = $m.Groups[1].Value
    $body = $m.Groups[2].Value -replace '(?i)</script>', '<\/script>'
    $close = $m.Groups[3].Value
    return $open + $body + $close
  })
  $changed = ($updated -ne $raw)
  if ($changed -and -not $WhatIf) {
    Copy-Item -Path $FilePath -Destination "$FilePath.bak" -Force
    [IO.File]::WriteAllText($FilePath, $updated, $enc)
  }
  return [PSCustomObject]@{ File = $FilePath; Changed = $changed }
}

if ($Fix -or $DryRun) {
  foreach ($rel in $AppFiles) {
    $full = Join-Path $siteRoot $rel
    if (-not (Test-Path $full)) { $full = Join-Path (Get-Location) $rel }
    if (Test-Path $full) {
      $res = Repair-HtmlFooterScriptIssues -FilePath $full -WhatIf:$DryRun
      if ($res.Changed) {
        Write-Host "[FIX] $rel (DryRun=$($DryRun.IsPresent))" -ForegroundColor Yellow
      }
    }
  }
}