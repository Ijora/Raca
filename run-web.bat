@echo off
chcp 65001 >nul
title Raca - веб-версия
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 goto NO_NODE

if not exist "node_modules\" (
    echo Зависимости не найдены, устанавливаем...
    call npm install
    if errorlevel 1 goto FAIL_INSTALL
)

echo.
echo ============================================================
echo  Сервер запускается: http://127.0.0.1:5173
echo  Браузер откроется сам через несколько секунд.
echo  Остановить: Ctrl+C или закрыть это окно.
echo ============================================================
echo.

start /b cmd /c "timeout /t 4 /nobreak >nul && start http://127.0.0.1:5173"
call npm run dev
pause
exit /b 0

:NO_NODE
echo [ОШИБКА] Node.js не установлен: https://nodejs.org/en/download
pause
exit /b 1

:FAIL_INSTALL
echo [ОШИБКА] npm install не прошёл.
pause
exit /b 1
