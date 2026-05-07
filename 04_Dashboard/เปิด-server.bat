@echo off
title C3I Dashboard Server - สน.ปทุมวัน
echo ============================================
echo   C3I Dashboard Local Server
echo   สน.ปทุมวัน - ศูนย์ปฏิบัติการ
echo ============================================
echo.

:: หา IP address ของเครื่องนี้
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do (
    set IP=%%a
    goto :found
)
:found
set IP=%IP: =%

echo กำลังเปิด server...
echo.
echo ===== เข้าใช้งานได้ที่ =====
echo   เครื่องนี้   : http://localhost:8080
echo   เครื่องอื่น  : http://%IP%:8080
echo ============================
echo.
echo (กด Ctrl+C เพื่อปิด server)
echo.

:: ลอง Python ก่อน
python -m http.server 8080 2>/dev/null
if errorlevel 1 (
    :: ถ้าไม่มี Python ลอง Python3
    python3 -m http.server 8080 2>/dev/null
    if errorlevel 1 (
        echo ไม่พบ Python กรุณาติดตั้ง Python จาก python.org
        pause
    )
)
