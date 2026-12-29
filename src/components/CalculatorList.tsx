import Link from "next/link";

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
    body: "Whether your cleaning fee makes or loses money each turn.",
  },
  {
    href: "/calculators/rental-income-projection",
    title: "Income Projection",
    body: "Monthly and annual net at any rate and occupancy, costs included.",
  },
  {
    href: "/calculators/target-nightly-rate",
    title: "Target Nightly Rate",
    body: "The rate that gets you to your monthly goal.",
  },
];

/** Links to the calculators, without the one that is already open. */
export function CalculatorList({ except }: { except?: string }) {
  return (
    <ul className="border-t border-line">
      {CALCS.filter((c) => c.href !== except).map((c) => (
        <li key={c.href} className="border-b border-line">
          <Link href={c.href} className="group block py-5 md:grid md:grid-cols-[2fr_3fr] md:items-baseline md:gap-8 md:py-6">
            <span className="font-display block text-2xl underline-offset-4 group-hover:underline">{c.title}</span>
            <span className="block text-muted">{c.body}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
