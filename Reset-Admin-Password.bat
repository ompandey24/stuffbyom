@echo off
title Reset admin password
cd /d "%~dp0"
node admin\reset-password.js
echo.
pause
