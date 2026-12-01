// Security regression (2026-11-28): POST /api/tests (save a test result) had
// no auth — anyone could save results for any userId (leaderboard, error book).
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
const http = require('http');
const express = require('express');

jest.mock('../utils/prisma', () => new Proxy({}, {
  get: () => new Proxy({}, { get: () => () => { throw new Error('DB must not be reached'); } }),
}));

let server; let base;
beforeAll((done) => {
  const app = express();
  app.use(express.json());
  app.use('/api/tests', require('./testRoutes'));
  server = app.listen(0, () => { base = `http://127.0.0.1:${server.address().port}`; done(); });
});
afterAll(() => new Promise((r) => server.close(r)));

function call(method, url, body) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : '';
    const req = http.request(base + url, { method, agent: false, headers: {
      'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } },
    (res) => { res.resume(); res.on('end', () => resolve(res.statusCode)); });
    req.on('error', reject);
    req.end(data);
  });
}

it('POST /api/tests rejects a request with no token', async () => {
  expect([401, 403]).toContain(await call('POST', '/api/tests', { userId: 7, score: 720 }));
});
it('GET /api/tests (everyone\'s results) rejects a request with no token', async () => {
  expect([401, 403]).toContain(await call('GET', '/api/tests'));
});
