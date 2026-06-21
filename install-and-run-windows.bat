@echo off
setlocal
cd /d %~dp0

REM G-AGENT 6をWindowsでできるだけ自動セットアップして起動します。
set GUIDE=%~dp0docs\12_Nodejsインストール手順.html
set EASY_GUIDE=%~dp0docs\Windows_Nodejs_かんたん導入.md
set NODE_URL=https://nodejs.org/en/download
set AUTO_YES=0
if "%~1"=="--yes" set AUTO_YES=1

echo.
echo ============================================================
echo  G-AGENT 6 自動セットアップ Windows
echo ============================================================
echo.

call :CHECK_NODE
if "%NODE_OK%"=="1" goto RUN_APP

echo Node.js 18以上が見つかりません。
echo.

where winget >nul 2>nul
if errorlevel 1 goto NO_WINGET

if "%AUTO_YES%"=="1" goto INSTALL_NODE

echo Node.js LTSをwingetでインストールできます。
echo 実行するコマンド:
echo winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements
echo.
choice /C YN /M "Node.jsをインストールしますか"
if errorlevel 2 goto OPEN_HELP

:INSTALL_NODE
echo.
echo Node.js LTSをインストールしています...
winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements
if errorlevel 1 goto OPEN_HELP

echo.
echo Node.jsのインストール後、PATH反映のため新しいプロセスで確認します。
call :CHECK_NODE
if "%NODE_OK%"=="1" goto RUN_APP

echo Node.jsをインストールしましたが、この画面ではまだ認識できません。
echo いったん閉じて、もう一度 install-and-run-windows.bat を実行してください。
pause
exit /b 1

:NO_WINGET
echo wingetが見つかりません。自動インストールはできません。
goto OPEN_HELP

:OPEN_HELP
echo.
echo Node.jsの手動インストール手順を開きます。
if exist "%GUIDE%" start "" "%GUIDE%"
if exist "%EASY_GUIDE%" start "" "%EASY_GUIDE%"
start "" "%NODE_URL%"
echo Node.js LTSを入れたあと、もう一度このファイルを実行してください。
pause
exit /b 1

:RUN_APP
echo.
echo Node.js確認OK:
node -v
echo G-AGENT 6を起動します。
echo ブラウザが自動で開かない場合は、表示されるURLを開いてください。
node server.js
pause
exit /b 0

:CHECK_NODE
set NODE_OK=0
where node >nul 2>nul
if errorlevel 1 exit /b 0
for /f "tokens=* delims=" %%v in ('node -p "process.versions.node.split('.')[0]"') do set NODE_MAJOR=%%v
if "%NODE_MAJOR%"=="" exit /b 0
if %NODE_MAJOR% GEQ 18 set NODE_OK=1
exit /b 0
