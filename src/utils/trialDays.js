// Free-trial length from the admin "trial_days" setting (what the app/web
// popups already promise). Whole days 1–90; anything else → 10 (old fixed value).
const DEFAULT_TRIAL_DAYS = 10;
function trialDaysFrom(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 90 ? n : DEFAULT_TRIAL_DAYS;
}
module.exports = { trialDaysFrom, DEFAULT_TRIAL_DAYS };
