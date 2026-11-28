@echo off
echo ========================================================
echo   Starting CareSync & Asiri Health AI System
echo ========================================================
echo.

echo [1/2] Launching FastAPI Backend on http://localhost:8000 ...
start "CareSync Backend (FastAPI)" cmd /k "cd /d %~dp0backend && python run.py"

echo [2/2] Launching Frontend on http://localhost:3000 ...
start "CareSync Frontend (Vite + React)" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ========================================================
echo   Both services are launching in separate windows!
echo   Frontend : http://localhost:3000
echo   API Docs : http://localhost:8000/docs
echo ========================================================
pause
