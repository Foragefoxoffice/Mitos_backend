// Test series "add-on price": a cheaper price for a test series package or
// the all-series bundle when it's bought in the SAME checkout as a Premium
// plan (app upsell screen / web /checkout with a plan). Standalone test
// series purchases always pay the normal `price`.
//
// `row` is a testseriespackage or testseriesbundle row. If the DB column
// doesn't exist yet (code deployed before the migration) addonPrice is just
// undefined and the normal price is used — fails open.

const testSeriesPrice = (row, withPlan) => {
  const price = Number(row?.price) || 0;
  const addon = Number(row?.addonPrice) || 0;
  if (withPlan && addon > 0 && addon < price) return addon;
  return price;
};

/** Admin form input -> Int | null (blank/0/invalid = no add-on price). */
const parseAddonPrice = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n > 0 ? n : null;
};

module.exports = { testSeriesPrice, parseAddonPrice };
