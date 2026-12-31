@echo off
setlocal
title AgriForge - Publish content to Vercel

cd /d "%~dp0"

set "BASE=https://content.agriengg.tech"

echo ============================================================
echo  Publishing local admin content to GitHub -^> Vercel
echo  Base URL : %BASE%
echo ============================================================
echo.

node sync-content.mjs --base=%BASE% --push

if errorlevel 1 (
    echo.
    echo [ERROR] Publish failed. See the message above.
    pause
    exit /b 1
)

echo.
echo Done. Vercel will auto-deploy in ~30 seconds.
echo The app picks up the new content on its next launch.
pause
endlocal
