const { canPlayTest, loadPlayAccess, TEST_LOCKED } = require('./testSeriesAccess');

const paid = { price: 499, isDailyChallenge: false };
const test = (id, pkg = paid) => ({ id, package: pkg });

describe('canPlayTest', () => {
  it('allows admins', () => {
    expect(canPlayTest({ role: 'admin', test: test(71), firstTestId: 70 })).toBe(true);
  });
  it('allows a free (price 0) package', () => {
    expect(canPlayTest({ role: 'user', test: test(71, { price: 0, isDailyChallenge: false }), firstTestId: 70 })).toBe(true);
  });
  it('allows the daily challenge package even if priced', () => {
    expect(canPlayTest({ role: 'user', test: test(71, { price: 99, isDailyChallenge: true }), firstTestId: 70 })).toBe(true);
  });
  it('allows package owners', () => {
    expect(canPlayTest({ role: 'user', test: test(71), firstTestId: 70, ownsPackage: true })).toBe(true);
  });
  it('allows bundle owners', () => {
    expect(canPlayTest({ role: 'user', test: test(71), firstTestId: 70, ownsBundle: true })).toBe(true);
  });
  it('allows the free first test, even when that first test is unpublished elsewhere', () => {
    expect(canPlayTest({ role: 'user', test: test(70), firstTestId: 70 })).toBe(true);
  });
  it('locks test 2 of a paid package for a non-owner', () => {
    expect(canPlayTest({ role: 'user', test: test(71), firstTestId: 70 })).toBe(false);
  });
});

describe('loadPlayAccess', () => {
  const makeDb = ({ testRow, first, purchase = null, bundle = null }) => ({
    testseriestest: {
      findUnique: jest.fn().mockResolvedValue(testRow),
      findFirst: jest.fn().mockResolvedValue(first),
    },
    testseriespurchase: { findFirst: jest.fn().mockResolvedValue(purchase) },
    testseriesbundlepurchase: { findFirst: jest.fn().mockResolvedValue(bundle) },
  });

  it('returns test:null when the test does not exist', async () => {
    const db = makeDb({ testRow: null, first: null });
    await expect(loadPlayAccess(db, { id: 1, role: 'user' }, 999)).resolves.toEqual({ test: null, allowed: false });
  });

  it('uses the lowest-order test of ALL the package tests as the free one', async () => {
    const db = makeDb({ testRow: { id: 71, packageId: 7, package: paid }, first: { id: 70 } });
    const r = await loadPlayAccess(db, { id: 1, role: 'user' }, 71);
    expect(r.allowed).toBe(false);
    const firstQuery = db.testseriestest.findFirst.mock.calls[0][0];
    expect(firstQuery.where).toEqual({ packageId: 7 }); // published or not
    expect(firstQuery.orderBy).toEqual([{ order: 'asc' }, { id: 'asc' }]);
  });

  it('allows when the user bought the package', async () => {
    const db = makeDb({ testRow: { id: 71, packageId: 7, package: paid }, first: { id: 70 }, purchase: { id: 5 } });
    await expect(loadPlayAccess(db, { id: 1, role: 'user' }, 71)).resolves.toMatchObject({ allowed: true });
  });
});

it('TEST_LOCKED has the agreed shape', () => {
  expect(TEST_LOCKED).toEqual({ code: 'TEST_LOCKED', message: 'Buy this test series to unlock this test.' });
});

describe('loadPlayAccess input validation', () => {
  it('treats a non-numeric test id as "not found" without querying', async () => {
    const db = { testseriestest: { findUnique: jest.fn() } };
    await expect(loadPlayAccess(db, { id: 1, role: 'user' }, 'abc')).resolves.toEqual({ test: null, allowed: false });
    await expect(loadPlayAccess(db, { id: 1, role: 'user' }, undefined)).resolves.toEqual({ test: null, allowed: false });
    expect(db.testseriestest.findUnique).not.toHaveBeenCalled();
  });
});
