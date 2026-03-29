@echo off
setlocal EnableExtensions
cd /d "%~dp0"

if not exist "backend\node_modules\" (
  echo [run] Installing backend dependencies...
  pushd backend
  call npm install
  if errorlevel 1 (
    echo [run] npm install failed.
    pause
    exit /b 1
  )
  popd
)

echo [run] Starting backend ^(API + static frontend on port 3000^)...
start "log-viewer-backend" /D "%~dp0backend" cmd /k npm start

timeout /t 2 /nobreak >nul

start "" "http://localhost:3000/api-docs"
start "" "http://localhost:3000/"

echo.
echo OpenAPI UI: http://localhost:3000/api-docs
echo Frontend:   http://localhost:3000/
echo Backend window title: log-viewer-backend
echo.
endlocal
