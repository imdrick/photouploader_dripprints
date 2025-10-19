@echo off
REM DripPrints Local Setup Script for Windows
REM Run this to setup the project for local development

echo 🚀 Setting up DripPrints Photo Uploader...
echo.

REM Check Node.js
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ first.
    pause
    exit /b 1
)

echo ✅ Node.js found
node --version

REM Check PostgreSQL
where psql >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ PostgreSQL is not installed. Please install PostgreSQL 15+ first.
    pause
    exit /b 1
)

echo ✅ PostgreSQL found
echo.

REM Setup Backend
echo 📦 Setting up backend...
cd backend

if not exist "node_modules" (
    echo Installing backend dependencies...
    call npm install
) else (
    echo Backend dependencies already installed
)

echo.
echo 🗄️ Setting up database...
echo Please ensure PostgreSQL is running and you have access.
echo.
echo You may need to manually:
echo 1. Create database: createdb dripprints -U postgres
echo 2. Run schema: psql -U postgres -d dripprints -f database\schema.sql
echo.

cd ..

REM Setup Frontend
echo.
echo 📦 Setting up frontend...
cd frontend

if not exist "node_modules" (
    echo Installing frontend dependencies...
    call npm install
) else (
    echo Frontend dependencies already installed
)

cd ..

echo.
echo ✅ Setup complete!
echo.
echo 📝 Next steps:
echo.
echo 1. Ensure PostgreSQL is running
echo 2. Create database and run schema (see instructions above)
echo.
echo 3. Start the backend (Terminal 1):
echo    cd backend
echo    npm run dev
echo.
echo 4. Start the frontend (Terminal 2):
echo    cd frontend
echo    npm start
echo.
echo 5. Open your browser to:
echo    http://localhost:3000
echo.
echo 📚 Read START_HERE.md for more information
echo.
echo 🎉 Happy coding!
echo.
pause

