#!/bin/bash
cd "$(dirname "$0")"

# G-AGENT 6をMacでできるだけ自動セットアップして起動します。
GUIDE="$PWD/docs/12_Nodejsインストール手順.html"
NODE_URL="https://nodejs.org/en/download"
AUTO_YES="0"
if [ "$1" = "--yes" ]; then
  AUTO_YES="1"
fi

find_node() {
  # Finderから起動した場合のPATH差分を吸収します。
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
  for candidate in "/opt/homebrew/bin/node" "/usr/local/bin/node" "/usr/bin/node"; do
    if [ -x "$candidate" ]; then
      echo "$candidate"
      return 0
    fi
  done
  return 1
}

node_is_ok() {
  NODE_BIN="$(find_node)"
  if [ -z "$NODE_BIN" ]; then
    return 1
  fi
  NODE_MAJOR="$($NODE_BIN -p "process.versions.node.split('.')[0]" 2>/dev/null)"
  if [ -n "$NODE_MAJOR" ] && [ "$NODE_MAJOR" -ge 18 ]; then
    return 0
  fi
  return 1
}

open_help() {
  echo ""
  echo "Node.jsの手動インストール手順を開きます。"
  if [ -f "$GUIDE" ]; then
    open "$GUIDE" 2>/dev/null
  fi
  open "$NODE_URL" 2>/dev/null
  echo "Node.js LTSを入れたあと、もう一度 install-and-run-mac.command を実行してください。"
}

echo ""
echo "============================================================"
echo " G-AGENT 6 自動セットアップ Mac"
echo "============================================================"
echo ""

if ! node_is_ok; then
  echo "Node.js 18以上が見つかりません。"
  if command -v brew >/dev/null 2>&1; then
    if [ "$AUTO_YES" = "1" ]; then
      INSTALL_OK="1"
    else
      read -p "HomebrewでNode.jsをインストールしますか？ [y/N] " ANSWER
      if [ "$ANSWER" = "y" ] || [ "$ANSWER" = "Y" ]; then
        INSTALL_OK="1"
      else
        INSTALL_OK="0"
      fi
    fi
    if [ "$INSTALL_OK" = "1" ]; then
      echo "Node.jsをインストールしています..."
      brew install node
    else
      open_help
      read -p "Enterキーで閉じます..." _
      exit 1
    fi
  else
    echo "Homebrewが見つからないため、自動インストールはできません。"
    open_help
    read -p "Enterキーで閉じます..." _
    exit 1
  fi
fi

if ! node_is_ok; then
  echo "Node.jsを確認できませんでした。ターミナルを開き直して、もう一度実行してください。"
  read -p "Enterキーで閉じます..." _
  exit 1
fi

NODE_BIN="$(find_node)"
echo "Node.js確認OK: $($NODE_BIN -v)"
echo "G-AGENT 6を起動します。"
echo "ブラウザが自動で開かない場合は、表示されるURLを開いてください。"
"$NODE_BIN" server.js
STATUS=$?
echo ""
echo "G-AGENT 6が終了しました。終了コード: $STATUS"
read -p "Enterキーで閉じます..." _
exit $STATUS
