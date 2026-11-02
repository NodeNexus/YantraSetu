const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const server = require('../server.js');

let port;
before(() => new Promise((ready) => server.listen(0, '127.0.0.1', () => { port = server.address().port; ready(); })));
after(() => server.close());

/** http.get sends the path exactly as written. fetch() would tidy up ../ before sending it. */
const get = (path) => new Promise((resolve, reject) => {
  http.get({ port, path, agent: false }, (res) => {
    const parts = [];
    res.on('data', (part) => parts.push(part)).on('end', () => resolve({ status: res.statusCode, type: res.headers['content-type'], body: Buffer.concat(parts) }));
  }).on('error', reject);
});

const files = {
  '/': 'text/html', '/how-it-works': 'text/html', '/live-demo': 'text/html', '/feasibility': 'text/html', '/team': 'text/html',
  '/team?from=mail': 'text/html', '/assets/css/style.css': 'text/css', '/assets/js/workbench.js': 'application/javascript',
  '/assets/images/dashboard_prototype.png': 'image/png', '/assets/docs/pitch_deck.pdf': 'application/pdf', '/assets/docs/idea_lab_report.pdf': 'application/pdf',
};
for (const [path, type] of Object.entries(files)) {
  test(`serves ${path}`, async () => {
    const response = await get(path);
    assert.equal(response.status, 200);
    assert.ok(response.type.startsWith(type));
    assert.ok(response.body.length > 0);
  });
}

for (const path of ['/../server.js', '/../package.json', '/%2e%2e/server.js', '/..%2fserver.js', '/..%5cserver.js', '/..\\server.js', '/assets/../../server.js', '/../public-secret/x.txt', '/%00', '/%E0%A4%A', '/nothing', '/assets']) {
  test(`refuses ${path}`, async () => {
    const response = await get(path);
    assert.equal(response.status, 404);
    assert.ok(!response.body.includes('createServer'));
  });
}

test('telemetry says that it is simulated', async () => {
  const data = JSON.parse((await get('/api/telemetry')).body);
  assert.equal(data.simulated, true);
  assert.ok(data.modalities.thermal.mean_temperature_c > 30);
});

test('health check answers', async () => {
  assert.equal(JSON.parse((await get('/api/health')).body).status, 'healthy');
});
