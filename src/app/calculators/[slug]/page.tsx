import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  PayoutCalculator,
  BreakEvenCalculator,
  CleaningCalculator,
  ProjectionCalculator,
} from "@/components/Calculators";
import { SubscribeForm } from "@/components/SubscribeForm";
import { signupsOpen } from "@/lib/subscribers";

interface CalcDef {
  title: string;
  description: string;
  intro: string;
  how: string[];
  Component: () => React.JSX.Element;
}

const CALCS: Record<string, CalcDef> = {
  "airbnb-payout": {
    title: "Airbnb Payout Calculator",
    description:
      "Calculate your real Airbnb host payout after the host service fee, including the cleaning fee. Free, instant, no signup.",
    intro:
      "Your payout is not your nightly rate times nights. The platform takes its host fee off the whole stay, cleaning fee included. This calculator shows the exact amount that lands in your account.",
    how: [
      "Add the cleaning fee to the nightly subtotal to get the gross stay value.",
      "Apply the host service fee (3% on most Airbnb listings) to that gross.",
      "The rest is your payout; per-night shows the true rate you earned.",
    ],
    Component: PayoutCalculator,
  },
  "break-even-occupancy": {
    title: "Break-Even Occupancy Calculator",
    description:
      "Find the occupancy your short-term rental needs just to cover its monthly costs, based on your rate, costs, and average stay.",
    intro:
      "Break-even occupancy is the floor under every pricing decision. If your market cannot deliver it, the listing loses money no matter how good the photos are.",
    how: [
      "Each stay contributes its nightly revenue after the host fee, plus any cleaning margin you keep.",
      "Divide monthly fixed costs by that per-stay contribution and round up to whole stays.",
      "Convert stays to nights and compare against a 30-night month.",
    ],
    Component: BreakEvenCalculator,
  },
  "cleaning-fee-margin": {
    title: "Cleaning Fee Margin Calculator",
    description:
      "See whether your Airbnb cleaning fee makes or loses money on every turnover, per month and per year.",
    intro:
      "A cleaning fee set below your cleaner's price is a silent leak: every booking costs you money before the guest even arrives. This calculator annualizes that leak — or the profit.",
    how: [
      "Margin per turnover is the fee charged minus what the cleaner actually costs.",
      "Multiply by monthly turnovers for the monthly figure, then by twelve.",
      "Markup shows margin as a percentage of cleaner cost, the number to renegotiate against.",
    ],
    Component: CleaningCalculator,
  },
  "rental-income-projection": {
    title: "Rental Income Projection Calculator",
    description:
      "Project monthly and annual net income for a short-term rental at any nightly rate and occupancy, after platform fees and monthly costs.",
    intro:
      "Projections fail when they stop at gross revenue. This one subtracts the platform fee and your monthly costs, so the annual number is one you can budget against.",
    how: [
      "Booked nights come from occupancy applied to a 30-night month.",
      "Gross is booked nights times rate, minus the host fee.",
      "Net subtracts monthly costs; annual is simply twelve honest months.",
    ],
    Component: ProjectionCalculator,
  },
};

export function generateStaticParams() {
  return Object.keys(CALCS).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const calc = CALCS[slug];
  if (!calc) return {};
  return { title: calc.title, description: calc.description };
}

export default async function CalculatorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const calc = CALCS[slug];
  if (!calc) notFound();
  const { Component } = calc;
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <Link href="/calculators" className="text-sm font-medium text-amber-700 hover:text-amber-600">
        ← All calculators
      </Link>
      <h1 className="font-display mt-3 text-4xl font-semibold">{calc.title}</h1>
      <p className="mt-3 max-w-3xl text-lg text-slate-600">{calc.intro}</p>
      <div className="mt-8 border border-slate-200 p-6">
        <Component />
      </div>
      <section className="mt-12 max-w-3xl">
        <h2 className="font-display text-2xl font-semibold">How it works</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-slate-700">
          {calc.how.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      {signupsOpen() && (
        <section className="mt-12 border-t border-slate-200 pt-8">
          <h2 className="font-display text-2xl font-semibold">Get one host-money tip a week</h2>
          <p className="mt-2 text-slate-600">Free. No spam. Unsubscribe anytime.</p>
          <div className="mt-4">
            <SubscribeForm source={`calc-${slug}`} />
          </div>
        </section>
      )}
    </div>
  );
}
