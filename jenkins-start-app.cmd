@echo off
setlocal

echo Starting Blog Website application...

if exist jenkins-app.log del /q jenkins-app.log

start "Blog Website" /B cmd /c "node app.js > jenkins-app.log 2>&1"

echo Waiting for application on port 5000...

for /L %%i in (1,1,30) do (
    netstat -ano | findstr /R /C:":5000 .*LISTENING" >nul

    if not errorlevel 1 goto application_ready

    timeout /t 1 /nobreak >nul
)

echo Application failed to start within 30 seconds.
echo Application logs:
type jenkins-app.log

exit /b 1

:application_ready

echo Application is running successfully on port 5000.

exit /b 0
