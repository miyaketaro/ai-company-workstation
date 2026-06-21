# Windows Node.js かんたん導入

## 必要なもの

- Windows 10 / 11
- Microsoft Edge または Google Chrome
- インターネット接続
- Node.js 18以上

## いちばん簡単な方法

ZIPを解凍したフォルダで、以下をダブルクリックします。

```text
install-and-run-windows.bat
```

Node.jsが入っていれば、そのままG-AGENT 6が起動します。

Node.jsが入っていない場合、Windowsの `winget` が使える環境ではNode.js LTSのインストールを案内します。

## AIに任せる場合

AIエージェントにZIPを渡す場合は、以下を実行してもらってください。

```bat
install-and-run-windows.bat --yes
```

## うまくいかない場合

会社PC、管理者権限なし、winget未導入の環境では自動インストールできない場合があります。
その場合は、公式サイトからNode.js LTSをインストールしてください。

https://nodejs.org/en/download

インストール後、もう一度 `install-and-run-windows.bat` を実行してください。
