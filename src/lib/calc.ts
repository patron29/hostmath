// Pure short-term-rental money math. Every function is deterministic and
// side-effect free so the calculators, SEO pages, and tests share one
// source of truth.

export interface PayoutInput {
  nightlyRate: number;
  nights: number;
  cleaningFee: number;
  /** Host service fee as a percentage, e.g. 3 for Airbnb's standard 3%. */
  hostFeePct: number;
}

export interface PayoutResult {
  staySubtotal: number;
  gross: number;
  hostFee: number;
  payout: number;
  perNight: number;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function assertNonNegative(name: string, value: number): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative number`);
  }
}

/** What a host actually receives for one stay after the platform host fee. */
export function hostPayout(input: PayoutInput): PayoutResult {
  assertNonNegative("nightlyRate", input.nightlyRate);
  assertNonNegative("cleaningFee", input.cleaningFee);
  assertNonNegative("hostFeePct", input.hostFeePct);
  if (!Number.isInteger(input.nights) || input.nights < 1) {
    throw new RangeError("nights must be a positive integer");
  }
  if (input.hostFeePct > 100) {
    throw new RangeError("hostFeePct cannot exceed 100");
  }
  const staySubtotal = input.nightlyRate * input.nights;
  const gross = staySubtotal + input.cleaningFee;
  const hostFee = (gross * input.hostFeePct) / 100;
  const payout = gross - hostFee;
  return {
    staySubtotal: round2(staySubtotal),
    gross: round2(gross),
    hostFee: round2(hostFee),
    payout: round2(payout),
    perNight: round2(payout / input.nights),
  };
}

export interface BreakEvenInput {
  /** All fixed monthly costs: rent/mortgage, utilities, insurance, supplies. */
  monthlyCosts: number;
  nightlyRate: number;
  /** Host service fee as a percentage, taken off the nightly revenue. */
  hostFeePct: number;
  /** Net cleaning margin kept per stay (fee charged minus cleaner cost). */
  cleaningMarginPerStay: number;
  avgStayNights: number;
}

export interface BreakEvenResult {
  contributionPerNight: number;
  nightsNeeded: number;
  staysNeeded: number;
  occupancyPct: number;
  reachable: boolean;
}

/** Occupancy needed each month just to cover fixed costs. */
export function breakEvenOccupancy(input: BreakEvenInput): BreakEvenResult {
  assertNonNegative("monthlyCosts", input.monthlyCosts);
  assertNonNegative("nightlyRate", input.nightlyRate);
  assertNonNegative("hostFeePct", input.hostFeePct);
  if (input.hostFeePct > 100) {
    throw new RangeError("hostFeePct cannot exceed 100");
  }
  if (!Number.isInteger(input.avgStayNights) || input.avgStayNights < 1) {
    throw new RangeError("avgStayNights must be a positive integer");
  }
  const perStay =
    (input.nightlyRate * input.avgStayNights * (100 - input.hostFeePct)) / 100 +
    input.cleaningMarginPerStay;
  if (perStay <= 0) {
    return {
      contributionPerNight: 0,
      nightsNeeded: Infinity,
      staysNeeded: Infinity,
      occupancyPct: Infinity,
      reachable: false,
    };
  }
  // Drop floating-point dust first, or an exact number of stays rounds up to one more.
  const staysNeeded = Math.ceil(Number((input.monthlyCosts / perStay).toFixed(9)));
  const nightsNeeded = staysNeeded * input.avgStayNights;
  const occupancyPct = (nightsNeeded / 30) * 100;
  return {
    contributionPerNight: round2(perStay / input.avgStayNights),
    nightsNeeded,
    staysNeeded,
    occupancyPct: round2(occupancyPct),
    reachable: occupancyPct <= 100,
  };
}

export interface CleaningMarginInput {
  feeCharged: number;
  cleanerCost: number;
  turnoversPerMonth: number;
}

export interface CleaningMarginResult {
  marginPerTurnover: number;
  monthlyMargin: number;
  annualMargin: number;
  markupPct: number | null;
}

/** Whether the cleaning fee is a profit line or a silent loss. */
export function cleaningMargin(input: CleaningMarginInput): CleaningMarginResult {
  assertNonNegative("feeCharged", input.feeCharged);
  assertNonNegative("cleanerCost", input.cleanerCost);
  assertNonNegative("turnoversPerMonth", input.turnoversPerMonth);
  const marginPerTurnover = input.feeCharged - input.cleanerCost;
  const monthlyMargin = marginPerTurnover * input.turnoversPerMonth;
  return {
    marginPerTurnover: round2(marginPerTurnover),
    monthlyMargin: round2(monthlyMargin),
    annualMargin: round2(monthlyMargin * 12),
    markupPct:
      input.cleanerCost > 0
        ? round2((marginPerTurnover / input.cleanerCost) * 100)
        : null,
  };
}

export interface ProjectionInput {
  nightlyRate: number;
  occupancyPct: number;
  hostFeePct: number;
  monthlyCosts: number;
}

export interface ProjectionResult {
  bookedNightsPerMonth: number;
  monthlyGross: number;
  monthlyNet: number;
  annualNet: number;
}

/** A realistic monthly and annual net projection at a given occupancy. */
export function incomeProjection(input: ProjectionInput): ProjectionResult {
  assertNonNegative("nightlyRate", input.nightlyRate);
  assertNonNegative("monthlyCosts", input.monthlyCosts);
  assertNonNegative("hostFeePct", input.hostFeePct);
  if (input.hostFeePct > 100) {
    throw new RangeError("hostFeePct cannot exceed 100");
  }
  if (input.occupancyPct < 0 || input.occupancyPct > 100) {
    throw new RangeError("occupancyPct must be between 0 and 100");
  }
  const bookedNightsPerMonth = (input.occupancyPct / 100) * 30;
  const monthlyGross =
    bookedNightsPerMonth * input.nightlyRate * (1 - input.hostFeePct / 100);
  const monthlyNet = monthlyGross - input.monthlyCosts;
  return {
    bookedNightsPerMonth: round2(bookedNightsPerMonth),
    monthlyGross: round2(monthlyGross),
    monthlyNet: round2(monthlyNet),
    annualNet: round2(monthlyNet * 12),
  };
}

export interface TargetRateInput {
  /** What should be left each month after the host fee and the costs. */
  monthlyGoal: number;
  monthlyCosts: number;
  occupancyPct: number;
  hostFeePct: number;
}

/** Nightly rate that reaches a monthly goal, or null when no rate can. */
export function targetRate(input: TargetRateInput): number | null {
  assertNonNegative("monthlyGoal", input.monthlyGoal);
  assertNonNegative("monthlyCosts", input.monthlyCosts);
  assertNonNegative("hostFeePct", input.hostFeePct);
  if (input.hostFeePct > 100) {
    throw new RangeError("hostFeePct cannot exceed 100");
  }
  if (!(input.occupancyPct >= 0 && input.occupancyPct <= 100)) {
    throw new RangeError("occupancyPct must be between 0 and 100");
  }
  const keptPerDollar = (input.occupancyPct / 100) * 30 * (1 - input.hostFeePct / 100);
  if (keptPerDollar === 0) return null;
  return round2((input.monthlyGoal + input.monthlyCosts) / keptPerDollar);
}

/** Format a number as whole-dollar USD. */
export function formatUsd(n: number): string {
  if (!Number.isFinite(n)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
    // No minus sign on an amount that rounds to zero.
    signDisplay: "negative",
  }).format(n);
}
