const { app, BrowserWindow, ipcMain, globalShortcut, safeStorage } = require('electron');
const path = require('path');
const fs = require('fs');

let win;
const keyFile = () => path.join(app.getPath('userData'), 'api-key.bin');

function readKey() {
  try {
    const data = fs.readFileSync(keyFile());
    return safeStorage.isEncryptionAvailable()
      ? safeStorage.decryptString(data)
      : data.toString('utf8');
  } catch { return ''; }
}
function saveKey(key) {
  const data = safeStorage.isEncryptionAvailable()
    ? safeStorage.encryptString(key)
    : Buffer.from(key, 'utf8');
  fs.writeFileSync(keyFile(), data);
}

function createWindow() {
  win = new BrowserWindow({
    width: 1180, height: 780, minWidth: 850, minHeight: 600,
    frame: false, transparent: true, backgroundColor: '#00000000',
    title: 'Nova AI',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, webviewTag: true
    }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
  win.on('closed', () => { win = null; });
}
app.whenReady().then(() => {
  createWindow();
  globalShortcut.register('CommandOrControl+Shift+Space', () => {
    if (!win) return;
    if (win.isVisible()) win.hide(); else { win.show(); win.focus(); }
  });
});
app.on('will-quit', () => globalShortcut.unregisterAll());

ipcMain.handle('key:get', () => readKey());
ipcMain.handle('key:save', (_e, key) => { saveKey(String(key || '').trim()); return true; });
ipcMain.handle('window:opacity', (_e, value) => {
  if (win) win.setOpacity(Math.max(0.35, Math.min(1, Number(value))));
});
ipcMain.handle('window:top', (_e, enabled) => { if (win) win.setAlwaysOnTop(!!enabled); });
ipcMain.handle('window:hide', () => { if (win) win.hide(); });
ipcMain.handle('window:minimize', () => { if (win) win.minimize(); });
ipcMain.handle('window:close', () => { if (win) win.close(); });

ipcMain.handle('ai:chat', async (_e, { messages, system }) => {
  const key = readKey();
  if (!key) throw new Error('Vul eerst je OpenAI API-key in bij Instellingen.');
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'system', content: system || 'Je bent Nova AI, een behulpzame assistent.' }, ...messages],
      temperature: 0.7
    })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || `API-fout (${response.status})`);
  return data.choices?.[0]?.message?.content || '';
});