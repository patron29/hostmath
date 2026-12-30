import Link from "next/link";
import { PayoutCalculator } from "@/components/Calculators";
import { CalculatorList } from "@/components/CalculatorList";
import { MarketList } from "@/components/MarketList";
import { SubscribeForm } from "@/components/SubscribeForm";
import { signupsOpen } from "@/lib/subscribers";
import { toolkitSales } from "@/lib/toolkit";

export const metadata = {
  title: "HostMath: Short-Term Rental Profit Calculators",
  description:
    "Free calculators for Airbnb hosts: real host payout, break-even occupancy, cleaning-fee margin, and income projections. Know your numbers before you set another rate.",
};

export default function HomePage() {
  const onSale = toolkitSales() !== null;
  return (
    <>
      <section className="bg-field text-on-field">
        <div className="wrap pt-6 pb-12 md:pt-10 md:pb-16">
          <PayoutCalculator
            intro={
              <>
                <h1 className="text-[min(3rem,12.3vw)] lg:text-6xl">Know what your rental actually earns.</h1>
                <p className="mt-4 mb-8 text-lg">
                HostMath works out your payout after fees, your break-even occupancy, and your
                cleaning margin in seconds.
                </p>
              </>
            }
          />
          {signupsOpen() && (
            <div className="mt-10">
              <SubscribeForm source="hero" />
            </div>
          )}
        </div>
      </section>

      <section className="wrap py-14 md:py-20">
        <h2 className="mb-6 text-4xl">The five numbers every host needs</h2>
        <CalculatorList />
      </section>

      <section className="wrap grid gap-6 pb-14 md:grid-cols-[2fr_3fr] md:gap-8 md:pb-20">
        <div>
          <h2 className="text-4xl">Market snapshots</h2>
          <p className="mt-3 text-muted">
            Typical rates and occupancy for the markets we know first-hand, with the math worked for you.
          </p>
          <p className="mt-3 text-muted">Figures are estimates for illustration, not a live market feed.</p>
        </div>
        <MarketList />
      </section>

      <section className="bg-soft">
        <div className="wrap py-14 md:py-20">
          <h2 className="max-w-3xl text-4xl">The Host Profit Toolkit: the working files behind the numbers.</h2>
          <p className="mt-4 max-w-2xl">
            Pricing calendar, expense tracker, cleaning-margin tracker, welcome-book template, and guest-message scripts.{" "}
            {onSale ? "One payment, yours forever." : "Not on sale yet."}
          </p>
          <Link href="/toolkit" className="btn mt-7">
            {onSale ? "See the Toolkit ($29)" : "Preview the Toolkit"}
          </Link>
        </div>
      </section>
    </>
  );
}
