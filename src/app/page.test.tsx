import { renderToStaticMarkup } from "react-dom/server";
import HomePage from "./page";

const original = process.env;

const FOR_SALE = {
  STRIPE_SECRET_KEY: "sk_test_fake",
  STRIPE_WEBHOOK_SECRET: "whsec_fake",
  TOOLKIT_DOWNLOAD_URL: "https://files.example/toolkit.zip",
  RESEND_API_KEY: "re_fake",
  EMAIL_FROM: "Shop <shop@site.example>",
};

function home(settings: Record<string, string>) {
  process.env = { NODE_ENV: "production", ...settings } as unknown as NodeJS.ProcessEnv;
  return renderToStaticMarkup(<HomePage />);
}

afterEach(() => {
  process.env = original;
});

describe("home page", () => {
  it("opens with a worked calculation", () => {
    const html = home({});
    expect(html).toContain("You receive");
    // 129 x 3 + 85 = 472, less 3% = 457.84.
    expect(html).toContain("$458");
  });

  it("says beside the market figures that they are estimates", () => {
    expect(home({})).toContain("Figures are estimates for illustration, not a live market feed.");
  });

  it("shows neither a price nor a sign-up form until both are set up", () => {
    const html = home({});
    expect(html).toContain("Not on sale yet.");
    expect(html).toContain("Preview the Toolkit");
    expect(html).not.toContain("$29");
    expect(html).not.toContain("Email address");
  });

  it("shows the price once the Toolkit is for sale", () => {
    const html = home(FOR_SALE);
    expect(html).toContain("See the Toolkit ($29)");
    expect(html).not.toContain("Not on sale yet.");
  });

  it("shows the sign-up form once there is a place to keep addresses", () => {
    expect(home({ SUBSCRIBER_STORE: "file" })).toContain("Email address");
  });
});
