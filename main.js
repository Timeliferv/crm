const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path =require('path');
const fs = require('fs');
const { autoUpdater } = require('electron-updater');
const AdmZip = require('adm-zip');
const log = require('electron-log');

// Налаштування логування для відстеження помилок
log.transports.file.level = 'info';
log.info('App starting...');

const userDataPath = app.getPath('userData');
const backupPath = path.join(userDataPath, 'backups');
const indexedDBPath = path.join(userDataPath, 'IndexedDB');

if (!fs.existsSync(backupPath)) {
  fs.mkdirSync(backupPath);
}

const pruneOldBackups = () => {
    try {
        const files = fs.readdirSync(backupPath)
            .map(file => ({ file, mtime: fs.statSync(path.join(backupPath, file)).mtime }))
            .sort((a, b) => b.mtime - a.mtime);
        const dailyBackups = new Map();
        files.forEach(({ file, mtime }) => {
            const date = mtime.toISOString().split('T')[0];
            if (!dailyBackups.has(date)) {
                dailyBackups.set(date, file);
            }
        });
        if (dailyBackups.size > 7) {
            const backupsToDelete = Array.from(dailyBackups.values()).slice(7);
            backupsToDelete.forEach(file => {
                fs.unlinkSync(path.join(backupPath, file));
                log.info(`Deleted old backup: ${file}`);
            });
        }
    } catch (error) {
        log.error('Failed to prune old backups:', error);
    }
};

const createBackup = () => {
  try {
    if (!fs.existsSync(indexedDBPath)) {
        log.info('IndexedDB path does not exist, skipping backup.');
        return;
    }
    const today = new Date().toISOString().split('T')[0];
    const existingFiles = fs.readdirSync(backupPath);
    const hasBackupForToday = existingFiles.some(file => file.includes(today));
    if (hasBackupForToday) {
        log.info(`Backup for ${today} already exists. Skipping.`);
        return;
    }
    const zip = new AdmZip();
    zip.addLocalFolder(indexedDBPath);
    const backupFileName = `backup-${new Date().toISOString().replace(/:/g, '-')}.zip`;
    zip.writeZip(path.join(backupPath, backupFileName));
    log.info(`Backup created: ${backupFileName}`);
    pruneOldBackups();
  } catch (error) {
    log.error('Failed to create backup:', error);
  }
};

let win;

function createWindow() {
  // ВИПРАВЛЕНО: Використовуємо вбудовану властивість Electron 'app.isPackaged'
  const isDev = !app.isPackaged;
  log.info(`Is packaged app? ${app.isPackaged}. Is Dev? ${isDev}`);

  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 940,
    minHeight: 600,
    frame: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    titleBarStyle: 'hidden',
    backgroundColor: '#11111b'
  });

  // ВИПРАВЛЕНО: Шлях до файлу для продакшн-збірки
  const startUrl = isDev
    ? 'http://localhost:3000'
    : `file://${path.join(__dirname, 'build/index.html')}`;
  
  log.info(`Attempting to load URL: ${startUrl}`);
  win.loadURL(startUrl).catch(err => log.error('Failed to load URL:', err));

  // ВИПРАВЛЕНО: Інструменти розробника відкриваються тільки в режимі розробки
  if (isDev) {
    win.webContents.openDevTools();
  }

  if (!isDev) {
    win.once('ready-to-show', () => {
      autoUpdater.checkForUpdatesAndNotify();
    });
  }
}

app.whenReady().then(() => {
    createBackup();
    createWindow();
});


ipcMain.handle('dialog:openFile', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
        properties: ['openFile'],
        filters: [{ name: 'JSON', extensions: ['json'] }]
    });
    if (canceled || filePaths.length === 0) return null;
    return fs.readFileSync(filePaths[0], 'utf-8');
});

ipcMain.on('restart-app', () => {
    autoUpdater.quitAndInstall();
});

ipcMain.on('window-control', (event, action) => {
    if (win) {
        switch(action) {
            case 'minimize':
                win.minimize();
                break;
            case 'maximize':
                if (win.isMaximized()) {
                    win.unmaximize();
                } else {
                    win.maximize();
                }
                break;
            case 'close':
                win.close();
                break;
        }
    }
});

ipcMain.handle('backups:list', async () => {
    try {
        const files = fs.readdirSync(backupPath).filter(file => file.endsWith('.zip'));
        return files.map(file => {
            const stats = fs.statSync(path.join(backupPath, file));
            return { name: file, createdAt: stats.mtime.toISOString() };
        }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } catch (error) {
        log.error('Failed to list backups:', error);
        return [];
    }
});

ipcMain.handle('backups:restore', async (event, fileName) => {
    try {
        const filePath = path.join(backupPath, fileName);
        if (!fs.existsSync(filePath)) throw new Error('Backup file not found');
        if (fs.existsSync(indexedDBPath)) {
            fs.rmSync(indexedDBPath, { recursive: true, force: true });
        }
        fs.mkdirSync(indexedDBPath);
        const zip = new AdmZip(filePath);
        zip.extractAllTo(indexedDBPath, true);
        app.relaunch();
        app.quit();
        return { success: true };
    } catch (error) {
        log.error('Failed to restore backup:', error);
        return { success: false, error: error.message };
    }
});

autoUpdater.on('checking-for-update', () => log.info('Checking for update...'));
autoUpdater.on('update-available', () => {
    log.info('Update available.');
    win.webContents.send('update-available');
});
autoUpdater.on('update-not-available', () => log.info('Update not available.'));
autoUpdater.on('error', (err) => log.error('Error in auto-updater. ' + err));
autoUpdater.on('update-downloaded', () => {
    log.info('Update downloaded');
    win.webContents.send('update-downloaded');
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
