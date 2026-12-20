// =========================================================
// BROOKLYN LAUNCHER — processo principal (Electron)
// Abre o MTA já conectado no servidor, mostra as novidades do
// Feed, quem está online e segue o tema do BK Studio.
// =========================================================
const { app, BrowserWindow, ipcMain, shell } = require('electron');
const { execFile, spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const CONFIG = {
  ip: '191.96.78.19:22077',
  site: 'https://www.brooklynroleplay.com.br',
  discord: 'https://discord.gg/KSP7CSW2YY',
  mtaDownload: 'https://multitheftauto.com/',
  // instalador oficial do MTA (Windows 10/11), direto do CDN do próprio MTA
  mtaInstalador: 'https://mirror-cdn.multitheftauto.com/mtasa/main/mtasa-1.6.exe',
};
const API = CONFIG.site + '/api/mta/bk_portal';

if (!app.requestSingleInstanceLock()) app.quit();

let win;
function criarJanela() {
  win = new BrowserWindow({
    width: 1180, height: 680, minWidth: 980, minHeight: 600,
    frame: false, backgroundColor: '#000000', show: false,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    title: 'Brooklyn Launcher',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.removeMenu();
  win.loadFile(path.join(__dirname, 'ui', 'index.html'));
  win.once('ready-to-show', () => win.show());
  // links externos sempre no navegador
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => { criarJanela(); atualizacoes(); });
app.on('window-all-closed', () => app.quit());

// ---------------------------------------------------------- janela
ipcMain.on('janela', (_e, acao) => {
  if (!win) return;
  if (acao === 'min') win.minimize();
  if (acao === 'fechar') win.close();
});
ipcMain.on('abrir', (_e, qual) => {
  const url = { site: CONFIG.site, discord: CONFIG.discord, regras: CONFIG.site + '/regras', forum: CONFIG.site + '/forum', feed: CONFIG.site + '/feed', perfil: CONFIG.site + '/perfil', mta: CONFIG.mtaDownload }[qual];
  if (url) shell.openExternal(url);
});

// ---------------------------------------------------------- servidor (Feed, online, tema)
async function portal(acao, dados = {}) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify([acao, dados, '']), signal: AbortSignal.timeout(10000) });
  return (await r.json())[0] || {};
}
ipcMain.handle('cidade', async () => { try { return await portal('cidade'); } catch (e) { return { ok: false }; } });
ipcMain.handle('feed', async () => { try { return await portal('feed', { limite: 6 }); } catch (e) { return { ok: false, lista: [] }; } });
ipcMain.handle('imagens', async (_e, caminhos) => {
  try {
    const r = await portal('imagens', { caminhos: (caminhos || []).slice(0, 6) });
    const out = {};
    for (const [k, v] of Object.entries(r.imagens || {})) out[k] = Array.isArray(v) ? v.join('') : v;
    return out;
  } catch (e) { return {}; }
});

// ---------------------------------------------------------- achar o MTA no PC
function lerRegistro(chave, valor) {
  return new Promise((ok) => {
    execFile('reg', ['query', chave, '/v', valor], { windowsHide: true }, (err, out) => {
      if (err) return ok(null);
      const m = String(out).match(new RegExp(valor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s+REG_\\w+\\s+(.+)'));
      ok(m ? m[1].trim() : null);
    });
  });
}
async function acharMTA() {
  if (process.platform !== 'win32') return null;
  const chaves = [];
  for (const v of ['1.6', '1.5']) {
    chaves.push(`HKLM\\SOFTWARE\\WOW6432Node\\Multi Theft Auto: San Andreas All\\${v}`, `HKLM\\SOFTWARE\\Multi Theft Auto: San Andreas All\\${v}`);
  }
  for (const k of chaves) {
    const dir = await lerRegistro(k, 'Last Install Location');
    if (dir) { const exe = path.join(dir, 'Multi Theft Auto.exe'); if (fs.existsSync(exe)) return exe; }
  }
  const padrao = [
    'C:\\Program Files (x86)\\MTA San Andreas 1.6\\Multi Theft Auto.exe',
    'C:\\Program Files\\MTA San Andreas 1.6\\Multi Theft Auto.exe',
    'C:\\Program Files (x86)\\MTA San Andreas 1.5\\Multi Theft Auto.exe',
  ];
  return padrao.find((p) => fs.existsSync(p)) || null;
}
// GTA San Andreas: o jogador precisa ter o dele (não dá pra distribuir o jogo da Rockstar)
async function acharGTA() {
  if (process.platform !== 'win32') return null;
  const tentativas = [
    ['HKLM\\SOFTWARE\\WOW6432Node\\Multi Theft Auto: San Andreas All\\Common', 'GTA:SA Path'],
    ['HKLM\\SOFTWARE\\Multi Theft Auto: San Andreas All\\Common', 'GTA:SA Path'],
    ['HKLM\\SOFTWARE\\WOW6432Node\\Rockstar Games\\GTA San Andreas\\Installation', 'ExePath'],
    ['HKLM\\SOFTWARE\\Rockstar Games\\GTA San Andreas\\Installation', 'ExePath'],
  ];
  for (const [k, v] of tentativas) {
    let p = await lerRegistro(k, v);
    if (!p) continue;
    p = p.replace(/"/g, '');
    if (/\.exe$/i.test(p)) p = path.dirname(p);
    if (fs.existsSync(path.join(p, 'gta_sa.exe')) || fs.existsSync(path.join(p, 'gta-sa.exe'))) return p;
  }
  const comuns = [
    'C:\\Program Files (x86)\\Rockstar Games\\GTA San Andreas', 'C:\\Program Files\\Rockstar Games\\GTA San Andreas',
    'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Grand Theft Auto San Andreas', 'C:\\Games\\GTA San Andreas',
  ];
  return comuns.find((p) => fs.existsSync(path.join(p, 'gta_sa.exe')) || fs.existsSync(path.join(p, 'gta-sa.exe'))) || null;
}
ipcMain.handle('mta', async () => ({ achou: !!(await acharMTA()), gta: !!(await acharGTA()) }));

// baixa o instalador oficial do MTA e abre (o instalador do MTA pergunta onde está o GTA)
let instalando = false;
ipcMain.handle('instalar-mta', async () => {
  if (instalando) return { ok: false, erro: 'Já estou instalando.' };
  instalando = true;
  const destino = path.join(app.getPath('temp'), 'brooklyn-mtasa-1.6.exe');
  const aviso = (d) => win && win.webContents.send('mta-progresso', d);
  try {
    const r = await fetch(CONFIG.mtaInstalador);
    if (!r.ok || !r.body) throw new Error('download');
    const total = Number(r.headers.get('content-length')) || 0;
    const arq = fs.createWriteStream(destino);
    let feito = 0, ultimo = 0;
    for await (const parte of r.body) {
      arq.write(Buffer.from(parte)); feito += parte.length;
      const pct = total ? Math.floor(feito / total * 100) : 0;
      if (pct !== ultimo) { ultimo = pct; aviso({ fase: 'baixando', pct }); }
    }
    await new Promise((ok) => arq.end(ok));
    aviso({ fase: 'instalando' });
    await new Promise((ok) => {
      const p = spawn(destino, [], { detached: false, stdio: 'ignore', windowsHide: false, shell: true });
      p.on('exit', ok); p.on('error', ok);
    });
    instalando = false;
    const achou = !!(await acharMTA());
    aviso({ fase: achou ? 'pronto' : 'falhou' });
    return { ok: achou };
  } catch (e) {
    instalando = false;
    aviso({ fase: 'falhou' });
    return { ok: false, erro: 'Não consegui baixar o MTA. Confere a internet e tenta de novo.' };
  }
});
ipcMain.handle('jogar', async (_e, fecharDepois) => {
  const url = 'mtasa://' + CONFIG.ip;
  const exe = await acharMTA();
  try {
    if (exe) spawn(exe, [url], { detached: true, stdio: 'ignore', cwd: path.dirname(exe) }).unref();
    else await shell.openExternal(url);
  } catch (e) {
    return { ok: false, erro: 'Não consegui abrir o MTA. Ele está instalado?' };
  }
  if (fecharDepois) setTimeout(() => app.quit(), 4000);
  return { ok: true, achou: !!exe };
});

// ---------------------------------------------------------- atualização automática
function atualizacoes() {
  if (!app.isPackaged) return;
  let autoUpdater;
  try { ({ autoUpdater } = require('electron-updater')); } catch (e) { return; }
  const aviso = (estado, extra) => win && win.webContents.send('update', { estado, ...extra });
  autoUpdater.autoDownload = true;
  autoUpdater.on('checking-for-update', () => aviso('procurando'));
  autoUpdater.on('update-available', (i) => aviso('baixando', { versao: i.version }));
  autoUpdater.on('download-progress', (p) => aviso('baixando', { pct: Math.round(p.percent) }));
  autoUpdater.on('update-not-available', () => aviso('ok'));
  autoUpdater.on('update-downloaded', (i) => aviso('pronto', { versao: i.version }));
  autoUpdater.on('error', () => aviso('ok'));
  ipcMain.on('instalar-update', () => autoUpdater.quitAndInstall());
  autoUpdater.checkForUpdates().catch(() => {});
  setInterval(() => autoUpdater.checkForUpdates().catch(() => {}), 30 * 60 * 1000);
}
ipcMain.handle('versao', () => app.getVersion());
