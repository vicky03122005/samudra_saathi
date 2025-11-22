@echo off
echo.
echo ========================================
echo   🔧 FIXING NPM EBUSY ERROR
echo ========================================
echo.
echo Step 1: Stopping all Node processes...
taskkill /f /im node.exe 2>nul
taskkill /f /im expo.exe 2>nul
taskkill /f /im npm.exe 2>nul
echo ✅ Processes stopped
echo.
echo Step 2: Waiting for file locks to release...
timeout /t 3 /nobreak >nul
echo ✅ Wait complete
echo.
echo Step 3: Removing node_modules folder...
if exist node_modules (
    rmdir /s /q node_modules
    echo ✅ node_modules removed
) else (
    echo ✅ node_modules already clean
)
echo.
echo Step 4: Clearing npm cache...
npm cache clean --force
echo ✅ Cache cleared
echo.
echo Step 5: Installing dependencies...
npm install
echo.
if %errorlevel% equ 0 (
    echo ✅ SUCCESS! Dependencies installed successfully
    echo.
    echo Your Samudra Saathi app is ready!
    echo Run: npx expo start
) else (
    echo ❌ Installation failed. Try the HTML version instead.
    echo Double-click: samudra-saathi.html
)
echo.
pause
