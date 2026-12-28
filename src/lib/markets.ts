// Market snapshots used for the programmatic /markets pages. Figures are
// editorial estimates for illustration, labeled as such on every page;
// they are not a live data feed.

import { incomeProjection, breakEvenOccupancy } from "./calc";

export interface Market {
  slug: string;
  city: string;
  state: string;
  typicalNightlyRate: number;
  typicalOccupancyPct: number;
  avgStayNights: number;
  note: string;
}

export const markets: Market[] = [
  {
    slug: "morrisville-nc",
    city: "Morrisville",
    state: "NC",
    typicalNightlyRate: 119,
    typicalOccupancyPct: 58,
    avgStayNights: 3,
    note: "Research Triangle demand from tech, hospital, and university travel keeps midweek occupancy steadier than pure vacation markets.",
  },
  {
    slug: "charlotte-nc",
    city: "Charlotte",
    state: "NC",
    typicalNightlyRate: 132,
    typicalOccupancyPct: 61,
    avgStayNights: 3,
    note: "Banking, events, and airport traffic support strong weekend rates; pricing around Panthers, concerts, and conventions matters most.",
  },
  {
    slug: "indianapolis-in",
    city: "Indianapolis",
    state: "IN",
    typicalNightlyRate: 124,
    typicalOccupancyPct: 57,
    avgStayNights: 3,
    note: "Race season and convention calendars create sharp spikes; flexible minimum stays capture event demand without discounting base nights.",
  },
  {
    slug: "lodi-ca",
    city: "Lodi",
    state: "CA",
    typicalNightlyRate: 148,
    typicalOccupancyPct: 54,
    avgStayNights: 2,
    note: "Wine-country demand is mostly on weekends. Weekday rates need a clear discount ladder to keep occupancy from stalling.",
  },
];

export function getMarket(slug: string): Market | undefined {
  return markets.find((m) => m.slug === slug);
}

/** The assumptions every market page states: 3% host fee, $2,000 a month in costs, $25 cleaning margin a stay. */
export const MARKET_ASSUMPTIONS = { hostFeePct: 3, monthlyCosts: 2000, cleaningMarginPerStay: 25 } as const;

export interface MarketSnapshot {
  monthlyGross: number;
  bookedNights: number;
  breakEvenPct: number;
  /** Typical occupancy minus break-even, in percentage points. Negative means the typical listing loses money. */
  cushionPts: number;
}

/** Monthly gross and the break-even line for a market's typical listing. */
export function marketSnapshot(m: Market): MarketSnapshot {
  const projection = incomeProjection({
    nightlyRate: m.typicalNightlyRate,
    occupancyPct: m.typicalOccupancyPct,
    hostFeePct: MARKET_ASSUMPTIONS.hostFeePct,
    monthlyCosts: 0,
  });
  const breakEven = breakEvenOccupancy({
    monthlyCosts: MARKET_ASSUMPTIONS.monthlyCosts,
    nightlyRate: m.typicalNightlyRate,
    hostFeePct: MARKET_ASSUMPTIONS.hostFeePct,
    cleaningMarginPerStay: MARKET_ASSUMPTIONS.cleaningMarginPerStay,
    avgStayNights: m.avgStayNights,
  });
  return {
    monthlyGross: projection.monthlyGross,
    bookedNights: Math.round(projection.bookedNightsPerMonth),
    breakEvenPct: breakEven.occupancyPct,
    cushionPts: m.typicalOccupancyPct - breakEven.occupancyPct,
  };
}
