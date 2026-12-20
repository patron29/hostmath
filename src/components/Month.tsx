/** A 30-night month: nights that pay the costs, nights that earn, nights without a guest. */
export function Month({ paying = 0, earning = 0 }: { paying?: number; earning?: number }) {
  return (
    <div aria-hidden className="mt-6 mb-4 grid grid-cols-10 gap-1 sm:gap-1.5">
      {Array.from({ length: 30 }, (_, i) => (
        <span
          key={i}
          className={`aspect-square rounded-sm ${
            i < paying ? "bg-two" : i < paying + earning ? "bg-one" : "bg-white/15"
          }`}
        />
      ))}
    </div>
  );
}

export function MonthKey({ tone, children }: { tone: "paying" | "earning" | "empty"; children: React.ReactNode }) {
  const color = { paying: "bg-two", earning: "bg-one", empty: "bg-white/30" }[tone];
  return (
    <p className="flex items-baseline gap-2.5 py-1">
      <span aria-hidden className={`size-3 shrink-0 rounded-sm ${color}`} />
      <span>{children}</span>
    </p>
  );
}
