import { autoUpdater } from 'electron-updater'
import { BrowserWindow, dialog } from 'electron'

let mainWindow: BrowserWindow | null = null
let updateDownloaded = false

export function initAutoUpdater(win: BrowserWindow) {
  mainWindow = win

  // Configure auto-updater
  autoUpdater.autoDownload = true
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on('checking-for-update', () => {
    console.log('[AutoUpdater] Checking for updates...')
  })

  autoUpdater.on('update-available', (info) => {
    console.log('[AutoUpdater] Update available:', info.version)
    mainWindow?.webContents.send('update-available', {
      version: info.version,
      releaseDate: (info as any).releaseDate,
    })
  })

  autoUpdater.on('update-not-available', () => {
    console.log('[AutoUpdater] No update available')
  })

  autoUpdater.on('download-progress', (progress) => {
    mainWindow?.webContents.send('update-download-progress', {
      percent: progress.percent,
      transferred: progress.transferred,
      total: progress.total,
    })
  })

  autoUpdater.on('update-downloaded', () => {
    console.log('[AutoUpdater] Update downloaded, ready to install')
    updateDownloaded = true
    mainWindow?.webContents.send('update-downloaded')
  })

  autoUpdater.on('error', (err) => {
    console.error('[AutoUpdater] Error:', err.message)
    mainWindow?.webContents.send('update-error', { message: err.message })
  })

  // Check for updates after 5 seconds
  setTimeout(() => {
    if (!updateDownloaded) {
      autoUpdater.checkForUpdates().catch(console.error)
    }
  }, 5000)
}

export function installUpdateAndQuit() {
  if (updateDownloaded) {
    autoUpdater.quitAndInstall()
  }
}
