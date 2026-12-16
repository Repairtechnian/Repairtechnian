# Draughts (Windows)

Black and white 8x8 draughts: two players, or one player against the computer.

## Get the Windows installer
1. On GitHub open **Actions → Build Windows installer** (it also runs on every push to this branch).
2. Open the latest run and download the **Draughts-Windows-Installer** artifact.
3. Unzip it and run `Draughts Setup 1.0.0.exe`.

Windows may show a "SmartScreen" warning because the installer is not code-signed. Choose **More info → Run anyway**.

## Run without installing
Double-click `index.html` to play in a browser, or on a computer with Node.js run `npm install` then `npm start`.
