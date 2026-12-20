import Link from "next/link";
import { PayoutCalculator } from "@/components/Calculators";
import { SubscribeForm } from "@/components/SubscribeForm";
import { signupsOpen } from "@/lib/subscribers";
import { toolkitSales } from "@/lib/toolkit";
import { markets } from "@/lib/markets";

export const metadata = {
  title: "HostMath — Short-Term Rental Profit Calculators",
  description:
    "Free calculators for Airbnb hosts: real host payout, break-even occupancy, cleaning-fee margin, and income projections. Know your numbers before you set another rate.",
};

const CALCS = [
  {
    href: "/calculators/airbnb-payout",
    title: "Airbnb Payout Calculator",
    body: "What lands in your account after the host fee, cleaning included.",
  },
  {
    href: "/calculators/break-even-occupancy",
    title: "Break-Even Occupancy",
    body: "The exact occupancy where a listing stops losing money.",
  },
  {
    href: "/calculators/cleaning-fee-margin",
    title: "Cleaning Fee Margin",
    body: "Whether your cleaning fee quietly makes or loses money each turn.",
  },
  {
    href: "/calculators/rental-income-projection",
    title: "Income Projection",
    body: "Monthly and annual net at any rate and occupancy, costs included.",
  },
];

export default function HomePage() {
  const onSale = toolkitSales() !== null;
  return (
    <div>
      <section className="border-b border-slate-200 bg-slate-900 text-white">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h1 className="font-display max-w-3xl text-5xl leading-[1.05] font-semibold">
            Know what your rental <span className="text-amber-400">actually</span> earns.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-300">
            Most hosts set rates by gut feel. HostMath runs the real numbers —
            payout after fees, break-even occupancy, cleaning margin — in seconds.
          </p>
          {signupsOpen() && (
            <div className="mt-8">
              <SubscribeForm source="hero" />
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-3xl font-semibold">Start with your payout</h2>
          <Link href="/calculators" className="text-sm font-medium text-amber-700 hover:text-amber-600">
            All calculators →
          </Link>
        </div>
        <p className="mt-2 max-w-2xl text-slate-600">
          Enter a stay and see what you keep. Cleaning fee and platform host fee included.
        </p>
        <div className="mt-8 border border-slate-200 p-6">
          <PayoutCalculator />
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <h2 className="font-display text-3xl font-semibold">The four numbers every host needs</h2>
          <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
            {CALCS.map((c, i) => (
              <Link
                key={c.href}
                href={c.href}
                className="group flex items-baseline gap-6 py-5"
              >
                <span className="font-display text-lg text-amber-700">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1">
                  <span className="block text-lg font-semibold group-hover:underline">{c.title}</span>
                  <span className="block text-slate-600">{c.body}</span>
                </span>
                <span aria-hidden className="text-slate-400 group-hover:text-slate-900">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-semibold">Market snapshots</h2>
            <p className="mt-2 text-slate-600">
              Typical rates and occupancy for the markets we know first-hand, with the math worked for you.
            </p>
          </div>
          <ul className="divide-y divide-slate-200 border-y border-slate-200">
            {markets.map((m) => (
              <li key={m.slug}>
                <Link href={`/markets/${m.slug}`} className="flex items-baseline justify-between py-4 hover:underline">
                  <span className="font-medium">
                    {m.city}, {m.state}
                  </span>
                  <span className="text-sm text-slate-500">
                    ${m.typicalNightlyRate}/night · {m.typicalOccupancyPct}% occupied
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-slate-900 text-white">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <h2 className="font-display max-w-2xl text-3xl font-semibold">
            The Host Profit Toolkit: the working files behind the numbers.
          </h2>
          <p className="mt-3 max-w-2xl text-slate-300">
            Pricing calendar, expense tracker, cleaning-margin tracker, welcome-book
            template, and guest-message scripts.{" "}
            {onSale ? "One payment, yours forever." : "Not on sale yet."}
          </p>
          <Link
            href="/toolkit"
            className="mt-6 inline-block bg-amber-700 px-6 py-3 font-semibold text-white hover:bg-amber-600"
          >
            {onSale ? "See the Toolkit — $29" : "Preview the Toolkit"}
          </Link>
        </div>
      </section>
    </div>
  );
}
