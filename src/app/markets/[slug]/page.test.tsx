import { renderToStaticMarkup } from "react-dom/server";
import MarketPage, { generateMetadata, generateStaticParams } from "./page";

const original = process.env;

beforeEach(() => {
  process.env = { NODE_ENV: "production" };
});

afterEach(() => {
  process.env = original;
});

const props = (slug: string) => ({ params: Promise.resolve({ slug }) });

async function text(slug: string) {
  const html = renderToStaticMarkup(await MarketPage(props(slug)));
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
}

const SLUGS = ["morrisville-nc", "charlotte-nc", "indianapolis-in", "lodi-ca"];

describe("market pages", () => {
  it("are built for every market", () => {
    expect(generateStaticParams().map((p) => p.slug)).toEqual(SLUGS);
  });

  it("splits the booked nights into paying and earning ones", async () => {
    // 61% of 30 is 18.3 nights: 18.3 x 132 less 3% = 2343.13. The costs take 5 stays of 3 nights.
    const page = await text("charlotte-nc");
    expect(page).toContain("a listing carrying $2,000 in monthly costs needs about 50%");
    expect(page).toContain("Hosting in Charlotte, NC");
    expect(page).toContain("$2,343");
    expect(page).toContain("15 nights go to $2,000 in monthly costs");
    expect(page).toContain(" 3 booked nights earn money");
    expect(page).toContain("12 nights without a guest");
    expect(page).toContain("50% occupancy (5 stays of 3 nights)");
  });

  it("claims no earning nights where the typical month stays below break-even", async () => {
    // 58% of 30 is 17.4 nights, and the costs take 18.
    const page = await text("morrisville-nc");
    expect(page).toContain("17 nights go to $2,000 in monthly costs");
    expect(page).not.toContain("booked nights earn money");
    expect(page).toContain("13 nights without a guest");
    expect(page).toContain("60% occupancy (6 stays of 3 nights)");
  });

  it.each(SLUGS)("%s says its figures are estimates and links to the other markets", async (slug) => {
    const html = renderToStaticMarkup(await MarketPage(props(slug)));
    expect(html).toContain("editorial estimates for illustration, not a live market feed");
    const links = Array.from(html.matchAll(/href="\/markets\/([^"]+)"/g), (m) => m[1]);
    expect(links).toEqual(SLUGS.filter((other) => other !== slug));
  });

  it("offers the sign-up form only when addresses can be kept", async () => {
    expect(await text("lodi-ca")).not.toContain("Email address");
    process.env = { NODE_ENV: "production", SUBSCRIBER_STORE: "file" } as unknown as NodeJS.ProcessEnv;
    expect(await text("lodi-ca")).toContain("Email address");
  });

  it("names the city in the title and description", async () => {
    const metadata = await generateMetadata(props("lodi-ca"));
    expect(metadata.title).toBe("Short-Term Rentals in Lodi, CA");
    expect(metadata.description).toContain("Lodi, CA");
  });

  it("answers not found for an unknown market", async () => {
    await expect(MarketPage(props("nope"))).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    expect(await generateMetadata(props("nope"))).toEqual({});
  });
});
