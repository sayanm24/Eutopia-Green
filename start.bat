@echo off
title Eutopia Green
cd /d "%~dp0"
where node >nul 2>nul
if %errorlevel%==0 (
  node serve.js
) else (
  echo Node.js was not found, opening the page straight from the folder.
  start "" "site\index.html"
)
pause
