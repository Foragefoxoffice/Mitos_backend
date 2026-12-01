// HTTP regression test (2026-11-27): paid test-series tests are only served /
// accepted for owners, free packages, Daily Challenge or the free first test.
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
process.env.RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_dummy';
process.env.RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'dummy';
const http = require('http');
const express = require('express');
const jwt = require('jsonwebtoken');

const mockPAID = { price: 499, isDailyChallenge: false };
const mockTESTS = {
  70: { id: 70, packageId: 7, package: mockPAID },
  71: { id: 71, packageId: 7, package: mockPAID },
};

jest.mock('../utils/prisma', () => ({
  user: { findUnique: jest.fn(async () => ({ activeSessionId: null, role: 'user' })) },
  testseriestest: {
    findUnique: jest.fn(async ({ where, include }) => {
      const t = mockTESTS[where.id];
      if (!t) return null;
      // getTestForPlay's own query (with include) — return a playable shape
      if (include) return { ...t, name: 'T', duration: 60, totalQuestions: 0, subjectConfigs: [], package: { id: 7, title: 'P' }, questions: [] };
      return t;
    }),
    findFirst: jest.fn(async () => ({ id: 70 })),
  },
  testseriespurchase: { findFirst: jest.fn(async () => null) },
  testseriesbundlepurchase: { findFirst: jest.fn(async () => null) },
  testseriesresult: { upsert: jest.fn(async () => ({ ok: true })) },
}));

let server; let base;
beforeAll((done) => {
  const app = express();
  app.use(express.json());
  app.use('/api/test-series', require('./testSeriesRoutes'));
  server = app.listen(0, () => { base = `http://127.0.0.1:${server.address().port}`; done(); });
});
afterAll(() => new Promise((r) => server.close(r)));

const token = jwt.sign({ id: 5, role: 'user' }, process.env.JWT_SECRET);
function call(method, path, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : '';
    const req = http.request(base + path, { method, agent: false, headers: {
      'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload), Authorization: `Bearer ${token}`,
    } }, (res) => {
      let data = ''; res.on('data', (c) => { data += c; });
      res.on('end', () => resolve({ status: res.statusCode, body: data ? JSON.parse(data) : null }));
    });
    req.on('error', reject); req.end(payload);
  });
}

it('locks test 2 of a paid package (and says which package)', async () => {
  const r = await call('GET', '/api/test-series/user/tests/71/play');
  expect(r.status).toBe(403);
  expect(r.body.code).toBe('TEST_LOCKED');
  expect(r.body.packageId).toBe(7);
});

it('serves the free first test', async () => {
  const r = await call('GET', '/api/test-series/user/tests/70/play');
  expect(r.status).toBe(200);
});

it('refuses to save a result for a locked test', async () => {
  const r = await call('POST', '/api/test-series/results', { testId: 71, score: 0, userAnswers: {} });
  expect(r.status).toBe(403);
});

it('refuses reattempt on a locked test', async () => {
  const r = await call('PATCH', '/api/test-series/results/71/reattempt', { userAnswers: {} });
  expect(r.status).toBe(403);
});

it('returns 404 (not 500) for a non-numeric test id', async () => {
  const r = await call('GET', '/api/test-series/user/tests/abc/play');
  expect(r.status).toBe(404);
});
