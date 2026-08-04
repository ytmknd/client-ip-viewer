# Cloud Run Client IP Viewer

Google Cloud Run で動作する、アクセス元クライアントIPを表示するシンプルなWebアプリです。

## ファイル構成

- `server.js`: Webアプリ本体
- `Dockerfile`: Cloud Run デプロイ用コンテナ設定

## ローカル実行

```bash
node server.js
```

ブラウザで以下にアクセス:

- `http://localhost:8080/` (HTML表示)
- `http://localhost:8080/api/ip` (JSON表示)

## Cloud Run にデプロイ

事前に `gcloud auth login` とプロジェクト・リージョン設定を済ませてください。

```bash
gcloud config set project YOUR_PROJECT_ID
gcloud config set run/region YOUR_REGION
gcloud run deploy client-ip-viewer \
  --source . \
  --allow-unauthenticated
```

デプロイ後、表示されたURLにアクセスするとIPアドレスが表示されます。

## 実装メモ

Cloud Run 配下ではロードバランサ経由になるため、IP判定は以下の優先順位です。

1. `X-Forwarded-For`
2. `X-Real-IP`
3. `req.socket.remoteAddress`
