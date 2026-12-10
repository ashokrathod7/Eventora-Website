@echo off
setlocal
cd /d "%~dp0"
title Eventora - Server

echo ==========================================
echo           EVENTORA - STARTING
echo ==========================================
echo.

REM ---- find Python ----
set "PY="
where py >nul 2>&1 && set "PY=py"
if not defined PY ( where python >nul 2>&1 && set "PY=python" )
if not defined PY (
    echo ERROR: Python is not installed.
    echo Install Python 3 from https://www.python.org/downloads/
    echo and tick "Add Python to PATH" during installation.
    pause
    exit /b 1
)

REM ---- (re)create virtual environment if missing or broken ----
if exist "venv\Scripts\python.exe" (
    "venv\Scripts\python.exe" -c "import sys" >nul 2>&1
    if errorlevel 1 rmdir /s /q "venv"
)
if not exist "venv\Scripts\python.exe" (
    echo [1/3] Creating virtual environment...
    %PY% -m venv venv
    if errorlevel 1 (
        echo ERROR: Could not create the virtual environment.
        pause
        exit /b 1
    )
)

REM ---- install packages only if something is missing ----
"venv\Scripts\python.exe" -c "import flask, dotenv" >nul 2>&1
if errorlevel 1 (
    echo [2/3] Installing required packages - internet needed only this first time...
    "venv\Scripts\python.exe" -m pip install --upgrade pip >nul 2>&1
    "venv\Scripts\python.exe" -m pip install -r requirements.txt
    if errorlevel 1 (
        echo.
        echo ERROR: Package installation failed. Please check your internet connection and run again.
        pause
        exit /b 1
    )
) else (
    echo [2/3] Packages already installed.
)

echo [3/3] Starting Eventora... browser will open automatically.
echo.
"venv\Scripts\python.exe" app.py

echo.
echo Eventora has stopped. If you see an error above, take a screenshot of it.
pause
endlocal
