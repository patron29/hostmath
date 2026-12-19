import Link from "next/link";

export const metadata = {
  title: "All Calculators",
  description:
    "Every free HostMath calculator for short-term rental hosts: payout, break-even occupancy, cleaning margin, and income projection.",
};

const CALCS = [
  { href: "/calculators/airbnb-payout", title: "Airbnb Payout Calculator", body: "What lands in your account after the host fee, cleaning included." },
  { href: "/calculators/break-even-occupancy", title: "Break-Even Occupancy", body: "The exact occupancy where a listing stops losing money." },
  { href: "/calculators/cleaning-fee-margin", title: "Cleaning Fee Margin", body: "Whether your cleaning fee quietly makes or loses money each turn." },
  { href: "/calculators/rental-income-projection", title: "Income Projection", body: "Monthly and annual net at any rate and occupancy, costs included." },
];

export default function CalculatorsIndex() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="font-display text-4xl font-semibold">Calculators</h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">
        Four numbers decide whether a listing makes money. Run yours.
      </p>
      <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
        {CALCS.map((c, i) => (
          <Link key={c.href} href={c.href} className="group flex items-baseline gap-6 py-5">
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
  );
}
