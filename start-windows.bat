@echo off
cd /d %~dp0
set GUIDE=%~dp0docs\12_Nodejsインストール手順.html
set NODE_URL=https://nodejs.org/en/download

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo ============================================================
  echo  Node.js が見つかりません。
  echo  このキットを起動するには Node.js 18以上が必要です。
  echo  いまからインストール手順と公式ダウンロードページを開きます。
  echo ============================================================
  echo.
  if exist "%GUIDE%" start "" "%GUIDE%"
  start "" "%NODE_URL%"
  echo Node.js LTS版をインストールした後、もう一度 start-windows.bat を実行してください。
  echo.
  pause
  exit /b 1
)

for /f "tokens=* delims=" %%v in ('node -p "process.versions.node.split('.')[0]"') do set NODE_MAJOR=%%v
if "%NODE_MAJOR%"=="" goto OLDNODE
if %NODE_MAJOR% LSS 18 goto OLDNODE

echo Node.js確認OK:
node -v
echo G-AGENT 6 Ver.1.0を起動します...
echo ブラウザが自動で開かない場合は、ターミナルに表示されるURLを開いてください。
node server.js
pause
exit /b 0

:OLDNODE
echo.
echo ============================================================
echo  Node.js のバージョンが古い可能性があります。
echo  このキットを起動するには Node.js 18以上が必要です。
echo ============================================================
echo.
node -v
if exist "%GUIDE%" start "" "%GUIDE%"
start "" "%NODE_URL%"
pause
exit /b 1
