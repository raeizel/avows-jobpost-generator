@echo off
REM Menjalankan aplikasi langsung dari folder ini (untuk uji cepat setelah mengedit index.html).
cd /d "%~dp0"
call npx electron .
