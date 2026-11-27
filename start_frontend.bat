@echo off
echo ====================================================
echo Starting TalentAI Frontend (React + Vite)
echo ====================================================

cd /d "%~dp0frontend"

if not exist node_modules (
    echo Installing NPM packages...
    call npm install
)

echo Starting Vite React Dev Server at http://localhost:3000/
call npm run dev
pause
