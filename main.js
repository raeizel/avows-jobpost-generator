// Avows Job Post Generator — jendela desktop (Electron)
const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    title: 'Avows Job Post Generator',
    backgroundColor: '#f5f6f8',
    icon: path.join(__dirname, 'build', 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.loadFile(path.join(__dirname, 'jobpost', 'index.html'));

  // Link eksternal (kalau ada) dibuka di browser, bukan di dalam aplikasi.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
}

// Simpan 1 file (PDF) lewat dialog "Save As" Windows.
ipcMain.handle('save-file', async (event, { filename, data }) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const ext = path.extname(filename).slice(1).toLowerCase();
  const filters = ext === 'pdf'
    ? [{ name: 'PDF', extensions: ['pdf'] }]
    : [{ name: 'ZIP', extensions: ['zip'] }];
  const { canceled, filePath } = await dialog.showSaveDialog(win, {
    title: 'Save file',
    defaultPath: path.join(app.getPath('downloads'), filename),
    filters,
  });
  if (canceled || !filePath) return { ok: false, canceled: true };
  fs.writeFileSync(filePath, Buffer.from(data));
  shell.showItemInFolder(filePath);
  return { ok: true, path: filePath };
});

// Simpan beberapa gambar (JPG): pilih folder, lalu dibuat subfolder baru berisi semua slide.
ipcMain.handle('save-files', async (event, { folderName, files }) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const { canceled, filePaths } = await dialog.showOpenDialog(win, {
    title: 'Choose where to save the JPG images',
    buttonLabel: 'Save here',
    defaultPath: app.getPath('downloads'),
    properties: ['openDirectory', 'createDirectory'],
  });
  if (canceled || !filePaths || !filePaths[0]) return { ok: false, canceled: true };
  const safe = String(folderName || 'avows-job-post').replace(/[<>:"\/\\|?*]+/g, '-');
  let dir = path.join(filePaths[0], safe), n = 2;
  while (fs.existsSync(dir)) dir = path.join(filePaths[0], safe + ' (' + (n++) + ')');
  fs.mkdirSync(dir, { recursive: true });
  for (const f of files) fs.writeFileSync(path.join(dir, path.basename(f.name)), Buffer.from(f.data));
  shell.openPath(dir);
  return { ok: true, path: dir };
});

// Versi aplikasi untuk ditampilkan di header.
ipcMain.handle('app-version', () => app.getVersion());

// ---------- LinkedIn: login & posting ke profil pribadi recruiter ----------
const linkedin = require('./linkedin');
const liCall = fn => async (...a) => { try { return { ok: true, ...(await fn(...a)) }; } catch (e) { return { ok: false, error: e.message || String(e) }; } };
ipcMain.handle('li-status', liCall(async () => linkedin.status()));
ipcMain.handle('li-login', liCall(async () => linkedin.login()));
ipcMain.handle('li-logout', liCall(async () => { linkedin.logout(); return {}; }));
ipcMain.handle('li-post', liCall(async (event, payload) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const r = await dialog.showMessageBox(win, {
    type: 'question', buttons: ['Post now', 'Cancel'], defaultId: 0, cancelId: 1,
    title: 'Post to LinkedIn',
    message: 'Publish this carousel on your LinkedIn profile?',
    detail: (payload.visibility === 'CONNECTIONS' ? 'Visible to your connections only.' : 'Visible to anyone on LinkedIn.') + ' You can delete the post on LinkedIn afterwards if needed.',
  });
  if (r.response !== 0) return { cancelled: true };
  return linkedin.post(payload, msg => event.sender.send('li-progress', msg));
}));

// ---------- Auto-update dari GitHub Releases ----------
// Saat dibuka (dan tiap 4 jam), aplikasi cek versi baru, unduh diam-diam,
// lalu tawarkan restart. Offline / error → diam saja, aplikasi tetap jalan.
function setupAutoUpdate(win) {
  if (!app.isPackaged) return; // hanya di aplikasi terpasang, bukan saat uji
  let autoUpdater;
  try { ({ autoUpdater } = require('electron-updater')); } catch (e) { return; }
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('error', () => {});
  let asked = false;
  autoUpdater.on('update-downloaded', async (info) => {
    if (asked) return; asked = true;
    const r = await dialog.showMessageBox(win, {
      type: 'info',
      buttons: ['Restart now', 'Later'],
      defaultId: 0,
      cancelId: 1,
      title: 'Update ready',
      message: 'A new version (' + info.version + ') is ready.',
      detail: 'Restart the app to get the latest designs and fixes. Download your current work first.\n\nIf you choose Later, the update is installed automatically the next time you close the app.',
    });
    if (r.response === 0) setImmediate(() => autoUpdater.quitAndInstall(true, true));
  });
  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  check();
  setInterval(check, 4 * 60 * 60 * 1000);
}

Menu.setApplicationMenu(null);
app.whenReady().then(() => {
  createWindow();
  setupAutoUpdate(BrowserWindow.getAllWindows()[0]);
});
app.on('window-all-closed', () => app.quit());
