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
API_BASE = f"http://{HOST}:{PORT}"
# Cache-busting relaunch URL: forces Edge/Chrome/Brave/Firefox to fetch fresh index.html.
URL = f"{API_BASE}/?r={int(time.time())}"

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


def get_work_area() -> Tuple[int, int, int, int]:
    """Usable monitor work area (excluding taskbar): (left, top, width, height)."""
    if sys.platform == "win32":
        try:
            import ctypes
            from ctypes import wintypes
            try:
                ctypes.windll.user32.SetProcessDPIAware()
            except Exception:
                pass
            rect = wintypes.RECT()
            # SPI_GETWORKAREA = 0x0030
            if ctypes.windll.user32.SystemParametersInfoW(0x0030, 0, ctypes.byref(rect), 0):
                w = int(rect.right - rect.left)
                h = int(rect.bottom - rect.top)
                if w > 0 and h > 0:
                    return int(rect.left), int(rect.top), w, h
        except Exception:
            pass
    sw, sh = get_monitor_size()
    return 0, 0, sw, sh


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


def compute_window_geometry(
    work_w: int = 1920,
    work_h: int = 1080,
    work_left: int = 0,
    work_top: int = 0,
) -> Tuple[int, int, int, int]:
    """Centered 90% work-area geometry: (win_w, win_h, pos_x, pos_y)."""
    win_w = max(960, int(work_w * 0.90))
    win_h = max(640, int(work_h * 0.90))
    win_w = min(win_w, max(960, work_w))
    win_h = min(win_h, max(640, work_h))
    pos_x = work_left + max(0, (work_w - win_w) // 2)
    pos_y = work_top + max(0, (work_h - win_h) // 2)
    return win_w, win_h, pos_x, pos_y


def window_flags(
    work_w: Optional[int] = None,
    work_h: Optional[int] = None,
    work_left: int = 0,
    work_top: int = 0,
) -> List[str]:
    """Chromium window size/position flags for Edge/Chrome/Brave --app mode."""
    if work_w is None or work_h is None:
        work_left, work_top, work_w, work_h = get_work_area()
    win_w, win_h, pos_x, pos_y = compute_window_geometry(work_w, work_h, work_left, work_top)
    return [
        "--new-window",
        f"--window-size={win_w},{win_h}",
        f"--window-position={pos_x},{pos_y}",
    ]


def _win32_force_window_bounds(
    pos_x: int,
    pos_y: int,
    win_w: int,
    win_h: int,
    timeout: float = 8.0,
) -> Optional[int]:
    """Poll Win32 windows for up to 8s, enforce centered 90% work-area bounds, and return hwnd."""
    if sys.platform != "win32":
        return None
    try:
        import ctypes
        from ctypes import wintypes

        user32 = ctypes.windll.user32
        EnumWindowsProc = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)
        targets = ("h.z. ai studio", f"{HOST}:{PORT}".lower())
        SW_RESTORE = 9
        deadline = time.time() + timeout
        found_hwnd = None

        while time.time() < deadline and not found_hwnd:
            matches: List[int] = []

            def _cb(hwnd, _lparam):
                try:
                    if not user32.IsWindowVisible(hwnd):
                        return True
                    length = user32.GetWindowTextLengthW(hwnd)
                    if length <= 0:
                        return True
                    buf = ctypes.create_unicode_buffer(length + 1)
                    user32.GetWindowTextW(hwnd, buf, length + 1)
                    title = buf.value.lower()
                    if any(t in title for t in targets):
                        # Skip console server window ("H.Z. AI Studio Server")
                        if "server" in title and "http" not in title:
                            return True
                        matches.append(int(hwnd))
                except Exception:
                    pass
                return True

            user32.EnumWindows(EnumWindowsProc(_cb), 0)
            if matches:
                found_hwnd = matches[0]
                break
            time.sleep(0.25)

        if found_hwnd:
            # Small settle so Chromium finishes restoring cached bounds before MoveWindow
            time.sleep(0.15)
            user32.ShowWindow(found_hwnd, SW_RESTORE)
            user32.MoveWindow(found_hwnd, int(pos_x), int(pos_y), int(win_w), int(win_h), True)
            _safe_log(f"[UI] Enforced window bounds: {win_w}x{win_h} at {pos_x},{pos_y}")
            return int(found_hwnd)
    except Exception:
        pass
    return None


def _request_server_shutdown() -> None:
    """Ask the local FastAPI/Uvicorn backend to shut down cleanly."""
    import urllib.request
    try:
        req = urllib.request.Request(
            f"{API_BASE}/api/lifecycle/shutdown",
            data=b"{}",
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=3.0):
            pass
    except Exception:
        pass


def _monitor_window_and_shutdown(hwnd: int) -> None:
    """OS-level window monitor: poll IsWindow(hwnd) every 1.0s.

    Minimizing, hiding, locking the screen, leaving idle, or pressing F5
    all keep IsWindow(hwnd) == True. Only closing the app window (X)
    causes IsWindow(hwnd) to return 0 and triggers backend shutdown.
    """
    if sys.platform != "win32" or not hwnd:
        return
    try:
        import ctypes
        user32 = ctypes.windll.user32
        while True:
            if not user32.IsWindow(int(hwnd)):
                _safe_log("[UI] App window closed — requesting server shutdown")
                _request_server_shutdown()
                return
            time.sleep(1.0)
    except Exception:
        pass


def _safe_log(msg: str) -> None:
    """Print safely even when running under pythonw.exe (stdout may be None)."""
    try:
        if sys.stdout is not None:
            print(msg, flush=True)
    except Exception:
        pass


def wait_for_server(timeout: float = 60.0) -> bool:
    import urllib.request
    import urllib.error

    deadline = time.time() + timeout
    health_url = f"{API_BASE}/api/heartbeat"
    while time.time() < deadline:
        try:
            with socket.create_connection((HOST, PORT), timeout=1.0):
                pass
            try:
                req = urllib.request.Request(health_url, method="GET")
                with urllib.request.urlopen(req, timeout=1.5) as resp:
                    if resp.status < 500:
                        return True
            except urllib.error.HTTPError as e:
                if e.code < 500:
                    return True
            except Exception:
                # Server socket is open and accepting connections
                return True
        except OSError:
            time.sleep(0.4)
    return False


def launch(dry_run: bool = False) -> int:
    label, exe, mode = find_browser()
    wl, wt, ww, wh = get_work_area()
    win_w, win_h, pos_x, pos_y = compute_window_geometry(ww, wh, wl, wt)

    if dry_run:
        if label:
            _safe_log(f"[UI] Browser detected: {label} ({exe}) mode={mode}")
        else:
            _safe_log("[UI] No Edge/Chrome/Brave/Firefox found — will use the system default browser")
        _safe_log(f"[UI] WorkArea: {ww}x{wh} (+{wl},{wt}) -> window {win_w}x{win_h} at {pos_x},{pos_y}")
        _safe_log(f"[UI] URL: {URL}")
        return 0

    if label and exe:
        if mode == "app":
            args = [exe, *window_flags(ww, wh, wl, wt), f"--app={URL}"]
        else:
            args = [exe, URL]
        try:
            subprocess.Popen(
                args,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                close_fds=True,
            )
            _safe_log(f"[UI] Launched {label} ({'app window' if mode == 'app' else 'tab'}) -> {URL}")
            if mode == "app" and sys.platform == "win32":
                hwnd = _win32_force_window_bounds(pos_x, pos_y, win_w, win_h, timeout=8.0)
                if hwnd:
                    _monitor_window_and_shutdown(hwnd)
            return 0
        except Exception:
            pass  # Fall through silently to system default browser

    if sys.platform == "win32":
        try:
            os.startfile(URL)  # type: ignore[attr-defined]
            _safe_log(f"[UI] Opened in the Windows default browser -> {URL}")
            return 0
        except Exception:
            pass
    elif sys.platform == "darwin":
        try:
            subprocess.Popen(["open", URL], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            _safe_log(f"[UI] Opened with macOS 'open' -> {URL}")
            return 0
        except Exception:
            pass
    else:
        try:
            subprocess.Popen(["xdg-open", URL], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            _safe_log(f"[UI] Opened with xdg-open -> {URL}")
            return 0
        except Exception:
            pass

    try:
        webbrowser.open(URL)
        _safe_log(f"[UI] Opened in the default browser -> {URL}")
        return 0
    except Exception:
        _safe_log(f"[UI] Open this address in your browser: {URL}")
        return 0


def main(argv: List[str]) -> int:
    dry_run = "--dry-run" in argv
    no_wait = "--no-wait" in argv

    if not dry_run and not no_wait:
        if not wait_for_server():
            _safe_log(f"[UI] Server is still starting — open this address manually: {URL}")
            return 0

    return launch(dry_run=dry_run)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
