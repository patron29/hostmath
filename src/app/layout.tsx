import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import Link from "next/link";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const body = Figtree({
  variable: "--font-body",
  subsets: ["latin"],
});

const heading = Bricolage_Grotesque({
  variable: "--font-heading",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  // "./" resolves to each page's own path.
  alternates: { canonical: "./" },
  title: {
    default: "HostMath: Short-Term Rental Profit Calculators",
    template: "%s | HostMath",
  },
  description:
    "Free calculators for Airbnb and short-term rental hosts: host payout, break-even occupancy, cleaning-fee margin, and income projections. Plus the Host Profit Toolkit.",
  openGraph: {
    title: "HostMath: Short-Term Rental Profit Calculators",
    description:
      "Know your real payout, break-even occupancy, and cleaning margin before you set another nightly rate.",
    type: "website",
  },
};

const NAV = [
  { href: "/calculators", label: "Calculators" },
  { href: "/markets", label: "Markets" },
  { href: "/toolkit", label: "Toolkit" },
];

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${body.variable} ${heading.variable}`}>
      <body className="flex min-h-dvh flex-col bg-white text-ink antialiased">
        <header className="bg-field text-on-field">
          <div className="wrap flex flex-wrap items-center justify-between gap-x-4 py-2">
            <Link href="/" className="font-display flex min-h-11 items-center text-[1.375rem] sm:text-2xl">
              HostMath
            </Link>
            <nav aria-label="Main" className="flex gap-x-4 text-base sm:gap-x-7 sm:text-[1.0625rem]">
              <NavLinks />
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line">
          <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-8">
            <p>HostMath: run the numbers before you host.</p>
            <nav aria-label="Footer" className="flex gap-x-4 text-base sm:gap-x-7 sm:text-[1.0625rem]">
              <NavLinks />
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}

function NavLinks() {
  return NAV.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      className="flex min-h-11 items-center font-medium underline-offset-4 hover:underline"
    >
      {item.label}
    </Link>
  ));
}
