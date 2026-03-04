// Simple CORS proxy for PumpFun API
const http = require('http');
const https = require('https');
const url = require('url');

const PORT = 8877;
const TARGET = 'https://frontend-api-v3.pump.fun';

http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const targetUrl = TARGET + req.url;

  https.get(targetUrl, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    });
    proxyRes.pipe(res);
  }).on('error', (err) => {
    res.writeHead(502);
    res.end(JSON.stringify({ error: err.message }));
  });

}).listen(PORT, () => {
  console.log(`PumpFun CORS proxy running on http://localhost:${PORT}`);
  console.log(`Proxying to ${TARGET}`);
});
