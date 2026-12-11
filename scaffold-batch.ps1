param(
  [string]$BatchCsv = "ready-batch-01.csv",
  [string]$TemplateFile = "app-shell-template.html",
  [string]$SiteDir = "C:\Users\sebug\OneDrive\Desktop\convrank-site"
)

$csvPath      = Join-Path $SiteDir $BatchCsv
$templatePath = Join-Path $SiteDir $TemplateFile

if (-not (Test-Path $csvPath)) {
  Write-Error "Batch CSV not found: $csvPath"
  exit 1
}
if (-not (Test-Path $templatePath)) {
  Write-Error "Template file not found: $templatePath"
  exit 1
}

$template = Get-Content -Raw -Encoding UTF8 $templatePath
$rows     = Import-Csv -Path $csvPath
$created  = 0
$skipped  = 0

foreach ($row in $rows) {
  $slug = ($row.Slug).Trim()
  if (-not $slug) { continue }

  $outFile = Join-Path $SiteDir "$slug.html"
  if (Test-Path $outFile) {
    Write-Host "SKIP (exists): $slug.html" -ForegroundColor Yellow
    $skipped++
    continue
  }

  $title    = $row.AppName
  $category = $row.Category
  $id       = $row.TemplateID
  $url      = $row.CanonicalURL

  $html = $template
  $html = $html -replace "\{\{APP_TITLE\}\}", [System.Security.SecurityElement]::Escape($title)
  $html = $html -replace "\{\{APP_CATEGORY\}\}", [System.Security.SecurityElement]::Escape($category)
  $html = $html -replace "\{\{TEMPLATE_ID\}\}", [System.Security.SecurityElement]::Escape($id)
  $html = $html -replace "\{\{CANONICAL_URL\}\}", [System.Security.SecurityElement]::Escape($url)
  $html = $html -replace "\{\{APP_SLUG\}\}", [System.Security.SecurityElement]::Escape($slug)

  Set-Content -Path $outFile -Value $html -Encoding UTF8
  Write-Host "CREATED: $slug.html ($id)" -ForegroundColor Green
  $created++
}

Write-Host "`nDone. Created: $created | Skipped (already existed): $skipped" -ForegroundColor Cyan
