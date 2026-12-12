import {
  hostPayout,
  breakEvenOccupancy,
  cleaningMargin,
  incomeProjection,
  formatUsd,
} from "./calc";

describe("hostPayout", () => {
  it("subtracts the host fee from rate plus cleaning", () => {
    const r = hostPayout({
      nightlyRate: 120,
      nights: 3,
      cleaningFee: 75,
      hostFeePct: 3,
    });
    expect(r.staySubtotal).toBe(360);
    expect(r.gross).toBe(435);
    expect(r.hostFee).toBe(13.05);
    expect(r.payout).toBe(421.95);
    expect(r.perNight).toBe(140.65);
  });

  it("handles a zero cleaning fee and zero fee", () => {
    const r = hostPayout({
      nightlyRate: 100,
      nights: 2,
      cleaningFee: 0,
      hostFeePct: 0,
    });
    expect(r.payout).toBe(200);
  });

  it("rejects invalid input", () => {
    expect(() =>
      hostPayout({ nightlyRate: -1, nights: 1, cleaningFee: 0, hostFeePct: 3 })
    ).toThrow(RangeError);
    expect(() =>
      hostPayout({ nightlyRate: 100, nights: 0, cleaningFee: 0, hostFeePct: 3 })
    ).toThrow(RangeError);
    expect(() =>
      hostPayout({ nightlyRate: 100, nights: 1, cleaningFee: 0, hostFeePct: 101 })
    ).toThrow(RangeError);
  });
});

describe("breakEvenOccupancy", () => {
  it("computes stays and nights needed to cover costs", () => {
    const r = breakEvenOccupancy({
      monthlyCosts: 2400,
      nightlyRate: 120,
      cleaningMarginPerStay: 25,
      avgStayNights: 3,
    });
    // Per stay contribution = 120*3 + 25 = 385; ceil(2400/385) = 7 stays.
    expect(r.staysNeeded).toBe(7);
    expect(r.nightsNeeded).toBe(21);
    expect(r.occupancyPct).toBe(70);
    expect(r.reachable).toBe(true);
  });

  it("reports unreachable when a stay contributes nothing", () => {
    const r = breakEvenOccupancy({
      monthlyCosts: 1000,
      nightlyRate: 0,
      cleaningMarginPerStay: 0,
      avgStayNights: 3,
    });
    expect(r.reachable).toBe(false);
    expect(r.nightsNeeded).toBe(Infinity);
  });

  it("flags occupancy above 100 percent as unreachable", () => {
    const r = breakEvenOccupancy({
      monthlyCosts: 9000,
      nightlyRate: 100,
      cleaningMarginPerStay: 0,
      avgStayNights: 2,
    });
    expect(r.reachable).toBe(false);
  });
});

describe("cleaningMargin", () => {
  it("computes per-turnover and annual margin", () => {
    const r = cleaningMargin({
      feeCharged: 120,
      cleanerCost: 85,
      turnoversPerMonth: 8,
    });
    expect(r.marginPerTurnover).toBe(35);
    expect(r.monthlyMargin).toBe(280);
    expect(r.annualMargin).toBe(3360);
    expect(r.markupPct).toBe(41.18);
  });

  it("shows a loss when the cleaner costs more than the fee", () => {
    const r = cleaningMargin({
      feeCharged: 75,
      cleanerCost: 95,
      turnoversPerMonth: 6,
    });
    expect(r.marginPerTurnover).toBe(-20);
    expect(r.monthlyMargin).toBe(-120);
  });

  it("returns null markup when cleaner cost is zero", () => {
    const r = cleaningMargin({
      feeCharged: 50,
      cleanerCost: 0,
      turnoversPerMonth: 4,
    });
    expect(r.markupPct).toBeNull();
  });
});

describe("incomeProjection", () => {
  it("projects monthly and annual net", () => {
    const r = incomeProjection({
      nightlyRate: 150,
      occupancyPct: 60,
      hostFeePct: 3,
      monthlyCosts: 1800,
    });
    expect(r.bookedNightsPerMonth).toBe(18);
    expect(r.monthlyGross).toBe(2619);
    expect(r.monthlyNet).toBe(819);
    expect(r.annualNet).toBe(9828);
  });

  it("rejects occupancy outside 0-100", () => {
    expect(() =>
      incomeProjection({
        nightlyRate: 100,
        occupancyPct: 120,
        hostFeePct: 3,
        monthlyCosts: 0,
      })
    ).toThrow(RangeError);
  });
});

describe("formatUsd", () => {
  it("formats whole dollars", () => {
    expect(formatUsd(1234.56)).toBe("$1,235");
    expect(formatUsd(Infinity)).toBe("—");
  });
});
