@echo off
echo.
echo ====================================
echo Garbage Detection - Frontend Setup
echo ====================================
echo.

cd frontend

if not exist node_modules (
    echo Installing npm dependencies...
    call npm install
) else (
    echo Dependencies already installed
)

echo.
echo ====================================
echo Frontend Setup Complete!
echo ====================================
echo.
echo Starting development server on http://localhost:3000
echo Press Ctrl+C to stop
echo.

call npm start
