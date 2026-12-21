@echo off
setlocal
cd /d "%~dp0"
set "HF_HOME=%~dp0models\hf_cache"
set "TORCH_HOME=%~dp0models\torch_cache"
set "PATH=%~dp0ffmpeg;%~dp0ffmpeg\bin;%PATH%"

set "PORT=8742"
if not "%STUDIO_PORT%"=="" set "PORT=%STUDIO_PORT%"

set "PYEXE=%~dp0python_embeded\python.exe"
if not exist "%PYEXE%" (
    echo [ERROR] Portable Python not found: "%PYEXE%"
    pause
    exit /b 1
)

title H.Z. AI Studio Launching...
echo [1/3] Freeing port %PORT% (stopping any leftover server)...
taskkill /FI "WINDOWTITLE eq H.Z. AI Studio Server*" /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano ^| findstr /R /C:":%PORT% .*LISTENING"') do (
    if not "%%a"=="0" taskkill /PID %%a /T /F >nul 2>&1
)
"%SystemRoot%\System32\timeout.exe" /t 1 /nobreak >nul 2>&1
if errorlevel 1 ping -n 2 127.0.0.1 >nul

title H.Z. AI Studio Server
echo [2/3] Starting H.Z. AI Studio on http://127.0.0.1:%PORT% ...
echo [3/3] Opening the UI...
start "" /B "%PYEXE%" "%~dp0launch_ui.py"
"%PYEXE%" -m uvicorn app.main:app --host 127.0.0.1 --port %PORT%
set "RC=%ERRORLEVEL%"
if not "%RC%"=="0" (
    echo.
    echo Server exited with error code %RC%.
    pause
)
exit /b %RC%
