#!/bin/bash
# Robust startup script for Aura Hospital OS

# Ensure we are in the script's direc# Start Python Server (Python 3)
echo "Starting Aura Hospital OS Server..."
echo "-----------------------------------"
echo "Server running at: http://localhost:8090"
echo "Press Ctrl+C to stop."
echo "-----------------------------------"

# Open Browser (Mac)
(sleep 2 && open "http://localhost:8090/home.html") &

# Start Python server
# Handle both python3 (Mac) and python (Windows/Linux)
if command -v python3 &> /dev/null; then
    python3 -m http.server 8090
else
    python -m http.server 8090
fi
