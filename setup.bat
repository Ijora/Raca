@echo off
chcp 65001 >nul
title Raca - установка
cd /d "%~dp0"

echo.
echo ============================================================
echo            RACA ACCOUNT MANAGER - УСТАНОВКА
echo ============================================================
echo.

echo [1/3] Проверка Node.js...
where node >nul 2>nul
if errorlevel 1 goto NO_NODE
node --version
echo [OK] Node.js найден
echo.

echo [2/3] Установка зависимостей, 1-3 минуты...
call npm install
if errorlevel 1 goto FAIL_INSTALL
echo [OK] Зависимости установлены
echo.

echo [3/3] Проверка сборки...
call npm run build
if errorlevel 1 goto FAIL_BUILD
echo [OK] Сборка прошла
echo.
echo ============================================================
echo  ГОТОВО. Дальше: run-app.bat - окно программы,
echo  run-web.bat - версия в браузере, build-exe.bat - .exe файл
echo ============================================================
echo.
pause
exit /b 0

:NO_NODE
echo.
echo [ОШИБКА] Node.js не установлен.
echo Скачайте версию LTS: https://nodejs.org/en/download
echo После установки закройте это окно и запустите setup.bat снова.
echo.
pause
exit /b 1

:FAIL_INSTALL
echo.
echo [ОШИБКА] npm install не прошёл. Проверьте интернет и запустите снова.
echo Если не помогло: удалите папку node_modules и повторите.
echo.
pause
exit /b 1

:FAIL_BUILD
echo.
echo [ОШИБКА] Сборка не прошла, текст ошибки выше.
echo.
pause
exit /b 1
