const { canEditUser } = require('./profileAccess');

describe('canEditUser', () => {
  it('lets a user edit their own profile', () => {
    expect(canEditUser({ id: 7, role: 'user' }, '7')).toBe(true);
  });
  it("blocks editing someone else's profile", () => {
    expect(canEditUser({ id: 7, role: 'user' }, '8')).toBe(false);
  });
  it('blocks guests / no token', () => {
    expect(canEditUser({ role: 'guest' }, '7')).toBe(false);
    expect(canEditUser(undefined, '7')).toBe(false);
  });
  it('lets an admin edit any profile', () => {
    expect(canEditUser({ id: 1, role: 'admin' }, '8')).toBe(true);
  });
  it('rejects a non-numeric target id', () => {
    expect(canEditUser({ id: 7, role: 'user' }, 'abc')).toBe(false);
  });
});

const { requireOwnUser } = require('./profileAccess');
describe('requireOwnUser (userId in params or body)', () => {
  const run = (user, req) => {
    let status = null; let nextCalled = false;
    const res = { status: (s) => { status = s; return { json: () => {} }; } };
    requireOwnUser({ user, params: {}, body: {}, ...req }, res, () => { nextCalled = true; });
    return { status, nextCalled };
  };
  it('allows your own userId (params)', () => {
    expect(run({ id: 7, role: 'user' }, { params: { userId: '7' } }).nextCalled).toBe(true);
  });
  it("blocks someone else's userId (params)", () => {
    expect(run({ id: 7, role: 'user' }, { params: { userId: '8' } }).status).toBe(403);
  });
  it("blocks someone else's userId (body)", () => {
    expect(run({ id: 7, role: 'user' }, { body: { userId: 8 } }).status).toBe(403);
  });
  it('blocks guests', () => {
    expect(run({ role: 'guest' }, { params: { userId: '7' } }).status).toBe(401);
  });
  it('lets admins through', () => {
    expect(run({ id: 1, role: 'admin' }, { body: { userId: 8 } }).nextCalled).toBe(true);
  });
});
