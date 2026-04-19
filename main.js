const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('path')
const fs = require('fs')

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged

function getUserDataPath(subdir = '') {
  const base = path.join(app.getPath('userData'), 'PrimeBrush')
  const full = subdir ? path.join(base, subdir) : base
  if (!fs.existsSync(full)) fs.mkdirSync(full, { recursive: true })
  return full
}

function getConfigPath() {
  return path.join(getUserDataPath(), 'config.json')
}

function getSessionsPath() {
  return path.join(getUserDataPath(), 'sessions.json')
}

function getImagesDir() {
  return getUserDataPath('images')
}

let mainWindow

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 740,
    minWidth: 800,
    minHeight: 600,
    title: 'PrimeBrush',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    backgroundColor: '#ffffff',
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'))
  }
}

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// --- IPC: Config (API key) ---

ipcMain.handle('config:get', () => {
  try {
    const raw = fs.readFileSync(getConfigPath(), 'utf8')
    return JSON.parse(raw)
  } catch {
    return {}
  }
})

ipcMain.handle('config:set', (_, data) => {
  fs.writeFileSync(getConfigPath(), JSON.stringify(data, null, 2))
  return true
})

// --- IPC: Sessions ---

ipcMain.handle('sessions:load', () => {
  try {
    const raw = fs.readFileSync(getSessionsPath(), 'utf8')
    return JSON.parse(raw)
  } catch {
    return []
  }
})

ipcMain.handle('sessions:save', (_, sessions) => {
  fs.writeFileSync(getSessionsPath(), JSON.stringify(sessions, null, 2))
  return true
})

// --- IPC: File dialog + image save ---

ipcMain.handle('image:pick', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Wybierz zdjęcie figurki',
    filters: [{ name: 'Obrazy', extensions: ['jpg', 'jpeg', 'png', 'webp'] }],
    properties: ['openFile'],
  })
  if (result.canceled || !result.filePaths.length) return null
  const srcPath = result.filePaths[0]
  const ext = path.extname(srcPath)
  const destName = `img_${Date.now()}${ext}`
  const destPath = path.join(getImagesDir(), destName)
  fs.copyFileSync(srcPath, destPath)
  const data = fs.readFileSync(srcPath)
  const b64 = data.toString('base64')
  const mediaType = ext.toLowerCase() === '.png' ? 'image/png' : 'image/jpeg'
  return { localPath: destPath, b64, mediaType, destName }
})

ipcMain.handle('image:read', (_, localPath) => {
  try {
    const data = fs.readFileSync(localPath)
    return data.toString('base64')
  } catch {
    return null
  }
})
