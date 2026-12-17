@echo off
cd /d "%~dp0"
node tools\build.cjs --preview
if errorlevel 1 (
 pause
 exit /b 1
)
start "" "dist\Crab-Bucket-Preview.html"
