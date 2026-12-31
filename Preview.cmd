@echo off
cd /d "%~dp0"
node tools\build.cjs
if errorlevel 1 (
 pause
 exit /b 1
)
start "" "dist\friends\Crab Bucket.html"
