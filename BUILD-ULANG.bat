@echo off
REM ============================================================
REM  Build ulang aplikasi "Avows Job Post Generator"
REM  Klik dua kali file ini. Hasilnya ada di folder "dist".
REM  Butuh: Node.js terpasang + internet (hanya saat build).
REM ============================================================
cd /d "%~dp0"
echo [1/3] Memasang perlengkapan build...
call npm install
if errorlevel 1 goto gagal
echo [2/3] Menyiapkan Electron...
call node node_modules\electron\install.js
echo [3/3] Membuat installer...
call npm run dist
if errorlevel 1 goto gagal
echo.
echo SELESAI. Installer ada di folder "dist".
start "" "%~dp0dist"
pause
exit /b 0
:gagal
echo.
echo BUILD GAGAL. Lihat pesan di atas.
pause
exit /b 1
