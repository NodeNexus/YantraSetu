const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

// The readings are simulated. No motor is connected to this website.
function getMockTelemetry() {
  const now = new Date();
  const baseTemp = 42.5;
  const tempJitter = (Math.random() * 4 - 2).toFixed(1);
  const currentTemp = (parseFloat(baseTemp) + parseFloat(tempJitter)).toFixed(1);

  const vibRms = (0.28 + Math.random() * 0.12).toFixed(3);
  const soundDb = (68 + Math.random() * 6).toFixed(1);
  const acousticAnomalyScore = (0.02 + Math.random() * 0.05).toFixed(3);

  return {
    simulated: true,
    timestamp: now.toISOString(),
    machine_id: 'MTR-IND-04',
    machine_type: 'Three-Phase Induction Motor (5 HP, 1440 RPM)',
    operational_status: 'Healthy / Normal Operation',
    modalities: {
      thermal: {
        sensor: 'Melexis MLX90640 (32x24 IR Array)',
        mean_temperature_c: parseFloat(currentTemp),
        max_hotspot_c: (parseFloat(currentTemp) + 7.8).toFixed(1),
        threshold_c: 75.0,
        status: parseFloat(currentTemp) > 65.0 ? 'WARNING' : 'NORMAL'
      },
      vibration: {
        sensor: '20 kHz Contact Accelerometer (Drive End Bearing)',
        rms_g: parseFloat(vibRms),
        kurtosis: (2.90 + Math.random() * 0.25).toFixed(2),
        baseline_rms_g: 0.35,
        status: parseFloat(vibRms) > 0.6 ? 'WARNING' : 'NORMAL'
      },
      acoustic: {
        sensor: 'Directional MEMS Microphone (16 kHz)',
        sound_level_db: parseFloat(soundDb),
        anomaly_probability: parseFloat(acousticAnomalyScore),
        status: parseFloat(acousticAnomalyScore) > 0.4 ? 'WARNING' : 'NORMAL'
      }
    },
    confidence_gate: {
      gate_passed: true,
      confidence_level: 'HIGH (96.4%)',
      suppressed_false_alarms: 14
    }
  };
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon'
};

const NOT_FOUND_PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Page not found - YantraSetu</title>
  <link rel="stylesheet" href="/assets/css/style.css">
</head>
<body style="display:flex; align-items:center; justify-content:center; height:100vh; text-align:center;">
  <div>
    <h1 style="font-size:3rem; margin-bottom:12px;">Page not found</h1>
    <a href="/" class="btn btn-primary">Go to the YantraSetu home page</a>
  </div>
</body>
</html>`;

/** Turn a URL path into a file inside public/, or null. It decodes first, so %2e%2e cannot slip through. */
function findPublicFile(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  const file = path.resolve(PUBLIC_DIR, '.' + path.sep + (decoded === '/' ? 'index.html' : decoded));
  if (decoded.includes('\0') || !file.startsWith(PUBLIC_DIR + path.sep)) return null;
  return path.extname(file) ? file : `${file}.html`; // /team is served from team.html
}

function send(res, status, type, body) {
  res.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff' });
  res.end(body);
}

const sendJson = (res, data) => send(res, 200, MIME_TYPES['.json'], JSON.stringify(data));

const server = http.createServer((req, res) => {
  const urlPath = req.url.split('?')[0];

  if (urlPath === '/api/health') {
    sendJson(res, { status: 'healthy', service: 'YantraSetu', uptime_seconds: Math.floor(process.uptime()), timestamp: new Date().toISOString() });
    return;
  }
  if (urlPath === '/api/telemetry') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    sendJson(res, getMockTelemetry());
    return;
  }

  const file = findPublicFile(urlPath);
  if (!file) {
    send(res, 404, MIME_TYPES['.html'], NOT_FOUND_PAGE);
    return;
  }
  fs.readFile(file, (error, content) => {
    if (error) send(res, 404, MIME_TYPES['.html'], NOT_FOUND_PAGE);
    else send(res, 200, MIME_TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', content);
  });
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`YantraSetu is running on http://localhost:${PORT}`));
}

module.exports = server;
