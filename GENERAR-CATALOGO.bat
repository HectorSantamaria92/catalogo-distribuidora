@echo off
cd /d "%~dp0"
node generar-catalogo.js
node generar-web.js
echo.
pause
