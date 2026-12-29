import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  PayoutCalculator,
  BreakEvenCalculator,
  CleaningCalculator,
  ProjectionCalculator,
  TargetRateCalculator,
} from "@/components/Calculators";
import { CalculatorList } from "@/components/CalculatorList";
import { SubscribeForm } from "@/components/SubscribeForm";
import { signupsOpen } from "@/lib/subscribers";

interface CalcDef {
  title: string;
  description: string;
  intro: string;
  how: string[];
  Component: (props: { intro?: React.ReactNode }) => React.JSX.Element;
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
      "Break-even occupancy is the occupancy that covers your costs. If your market cannot deliver it, the listing loses money no matter how good the photos are.",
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
      "When the cleaning fee is below your cleaner's price, every booking costs you money before the guest even arrives. This calculator shows that loss, or the profit, per month and per year.",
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
      "This projection subtracts the platform fee and your monthly costs, so you can budget against the annual number.",
    how: [
      "Booked nights come from occupancy applied to a 30-night month.",
      "Gross is booked nights times rate, minus the host fee.",
      "Net subtracts monthly costs. Annual is twelve of those months.",
    ],
    Component: ProjectionCalculator,
  },
  "target-nightly-rate": {
    title: "Target Nightly Rate Calculator",
    description:
      "Find the nightly rate your short-term rental needs to reach a monthly income goal, after the host fee and your costs.",
    intro:
      "Start from what you want to keep each month and work back to the rate. Then compare that rate with what similar listings near you charge.",
    how: [
      "Add your monthly goal and your monthly costs: that is what the bookings have to bring in.",
      "Booked nights come from occupancy applied to a 30-night month.",
      "Divide by those nights, after the host fee, and round up to a whole dollar. Cleaning fees are left out.",
    ],
    Component: TargetRateCalculator,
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
    <>
      <div className="bg-field text-on-field">
        <div className="wrap pt-3 pb-12 md:pb-16">
          <Link href="/calculators" className="link inline-flex min-h-11 items-center">
            All calculators
          </Link>
          <Component
            intro={
              <>
                <h1 className="mt-2 text-4xl lg:text-5xl">{calc.title}</h1>
                <p className="mt-4 mb-8 text-lg">{calc.intro}</p>
              </>
            }
          />
        </div>
      </div>
      <div className="wrap grid gap-14 py-14 md:gap-20 md:py-20">
        <section className="max-w-3xl">
          <h2 className="text-3xl">How it works</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-6">
            {calc.how.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
        {signupsOpen() && (
          <section>
            <h2 className="text-3xl">Get one host-money tip a week</h2>
            <p className="mt-2">Free. No spam. Unsubscribe anytime.</p>
            <div className="mt-5">
              <SubscribeForm source={`calc-${slug}`} />
            </div>
          </section>
        )}
        <section>
          <h2 className="mb-6 text-3xl">More calculators</h2>
          <CalculatorList except={`/calculators/${slug}`} />
        </section>
      </div>
    </>
  );
}
