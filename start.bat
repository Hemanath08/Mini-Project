
### `start.bat` (For Windows)
```batch
@echo off
echo ========================================
echo Starting Web Vulnerability Scanner
echo ========================================
echo.

echo [1/2] Starting Backend Server...
cd backend
start cmd /k "node server.js"
cd ..

echo [2/2] Opening Frontend in Browser...
start frontend\index.html

echo.
echo ========================================
echo Application is starting...
echo Backend: http://localhost:3000
echo Frontend: Open frontend/index.html
echo ========================================
echo.
echo Login Credentials:
echo   Username: admin      Password: admin123
echo   Username: scanner    Password: scan123
echo.
pause