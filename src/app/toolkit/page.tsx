import { CheckoutButton } from "@/components/CheckoutButton";
import { SubscribeForm } from "@/components/SubscribeForm";
import { signupsOpen } from "@/lib/subscribers";
import { toolkitSales } from "@/lib/toolkit";

export function generateMetadata() {
  return {
    title: "Host Profit Toolkit",
    description:
      `The spreadsheets and templates behind a profitable short-term rental: pricing calendar, expense tracker, cleaning-margin tracker, welcome book, and guest messages. ${toolkitSales() ? "One payment, $29." : "Not on sale yet."}`,
  };
}

const INCLUDED = [
  {
    title: "Pricing calendar (12 months)",
    body: "Month-by-month rate ladder with event spikes, weekday discounts, and minimum-stay rules you fill in per listing.",
  },
  {
    title: "Expense and tax tracker",
    body: "Every cost category a host forgets, with monthly rollups that feed straight into the break-even calculator.",
  },
  {
    title: "Cleaning margin tracker",
    body: "Fee versus cleaner cost per turnover, flagged red the month a listing starts losing money on cleans.",
  },
  {
    title: "Welcome book template",
    body: "The guest book structure that cut our message volume: check-in, house rules, local picks, checkout.",
  },
  {
    title: "Guest message scripts",
    body: "Booking confirmation, pre-arrival, mid-stay, checkout, and review-request messages, ready to paste into any platform.",
  },
];

export default function ToolkitPage() {
  const onSale = toolkitSales() !== null;
  return (
    <>
      <div className="bg-field text-on-field">
        <div className="wrap pt-8 pb-12 md:pt-14 md:pb-16">
          <h1 className="max-w-3xl text-[min(3rem,12.3vw)] md:text-7xl">The Host Profit Toolkit</h1>
          <p className="mt-4 max-w-2xl text-lg md:text-xl">
            The calculators show you the numbers. The Toolkit is the working files behind them — the same spreadsheets and templates used to run real listings profitably.
          </p>
        </div>
      </div>

      <ul className="wrap py-10 md:py-14">
        {INCLUDED.map((item) => (
          <li key={item.title} className="border-b border-line py-5 md:grid md:grid-cols-[2fr_3fr] md:gap-8">
            <h2 className="font-sans text-xl leading-snug">{item.title}</h2>
            <p className="text-muted">{item.body}</p>
          </li>
        ))}
      </ul>

      <div className="bg-ink text-white">
        <div className="wrap py-14 md:py-20">
          {onSale ? (
            <>
              <p className="font-display text-5xl">$29, once.</p>
              <p className="mt-4 mb-7 max-w-xl">
                No subscription. Download the pack and keep it forever. The
                download link is shown and emailed to you after checkout.
              </p>
              <CheckoutButton />
            </>
          ) : (
            <>
              <p className="font-display text-5xl">Not on sale yet.</p>
              <p className="mt-4 max-w-xl">
                The list above is what the pack is planned to contain. Nothing can
                be bought today.
              </p>
              {signupsOpen() && (
                <>
                  <p className="mt-8 mb-3">Join the list to hear when it opens:</p>
                  <SubscribeForm source="toolkit" />
                </>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
