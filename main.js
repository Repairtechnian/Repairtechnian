const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
function createWindow() {
  const win = new BrowserWindow({ width: 620, height: 860, minWidth: 360, title: 'Draughts', icon: path.join(__dirname,'build','icon.png'), backgroundColor: '#000000', autoHideMenuBar: true });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'index.html'));
}
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
