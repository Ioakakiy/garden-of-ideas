@echo off
echo.
echo   🌱 Сад идей — запуск...
echo.

set DB_PATH=%~dp0data\garden.db

echo   [1/2] Запуск сервера на порту 5151...
cd /d "%~dp0"
start /B npx tsx server/index.ts

timeout /t 3 /nobreak >nul

echo   [2/2] Готово!
echo.
echo   Откройте в браузере: http://localhost:5151
echo.
echo   Горячие клавиши:
echo     Space    — посадить новую идею
echo     Ctrl+Enter — сохранить в модальном окне
echo.
pause
