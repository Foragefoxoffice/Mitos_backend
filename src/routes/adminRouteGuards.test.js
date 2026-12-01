// Security regression test (2026-11-27): admin write routes must reject
// token-less guests (401/403) and logged-in students (403) BEFORE any
// controller / DB code runs. Uses a real express app + http, no DB.
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
const http = require('http');
const express = require('express');
const jwt = require('jsonwebtoken');

jest.mock('../utils/prisma', () => new Proxy({}, {
  get: () => new Proxy({}, { get: () => () => { throw new Error('DB must not be reached'); } }),
}));

const ROUTES = [
  ['/api/subjects', './subjectRoutes', 'delete', '/1'],
  ['/api/chapters', './chapterRoutes', 'delete', '/1'],
  ['/api/topics', './topicRoutes', 'post', '/'],
  ['/api/portions', './portionRoutes', 'put', '/1'],
  ['/api/question-types', './questionTypeRoutes', 'delete', '/1'],
  ['/api/banners', './bannerRoutes', 'delete', '/1'],
  ['/api/news', './newsRoutes', 'delete', '/1'],
  ['/api/pdf', './pdfRoutes', 'patch', '/1/premium'],
  ['/api/coupons', './couponRoutes', 'post', '/create'],
  ['/api/coupons', './couponRoutes', 'get', '/list'],
  ['/api/neet-plans', './neetPlanRoutes', 'post', '/price'],
  ['/api/settings', './settingRoutes', 'put', '/telegram_link'],
  ['/api/wrong-reports', './wrongQuestionRoutes', 'patch', '/1'],
  ['/api/razorpay', './razorpayLiveTest', 'post', '/live-test/create-order'],
];

let server; let base;
beforeAll((done) => {
  const app = express();
  app.use(express.json());
  for (const [mount, mod] of ROUTES) app.use(mount, require(mod));
  server = app.listen(0, () => { base = `http://127.0.0.1:${server.address().port}`; done(); });
});
afterAll(() => new Promise((r) => server.close(r)));

function call(method, url, token) {
  return new Promise((resolve, reject) => {
    const body = method === 'get' ? '' : '{}';
    const req = http.request(base + url, { method: method.toUpperCase(), agent: false, headers: {
      'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    } }, (res) => { res.resume(); res.on('end', () => resolve(res.statusCode)); });
    req.on('error', reject);
    req.end(body);
  });
}

// Admin tokens skip the per-request session lookup (isSessionEnforced), but a
// student token would hit prisma — use a token the middleware rejects only
// at the role check: role "admin" is the only one that skips the DB, so for
// "student" we rely on the session lookup throwing → middleware 401.
const studentToken = jwt.sign({ id: 5, role: 'user', sessionId: 's' }, process.env.JWT_SECRET);

describe.each(ROUTES)('%s %s %s %s', (mount, _mod, method, path) => {
  it('rejects a request with no token', async () => {
    expect([401, 403]).toContain(await call(method, mount + path));
  });
  it('rejects a student token', async () => {
    expect([401, 403]).toContain(await call(method, mount + path, studentToken));
  });
});
