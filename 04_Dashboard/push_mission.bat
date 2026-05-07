@echo off
chcp 65001 >nul
echo.
echo ========================================
echo   Push Mission to Firebase
echo   สน.ปทุมวัน C3I Dashboard
echo ========================================
echo.

cd /d "%~dp0"
python push_mission.py

echo.
pause
