import Link from "next/link";
import { markets, marketSnapshot, MARKET_ASSUMPTIONS } from "@/lib/markets";
import { formatUsd } from "@/lib/calc";

export const metadata = {
  title: "Short-Term Rental Markets",
  description:
    "Typical nightly rates, occupancy and break-even lines for Airbnb hosts in Morrisville, Charlotte, Indianapolis and Lodi, side by side.",
};

function cushion(pts: number) {
  const r = Math.round(pts);
  if (r > 0) return `${r} points above break-even`;
  if (r < 0) return `${-r} points below break-even`;
  return "right at break-even";
}

export default function MarketsIndex() {
  const rows = markets
    .map((m) => ({ m, s: marketSnapshot(m) }))
    .sort((a, b) => b.s.cushionPts - a.s.cushionPts);

  return (
    <>
      <div className="bg-field text-on-field">
        <div className="wrap pt-8 pb-12 md:pt-14">
          <h1 className="text-[min(3rem,12.3vw)] md:text-6xl">Markets</h1>
          <p className="mt-4 max-w-2xl text-lg md:text-xl">
            The markets we know first-hand, side by side. Sorted by how much room a typical listing has above its
            break-even line.
          </p>
        </div>
      </div>
      <div className="wrap py-10">
        <ul className="border-t border-line">
          {rows.map(({ m, s }) => (
            <li key={m.slug} className="border-b border-line">
              <Link href={`/markets/${m.slug}`} className="group grid gap-3 py-5 md:grid-cols-[1.2fr_1fr_1fr_1.4fr] md:items-baseline md:gap-6">
                <span className="text-2xl font-semibold underline-offset-4 group-hover:underline">
                  {m.city}, {m.state}
                </span>
                <span>
                  <span className="block text-sm text-muted">Typical night</span>
                  {formatUsd(m.typicalNightlyRate)}, {m.typicalOccupancyPct}% booked
                </span>
                <span>
                  <span className="block text-sm text-muted">Gross a month</span>
                  {formatUsd(s.monthlyGross)}
                </span>
                <span>
                  <span className="block text-sm text-muted">Break-even {Math.round(s.breakEvenPct)}% booked</span>
                  <strong>{cushion(s.cushionPts)}</strong>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-muted">
          Figures are editorial estimates for illustration, not a live market feed. Every market uses the same
          assumptions: a {MARKET_ASSUMPTIONS.hostFeePct}% host fee, {formatUsd(MARKET_ASSUMPTIONS.monthlyCosts)} a month
          in costs and a {formatUsd(MARKET_ASSUMPTIONS.cleaningMarginPerStay)} cleaning margin a stay. Run your own on
          the{" "}
          <Link href="/calculators/break-even-occupancy" className="link">
            break-even calculator
          </Link>
          .
        </p>
      </div>
    </>
  );
}
