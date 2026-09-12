@echo off
cd /d "%~dp0"
set GIT_ASKPASS=
set SSH_ASKPASS=
set GIT_TERMINAL_PROMPT=1
set GCM_INTERACTIVE=true
echo Pushing portfolio to GitHub...
echo A GitHub sign-in should open in your browser. Approve as sokorobuefugeni-sys.
echo.
git push -u origin main
echo.
echo If it succeeded, the site goes live in ~1 min at:
echo https://sokorobuefugeni-sys.github.io/portfolio/
pause
