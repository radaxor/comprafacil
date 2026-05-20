const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;
let backendProcess;
let frontendProcess;

function startBackend() {
  const backendEntry = path.join(__dirname, '..', 'src', 'app.js');

  backendProcess = spawn('node', [backendEntry], {
    cwd: path.join(__dirname, '..'),
    shell: true,
    env: {
      ...process.env,
      PORT: '4000'
    }
  });

  backendProcess.stdout.on('data', (data) => {
    console.log(`[backend]: ${data}`);
  });

  backendProcess.stderr.on('data', (data) => {
    console.error(`[backend error]: ${data}`);
  });
}

function startFrontendServer() {
  const distPath = path.join(__dirname, '..', 'frontend', 'dist');

  frontendProcess = spawn('npx', ['serve', '-s', distPath, '-l', '4173'], {
    cwd: path.join(__dirname, '..'),
    shell: true
  });

  frontendProcess.stdout.on('data', (data) => {
    console.log(`[frontend]: ${data}`);
  });

  frontendProcess.stderr.on('data', (data) => {
    console.error(`[frontend error]: ${data}`);
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    title: 'CompraFacil',
    icon: path.join(__dirname, '..', 'frontend', 'public', 'favicon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.loadURL('http://localhost:4173');
}

app.whenReady().then(() => {
  startBackend();
  startFrontendServer();

  setTimeout(() => {
    createWindow();
  }, 3000);
});

app.on('window-all-closed', () => {
  if (backendProcess) backendProcess.kill();
  if (frontendProcess) frontendProcess.kill();

  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  if (backendProcess) backendProcess.kill();
  if (frontendProcess) frontendProcess.kill();
});