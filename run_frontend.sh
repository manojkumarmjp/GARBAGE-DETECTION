#!/bin/bash

echo ""
echo "===================================="
echo "Garbage Detection - Frontend Setup"
echo "===================================="
echo ""

cd frontend

if [ ! -d "node_modules" ]; then
    echo "Installing npm dependencies..."
    npm install
else
    echo "Dependencies already installed"
fi

echo ""
echo "===================================="
echo "Frontend Setup Complete!"
echo "===================================="
echo ""
echo "Starting development server on http://localhost:3000"
echo "Press Ctrl+C to stop"
echo ""

npm start
