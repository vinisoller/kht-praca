/* KHT Farm para computador: abre o jogo hospedado (sempre na última versão)
   e, sem internet, abre a cópia que vai junto com o instalador. */
const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');

const SITE = 'https://kht-farm-teste.onrender.com/';

/* usa a placa de vídeo de verdade, mesmo que o navegador a tenha bloqueado */
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('enable-zero-copy');
app.commandLine.appendSwitch('force_high_performance_gpu');

if (!app.requestSingleInstanceLock()) { app.quit(); }

let win = null;
function create() {
  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 800, minHeight: 560,
    title: 'KHT Farm', backgroundColor: '#9fdcf5', autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { backgroundThrottling: false, contextIsolation: true, sandbox: true, spellcheck: false }
  });
  Menu.setApplicationMenu(null);
  let fell = false;
  win.webContents.on('did-fail-load', (e, code, desc, url, isMain) => {
    if (!isMain || fell || code === -3) return;
    fell = true;   /* sem internet ou site fora do ar: abre a cópia local */
    win.loadFile(path.join(__dirname, 'app', 'index.html'));
  });
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (input.key === 'F5' || (input.control && input.key.toLowerCase() === 'r')) { win.webContents.reload(); e.preventDefault(); }
    else if (input.key === 'Escape' && win.isFullScreen()) { win.setFullScreen(false); }
  });
  /* links externos abrem no navegador, não dentro do jogo */
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith(SITE) && !url.startsWith('file:')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); }
  });
  win.loadURL(SITE);
  win.on('closed', () => { win = null; });
}
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
