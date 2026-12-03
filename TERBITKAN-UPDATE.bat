@echo off
REM ============================================================
REM  PUBLISH AN UPDATE - Avows Job Post Generator
REM  Double-click this file after changing the app (new covers,
REM  fixes, handbook text). Every installed app picks the update
REM  up automatically the next time it is opened.
REM  Needs: Node.js, internet, and github-token.txt in this folder.
REM ============================================================
cd /d "%~dp0"

if not exist "github-token.txt" (
  echo [!] github-token.txt was not found in this folder.
  echo     Create it with your GitHub token inside ^(see BACA-SAYA.txt^).
  pause
  exit /b 1
)
set /p GH_TOKEN=<github-token.txt

echo [1/3] Raising the version number...
call npm version patch --no-git-tag-version
if errorlevel 1 goto failed

echo [2/3] Building the installer and the website package...
echo [3/3] Uploading to GitHub (this can take a few minutes)...
call npm run release
if errorlevel 1 goto failed

echo.
for /f "delims=" %%v in ('node -p "require('./package.json').version"') do set VER=%%v
echo DONE. Version %VER% is published.
echo Installed apps will download it automatically the next time they open.
set GH_TOKEN=
pause
exit /b 0

:failed
set GH_TOKEN=
echo.
echo PUBLISH FAILED. Read the message above, or ask the technical team.
pause
exit /b 1
