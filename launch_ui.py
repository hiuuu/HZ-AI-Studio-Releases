"""Cross-platform launcher (Windows / macOS / Linux) for H.Z. AI Studio UI.

Browser detection with fallback chain:
  Edge -> Chrome -> Brave -> Firefox -> system default browser.
Never prints scary errors; always shows one status line + clickable URL.

Usage:
    python launch_ui.py                # wait for server, then open the UI
    python launch_ui.py --dry-run      # only print the selected browser (no window)
    python launch_ui.py --no-wait      # do not wait for server readiness
"""

import os
import shutil
import socket
import subprocess
import sys
import time
import webbrowser
from typing import List, Optional, Tuple

HOST = "127.0.0.1"
PORT = int(os.environ.get("STUDIO_PORT", "8742"))
URL = f"http://{HOST}:{PORT}"

IS_WIN = sys.platform == "win32"
IS_MAC = sys.platform == "darwin"

LOCALAPPDATA = os.environ.get("LOCALAPPDATA", "")
PROGRAM_FILES = os.environ.get("ProgramFiles", r"C:\Program Files")
PROGRAM_FILES_X86 = os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)")

_WIN_BROWSERS = {
    "Microsoft Edge": [
        os.path.join(PROGRAM_FILES_X86, r"Microsoft\Edge\Application\msedge.exe"),
        os.path.join(PROGRAM_FILES, r"Microsoft\Edge\Application\msedge.exe"),
        os.path.join(LOCALAPPDATA, r"Microsoft\Edge\Application\msedge.exe"),
    ],
    "Google Chrome": [
        os.path.join(PROGRAM_FILES, r"Google\Chrome\Application\chrome.exe"),
        os.path.join(PROGRAM_FILES_X86, r"Google\Chrome\Application\chrome.exe"),
        os.path.join(LOCALAPPDATA, r"Google\Chrome\Application\chrome.exe"),
    ],
    "Brave": [
        os.path.join(PROGRAM_FILES, r"BraveSoftware\Brave-Browser\Application\brave.exe"),
        os.path.join(PROGRAM_FILES_X86, r"BraveSoftware\Brave-Browser\Application\brave.exe"),
        os.path.join(LOCALAPPDATA, r"BraveSoftware\Brave-Browser\Application\brave.exe"),
    ],
    "Firefox": [
        os.path.join(PROGRAM_FILES, r"Mozilla Firefox\firefox.exe"),
        os.path.join(PROGRAM_FILES_X86, r"Mozilla Firefox\firefox.exe"),
    ],
}

_MAC_BROWSERS = {
    "Microsoft Edge": ["/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"],
    "Google Chrome": ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"],
    "Brave": ["/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"],
    "Firefox": ["/Applications/Firefox.app/Contents/MacOS/firefox"],
}


def _platform_candidates(label: str) -> List[str]:
    if IS_WIN:
        return list(_WIN_BROWSERS.get(label, []))
    if IS_MAC:
        return list(_MAC_BROWSERS.get(label, []))
    return []  # Linux: resolved via PATH with shutil.which()


# (label, [candidate paths], mode)  mode: "app" -> --app=URL , "url" -> URL
BROWSERS: List[Tuple[str, List[str], str]] = [
    ("Microsoft Edge", _platform_candidates("Microsoft Edge"), "app"),
    ("Google Chrome", _platform_candidates("Google Chrome"), "app"),
    ("Brave", _platform_candidates("Brave"), "app"),
    ("Firefox", _platform_candidates("Firefox"), "url"),
]

WHICH_NAMES = {
    "Microsoft Edge": ("msedge", "microsoft-edge", "microsoft-edge-stable"),
    "Google Chrome": ("chrome", "google-chrome", "google-chrome-stable", "chromium", "chromium-browser"),
    "Brave": ("brave", "brave-browser"),
    "Firefox": ("firefox",),
}


def _which(name: str) -> Optional[str]:
    try:
        return shutil.which(name)
    except Exception:
        return None


def find_browser() -> Tuple[Optional[str], Optional[str], Optional[str]]:
    """(label, exe_path, mode) — اگر هیچ مرورگری پیدا نشد (None, None, None)."""
    for label, candidates, mode in BROWSERS:
        for path in candidates:
            if path and os.path.isfile(path):
                return label, path, mode
        for name in WHICH_NAMES.get(label, ()):
            found = _which(name)
            if found:
                return label, found, mode
    return None, None, None


def get_monitor_size() -> Tuple[int, int]:
    """Primary screen size: ctypes on Windows, tkinter on macOS/Linux, fallback 1440x900."""
    if sys.platform == "win32":
        try:
            import ctypes
            try:
                ctypes.windll.user32.SetProcessDPIAware()
            except Exception:
                pass
            sw = int(ctypes.windll.user32.GetSystemMetrics(0))
            sh = int(ctypes.windll.user32.GetSystemMetrics(1))
            if sw > 0 and sh > 0:
                return sw, sh
        except Exception:
            pass
        return 1920, 1080

    try:
        import tkinter
        root = tkinter.Tk()
        try:
            root.withdraw()
            sw = int(root.winfo_screenwidth())
            sh = int(root.winfo_screenheight())
        finally:
            root.destroy()
        if sw > 0 and sh > 0:
            return sw, sh
    except Exception:
        pass
    return 1440, 900


def compute_window_geometry(screen_w: int = 1920, screen_h: int = 1080) -> Tuple[int, int, int, int]:
    """پنجرهٔ ۹۰٪ ابعاد مانیتور، وسط‌چین: (win_w, win_h, pos_x, pos_y)."""
    win_w = max(960, int(screen_w * 0.90))
    win_h = max(640, int(screen_h * 0.90))
    pos_x = max(0, (screen_w - win_w) // 2)
    pos_y = max(0, (screen_h - win_h) // 2)
    return win_w, win_h, pos_x, pos_y


def window_flags(screen_w: Optional[int] = None, screen_h: Optional[int] = None) -> List[str]:
    """آرگومان‌های اندازه/موقعیت پنجره برای مرورگرهای Chromium (Edge/Chrome/Brave)."""
    if screen_w is None or screen_h is None:
        screen_w, screen_h = get_monitor_size()
    win_w, win_h, pos_x, pos_y = compute_window_geometry(screen_w, screen_h)
    return [
        f"--window-size={win_w},{win_h}",
        f"--window-position={pos_x},{pos_y}",
    ]


def wait_for_server(timeout: float = 60.0) -> bool:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with socket.create_connection((HOST, PORT), timeout=1.0):
                return True
        except OSError:
            time.sleep(0.4)
    return False


def launch(dry_run: bool = False) -> int:
    label, exe, mode = find_browser()
    sw, sh = get_monitor_size()
    win_w, win_h, pos_x, pos_y = compute_window_geometry(sw, sh)

    if dry_run:
        if label:
            print(f"[UI] Browser detected: {label} ({exe}) mode={mode}")
        else:
            print("[UI] No Edge/Chrome/Brave/Firefox found — will use the system default browser")
        print(f"[UI] Screen: {sw}x{sh} -> window {win_w}x{win_h} at {pos_x},{pos_y}")
        print(f"[UI] URL: {URL}")
        return 0

    if label and exe:
        if mode == "app":
            args = [exe, *window_flags(sw, sh), f"--app={URL}"]
        else:
            args = [exe, URL]
        try:
            subprocess.Popen(
                args,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                close_fds=True,
            )
            print(f"[UI] Launched {label} ({'app window' if mode == 'app' else 'tab'}) -> {URL}")
            return 0
        except Exception:
            pass  # در سکوت به fallback می‌رویم

    if sys.platform == "win32":
        try:
            os.startfile(URL)  # type: ignore[attr-defined]
            print(f"[UI] Opened in the Windows default browser -> {URL}")
            return 0
        except Exception:
            pass
    elif sys.platform == "darwin":
        try:
            subprocess.Popen(["open", URL], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            print(f"[UI] Opened with macOS 'open' -> {URL}")
            return 0
        except Exception:
            pass
    else:
        try:
            subprocess.Popen(["xdg-open", URL], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            print(f"[UI] Opened with xdg-open -> {URL}")
            return 0
        except Exception:
            pass

    try:
        webbrowser.open(URL)
        print(f"[UI] Opened in the default browser -> {URL}")
        return 0
    except Exception:
        print(f"[UI] Open this address in your browser: {URL}")
        return 0


def main(argv: List[str]) -> int:
    dry_run = "--dry-run" in argv
    no_wait = "--no-wait" in argv

    if not dry_run and not no_wait:
        if not wait_for_server():
            print(f"[UI] Server is still starting — open this address manually: {URL}")
            return 0

    return launch(dry_run=dry_run)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
