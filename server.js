const http = require("http");

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeIp(value) {
  if (!value) {
    return "unknown";
  }

  let ip = String(value).trim();

  if (ip.includes(",")) {
    ip = ip.split(",")[0].trim();
  }

  if (ip.startsWith("::ffff:")) {
    ip = ip.slice(7);
  }

  return ip;
}

function getClientIp(req) {
  const forwardedFor = req.headers["x-forwarded-for"];
  const realIp = req.headers["x-real-ip"];
  const remoteAddress = req.socket && req.socket.remoteAddress;

  return normalizeIp(forwardedFor || realIp || remoteAddress);
}

const server = http.createServer((req, res) => {
  const clientIp = getClientIp(req);

  if (req.url === "/api/ip") {
    const payload = JSON.stringify({ ip: clientIp });
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Length": Buffer.byteLength(payload)
    });
    res.end(payload);
    return;
  }

  const body = `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>Client IP Viewer</title>
    <style>
      :root {
        color-scheme: light;
        --bg-a: #f8fff5;
        --bg-b: #dff4e6;
        --fg: #1c2a22;
        --card: #ffffffd9;
        --accent: #0f8a5f;
      }
      body {
        margin: 0;
        min-height: 100svh;
        display: grid;
        place-items: center;
        font-family: "Avenir Next", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif;
        background: radial-gradient(circle at 20% 10%, var(--bg-b), var(--bg-a) 60%);
        color: var(--fg);
      }
      .card {
        width: min(92vw, 640px);
        background: var(--card);
        border: 1px solid #b9dbc8;
        border-radius: 16px;
        box-shadow: 0 10px 25px #2e5f481f;
        padding: 28px;
      }
      h1 {
        margin: 0 0 14px;
        font-size: clamp(1.2rem, 2.2vw, 1.8rem);
      }
      .ip {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: clamp(1.1rem, 3.6vw, 2rem);
        color: var(--accent);
        padding: 12px 14px;
        border-radius: 10px;
        background: #effaf4;
        border: 1px dashed #9ad0b5;
      }
      p {
        margin: 14px 0 0;
        opacity: 0.88;
      }
      code {
        background: #ecf5ef;
        padding: 2px 6px;
        border-radius: 6px;
      }
    </style>
  </head>
  <body>
    <main class="card">
      <h1>あなたのクライアントIPアドレス</h1>
      <div class="ip">${escapeHtml(clientIp)}</div>
      <p>JSON形式は <code>/api/ip</code> で取得できます。</p>
    </main>
  </body>
</html>`;

  res.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
});

const port = Number(process.env.PORT) || 8080;
server.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
