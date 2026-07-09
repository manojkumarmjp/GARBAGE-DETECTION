#!/bin/bash

echo ""
echo "===================================="
echo "Garbage Detection - Backend Setup"
echo "===================================="
echo ""

cd backend

if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

echo "Activating virtual environment..."
source venv/bin/activate

echo "Installing dependencies..."
pip install -r requirements.txt

echo ""
echo "===================================="
echo "Backend Setup Complete!"
echo "===================================="
echo ""
echo "Starting Flask server on http://localhost:5000"
echo "Press Ctrl+C to stop"
echo ""

python app.py
