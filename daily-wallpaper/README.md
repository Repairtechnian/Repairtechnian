# Daily Wallpaper Collector

Saves Bing's wallpaper of the day as a full‑resolution (UHD, up to 3840×2160) JPEG
into **Desktop/Daily Wallpapers** — one file per day, e.g. `2026-12-16_Title.jpg`.
The folder is created automatically; days already saved are skipped.

Requires only Python 3.7+ (no packages).

```bash
python daily_wallpaper.py --backfill   # first run: today + last ~7 days
python install_daily.py                # run automatically every day at 09:00 (+ at login/boot)
python install_daily.py --remove       # stop the schedule
```

Options: `--folder PATH`, `--market en-GB|de-DE|ja-JP|…`.
Windows uses Task Scheduler, macOS launchd, Linux cron.
