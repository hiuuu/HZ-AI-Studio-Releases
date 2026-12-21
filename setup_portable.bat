@echo off
setlocal
set "PIP_CONFIG_FILE=NUL"
echo ====================================================
echo   TalkShow Studio Portable - Default CPU Installer
echo ====================================================

echo [1/5] Downloading Python 3.11.9 Embeddable...
curl -L -o python_embed.zip https://www.python.org/ftp/python/3.11.9/python-3.11.9-embed-amd64.zip
if not exist python_embeded mkdir python_embeded
tar -xf python_embed.zip -C python_embeded
del python_embed.zip

echo [2/5] Enabling site-packages...
powershell -Command "(Get-Content python_embeded\python311._pth) -replace '#import site', 'import site' | Set-Content python_embeded\python311._pth"
echo ..>> python_embeded\python311._pth

echo [3/5] Installing pip...
curl -L -o python_embeded\get-pip.py https://bootstrap.pypa.io/get-pip.py
python_embeded\python.exe python_embeded\get-pip.py --no-warn-script-location
del python_embeded\get-pip.py

echo [4/5] Installing Core Web Dependencies...
python_embeded\python.exe -m pip install --no-warn-script-location fastapi uvicorn requests pysocks python-multipart pydantic

echo [5/5] Installing PyTorch (CPU) and Chatterbox TTS...
python_embeded\python.exe -m pip install --no-warn-script-location torch torchaudio --index-url https://download.pytorch.org/whl/cpu
python_embeded\python.exe -m pip install --no-warn-script-location chatterbox-tts safetensors huggingface_hub soundfile

echo [5b/5] Installing media deps (standalone Vulkan tools are downloaded from the UI)...
python_embeded\python.exe -m pip install --no-warn-script-location --upgrade-strategy only-if-needed pillow

if not exist models\hf_cache mkdir models\hf_cache
if not exist models\chatterbox_persian mkdir models\chatterbox_persian

echo.
echo ====================================================
echo   [6/6] FFmpeg ^& FFprobe (Portable Media Engine)
echo ====================================================
if not exist "%~dp0ffmpeg" mkdir "%~dp0ffmpeg"

set "FF_OK=0"
if exist "%~dp0ffmpeg\ffmpeg.exe" if exist "%~dp0ffmpeg\ffprobe.exe" (
  "%~dp0ffmpeg\ffmpeg.exe" -version >nul 2>&1
  if not errorlevel 1 (
    "%~dp0ffmpeg\ffprobe.exe" -version >nul 2>&1
    if not errorlevel 1 (
      call :FFSIZE "%~dp0ffmpeg\ffmpeg.exe"
      if %FSZ% GTR 5242880 (
        call :FFSIZE "%~dp0ffmpeg\ffprobe.exe"
        if %FSZ% GTR 5242880 set "FF_OK=1"
      )
    )
  )
)
if "%FF_OK%"=="1" (
  echo [OK] Real portable ffmpeg.exe ^& ffprobe.exe already present
  goto :FFDONE
)

echo [6/6] Method 1: direct portable download (gyan.dev / BtbN - no admin required)...
set "FF_ZIP=%TEMP%\tss_ffmpeg.zip"
set "FF_DIR=%TEMP%\tss_ffmpeg_ext"
if exist "%FF_ZIP%" del /f /q "%FF_ZIP%"
if exist "%FF_DIR%" rmdir /s /q "%FF_DIR%"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ErrorActionPreference='Stop';" ^
  "$zip='%FF_ZIP%';" ^
  "if($env:HTTP_PROXY){[System.Net.WebRequest]::DefaultWebProxy=New-Object System.Net.WebProxy($env:HTTP_PROXY)}" ^
  "elseif($env:HTTPS_PROXY){[System.Net.WebRequest]::DefaultWebProxy=New-Object System.Net.WebProxy($env:HTTPS_PROXY)};" ^
  "[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12;" ^
  "$urls=@('https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip','https://github.com/BtbN/FFmpeg-Builds/releases/latest/download/ffmpeg-master-latest-win64-gpl.zip');" ^
  "foreach($u in $urls){ try{ Write-Host ('  downloading: '+$u); (New-Object Net.WebClient).DownloadFile($u,$zip); if((Get-Item $zip).Length -gt 10MB){ break } }catch{ Write-Host ('  failed: '+$_.Exception.Message) } };" ^
  "if(-not (Test-Path $zip)){ exit 1 };" ^
  "Expand-Archive -Path $zip -DestinationPath '%FF_DIR%' -Force;" ^
  "$f=Get-ChildItem '%FF_DIR%' -Recurse -Filter 'ffmpeg.exe' | Sort-Object Length -Descending | Select-Object -First 1;" ^
  "$p=Get-ChildItem '%FF_DIR%' -Recurse -Filter 'ffprobe.exe' | Sort-Object Length -Descending | Select-Object -First 1;" ^
  "if(-not $f -or -not $p){ exit 2 };" ^
  "Copy-Item $f.FullName '%~dp0ffmpeg\ffmpeg.exe' -Force;" ^
  "Copy-Item $p.FullName '%~dp0ffmpeg\ffprobe.exe' -Force;"
if exist "%FF_ZIP%" del /f /q "%FF_ZIP%"
if exist "%FF_DIR%" rmdir /s /q "%FF_DIR%"

set "FF_OK=0"
if exist "%~dp0ffmpeg\ffmpeg.exe" if exist "%~dp0ffmpeg\ffprobe.exe" set "FF_OK=1"

if "%FF_OK%"=="1" (
  echo [OK] Method 1 succeeded: portable binaries extracted
  goto :FFVERIFY
)

echo [6/6] Method 2: Chocolatey fallback...
where choco >nul 2>&1
if errorlevel 1 (
  net session >nul 2>&1
  if errorlevel 1 (
    echo [WARN] Chocolatey missing and shell is NOT elevated - cannot auto-install.
    echo [WARN] Run setup_portable.bat as Administrator, or place ffmpeg.exe/ffprobe.exe in the ffmpeg\ folder manually.
    goto :FFFAIL
  )
  echo [6/6] Installing Chocolatey...
  powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "Set-ExecutionPolicy Bypass -Scope Process -Force; [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12;" ^
    "iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))"
)
where choco >nul 2>&1
if errorlevel 1 goto :FFFAIL

choco install ffmpeg -y --no-progress >nul 2>&1
if errorlevel 1 choco upgrade ffmpeg -y --no-progress >nul 2>&1

echo [6/6] Copying REAL binaries (never the 392 KB chocolatey shims)...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ErrorActionPreference='Stop';" ^
  "$src=Get-ChildItem 'C:\ProgramData\chocolatey\lib' -Directory -Filter 'ffmpeg*' -ErrorAction SilentlyContinue;" ^
  "$ff=$null; $fp=$null;" ^
  "foreach($d in $src){" ^
  "  $c=Get-ChildItem $d.FullName -Recurse -Filter 'ffmpeg.exe' -ErrorAction SilentlyContinue | Where-Object { $_.Length -gt 5MB } | Sort-Object Length -Descending | Select-Object -First 1;" ^
  "  $q=Get-ChildItem $d.FullName -Recurse -Filter 'ffprobe.exe' -ErrorAction SilentlyContinue | Where-Object { $_.Length -gt 5MB } | Sort-Object Length -Descending | Select-Object -First 1;" ^
  "  if($c -and $q){ $ff=$c; $fp=$q; break } };" ^
  "if(-not $ff -or -not $fp){ Write-Host '  no real binaries found under lib\ffmpeg*'; exit 1 };" ^
  "Copy-Item $ff.FullName '%~dp0ffmpeg\ffmpeg.exe' -Force;" ^
  "Copy-Item $fp.FullName '%~dp0ffmpeg\ffprobe.exe' -Force;"

:FFVERIFY
if not exist "%~dp0ffmpeg\ffmpeg.exe" goto :FFFAIL
if not exist "%~dp0ffmpeg\ffprobe.exe" goto :FFFAIL
"%~dp0ffmpeg\ffmpeg.exe" -version >nul 2>&1
if errorlevel 1 goto :FFFAIL
"%~dp0ffmpeg\ffprobe.exe" -version >nul 2>&1
if errorlevel 1 goto :FFFAIL
set "FSZ=0"
call :FFSIZE "%~dp0ffmpeg\ffmpeg.exe"
if not %FSZ% GTR 5242880 goto :FFFAIL
set "FSZ=0"
call :FFSIZE "%~dp0ffmpeg\ffprobe.exe"
if not %FSZ% GTR 5242880 goto :FFFAIL
echo [OK] ffmpeg.exe ^& ffprobe.exe verified (-version OK, both ^> 5 MB)
goto :FFDONE

:FFFAIL
echo.
echo [ERROR] Automatic FFmpeg setup failed.
echo [ERROR] Download ffmpeg-release-essentials.zip from https://www.gyan.dev/ffmpeg/builds/
echo [ERROR] and copy bin\ffmpeg.exe + bin\ffprobe.exe into: %~dp0ffmpeg\
echo [ERROR] The rest of the install is complete; media tools will warn until these files exist.
goto :FFDONE

:FFDONE
echo.

echo Setup complete (CPU Mode)! Run run_studio.bat to start.
pause
goto :EOF

:FFSIZE
set "FSZ=0"
for %%A in ("%~1") do set "FSZ=%%~zA"
goto :EOF