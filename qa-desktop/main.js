const { app, BrowserWindow, ipcMain, shell } = require('electron');
const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');
const fs = require('node:fs');

const DEFAULT_SITE_ROOT = 'C:\\Users\\sebug\\OneDrive\\Desktop\\convrank-site';

function resolveSiteRoot() {
  if (process.env.CONVRANK_SITE_ROOT && fs.existsSync(process.env.CONVRANK_SITE_ROOT)) {
    return process.env.CONVRANK_SITE_ROOT;
  }
  const candidate = app.isPackaged
    ? path.resolve(process.resourcesPath, '..', '..', '..')
    : path.resolve(__dirname, '..');

  if (fs.existsSync(path.join(candidate, 'Invoke-ConvRankQa.ps1'))) {
    return candidate;
  }
  return DEFAULT_SITE_ROOT;
}

function findFreePort(startPort = 4173, maxTries = 30) {
  return new Promise((resolve, reject) => {
    let offset = 0;
    const tryPort = () => {
      const port = startPort + offset;
      const server = net.createServer();
      server.unref();
      server.on('error', (err) => {
        server.close(() => {
          if ((err.code === 'EADDRINUSE' || err.code === 'EACCES') && offset < maxTries) {
            offset += 1;
            tryPort();
          } else {
            reject(err);
          }
        });
      });
      server.listen(port, '127.0.0.1', () => {
        server.close(() => resolve(port));
      });
    };
    tryPort();
  });
}

function collectHtmlFiles(entryPaths, siteRoot) {
const results = [];
const walk = (target) => {
if (!fs.existsSync(target)) return;
const stat = fs.statSync(target);
if (stat.isDirectory()) {
  for (const name of fs.readdirSync(target)) {
    if (name === 'node_modules' || name === '.git') continue;
    walk(path.join(target, name));
  }
} else if (target.toLowerCase().endsWith('.html')) {
  const rel = path.relative(siteRoot, target);
  if (rel && !rel.startsWith('..') && !path.isAbsolute(rel)) results.push(rel);
}
};
for (const p of entryPaths) walk(p);
return [...new Set(results)];
}

const SITE_ROOT = resolveSiteRoot();
const PS_SCRIPT = path.join(SITE_ROOT, 'Invoke-ConvRankQa.ps1');
const ARTIFACTS_DIR = path.join(SITE_ROOT, 'qa-artifacts');
const REPORT_JSON = path.join(ARTIFACTS_DIR, 'qa-report.json');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 980,
    height: 760,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  mainWindow.loadFile('index.html');
}

const cacheRoot = path.join(require('node:os').tmpdir(), 'convrank-qa-cache');
fs.mkdirSync(cacheRoot, { recursive: true });
app.setPath('userData', cacheRoot);
app.commandLine.appendSwitch('disk-cache-dir', cacheRoot);
app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

function psQuote(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

ipcMain.handle('run-qa', async (_event, payload) => {
  const { files = [], includeEmbed = true, screenshotAll = false, failOnWarn = false, autoFix = false } = payload;

  if (!fs.existsSync(PS_SCRIPT)) {
    return { ok: false, error: `Missing runner script: ${PS_SCRIPT}` };
  }

  const relFiles = files
    .filter((f) => typeof f === 'string' && f.toLowerCase().endsWith('.html'))
    .map((f) => path.relative(SITE_ROOT, f))
    .filter((rel) => rel && !rel.startsWith('..') && !path.isAbsolute(rel));

  if (relFiles.length === 0) {
    return {
      ok: false,
      error: `Drop one or more .html files inside ${SITE_ROOT} (e.g. apps\\my-app.html).`,
    };
  }

  const port = await findFreePort(4173);
  mainWindow.webContents.send('qa-log', `Using local QA port ${port}\n`);

  const arrayLiteral = `@(${relFiles.map(psQuote).join(',')})`;
  const flags = [
    `-Port ${port}`,
    includeEmbed ? '-IncludeEmbed' : '',\n    autoFix ? '-Fix' : '',
    screenshotAll ? '-ScreenshotAll' : '',
    failOnWarn ? '-FailOnWarn' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const command = `& ${psQuote(PS_SCRIPT)} -AppFiles ${arrayLiteral} ${flags}`.trim();

  const psArgs = [
    '-NoProfile',
    '-ExecutionPolicy',
    'Bypass',
    '-Command',
    command,
  ];

  return new Promise((resolve) => {
    const child = spawn('powershell.exe', psArgs, { cwd: SITE_ROOT });

    child.stdout.on('data', (chunk) => {
      mainWindow.webContents.send('qa-log', chunk.toString());
    });
    child.stderr.on('data', (chunk) => {
      mainWindow.webContents.send('qa-log', chunk.toString());
    });

    child.on('close', (code) => {
      let rows = [];
      if (fs.existsSync(REPORT_JSON)) {
        try {
          rows = JSON.parse(fs.readFileSync(REPORT_JSON, 'utf8'));
        } catch {
          rows = [];
        }
      }
      resolve({ ok: code === 0, exitCode: code, rows });
    });
  });
});

ipcMain.handle('open-path', async (_event, targetPath) => {
  if (targetPath && fs.existsSync(targetPath)) {
    await shell.openPath(targetPath);
  }
});