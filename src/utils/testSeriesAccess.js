// Who may play / submit a test-series test.
// Security fix 2026-11-27: GET /test-series/user/tests/:id/play returned any
// published test (with answers) to any logged-in user — the app only hid
// locked tests in its UI. Rules mirror the app:
//   admin | free package (price 0) | Daily Challenge package | owns package |
//   owns bundle | the package's free FIRST test (lowest `order` among ALL its
//   tests, published or not — the app's "index 0").
const TEST_LOCKED = Object.freeze({
  code: "TEST_LOCKED",
  message: "Buy this test series to unlock this test.",
});

function canPlayTest({ role, test, firstTestId, ownsPackage = false, ownsBundle = false }) {
  if (role === "admin") return true;
  const pkg = test?.package || {};
  if (Number(pkg.price) === 0) return true;
  if (pkg.isDailyChallenge) return true;
  if (ownsPackage || ownsBundle) return true;
  return firstTestId != null && test?.id === firstTestId;
}

async function loadPlayAccess(db, user, testId) {
  const id = Number(testId);
  // Bad / missing id → "not found" (Prisma would throw → 500).
  if (!Number.isInteger(id) || id <= 0) return { test: null, allowed: false };
  const test = await db.testseriestest.findUnique({
    where: { id },
    select: { id: true, packageId: true, package: { select: { price: true, isDailyChallenge: true } } },
  });
  if (!test) return { test: null, allowed: false };

  const userId = user?.id;
  const [first, purchase, bundle] = await Promise.all([
    db.testseriestest.findFirst({
      where: { packageId: test.packageId },
      orderBy: [{ order: "asc" }, { id: "asc" }],
      select: { id: true },
    }),
    userId ? db.testseriespurchase.findFirst({ where: { userId, packageId: test.packageId }, select: { id: true } }) : null,
    userId ? db.testseriesbundlepurchase.findFirst({ where: { userId }, select: { id: true } }) : null,
  ]);

  const allowed = canPlayTest({
    role: user?.role,
    test,
    firstTestId: first?.id ?? null,
    ownsPackage: !!purchase,
    ownsBundle: !!bundle,
  });
  return { test, allowed };
}

module.exports = { canPlayTest, loadPlayAccess, TEST_LOCKED };
