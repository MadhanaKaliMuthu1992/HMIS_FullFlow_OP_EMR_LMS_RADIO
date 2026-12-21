@echo off
setlocal
cd /d "%~dp0"

echo ============================================
echo   HMIS Playwright TypeScript Framework
echo   OP Registration
echo ============================================
echo.

if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 goto error
)

echo Installing/validating Chromium...
call npx playwright install chromium
if errorlevel 1 goto error

echo.
echo Running OP Registration...
call npm run test:registration

echo.
echo ============================================
echo Test execution completed.
echo ============================================
pause
exit /b 0

:error
echo.
echo ERROR: Setup or test execution failed.
pause
exit /b 1
