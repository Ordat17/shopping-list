@echo off
cd /d "%~dp0"
echo פותח שרת מקומי בכתובת http://localhost:8000
echo לעצירה, לחצו Ctrl+C.
py -m http.server 8000
echo.
echo השרת נעצר או לא הצליח לפעול.
pause