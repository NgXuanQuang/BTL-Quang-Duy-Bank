@echo off
chcp 65001 >nul
title DUY QUANG BANK - AI SMART BANKING CITY 3D
echo ============================================================
echo   DUY QUANG BANK - AI SMART BANKING CITY 3D (DUBAI EDITION)
echo ============================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
  if exist "%LOCALAPPDATA%\Programs\node-v22.12.0-win-x64\node.exe" (
    set "PATH=%LOCALAPPDATA%\Programs\node-v22.12.0-win-x64;%PATH%"
  )
)

echo [1/2] Dang khoi dong he thong Backend (Express + SQLite) & Frontend 3D...
echo Truy cap trinh duyet tai: http://localhost:3001
echo.
start "" http://localhost:3001
node server/index.js
pause
