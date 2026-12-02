@echo off
chcp 65001 >nul
title Raca - окно программы
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 goto NO_NODE

if not exist "node_modules\" (
    echo Зависимости не найдены, устанавливаем...
    call npm install
    if errorlevel 1 goto FAIL_INSTALL
)

echo Запуск окна программы (Vite + Electron). Не закрывайте это окно.
call npm run electron:dev
exit /b 0

:NO_NODE
echo [ОШИБКА] Node.js не установлен: https://nodejs.org/en/download
pause
exit /b 1

:FAIL_INSTALL
echo [ОШИБКА] npm install не прошёл.
pause
exit /b 1
