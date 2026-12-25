import { renderToStaticMarkup } from "react-dom/server";
import CalculatorPage, { generateMetadata, generateStaticParams } from "./page";

const original = process.env;

beforeEach(() => {
  process.env = { NODE_ENV: "production" };
});

afterEach(() => {
  process.env = original;
});

const props = (slug: string) => ({ params: Promise.resolve({ slug }) });

// Each page with the answer its calculator starts with, worked out in Calculators.test.tsx.
const PAGES = [
  ["airbnb-payout", "Airbnb Payout Calculator", "You receive", "$458"],
  ["break-even-occupancy", "Break-Even Occupancy Calculator", "Break-even occupancy", "60%"],
  ["cleaning-fee-margin", "Cleaning Fee Margin Calculator", "Cleaning margin per year", "$3,360"],
  ["rental-income-projection", "Rental Income Projection Calculator", "Net per year", "$6,323"],
  ["target-nightly-rate", "Target Nightly Rate Calculator", "Nightly rate you need", "$207"],
];

describe("calculator pages", () => {
  it("are built for every calculator", () => {
    expect(generateStaticParams().map((p) => p.slug)).toEqual(PAGES.map(([slug]) => slug));
  });

  it.each(PAGES)("%s shows its own calculator, steps and links to the others", async (slug, title, label, answer) => {
    const html = renderToStaticMarkup(await CalculatorPage(props(slug)));
    expect(html).toMatch(new RegExp(`<h1[^>]*>${title}</h1>`));
    expect(html).toMatch(new RegExp(`<output[^>]*><span[^>]*>${label}</span><span[^>]*>${answer.replace("$", "\\$")}</span>`));
    expect(html.match(/<ol.*<\/ol>/)![0].match(/<li>/g)).toHaveLength(3);
    const links = new Set(Array.from(html.matchAll(/href="\/calculators\/([^"]+)"/g), (m) => m[1]));
    expect([...links].sort()).toEqual(PAGES.map(([other]) => other).filter((other) => other !== slug).sort());
  });

  it.each(PAGES)("%s has its own title and description", async (slug, title) => {
    const metadata = await generateMetadata(props(slug));
    expect(metadata.title).toBe(title);
    expect(metadata.description).toBeTruthy();
  });

  it("offers the sign-up form only when addresses can be kept", async () => {
    expect(renderToStaticMarkup(await CalculatorPage(props("airbnb-payout")))).not.toContain("Email address");
    process.env = { NODE_ENV: "production", SUBSCRIBER_STORE: "file" } as unknown as NodeJS.ProcessEnv;
    expect(renderToStaticMarkup(await CalculatorPage(props("airbnb-payout")))).toContain("Email address");
  });

  it("answers not found for an unknown calculator", async () => {
    await expect(CalculatorPage(props("nope"))).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    expect(await generateMetadata(props("nope"))).toEqual({});
  });
});
