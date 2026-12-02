@echo off
chcp 65001 >nul
title Raca - сборка .exe
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 goto NO_NODE

if not exist "node_modules\" (
    echo Зависимости не найдены, устанавливаем...
    call npm install
    if errorlevel 1 goto FAIL_INSTALL
)

echo.
echo Сборка .exe, 2-10 минут (первый раз скачивается Electron)...
echo.
call npm run electron:build:win
if errorlevel 1 goto FAIL_BUILD

echo.
echo ============================================================
echo  ГОТОВО. Файлы в папке release:
echo   - Raca Account Manager Setup *.exe  (установщик)
echo   - Raca Account Manager *.exe        (portable, без установки)
echo ============================================================
echo.
explorer release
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

:FAIL_BUILD
echo.
echo [ОШИБКА] Сборка не прошла, текст ошибки выше.
echo Частые причины: антивирус блокирует файлы в release, мало места на диске,
echo нет интернета (Electron скачивается при первой сборке).
echo.
pause
exit /b 1
