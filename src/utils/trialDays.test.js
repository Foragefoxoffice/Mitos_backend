const { trialDaysFrom } = require('./trialDays');
describe('trialDaysFrom (admin trial_days setting)', () => {
  it('uses a valid setting', () => { expect(trialDaysFrom('7')).toBe(7); expect(trialDaysFrom(14)).toBe(14); });
  it('falls back to 10 for missing / bad / out-of-range values', () => {
    for (const v of [undefined, null, '', 'abc', '0', '-3', '2.5', '365']) expect(trialDaysFrom(v)).toBe(10);
  });
});
