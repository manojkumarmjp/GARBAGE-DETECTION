@echo off
echo.
echo ====================================
echo Garbage Detection - Backend Setup
echo ====================================
echo.

cd backend

if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)

echo Activating virtual environment...
call venv\Scripts\activate.bat

echo Installing dependencies...
pip install -r requirements.txt

echo.
echo ====================================
echo Backend Setup Complete!
echo ====================================
echo.
echo Starting Flask server on http://localhost:5000
echo Press Ctrl+C to stop
echo.

python app.py
