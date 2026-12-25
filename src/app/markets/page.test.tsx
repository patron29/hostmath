import { renderToStaticMarkup } from "react-dom/server";
import { MARKET_ASSUMPTIONS } from "@/lib/markets";
import * as marketData from "@/lib/markets";
import MarketsIndex from "./page";

afterEach(() => {
  jest.restoreAllMocks();
});

/** The text of each market in the list, in the order shown. */
function rows() {
  const list = renderToStaticMarkup(<MarketsIndex />).match(/<ul.*?<\/ul>/)![0];
  return Array.from(list.matchAll(/<li.*?<\/li>/g), (m) => m[0].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

describe("markets page", () => {
  it("lists every market, the most room above break-even first", () => {
    // Charlotte: a stay brings 132 x 3 less 3%, plus 25 = 409.12. 2000 / 409.12 = 4.9, so
    // 5 stays, 15 nights, 50%. Typical is 61%, 11 points above. Gross 18.3 x 132 less 3%.
    // Lodi: 148 x 2 less 3%, plus 25 = 312.12; 7 stays, 14 nights, 46.67%, against 54%.
    // Morrisville: 371.29 a stay; 6 stays, 18 nights, 60%, against 58%.
    // Indianapolis: 385.84 a stay; 6 stays, 18 nights, 60%, against 57%.
    expect(rows()).toEqual([
      "Charlotte, NC Typical night $132, 61% booked Gross a month $2,343 Break-even 50% booked 11 points above break-even",
      "Lodi, CA Typical night $148, 54% booked Gross a month $2,326 Break-even 47% booked 7 points above break-even",
      "Morrisville, NC Typical night $119, 58% booked Gross a month $2,008 Break-even 60% booked 2 points below break-even",
      "Indianapolis, IN Typical night $124, 57% booked Gross a month $2,057 Break-even 60% booked 3 points below break-even",
    ]);
  });

  it.each([
    [1.6, "2 points above break-even"],
    [0.4, "right at break-even"],
    [-0.4, "right at break-even"],
    [-1.6, "2 points below break-even"],
  ])("rounds a distance of %p points to break-even", (cushionPts, words) => {
    jest.spyOn(marketData, "marketSnapshot").mockReturnValue({
      monthlyGross: 2000,
      bookedNights: 18,
      breakEvenPct: 60,
      cushionPts,
    });
    for (const row of rows()) expect(row.endsWith(`Break-even 60% booked ${words}`)).toBe(true);
  });

  it("states that the figures are estimates and what they assume", () => {
    const html = renderToStaticMarkup(<MarketsIndex />);
    expect(html).toContain("not a live market feed");
    expect(html).toContain("a 3% host fee, $2,000 a month in costs and a $25 cleaning margin a stay");
    expect(MARKET_ASSUMPTIONS).toEqual({ hostFeePct: 3, monthlyCosts: 2000, cleaningMarginPerStay: 25 });
  });
});
