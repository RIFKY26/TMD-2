@echo off
echo Running Hide and Seek The Challenge...
echo.

if not exist bin (
    echo Error: bin folder not found. Please compile first using compile.bat
    echo.
    pause
    exit
)

java -cp "bin;lib\*" Main

if %errorlevel% neq 0 (
    echo.
    echo Error running game!
    echo Make sure you have compiled the project first using compile.bat
    echo.
)

pause

