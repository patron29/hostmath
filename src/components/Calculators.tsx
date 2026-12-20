"use client";

import { useMemo, useState } from "react";
import { Answer, CalculatorLayout, Field, Note, Parts, Row } from "@/components/calculator-parts";
import { Month, MonthKey } from "@/components/Month";
import {
  hostPayout,
  breakEvenOccupancy,
  cleaningMargin,
  incomeProjection,
  formatUsd,
} from "@/lib/calc";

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
    <CalculatorLayout
      fields={
        <>
          <Field label="Nightly rate" prefix="$" value={rate} onChange={setRate} />
          <Field label="Nights" value={nights} onChange={setNights} />
          <Field label="Cleaning fee" prefix="$" value={cleaning} onChange={setCleaning} />
          <Field label="Host fee" suffix="%" value={fee} onChange={setFee} step={0.5} />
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
    <CalculatorLayout
      fields={
        <>
          <Field label="Monthly costs" prefix="$" value={costs} onChange={setCosts} />
          <Field label="Nightly rate" prefix="$" value={rate} onChange={setRate} />
          <Field label="Host fee" suffix="%" value={fee} onChange={setFee} step={0.5} />
          <Field label="Cleaning margin per stay" prefix="$" value={margin} onChange={setMargin} />
          <Field label="Average stay, nights" value={stay} onChange={setStay} />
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
    <CalculatorLayout
      fields={
        <>
          <Field label="Cleaning fee charged" prefix="$" value={feeCharged} onChange={setFeeCharged} />
          <Field label="Cleaner cost" prefix="$" value={cost} onChange={setCost} />
          <Field label="Turnovers per month" value={turns} onChange={setTurns} />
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
    <CalculatorLayout
      fields={
        <>
          <Field label="Nightly rate" prefix="$" value={rate} onChange={setRate} />
          <Field label="Occupancy" suffix="%" value={occ} onChange={setOcc} />
          <Field label="Host fee" suffix="%" value={fee} onChange={setFee} step={0.5} />
          <Field label="Monthly costs" prefix="$" value={costs} onChange={setCosts} />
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
