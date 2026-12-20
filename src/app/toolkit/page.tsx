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
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="font-display max-w-3xl text-4xl font-semibold">
        The Host Profit Toolkit
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">
        The calculators show you the numbers. The Toolkit is the working files
        behind them — the same spreadsheets and templates used to run real
        listings profitably.
      </p>

      <div className="mt-10 divide-y divide-slate-200 border-y border-slate-200">
        {INCLUDED.map((item, i) => (
          <div key={item.title} className="flex items-baseline gap-6 py-5">
            <span className="font-display text-lg text-amber-700">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h2 className="text-lg font-semibold">{item.title}</h2>
              <p className="text-slate-600">{item.body}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 bg-slate-900 p-8 text-white">
        {onSale ? (
          <>
            <p className="font-display text-3xl font-semibold">$29, once.</p>
            <p className="mt-2 max-w-xl text-slate-300">
              No subscription. Download the pack and keep it forever. The
              download link is shown and emailed to you after checkout.
            </p>
            <div className="mt-6">
              <CheckoutButton />
            </div>
          </>
        ) : (
          <>
            <p className="font-display text-3xl font-semibold">Not on sale yet.</p>
            <p className="mt-2 max-w-xl text-slate-300">
              The list above is what the pack is planned to contain. Nothing can
              be bought today.
            </p>
            {signupsOpen() && (
              <>
                <p className="mt-6 text-sm text-slate-300">
                  Join the list to hear when it opens:
                </p>
                <div className="mt-3">
                  <SubscribeForm source="toolkit" />
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
