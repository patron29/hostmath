import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getMarket, markets } from "@/lib/markets";
import { incomeProjection, breakEvenOccupancy, formatUsd } from "@/lib/calc";
import { Row } from "@/components/calculator-parts";
import { MarketList } from "@/components/MarketList";
import { Month, MonthKey } from "@/components/Month";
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

  const booked = Math.round(projection.bookedNightsPerMonth);
  const paying = Math.min(booked, breakEven.nightsNeeded);

  return (
    <>
      <div className="bg-field text-on-field">
        <div className="wrap grid gap-8 pt-8 pb-12 md:grid-cols-2 md:gap-10 md:pt-14 md:pb-16">
          <div>
            <h1 className="text-5xl md:text-6xl">
              Hosting in {m.city}, {m.state}
            </h1>
            <p className="mt-4 text-lg">{m.note}</p>
            <p className="mt-4">Figures are editorial estimates for illustration, not a live market feed.</p>
          </div>
          <div className="rounded-2xl bg-ink p-5 text-white sm:p-7">
            <p>Gross after fees per month</p>
            <p className="font-display mt-1 text-6xl text-one sm:text-7xl">{formatUsd(projection.monthlyGross)}</p>
            <Month paying={paying} earning={booked - paying} />
            <MonthKey tone="paying">{paying} nights go to $2,000 in monthly costs</MonthKey>
            {booked > paying && <MonthKey tone="earning">{booked - paying} booked nights earn money</MonthKey>}
            <MonthKey tone="empty">{30 - booked} nights without a guest</MonthKey>
            <div className="mt-4">
              <Row label="Typical nightly rate" value={formatUsd(m.typicalNightlyRate)} />
              <Row label="Typical occupancy" value={`${m.typicalOccupancyPct}%`} />
            </div>
          </div>
        </div>
      </div>

      <div className="wrap grid gap-14 py-14 md:gap-20 md:py-20">
        <section className="max-w-3xl">
          <h2 className="text-3xl">The break-even line in {m.city}</h2>
          <p className="mt-4">
            At the typical rate, after a 3% host fee, a listing carrying $2,000 in monthly costs needs
            about <strong>{breakEven.occupancyPct}% occupancy</strong> (
            {breakEven.staysNeeded} stays of {m.avgStayNights} nights) before it
            earns its first dollar. Price or costs above that line and the
            listing only works in peak season.
          </p>
          <p className="mt-4">
            Run your own costs through the{" "}
            <Link href="/calculators/break-even-occupancy" className="link">
              break-even calculator
            </Link>{" "}
            and the{" "}
            <Link href="/calculators/rental-income-projection" className="link">
              income projection
            </Link>
            .
          </p>
        </section>
        {signupsOpen() && (
          <section>
            <h2 className="text-3xl">One host-money tip a week</h2>
            <div className="mt-5">
              <SubscribeForm source={`market-${m.slug}`} />
            </div>
          </section>
        )}
        <section>
          <h2 className="mb-6 text-3xl">Other markets</h2>
          <MarketList except={m.slug} />
        </section>
      </div>
    </>
  );
}
