#!/usr/bin/env python3
"""Schedule daily_wallpaper.py to run every day (and at login/boot) on this computer.
  python install_daily.py            # install
  python install_daily.py --remove   # uninstall
"""
import subprocess, sys, platform
from pathlib import Path

HERE = Path(__file__).resolve().parent
SCRIPT = HERE / "daily_wallpaper.py"
PY = sys.executable
OS = platform.system()
remove = "--remove" in sys.argv


def run(cmd, **kw):
    return subprocess.run(cmd, check=False, **kw)


if OS == "Windows":
    pyw = Path(PY).with_name("pythonw.exe")  # no console window
    exe = str(pyw if pyw.exists() else PY)
    if remove:
        run(["schtasks", "/Delete", "/TN", "DailyWallpaper", "/F"])
    else:
        r = run(["schtasks", "/Create", "/F", "/TN", "DailyWallpaper", "/SC", "DAILY", "/ST", "09:00",
                 "/TR", f'"{exe}" "{SCRIPT}"'])
        run(["schtasks", "/Change", "/TN", "DailyWallpaper", "/ENABLE"])
        print("Scheduled daily at 09:00. If the PC was off, run it once manually; it catches up on next run.")
elif OS == "Darwin":
    plist = Path.home() / "Library/LaunchAgents/com.dailywallpaper.plist"
    if remove:
        run(["launchctl", "unload", str(plist)]); plist.unlink(missing_ok=True)
    else:
        plist.write_text(f"""<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>com.dailywallpaper</string>
<key>ProgramArguments</key><array><string>{PY}</string><string>{SCRIPT}</string></array>
<key>StartCalendarInterval</key><dict><key>Hour</key><integer>9</integer><key>Minute</key><integer>0</integer></dict>
<key>RunAtLoad</key><true/>
</dict></plist>""")
        run(["launchctl", "unload", str(plist)]); run(["launchctl", "load", str(plist)])
        print("Scheduled daily at 09:00 and at login.")
else:  # Linux
    tag = "# daily-wallpaper"
    cur = run(["crontab", "-l"], capture_output=True, text=True).stdout
    lines = [l for l in cur.splitlines() if tag not in l]
    if not remove:
        lines += [f'0 9 * * * "{PY}" "{SCRIPT}" {tag}', f'@reboot sleep 60 && "{PY}" "{SCRIPT}" {tag}']
    run(["crontab", "-"], input="\n".join(lines) + "\n", text=True)
    print("Removed." if remove else "Scheduled daily at 09:00 and at boot.")
