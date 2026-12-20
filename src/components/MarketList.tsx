import Link from "next/link";
import { markets } from "@/lib/markets";

/** Links to the market pages, without the one that is already open. */
export function MarketList({ except }: { except?: string }) {
  return (
    <ul className="border-t border-line">
      {markets
        .filter((m) => m.slug !== except)
        .map((m) => (
          <li key={m.slug} className="border-b border-line">
            <Link
              href={`/markets/${m.slug}`}
              className="group flex flex-wrap items-baseline justify-between gap-x-6 py-4"
            >
              <span className="text-xl font-semibold underline-offset-4 group-hover:underline">
                {m.city}, {m.state}
              </span>
              <span className="text-muted">
                ${m.typicalNightlyRate} a night, {m.typicalOccupancyPct}% occupied
              </span>
            </Link>
          </li>
        ))}
    </ul>
  );
}
