#!/usr/bin/env python3
"""Daily Wallpaper Collector.

Downloads Bing's "Image of the Day" in UHD (up to 3840x2160) and saves it as an
individual JPEG in  <Desktop>/Daily Wallpapers  (folder is created for you).
Already-saved days are skipped, so it is safe to run as often as you like.
Uses only the Python standard library (Python 3.7+).

  python daily_wallpaper.py              # fetch today's wallpaper
  python daily_wallpaper.py --backfill   # also grab the last ~8 days
  python daily_wallpaper.py --folder D   # save somewhere else
  python daily_wallpaper.py --market de-DE   # regional edition
"""
import argparse, json, os, re, sys, urllib.request
from datetime import datetime
from pathlib import Path

API = "https://www.bing.com/HPImageArchive.aspx?format=js&idx={idx}&n={n}&mkt={mkt}"
FOLDER_NAME = "Daily Wallpapers"


def desktop_dir() -> Path:
    home = Path.home()
    candidates = [home / "Desktop"]
    for env in ("OneDrive", "OneDriveConsumer", "OneDriveCommercial"):
        if os.environ.get(env):
            candidates.insert(0, Path(os.environ[env]) / "Desktop")
    for c in candidates:
        if c.is_dir():
            return c
    return home / "Desktop"


def get(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 DailyWallpaper"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def safe(text: str) -> str:
    return re.sub(r"[^\w\- ]+", "", text).strip().replace(" ", "_")[:60]


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--folder", help=f"output folder (default: Desktop/{FOLDER_NAME})")
    ap.add_argument("--market", default="en-US", help="Bing market, e.g. en-GB, de-DE, ja-JP")
    ap.add_argument("--backfill", action="store_true", help="also download the previous days Bing still offers")
    a = ap.parse_args()

    out = Path(a.folder).expanduser() if a.folder else desktop_dir() / FOLDER_NAME
    out.mkdir(parents=True, exist_ok=True)

    n = 8 if a.backfill else 1
    data = json.loads(get(API.format(idx=0, n=n, mkt=a.market)))
    saved = 0
    for img in data["images"]:
        date = datetime.strptime(img["startdate"], "%Y%m%d").strftime("%Y-%m-%d")
        title = safe(img.get("title") or img.get("copyright", "").split("(")[0])
        dest = out / f"{date}_{title}.jpg"
        if any(out.glob(f"{date}_*.jpg")):
            print(f"skip   {date} (already saved)")
            continue
        base = "https://www.bing.com" + img["urlbase"]
        try:
            blob = get(base + "_UHD.jpg")           # highest resolution
        except Exception:
            blob = get(base + "_1920x1080.jpg")     # fallback
        if blob[:2] != b"\xff\xd8":
            print(f"error  {date}: not a JPEG", file=sys.stderr)
            continue
        dest.write_bytes(blob)
        print(f"saved  {dest}  ({len(blob)//1024} KB)")
        saved += 1
    print(f"Done. {saved} new wallpaper(s) in {out}")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as e:
        print(f"Failed: {e}", file=sys.stderr)
        sys.exit(1)
