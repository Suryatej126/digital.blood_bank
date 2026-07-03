@echo off
echo =================================================================
echo        LifeSync AI Blood Bank - Automated Setup and Launch
echo =================================================================
echo.

echo [1/3] Spinning up FastAPI Backend...
start cmd /k "echo Starting Backend Service... && cd backend && python -m venv venv && call .\venv\Scripts\activate && pip install -r requirements.txt && uvicorn app.main:app --reload --port 8001"

echo [2/3] Spinning up Vite React Frontend...
start cmd /k "echo Starting Frontend Service... && cd frontend && npm install && npm run dev"

echo [3/3] Opening application in browser...
timeout /t 5 >nul
start http://localhost:3000

echo.
echo Launching finished! Keep the command prompt windows running.
echo API Docs: http://localhost:8001/docs
echo Web Portal: http://localhost:3000
echo.
pause
