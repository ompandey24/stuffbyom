@echo off
title Upload website to GitHub
cd /d "%~dp0"
git add -A
git commit -m "Update website" >nul 2>nul
git remote get-url origin >nul 2>nul
if errorlevel 1 goto ask
goto push
:ask
echo.
set /p URL=Paste your GitHub repository address (https://github.com/NAME/REPO.git) and press Enter: 
git remote add origin %URL%
:push
git branch -M main
git push -u origin main
echo.
echo   If a browser window asked you to sign in to GitHub, do that and run this file once more.
pause
