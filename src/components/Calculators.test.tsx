/** @jest-environment jsdom */
import { fireEvent, render, screen } from "@testing-library/react";
import {
  BreakEvenCalculator,
  CleaningCalculator,
  PayoutCalculator,
  ProjectionCalculator,
  TargetRateCalculator,
} from "./Calculators";

beforeEach(() => {
  // The numbers live in the address, so each test starts from a clean one.
  window.history.replaceState(null, "", "/");
});

function type(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

/** The amount shown beside a label. */
function amount(label: string) {
  const line = screen.getByText(label).parentElement!;
  return line.textContent!.replace(label, "");
}

const shown = (text: string | RegExp) => screen.queryByText(text) !== null;

it("starts every calculator with sensible numbers", () => {
  const numbers = (calculator: React.ReactElement) => {
    const { unmount } = render(calculator);
    const values = screen.getAllByRole<HTMLInputElement>("spinbutton").map((field) => field.valueAsNumber);
    unmount();
    return values;
  };
  expect(numbers(<PayoutCalculator />)).toEqual([129, 3, 85, 3]);
  expect(numbers(<BreakEvenCalculator />)).toEqual([2100, 129, 3, 25, 3]);
  expect(numbers(<CleaningCalculator />)).toEqual([120, 85, 8]);
  expect(numbers(<ProjectionCalculator />)).toEqual([139, 60, 3, 1900]);
  expect(numbers(<TargetRateCalculator />)).toEqual([1500, 2100, 60, 3]);
});

describe("PayoutCalculator", () => {
  it("shows the payout for the starting numbers", () => {
    render(<PayoutCalculator />);
    // 129 x 3 + 85 = 472, less 3% (14.16) = 457.84, or 152.61 a night.
    expect(amount("You receive")).toBe("$458");
    expect(amount("Yours")).toBe("$458");
    expect(amount("Platform host fee")).toBe("$14");
    expect(amount("Guest pays, rate and cleaning")).toBe("$472");
    expect(amount("You receive per night")).toBe("$153");
  });

  it("follows every field", () => {
    render(<PayoutCalculator />);
    type("Nightly rate", "200");
    type("Nights", "4");
    type("Cleaning fee", "100");
    type("Host fee", "15");
    // 200 x 4 + 100 = 900, less 15% (135) = 765, or 191.25 a night.
    expect(amount("You receive")).toBe("$765");
    expect(amount("Platform host fee")).toBe("$135");
    expect(amount("You receive per night")).toBe("$191");
  });

  it("counts whole nights, and one night when the field is empty", () => {
    render(<PayoutCalculator />);
    type("Nights", "2.9");
    // 129 x 2 + 85 = 343, less 3% = 332.71.
    expect(amount("You receive")).toBe("$333");
    type("Nights", "");
    // 129 + 85 = 214, less 3% = 207.58.
    expect(amount("You receive")).toBe("$208");
  });

  it("counts emptied amounts as zero", () => {
    render(<PayoutCalculator />);
    type("Nightly rate", "");
    type("Cleaning fee", "");
    type("Host fee", "");
    expect(amount("You receive")).toBe("$0");
  });

  it.each([
    ["a negative rate", "Nightly rate", "-1"],
    ["a fee over 100%", "Host fee", "101"],
  ])("asks for valid numbers for %s", (_name, field, value) => {
    render(<PayoutCalculator />);
    type(field, value);
    expect(shown("Enter valid numbers to see your payout.")).toBe(true);
    expect(shown("You receive")).toBe(false);
  });

  it("opens with the numbers of a shared link and can start over", () => {
    window.history.replaceState(null, "", "/#rate=200&nights=1&cleaning=0&fee=0");
    render(<PayoutCalculator />);
    expect(amount("You receive")).toBe("$200");
    fireEvent.click(screen.getByRole("button", { name: "Start over" }));
    expect(amount("You receive")).toBe("$458");
    expect(window.location.hash).toBe("");
  });
});

describe("BreakEvenCalculator", () => {
  it("shows the break-even month for the starting numbers", () => {
    render(<BreakEvenCalculator />);
    // A stay brings 129 x 3 less 3%, plus 25 = 400.39. 2100 / 400.39 = 5.2, so 6 stays, 18 nights.
    expect(amount("Break-even occupancy")).toBe("60%");
    expect(shown("18 nights pay your monthly costs")).toBe(true);
    expect(shown("12 nights left that can earn you money")).toBe(true);
    expect(amount("Stays needed per month")).toBe("6");
    expect(amount("Each night brings in")).toBe("$133");
  });

  it("follows every field", () => {
    render(<BreakEvenCalculator />);
    type("Monthly costs", "1000");
    type("Nightly rate", "100");
    type("Host fee", "10");
    type("Cleaning margin per stay", "20");
    type("Average stay, nights", "2");
    // A stay brings 200 less 10%, plus 20 = 200. 1000 / 200 = 5 stays, 10 nights.
    expect(amount("Break-even occupancy")).toBe("33.33%");
    expect(amount("Stays needed per month")).toBe("5");
    expect(amount("Each night brings in")).toBe("$100");
  });

  it("counts an empty stay length as one night", () => {
    render(<BreakEvenCalculator />);
    type("Average stay, nights", "");
    // 129 less 3%, plus 25 = 150.13. 2100 / 150.13 = 13.99, so 14 nights.
    expect(shown("14 nights pay your monthly costs")).toBe(true);
  });

  it("counts emptied amounts as zero", () => {
    render(<BreakEvenCalculator />);
    type("Host fee", "");
    type("Cleaning margin per stay", "");
    expect(amount("Each night brings in")).toBe("$129");
    type("Nightly rate", "");
    type("Cleaning margin per stay", "300");
    expect(amount("Each night brings in")).toBe("$100");
  });

  it("needs no nights when there are no costs", () => {
    render(<BreakEvenCalculator />);
    type("Monthly costs", "");
    expect(amount("Break-even occupancy")).toBe("0%");
    expect(shown("30 nights left that can earn you money")).toBe(true);
  });

  it("says when a month is too short to cover the costs", () => {
    render(<BreakEvenCalculator />);
    type("Monthly costs", "9000");
    expect(shown(/^At these numbers you cannot cover costs/)).toBe(true);
    type("Monthly costs", "100");
    type("Nightly rate", "");
    type("Host fee", "");
    type("Cleaning margin per stay", "");
    expect(shown(/^At these numbers you cannot cover costs/)).toBe(true);
  });

  it("asks for valid numbers for a fee over 100%", () => {
    render(<BreakEvenCalculator />);
    type("Host fee", "101");
    expect(shown("Enter valid numbers to see your break-even point.")).toBe(true);
  });
});

describe("CleaningCalculator", () => {
  it("shows the margin for the starting numbers", () => {
    render(<CleaningCalculator />);
    // 120 - 85 = 35 a turnover, 280 a month, 3360 a year, 35 / 85 = 41.18%.
    expect(amount("Cleaning margin per year")).toBe("$3,360");
    expect(amount("You keep per turnover")).toBe("$35");
    expect(amount("Goes to the cleaner")).toBe("$85");
    expect(amount("Margin per month")).toBe("$280");
    expect(amount("Markup on cleaner cost")).toBe("41.18%");
    expect(shown("Margin per turnover")).toBe(false);
  });

  it("warns about a loss on every turnover", () => {
    render(<CleaningCalculator />);
    type("Cleaning fee charged", "75");
    // 75 - 85 = -10 a turnover, -80 a month, -960 a year, -10 / 85 = -11.76%.
    expect(shown(/^You lose money on every turnover\./)).toBe(true);
    expect(amount("Cleaning margin per year")).toBe("-$960");
    expect(amount("Margin per turnover")).toBe("-$10");
    expect(amount("Margin per month")).toBe("-$80");
    expect(amount("Markup on cleaner cost")).toBe("-11.76%");
    expect(shown("You keep per turnover")).toBe(false);
  });

  it("calls a fee that only covers the cleaner neither a loss nor a gain", () => {
    render(<CleaningCalculator />);
    type("Cleaning fee charged", "85");
    expect(shown(/^You lose money on every turnover\./)).toBe(false);
    expect(amount("You keep per turnover")).toBe("$0");
    expect(amount("Markup on cleaner cost")).toBe("0%");
  });

  it("has no markup when the cleaner is free, and no margin without turnovers", () => {
    render(<CleaningCalculator />);
    type("Cleaner cost", "");
    expect(amount("Markup on cleaner cost")).toBe("\u2014");
    expect(amount("Goes to the cleaner")).toBe("$0");
    type("Turnovers per month", "");
    expect(amount("Cleaning margin per year")).toBe("$0");
    expect(amount("You keep per turnover")).toBe("$120");
  });

  it("counts an empty fee as nothing charged, and asks for valid numbers below zero", () => {
    render(<CleaningCalculator />);
    type("Cleaning fee charged", "");
    expect(amount("Margin per turnover")).toBe("-$85");
    type("Cleaning fee charged", "-1");
    expect(shown("Enter valid numbers to see the margin.")).toBe(true);
  });
});

describe("ProjectionCalculator", () => {
  it("shows the projection for the starting numbers", () => {
    render(<ProjectionCalculator />);
    // 18 nights x 139 = 2502, less 3% = 2426.94, less 1900 = 526.94, x 12 = 6323.28.
    expect(amount("Net per year")).toBe("$6,323");
    expect(shown("18 booked nights per month")).toBe(true);
    expect(amount("Per month after fees")).toBe("$2,427");
    expect(amount("Per month after fees and costs")).toBe("$527");
    expect(shown(/costs are higher than what comes in/)).toBe(false);
  });

  it("keeps the occupancy between 0% and 100%", () => {
    render(<ProjectionCalculator />);
    type("Occupancy", "150");
    // 30 x 139 = 4170, less 3% = 4044.90, less 1900 = 2144.90, x 12 = 25738.80.
    expect(shown("30 booked nights per month")).toBe(true);
    expect(amount("Net per year")).toBe("$25,739");
    type("Occupancy", "-20");
    expect(shown("0 booked nights per month")).toBe(true);
    expect(amount("Net per year")).toBe("-$22,800");
  });

  it("warns when the costs are higher than the income", () => {
    render(<ProjectionCalculator />);
    type("Occupancy", "");
    expect(shown("0 booked nights per month")).toBe(true);
    expect(shown("At this rate and occupancy the costs are higher than what comes in.")).toBe(true);
  });

  it("does not warn when the income covers the costs exactly", () => {
    render(<ProjectionCalculator />);
    type("Host fee", "0");
    type("Monthly costs", "2502");
    expect(amount("Net per year")).toBe("$0");
    expect(shown("At this rate and occupancy the costs are higher than what comes in.")).toBe(false);
  });

  it("counts emptied amounts as zero and asks for valid numbers for a fee over 100%", () => {
    render(<ProjectionCalculator />);
    type("Host fee", "");
    type("Monthly costs", "");
    expect(amount("Per month after fees and costs")).toBe("$2,502");
    type("Nightly rate", "");
    expect(amount("Net per year")).toBe("$0");
    type("Host fee", "101");
    expect(shown("Enter valid numbers to see the projection.")).toBe(true);
  });
});

describe("TargetRateCalculator", () => {
  it("shows the rate for the starting numbers and for other occupancies", () => {
    render(<TargetRateCalculator />);
    // 1500 + 2100 = 3600. At 60%: 3600 / (18 x 0.97) = 206.19, rounded up.
    expect(amount("Nightly rate you need")).toBe("$207");
    expect(shown("18 booked nights per month")).toBe(true);
    // 3600 / 11.64 = 309.28, / 14.55 = 247.42, / 20.37 = 176.73, / 23.28 = 154.64.
    expect(amount("40% booked")).toBe("$310");
    expect(amount("50% booked")).toBe("$248");
    expect(amount("70% booked")).toBe("$177");
    expect(amount("80% booked")).toBe("$155");
    expect(shown("60% booked")).toBe(false);
  });

  it("shows part nights and all five others at an occupancy of its own", () => {
    render(<TargetRateCalculator />);
    type("Occupancy", "55");
    expect(shown("16.5 booked nights per month")).toBe(true);
    expect(screen.getAllByText(/^\d+% booked$/).map((row) => row.textContent)).toEqual([
      "40% booked", "50% booked", "60% booked", "70% booked", "80% booked",
    ]);
    type("Occupancy", "150");
    expect(shown("30 booked nights per month")).toBe(true);
  });

  it("follows the goal, the costs and the fee, and counts emptied ones as zero", () => {
    render(<TargetRateCalculator />);
    type("Goal per month, after costs", "900");
    type("Monthly costs", "0");
    type("Host fee", "50");
    // 900 / (18 x 0.5) = 100.
    expect(amount("Nightly rate you need")).toBe("$100");
    type("Host fee", "");
    expect(amount("Nightly rate you need")).toBe("$50");
    type("Monthly costs", "");
    type("Goal per month, after costs", "");
    expect(amount("Nightly rate you need")).toBe("$0");
  });

  it.each([
    ["nothing is booked", "Occupancy", ""],
    ["the fee takes everything", "Host fee", "100"],
    ["the fee is over 100%", "Host fee", "101"],
    ["the goal is below zero", "Goal per month, after costs", "-1"],
  ])("says no rate works when %s", (_name, field, value) => {
    render(<TargetRateCalculator />);
    type(field, value);
    expect(shown("No rate can reach this goal. Check the occupancy and the host fee.")).toBe(true);
    expect(shown("Nightly rate you need")).toBe(false);
  });
});
