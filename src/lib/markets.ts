// Market snapshots used for the programmatic /markets pages. Figures are
// editorial estimates for illustration, labeled as such on every page;
// they are not a live data feed.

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
    note: "Wine-country weekends carry the calendar. Weekday rates need a clear discount ladder to keep occupancy from stalling.",
  },
];

export function getMarket(slug: string): Market | undefined {
  return markets.find((m) => m.slug === slug);
}
