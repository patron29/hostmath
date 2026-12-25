/** @jest-environment jsdom */
import { render, screen } from "@testing-library/react";
import { Month, MonthKey } from "./Month";

/** How many nights in a row look the same: [18, 12] is 18 of one kind, then 12 of another. */
function runs(month: React.ReactElement) {
  const { container } = render(month);
  const nights = Array.from(container.querySelectorAll("span"), (night) => night.className);
  return nights.reduce<number[]>((lengths, look, i) => {
    if (i > 0 && look === nights[i - 1]) lengths[lengths.length - 1] += 1;
    else lengths.push(1);
    return lengths;
  }, []);
}

describe("Month", () => {
  it("draws the paying nights, then the earning nights, then the empty ones", () => {
    expect(runs(<Month paying={6} earning={10} />)).toEqual([6, 10, 14]);
  });

  it("draws 30 empty nights without numbers", () => {
    expect(runs(<Month />)).toEqual([30]);
  });

  it("never draws more than 30 nights", () => {
    expect(runs(<Month paying={18} earning={40} />)).toEqual([18, 12]);
    expect(runs(<Month earning={31} />)).toEqual([30]);
  });

  it("explains a colour in words", () => {
    render(<MonthKey tone="empty">4 nights without a guest</MonthKey>);
    expect(screen.getByText("4 nights without a guest")).toBeTruthy();
  });
});
