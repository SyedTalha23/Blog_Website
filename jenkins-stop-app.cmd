@echo off
setlocal

echo Checking for application on port 5000...

set "APP_FOUND="

for /f "tokens=5" %%P in ('netstat -ano ^| findstr /R /C:":5000 .*LISTENING"') do (
    if not defined APP_FOUND (
        set "APP_FOUND=1"
        echo Stopping process %%P...
        taskkill /PID %%P /T /F
    )
)

if not defined APP_FOUND (
    echo No application is currently running on port 5000.
)

echo Application stop operation completed.

exit /b 0