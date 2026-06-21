#!/bin/bash
cd "$(dirname "$0")"

GUIDE="$PWD/docs/12_Nodejsインストール手順.html"
NODE_URL="https://nodejs.org/en/download"

show_node_help() {
  echo ""
  echo "============================================================"
  echo " Node.js が見つからない、またはバージョンが古いです。"
  echo " このキットを起動するには Node.js 18以上が必要です。"
  echo " いまからインストール手順と公式ダウンロードページを開きます。"
  echo "============================================================"
  echo ""
  if [ -f "$GUIDE" ]; then
    open "$GUIDE" 2>/dev/null
  fi
  open "$NODE_URL" 2>/dev/null
  echo "Node.js LTS版をインストールした後、もう一度 start-mac.command を実行してください。"
  echo ""
}

find_node() {
  # Finderから .command を起動すると、通常のTerminalとPATHが違う場合があります。
  # Homebrew / 公式pkg / nvm の代表的な場所を順に探します。
  if command -v node >/dev/null 2>&1; then
    command -v node
    return 0
  fi

  if [ -s "$HOME/.nvm/nvm.sh" ]; then
    . "$HOME/.nvm/nvm.sh" >/dev/null 2>&1
    if command -v node >/dev/null 2>&1; then
      command -v node
      return 0
    fi
  fi

  for candidate in \
    "/opt/homebrew/bin/node" \
    "/usr/local/bin/node" \
    "/usr/bin/node"; do
    if [ -x "$candidate" ]; then
      echo "$candidate"
      return 0
    fi
  done
  return 1
}

NODE_BIN="$(find_node)"
if [ -z "$NODE_BIN" ]; then
  show_node_help
  read -p "Enterキーで閉じます..." _
  exit 1
fi

NODE_MAJOR="$($NODE_BIN -p "process.versions.node.split('.')[0]" 2>/dev/null)"
if [ -z "$NODE_MAJOR" ] || [ "$NODE_MAJOR" -lt 18 ]; then
  echo "現在のNode.jsバージョン: $($NODE_BIN -v 2>/dev/null)"
  show_node_help
  read -p "Enterキーで閉じます..." _
  exit 1
fi

echo "Node.js確認OK: $($NODE_BIN -v)"
echo "使用Node: $NODE_BIN"
echo "G-AGENT 6 Ver.1.0を起動します..."
echo "ブラウザが自動で開かない場合は、ターミナルに表示されるURLを開いてください。"
"$NODE_BIN" server.js
STATUS=$?
echo ""
echo "G-AGENT 6が終了しました。終了コード: $STATUS"
read -p "Enterキーで閉じます..." _
exit $STATUS
