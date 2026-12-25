import { markets, marketSnapshot, getMarket } from "./markets";

describe("marketSnapshot", () => {
  it("matches the Morrisville page's numbers", () => {
    const s = marketSnapshot(getMarket("morrisville-nc")!);
    // 58% of 30 nights = 17.4 booked, at $119 less 3%
    expect(s.bookedNights).toBe(17);
    expect(s.monthlyGross).toBeCloseTo(17.4 * 119 * 0.97, 2);
    expect(s.cushionPts).toBeCloseTo(58 - s.breakEvenPct, 5);
  });

  it("works for every market", () => {
    for (const m of markets) {
      const s = marketSnapshot(m);
      expect(Number.isFinite(s.breakEvenPct)).toBe(true);
      expect(s.monthlyGross).toBeGreaterThan(0);
    }
  });
});

describe("getMarket", () => {
  it("finds a market by its address and nothing for an unknown one", () => {
    expect(getMarket("lodi-ca")?.city).toBe("Lodi");
    expect(getMarket("LODI-CA")).toBeUndefined();
    expect(getMarket("")).toBeUndefined();
  });
});
