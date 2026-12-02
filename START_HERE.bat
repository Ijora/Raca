@echo off
chcp 65001 >nul
title Raca - главное меню
cd /d "%~dp0"

:MENU
cls
echo.
echo ============================================================
echo            RACA ACCOUNT MANAGER - ГЛАВНОЕ МЕНЮ
echo ============================================================
echo.
echo  [1] Установить зависимости - первый запуск
echo  [2] Запустить окно программы
echo  [3] Запустить в браузере
echo  [4] Собрать .exe
echo  [5] Открыть README
echo  [6] Выход
echo.
set "choice="
set /p "choice=Введите номер 1-6: "

if "%choice%"=="1" call setup.bat & goto MENU
if "%choice%"=="2" call run-app.bat & goto MENU
if "%choice%"=="3" call run-web.bat & goto MENU
if "%choice%"=="4" call build-exe.bat & goto MENU
if "%choice%"=="5" start "" README.md & goto MENU
if "%choice%"=="6" exit /b 0

echo.
echo Неверный выбор.
pause
goto MENU
