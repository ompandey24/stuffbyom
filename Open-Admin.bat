@echo off
title Website Admin - keep this window open
cd /d "%~dp0"
set "URL=http://localhost:4100"
if /i "%~1"=="site" set "URL=http://localhost:4000/"
start "" /min cmd /c "timeout /t 5 /nobreak >nul & start %URL%"
:run
node admin\server.js
if errorlevel 3 goto done
echo.
echo   The admin stopped. Starting it again in 3 seconds... (close this window to quit)
timeout /t 3 /nobreak >nul
goto run
:done
echo.
echo   Nothing more to do here. You can close this window.
pause
