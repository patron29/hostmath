"use client";

import { useMemo, type ReactNode } from "react";
import { Answer, CalculatorLayout, Field, Note, Parts, Row } from "@/components/calculator-parts";
import { Month, MonthKey } from "@/components/Month";
import {
  hostPayout,
  breakEvenOccupancy,
  cleaningMargin,
  incomeProjection,
  targetRate,
  formatUsd,
} from "@/lib/calc";
import { useNumbers } from "@/components/use-numbers";

export function PayoutCalculator({ intro }: { intro?: ReactNode }) {
  const { values, set, share } = useNumbers({ rate: 129, nights: 3, cleaning: 85, fee: 3 });
  const { rate, nights, cleaning, fee } = values;
  const r = useMemo(() => {
    try {
      return hostPayout({ nightlyRate: rate || 0, nights: Math.max(1, Math.trunc(nights) || 1), cleaningFee: cleaning || 0, hostFeePct: fee || 0 });
    } catch {
      return null;
    }
  }, [rate, nights, cleaning, fee]);
  return (
    <CalculatorLayout
      intro={intro}
      share={share}
      fields={
        <>
          <Field label="Nightly rate" prefix="$" value={rate} onChange={set("rate")} />
          <Field label="Nights" value={nights} onChange={set("nights")} />
          <Field label="Cleaning fee" prefix="$" value={cleaning} onChange={set("cleaning")} />
          <Field label="Host fee" suffix="%" value={fee} onChange={set("fee")} step={0.5} />
        </>
      }
    >
      {r ? (
        <>
          <Answer label="You receive" value={formatUsd(r.payout)} />
          <Parts
            parts={[
              { label: "Yours", amount: r.payout, tone: "one" },
              { label: "Platform host fee", amount: r.hostFee, tone: "two" },
            ]}
          />
          <Row label="Guest pays, rate and cleaning" value={formatUsd(r.gross)} />
          <Row label="You receive per night" value={formatUsd(r.perNight)} />
        </>
      ) : (
        <Note>Enter valid numbers to see your payout.</Note>
      )}
    </CalculatorLayout>
  );
}

export function BreakEvenCalculator({ intro }: { intro?: ReactNode }) {
  const { values, set, share } = useNumbers({ costs: 2100, rate: 129, fee: 3, margin: 25, stay: 3 });
  const { costs, rate, fee, margin, stay } = values;
  const r = useMemo(() => {
    try {
      return breakEvenOccupancy({ monthlyCosts: costs || 0, nightlyRate: rate || 0, hostFeePct: fee || 0, cleaningMarginPerStay: margin || 0, avgStayNights: Math.max(1, Math.trunc(stay) || 1) });
    } catch {
      return null;
    }
  }, [costs, rate, fee, margin, stay]);
  return (
    <CalculatorLayout
      intro={intro}
      share={share}
      fields={
        <>
          <Field label="Monthly costs" prefix="$" value={costs} onChange={set("costs")} />
          <Field label="Nightly rate" prefix="$" value={rate} onChange={set("rate")} />
          <Field label="Host fee" suffix="%" value={fee} onChange={set("fee")} step={0.5} />
          <Field label="Cleaning margin per stay" prefix="$" value={margin} onChange={set("margin")} />
          <Field label="Average stay, nights" value={stay} onChange={set("stay")} />
        </>
      }
    >
      {r && r.reachable ? (
        <>
          <Answer label="Break-even occupancy" value={`${r.occupancyPct}%`} />
          <Month paying={r.nightsNeeded} earning={30 - r.nightsNeeded} />
          <MonthKey tone="paying">{r.nightsNeeded} nights pay your monthly costs</MonthKey>
          <MonthKey tone="earning">{30 - r.nightsNeeded} nights left that can earn you money</MonthKey>
          <div className="mt-4">
            <Row label="Stays needed per month" value={String(r.staysNeeded)} />
            <Row label="Each night brings in" value={formatUsd(r.contributionPerNight)} />
          </div>
        </>
      ) : (
        <Note>
          {r
            ? "At these numbers you cannot cover costs within a 30-night month. Raise the rate, lengthen stays, or cut fixed costs."
            : "Enter valid numbers to see your break-even point."}
        </Note>
      )}
    </CalculatorLayout>
  );
}

export function CleaningCalculator({ intro }: { intro?: ReactNode }) {
  const { values, set, share } = useNumbers({ feeCharged: 120, cost: 85, turns: 8 });
  const { feeCharged, cost, turns } = values;
  const r = useMemo(() => {
    try {
      return cleaningMargin({ feeCharged: feeCharged || 0, cleanerCost: cost || 0, turnoversPerMonth: turns || 0 });
    } catch {
      return null;
    }
  }, [feeCharged, cost, turns]);
  return (
    <CalculatorLayout
      intro={intro}
      share={share}
      fields={
        <>
          <Field label="Cleaning fee charged" prefix="$" value={feeCharged} onChange={set("feeCharged")} />
          <Field label="Cleaner cost" prefix="$" value={cost} onChange={set("cost")} />
          <Field label="Turnovers per month" value={turns} onChange={set("turns")} />
        </>
      }
    >
      {r ? (
        <>
          <Answer label="Cleaning margin per year" value={formatUsd(r.annualMargin)} />
          {r.marginPerTurnover < 0 ? (
            <Note>You lose money on every turnover. Raise the fee or renegotiate the clean.</Note>
          ) : (
            <Parts
              parts={[
                { label: "You keep per turnover", amount: r.marginPerTurnover, tone: "one" },
                { label: "Goes to the cleaner", amount: cost || 0, tone: "two" },
              ]}
            />
          )}
          <div className="mt-4">
            {r.marginPerTurnover < 0 && <Row label="Margin per turnover" value={formatUsd(r.marginPerTurnover)} />}
            <Row label="Margin per month" value={formatUsd(r.monthlyMargin)} />
            <Row label="Markup on cleaner cost" value={r.markupPct === null ? "—" : `${r.markupPct}%`} />
          </div>
        </>
      ) : (
        <Note>Enter valid numbers to see the margin.</Note>
      )}
    </CalculatorLayout>
  );
}

export function ProjectionCalculator({ intro }: { intro?: ReactNode }) {
  const { values, set, share } = useNumbers({ rate: 139, occ: 60, fee: 3, costs: 1900 });
  const { rate, occ, fee, costs } = values;
  const r = useMemo(() => {
    try {
      return incomeProjection({ nightlyRate: rate || 0, occupancyPct: Math.min(100, Math.max(0, occ || 0)), hostFeePct: fee || 0, monthlyCosts: costs || 0 });
    } catch {
      return null;
    }
  }, [rate, occ, fee, costs]);
  return (
    <CalculatorLayout
      intro={intro}
      share={share}
      fields={
        <>
          <Field label="Nightly rate" prefix="$" value={rate} onChange={set("rate")} />
          <Field label="Occupancy" suffix="%" value={occ} onChange={set("occ")} />
          <Field label="Host fee" suffix="%" value={fee} onChange={set("fee")} step={0.5} />
          <Field label="Monthly costs" prefix="$" value={costs} onChange={set("costs")} />
        </>
      }
    >
      {r ? (
        <>
          <Answer label="Net per year" value={formatUsd(r.annualNet)} />
          <Month earning={Math.round(r.bookedNightsPerMonth)} />
          <MonthKey tone="earning">{r.bookedNightsPerMonth} booked nights per month</MonthKey>
          <div className="mt-4">
            <Row label="Per month after fees" value={formatUsd(r.monthlyGross)} />
            <Row label="Per month after fees and costs" value={formatUsd(r.monthlyNet)} />
          </div>
          {r.monthlyNet < 0 && <Note>At this rate and occupancy the costs are higher than what comes in.</Note>}
        </>
      ) : (
        <Note>Enter valid numbers to see the projection.</Note>
      )}
    </CalculatorLayout>
  );
}

const OTHER_OCCUPANCIES = [40, 50, 60, 70, 80];

export function TargetRateCalculator({ intro }: { intro?: ReactNode }) {
  const { values, set, share } = useNumbers({ goal: 1500, costs: 2100, occ: 60, fee: 3 });
  const { goal, costs, occ, fee } = values;
  const rateAt = useMemo(() => {
    return (occupancyPct: number) => {
      try {
        return targetRate({ monthlyGoal: goal || 0, monthlyCosts: costs || 0, occupancyPct, hostFeePct: fee || 0 });
      } catch {
        return null;
      }
    };
  }, [goal, costs, fee]);
  const occupancy = Math.min(100, Math.max(0, occ || 0));
  const rate = rateAt(occupancy);
  return (
    <CalculatorLayout
      intro={intro}
      share={share}
      fields={
        <>
          <Field label="Goal per month, after costs" prefix="$" value={goal} onChange={set("goal")} step={50} />
          <Field label="Monthly costs" prefix="$" value={costs} onChange={set("costs")} step={50} />
          <Field label="Occupancy" suffix="%" value={occ} onChange={set("occ")} />
          <Field label="Host fee" suffix="%" value={fee} onChange={set("fee")} step={0.5} />
        </>
      }
    >
      {rate !== null ? (
        <>
          {/* Rounded up: a dollar less would miss the goal. */}
          <Answer label="Nightly rate you need" value={formatUsd(Math.ceil(rate))} />
          <Month earning={Math.round(occupancy * 0.3)} />
          <MonthKey tone="earning">{Math.round(occupancy * 3) / 10} booked nights per month</MonthKey>
          <h2 className="mt-5 mb-2 text-xl">The same goal at other occupancies</h2>
          {OTHER_OCCUPANCIES.filter((pct) => pct !== occupancy).map((pct) => (
            <Row key={pct} label={`${pct}% booked`} value={formatUsd(Math.ceil(rateAt(pct) ?? 0))} />
          ))}
        </>
      ) : (
        <Note>No rate can reach this goal. Check the occupancy and the host fee.</Note>
      )}
    </CalculatorLayout>
  );
}
