import {
  hostPayout,
  breakEvenOccupancy,
  cleaningMargin,
  incomeProjection,
  targetRate,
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
      hostFeePct: 0,
      cleaningMarginPerStay: 25,
      avgStayNights: 3,
    });
    // Per stay contribution = 120*3 + 25 = 385; ceil(2400/385) = 7 stays.
    expect(r.staysNeeded).toBe(7);
    expect(r.nightsNeeded).toBe(21);
    expect(r.occupancyPct).toBe(70);
    expect(r.reachable).toBe(true);
  });

  it("does not add a stay when the costs are covered exactly", () => {
    // Per stay 80.96*7 + 12.50 = 579.22, the whole monthly cost.
    const r = breakEvenOccupancy({
      monthlyCosts: 579.22,
      nightlyRate: 80.96,
      hostFeePct: 0,
      cleaningMarginPerStay: 12.5,
      avgStayNights: 7,
    });
    expect(r.staysNeeded).toBe(1);
    expect(r.nightsNeeded).toBe(7);
  });

  it("adds a stay when the costs are one cent more", () => {
    const r = breakEvenOccupancy({
      monthlyCosts: 579.23,
      nightlyRate: 80.96,
      hostFeePct: 0,
      cleaningMarginPerStay: 12.5,
      avgStayNights: 7,
    });
    expect(r.staysNeeded).toBe(2);
  });

  it("reports unreachable when a stay contributes nothing", () => {
    const r = breakEvenOccupancy({
      monthlyCosts: 1000,
      nightlyRate: 0,
      hostFeePct: 3,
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
      hostFeePct: 3,
      cleaningMarginPerStay: 0,
      avgStayNights: 2,
    });
    expect(r.reachable).toBe(false);
  });

  it("takes the host fee off nightly revenue before counting stays", () => {
    const r = breakEvenOccupancy({
      monthlyCosts: 2310,
      nightlyRate: 120,
      hostFeePct: 15,
      cleaningMarginPerStay: 25,
      avgStayNights: 3,
    });
    // 120*3 = 360, less 15% = 306, plus 25 = 331 a stay; ceil(2310/331) = 7.
    // Without the fee it would claim 6 stays.
    expect(r.staysNeeded).toBe(7);
    expect(r.nightsNeeded).toBe(21);
    expect(r.contributionPerNight).toBe(110.33);
  });

  it("agrees with the income projection at the break-even point", () => {
    const monthlyCosts = 1350;
    const r = breakEvenOccupancy({
      monthlyCosts,
      nightlyRate: 100,
      hostFeePct: 10,
      cleaningMarginPerStay: 0,
      avgStayNights: 1,
    });
    expect(r.nightsNeeded).toBe(15);
    const p = incomeProjection({
      nightlyRate: 100,
      occupancyPct: r.occupancyPct,
      hostFeePct: 10,
      monthlyCosts,
    });
    expect(p.monthlyNet).toBe(0);
  });

  it("rejects a host fee over 100 percent", () => {
    expect(() =>
      breakEvenOccupancy({
        monthlyCosts: 1000,
        nightlyRate: 100,
        hostFeePct: 101,
        cleaningMarginPerStay: 0,
        avgStayNights: 1,
      })
    ).toThrow(RangeError);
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

  it("rejects a host fee over 100 percent", () => {
    expect(() =>
      incomeProjection({
        nightlyRate: 100,
        occupancyPct: 50,
        hostFeePct: 101,
        monthlyCosts: 0,
      })
    ).toThrow(RangeError);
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

  it("shows a minus sign only when there is an amount behind it", () => {
    expect(formatUsd(-0.4)).toBe("$0");
    expect(formatUsd(-1234.56)).toBe("-$1,235");
  });
});

describe("targetRate", () => {
  const input = { monthlyGoal: 1500, monthlyCosts: 2100, occupancyPct: 60, hostFeePct: 3 };

  it("covers the goal and the costs after the host fee", () => {
    // 3600 / (18 nights x 0.97)
    expect(targetRate(input)).toBe(206.19);
  });

  it("is the reverse of the income projection", () => {
    const nightlyRate = targetRate(input)!;
    const { monthlyNet } = incomeProjection({ nightlyRate, occupancyPct: 60, hostFeePct: 3, monthlyCosts: 2100 });
    expect(Math.abs(monthlyNet - 1500)).toBeLessThan(0.2);
  });

  it("has no answer without booked nights or when the fee takes everything", () => {
    expect(targetRate({ ...input, occupancyPct: 0 })).toBeNull();
    expect(targetRate({ ...input, hostFeePct: 100 })).toBeNull();
  });

  it("rejects impossible numbers", () => {
    expect(() => targetRate({ ...input, occupancyPct: 101 })).toThrow(RangeError);
    expect(() => targetRate({ ...input, hostFeePct: 101 })).toThrow(RangeError);
    expect(() => targetRate({ ...input, monthlyGoal: -1 })).toThrow(RangeError);
  });
});

describe("edges of the formulas", () => {
  it("rounds a payout to the cent", () => {
    // 33.33 x 3 = 99.99, less 3% (2.9997) = 96.9903, or 32.3301 a night.
    const r = hostPayout({ nightlyRate: 33.33, nights: 3, cleaningFee: 0, hostFeePct: 3 });
    expect(r).toEqual({ staySubtotal: 99.99, gross: 99.99, hostFee: 3, payout: 96.99, perNight: 32.33 });
  });

  it("leaves nothing when the platform takes everything", () => {
    expect(hostPayout({ nightlyRate: 100, nights: 1, cleaningFee: 50, hostFeePct: 100 }).payout).toBe(0);
  });

  it("can reach break-even on the last night of the month, not one night later", () => {
    const month = { nightlyRate: 100, hostFeePct: 0, cleaningMarginPerStay: 0, avgStayNights: 1 };
    expect(breakEvenOccupancy({ ...month, monthlyCosts: 3000 })).toMatchObject({ nightsNeeded: 30, occupancyPct: 100, reachable: true });
    expect(breakEvenOccupancy({ ...month, monthlyCosts: 3001 })).toMatchObject({ nightsNeeded: 31, reachable: false });
  });

  it("has no break-even when a stay brings in exactly nothing, but has one from the first cent", () => {
    const listing = { monthlyCosts: 0.2, nightlyRate: 100, hostFeePct: 0, avgStayNights: 1 };
    expect(breakEvenOccupancy({ ...listing, cleaningMarginPerStay: -100 })).toEqual({
      contributionPerNight: 0, nightsNeeded: Infinity, staysNeeded: Infinity, occupancyPct: Infinity, reachable: false,
    });
    expect(breakEvenOccupancy({ ...listing, cleaningMarginPerStay: -99.9 }).staysNeeded).toBe(2);
  });

  it("accepts a host fee of exactly 100 percent", () => {
    // Only the cleaning margin is left: 50 a stay.
    const r = breakEvenOccupancy({ monthlyCosts: 100, nightlyRate: 100, hostFeePct: 100, cleaningMarginPerStay: 50, avgStayNights: 1 });
    expect(r.staysNeeded).toBe(2);
    expect(incomeProjection({ nightlyRate: 100, occupancyPct: 50, hostFeePct: 100, monthlyCosts: 10 }).monthlyNet).toBe(-10);
  });

  it("finds the rate for a month that is fully booked", () => {
    expect(targetRate({ monthlyGoal: 2000, monthlyCosts: 1000, occupancyPct: 100, hostFeePct: 0 })).toBe(100);
  });

  it("counts a cleaning loss against every stay", () => {
    // 100 x 2 - 50 = 150 a stay, 75 a night. 600 / 150 = 4 stays.
    const r = breakEvenOccupancy({ monthlyCosts: 600, nightlyRate: 100, hostFeePct: 0, cleaningMarginPerStay: -50, avgStayNights: 2 });
    expect(r).toMatchObject({ staysNeeded: 4, nightsNeeded: 8, contributionPerNight: 75 });
  });

  it("projects an empty and a full month", () => {
    const listing = { nightlyRate: 100, hostFeePct: 0, monthlyCosts: 500 };
    expect(incomeProjection({ ...listing, occupancyPct: 0 })).toEqual({ bookedNightsPerMonth: 0, monthlyGross: 0, monthlyNet: -500, annualNet: -6000 });
    expect(incomeProjection({ ...listing, occupancyPct: 100 })).toEqual({ bookedNightsPerMonth: 30, monthlyGross: 3000, monthlyNet: 2500, annualNet: 30000 });
  });
});

describe("invalid input", () => {
  const payout = { nightlyRate: 100, nights: 2, cleaningFee: 50, hostFeePct: 3 };
  it.each([
    { nightlyRate: NaN }, { nightlyRate: Infinity }, { cleaningFee: -1 }, { hostFeePct: -1 }, { nights: 1.5 }, { nights: -1 },
  ])("is refused by the payout: %p", (wrong) => {
    expect(() => hostPayout({ ...payout, ...wrong })).toThrow(RangeError);
  });

  const breakEven = { monthlyCosts: 1000, nightlyRate: 100, hostFeePct: 3, cleaningMarginPerStay: 0, avgStayNights: 2 };
  it.each([
    { monthlyCosts: -1 }, { nightlyRate: -1 }, { hostFeePct: -1 }, { avgStayNights: 0 }, { avgStayNights: 2.5 },
  ])("is refused by the break-even: %p", (wrong) => {
    expect(() => breakEvenOccupancy({ ...breakEven, ...wrong })).toThrow(RangeError);
  });

  const cleaning = { feeCharged: 100, cleanerCost: 80, turnoversPerMonth: 5 };
  it.each([{ feeCharged: -1 }, { cleanerCost: -1 }, { turnoversPerMonth: -1 }, { turnoversPerMonth: NaN }])(
    "is refused by the cleaning margin: %p",
    (wrong) => {
      expect(() => cleaningMargin({ ...cleaning, ...wrong })).toThrow(RangeError);
    }
  );

  const projection = { nightlyRate: 100, occupancyPct: 50, hostFeePct: 3, monthlyCosts: 100 };
  it.each([{ nightlyRate: -1 }, { monthlyCosts: -1 }, { hostFeePct: -1 }, { occupancyPct: -1 }, { occupancyPct: 100.5 }])(
    "is refused by the projection: %p",
    (wrong) => {
      expect(() => incomeProjection({ ...projection, ...wrong })).toThrow(RangeError);
    }
  );
});
