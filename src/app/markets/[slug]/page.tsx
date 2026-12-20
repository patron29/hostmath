import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getMarket, markets } from "@/lib/markets";
import { incomeProjection, breakEvenOccupancy, formatUsd } from "@/lib/calc";
import { SubscribeForm } from "@/components/SubscribeForm";
import { signupsOpen } from "@/lib/subscribers";

export function generateStaticParams() {
  return markets.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const m = getMarket(slug);
  if (!m) return {};
  return {
    title: `Short-Term Rentals in ${m.city}, ${m.state}`,
    description: `Typical nightly rates, occupancy, and projected income for Airbnb hosts in ${m.city}, ${m.state} — with the break-even math worked out.`,
  };
}

export default async function MarketPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const m = getMarket(slug);
  if (!m) notFound();

  const projection = incomeProjection({
    nightlyRate: m.typicalNightlyRate,
    occupancyPct: m.typicalOccupancyPct,
    hostFeePct: 3,
    monthlyCosts: 0,
  });
  const breakEven = breakEvenOccupancy({
    monthlyCosts: 2000,
    nightlyRate: m.typicalNightlyRate,
    hostFeePct: 3,
    cleaningMarginPerStay: 25,
    avgStayNights: m.avgStayNights,
  });

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <Link href="/" className="text-sm font-medium text-amber-700 hover:text-amber-600">
        ← HostMath
      </Link>
      <h1 className="font-display mt-3 text-4xl font-semibold">
        Hosting in {m.city}, {m.state}
      </h1>
      <p className="mt-3 max-w-3xl text-lg text-slate-600">{m.note}</p>
      <p className="mt-2 text-sm text-slate-600">
        Figures are editorial estimates for illustration, not a live market feed.
      </p>

      <div className="mt-10 grid gap-px border border-slate-200 bg-slate-200 md:grid-cols-3">
        <div className="bg-white p-6">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Typical nightly rate</p>
          <p className="font-display mt-2 text-4xl font-semibold">{formatUsd(m.typicalNightlyRate)}</p>
        </div>
        <div className="bg-white p-6">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Typical occupancy</p>
          <p className="font-display mt-2 text-4xl font-semibold">{m.typicalOccupancyPct}%</p>
        </div>
        <div className="bg-white p-6">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Gross after fees / month</p>
          <p className="font-display mt-2 text-4xl font-semibold">{formatUsd(projection.monthlyGross)}</p>
        </div>
      </div>

      <section className="mt-12 max-w-3xl">
        <h2 className="font-display text-2xl font-semibold">The break-even line in {m.city}</h2>
        <p className="mt-3 text-slate-700">
          At the typical rate, after a 3% host fee, a listing carrying $2,000 in monthly costs needs
          about <strong>{breakEven.occupancyPct}% occupancy</strong> (
          {breakEven.staysNeeded} stays of {m.avgStayNights} nights) before it
          earns its first dollar. Price or costs above that line and the
          listing only works in peak season.
        </p>
        <p className="mt-3 text-slate-700">
          Run your own costs through the{" "}
          <Link href="/calculators/break-even-occupancy" className="font-medium text-amber-700 hover:underline">
            break-even calculator
          </Link>{" "}
          and the{" "}
          <Link href="/calculators/rental-income-projection" className="font-medium text-amber-700 hover:underline">
            income projection
          </Link>
          .
        </p>
      </section>

      {signupsOpen() && (
        <section className="mt-12 border-t border-slate-200 pt-8">
          <h2 className="font-display text-2xl font-semibold">One host-money tip a week</h2>
          <div className="mt-4">
            <SubscribeForm source={`market-${m.slug}`} />
          </div>
        </section>
      )}
    </div>
  );
}
