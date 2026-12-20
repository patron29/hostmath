"use client";

import { useId, useMemo, useState } from "react";
import {
  hostPayout,
  breakEvenOccupancy,
  cleaningMargin,
  incomeProjection,
  formatUsd,
} from "@/lib/calc";

function Field({
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number;
}) {
  // Next keeps recently visited pages in the DOM, so label-based ids would repeat.
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
        {label}
      </label>
      <div className="mt-1 flex items-center border border-slate-300 bg-white px-3 focus-within:border-slate-900">
        {prefix && <span className="pr-1 text-slate-400">{prefix}</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          step={step}
          value={Number.isFinite(value) ? value : ""}
          onChange={(e) => onChange(e.target.valueAsNumber)}
          className="w-full py-2.5 text-base font-medium outline-none"
        />
        {suffix && <span className="pl-1 text-slate-400">{suffix}</span>}
      </div>
    </div>
  );
}

function ResultRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between border-b border-slate-100 py-2 last:border-0">
      <span className="text-sm text-slate-500">{label}</span>
      <span className={strong ? "font-display text-2xl font-semibold text-slate-950" : "text-base font-semibold"}>
        {value}
      </span>
    </div>
  );
}

export function PayoutCalculator() {
  const [rate, setRate] = useState(129);
  const [nights, setNights] = useState(3);
  const [cleaning, setCleaning] = useState(85);
  const [fee, setFee] = useState(3);
  const r = useMemo(() => {
    try {
      return hostPayout({ nightlyRate: rate || 0, nights: Math.max(1, Math.trunc(nights) || 1), cleaningFee: cleaning || 0, hostFeePct: fee || 0 });
    } catch {
      return null;
    }
  }, [rate, nights, cleaning, fee]);
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Nightly rate" prefix="$" value={rate} onChange={setRate} />
        <Field label="Nights" value={nights} onChange={setNights} />
        <Field label="Cleaning fee" prefix="$" value={cleaning} onChange={setCleaning} />
        <Field label="Host fee" suffix="%" value={fee} onChange={setFee} step={0.5} />
      </div>
      <div className="bg-slate-50 p-5">
        {r ? (
          <>
            <ResultRow label="You receive" value={formatUsd(r.payout)} strong />
            <ResultRow label="Per night" value={formatUsd(r.perNight)} />
            <ResultRow label="Stay total (rate + cleaning)" value={formatUsd(r.gross)} />
            <ResultRow label="Platform host fee" value={`−${formatUsd(r.hostFee)}`} />
          </>
        ) : (
          <p className="text-sm text-slate-500">Enter valid numbers to see your payout.</p>
        )}
      </div>
    </div>
  );
}

export function BreakEvenCalculator() {
  const [costs, setCosts] = useState(2100);
  const [rate, setRate] = useState(129);
  const [fee, setFee] = useState(3);
  const [margin, setMargin] = useState(25);
  const [stay, setStay] = useState(3);
  const r = useMemo(() => {
    try {
      return breakEvenOccupancy({ monthlyCosts: costs || 0, nightlyRate: rate || 0, hostFeePct: fee || 0, cleaningMarginPerStay: margin || 0, avgStayNights: Math.max(1, Math.trunc(stay) || 1) });
    } catch {
      return null;
    }
  }, [costs, rate, fee, margin, stay]);
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Monthly costs" prefix="$" value={costs} onChange={setCosts} />
        <Field label="Nightly rate" prefix="$" value={rate} onChange={setRate} />
        <Field label="Host fee" suffix="%" value={fee} onChange={setFee} step={0.5} />
        <Field label="Cleaning margin / stay" prefix="$" value={margin} onChange={setMargin} />
        <Field label="Avg stay (nights)" value={stay} onChange={setStay} />
      </div>
      <div className="bg-slate-50 p-5">
        {r && r.reachable ? (
          <>
            <ResultRow label="Break-even occupancy" value={`${r.occupancyPct}%`} strong />
            <ResultRow label="Nights needed / month" value={String(r.nightsNeeded)} />
            <ResultRow label="Stays needed / month" value={String(r.staysNeeded)} />
            <ResultRow label="Contribution / night" value={formatUsd(r.contributionPerNight)} />
          </>
        ) : (
          <p className="text-sm text-slate-500">
            At these numbers you cannot cover costs within a 30-night month. Raise the rate, lengthen stays, or cut fixed costs.
          </p>
        )}
      </div>
    </div>
  );
}

export function CleaningCalculator() {
  const [feeCharged, setFeeCharged] = useState(120);
  const [cost, setCost] = useState(85);
  const [turns, setTurns] = useState(8);
  const r = useMemo(() => {
    try {
      return cleaningMargin({ feeCharged: feeCharged || 0, cleanerCost: cost || 0, turnoversPerMonth: turns || 0 });
    } catch {
      return null;
    }
  }, [feeCharged, cost, turns]);
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Cleaning fee charged" prefix="$" value={feeCharged} onChange={setFeeCharged} />
        <Field label="Cleaner cost" prefix="$" value={cost} onChange={setCost} />
        <Field label="Turnovers / month" value={turns} onChange={setTurns} />
      </div>
      <div className="bg-slate-50 p-5">
        {r ? (
          <>
            <ResultRow label="Margin / year" value={formatUsd(r.annualMargin)} strong />
            <ResultRow label="Margin / turnover" value={formatUsd(r.marginPerTurnover)} />
            <ResultRow label="Margin / month" value={formatUsd(r.monthlyMargin)} />
            <ResultRow label="Markup on cleaner cost" value={r.markupPct === null ? "—" : `${r.markupPct}%`} />
            {r.marginPerTurnover < 0 && (
              <p className="pt-2 text-sm font-medium text-red-700">You lose money on every turnover. Raise the fee or renegotiate the clean.</p>
            )}
          </>
        ) : (
          <p className="text-sm text-slate-500">Enter valid numbers to see the margin.</p>
        )}
      </div>
    </div>
  );
}

export function ProjectionCalculator() {
  const [rate, setRate] = useState(139);
  const [occ, setOcc] = useState(60);
  const [fee, setFee] = useState(3);
  const [costs, setCosts] = useState(1900);
  const r = useMemo(() => {
    try {
      return incomeProjection({ nightlyRate: rate || 0, occupancyPct: Math.min(100, Math.max(0, occ || 0)), hostFeePct: fee || 0, monthlyCosts: costs || 0 });
    } catch {
      return null;
    }
  }, [rate, occ, fee, costs]);
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Nightly rate" prefix="$" value={rate} onChange={setRate} />
        <Field label="Occupancy" suffix="%" value={occ} onChange={setOcc} />
        <Field label="Host fee" suffix="%" value={fee} onChange={setFee} step={0.5} />
        <Field label="Monthly costs" prefix="$" value={costs} onChange={setCosts} />
      </div>
      <div className="bg-slate-50 p-5">
        {r ? (
          <>
            <ResultRow label="Net / year" value={formatUsd(r.annualNet)} strong />
            <ResultRow label="Net / month" value={formatUsd(r.monthlyNet)} />
            <ResultRow label="Gross / month (after fees)" value={formatUsd(r.monthlyGross)} />
            <ResultRow label="Booked nights / month" value={String(r.bookedNightsPerMonth)} />
          </>
        ) : (
          <p className="text-sm text-slate-500">Enter valid numbers to see the projection.</p>
        )}
      </div>
    </div>
  );
}
