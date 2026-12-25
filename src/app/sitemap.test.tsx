import { renderToStaticMarkup } from "react-dom/server";
import CalculatorPage, { generateStaticParams as calculatorParams } from "./calculators/[slug]/page";
import CalculatorsIndex from "./calculators/page";
import MarketPage, { generateStaticParams as marketParams } from "./markets/[slug]/page";
import MarketsIndex from "./markets/page";
import HomePage from "./page";
import robots from "./robots";
import sitemap from "./sitemap";
import ToolkitPage from "./toolkit/page";

const original = process.env;

beforeEach(() => {
  process.env = { NODE_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://site.example" };
});

afterEach(() => {
  process.env = original;
});

const paths = () => sitemap().map((page) => new URL(page.url).pathname);

const slugPaths = (base: string, params: { slug: string }[]) => params.map(({ slug }) => `${base}/${slug}`);

describe("sitemap and robots", () => {
  it("lists every page once, on the site's own address", () => {
    expect(paths().sort()).toEqual(
      [
        "/",
        "/calculators",
        "/markets",
        "/toolkit",
        ...slugPaths("/calculators", calculatorParams()),
        ...slugPaths("/markets", marketParams()),
      ].sort()
    );
    expect(sitemap().every((page) => page.url.startsWith("https://site.example/"))).toBe(true);
  });

  it("points crawlers at the sitemap and away from the API", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/", disallow: ["/api/"] },
      sitemap: "https://site.example/sitemap.xml",
    });
  });

  it("covers every link the pages make", async () => {
    const props = (slug: string) => ({ params: Promise.resolve({ slug }) });
    const pages = [<HomePage key="home" />, <CalculatorsIndex key="calculators" />, <MarketsIndex key="markets" />, <ToolkitPage key="toolkit" />];
    for (const { slug } of calculatorParams()) pages.push(await CalculatorPage(props(slug)));
    for (const { slug } of marketParams()) pages.push(await MarketPage(props(slug)));
    const html = pages.map((page) => renderToStaticMarkup(page)).join("");
    const links = new Set(Array.from(html.matchAll(/<a [^>]*href="([^"]+)"/g), (m) => m[1]));
    expect(links.size).toBeGreaterThan(8);
    expect([...links].filter((href) => !paths().includes(href))).toEqual([]);
  });
});
