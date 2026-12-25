@echo off
echo Compiling Hide and Seek The Challenge...
echo.

if not exist bin mkdir bin

javac -cp "lib\*" -d bin src\model\*.java src\view\*.java src\presenter\*.java src\util\*.java src\Main.java

if %errorlevel% == 0 (
    echo.
    echo Compilation successful!
    echo.
    echo To run the game, use: run.bat
) else (
    echo.
    echo Compilation failed!
    pause
)

