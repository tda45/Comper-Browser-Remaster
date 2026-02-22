import { app, BrowserWindow, Menu, session } from "electron";
import path from "path";

let mainWindow: BrowserWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    backgroundColor: "#0f0f0f",
    icon: path.join(__dirname, "..", "build", "icon.ico"),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, "../index.html"));
  Menu.setApplicationMenu(null);
  mainWindow.maximize();

  // DOWNLOAD MANAGER
  session.defaultSession.on("will-download", (event, item) => {
    const fileName = item.getFilename();

    item.on("updated", () => {
      const progress = Math.round(
        (item.getReceivedBytes() / item.getTotalBytes()) * 100
      );

      mainWindow.webContents.send("download-progress", {
        name: fileName,
        progress
      });
    });

    item.once("done", () => {
      mainWindow.webContents.send("download-complete", fileName);
    });
  });
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});