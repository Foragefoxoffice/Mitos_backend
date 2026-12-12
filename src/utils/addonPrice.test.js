const { testSeriesPrice, parseAddonPrice } = require("./addonPrice");

describe("testSeriesPrice", () => {
  it("uses the add-on price when bought with a Premium plan", () => {
    expect(testSeriesPrice({ price: 799, addonPrice: 499 }, true)).toBe(499);
  });
  it("uses the normal price without a plan", () => {
    expect(testSeriesPrice({ price: 799, addonPrice: 499 }, false)).toBe(799);
  });
  it("falls back to the normal price when no add-on price is set", () => {
    expect(testSeriesPrice({ price: 799, addonPrice: null }, true)).toBe(799);
    expect(testSeriesPrice({ price: 799, addonPrice: 0 }, true)).toBe(799);
    expect(testSeriesPrice({ price: 799 }, true)).toBe(799);
  });
  it("never charges more than the normal price", () => {
    expect(testSeriesPrice({ price: 799, addonPrice: 999 }, true)).toBe(799);
  });
});

describe("parseAddonPrice", () => {
  it("turns empty / zero / bad input into null", () => {
    expect(parseAddonPrice("")).toBeNull();
    expect(parseAddonPrice(null)).toBeNull();
    expect(parseAddonPrice(undefined)).toBeNull();
    expect(parseAddonPrice("0")).toBeNull();
    expect(parseAddonPrice("abc")).toBeNull();
    expect(parseAddonPrice(-5)).toBeNull();
  });
  it("keeps a positive whole number", () => {
    expect(parseAddonPrice("499")).toBe(499);
    expect(parseAddonPrice(499.6)).toBe(500);
  });
});
