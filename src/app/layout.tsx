import type { Metadata } from "next";
import { Archivo, Fraunces } from "next/font/google";
import Link from "next/link";
import { siteUrl } from "@/lib/site-url";
import { toolkitSales } from "@/lib/toolkit";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  // "./" resolves to each page's own path.
  alternates: { canonical: "./" },
  title: {
    default: "HostMath — Short-Term Rental Profit Calculators",
    template: "%s | HostMath",
  },
  description:
    "Free calculators for Airbnb and short-term rental hosts: host payout, break-even occupancy, cleaning-fee margin, and income projections. Plus the Host Profit Toolkit.",
  openGraph: {
    title: "HostMath — Short-Term Rental Profit Calculators",
    description:
      "Know your real payout, break-even occupancy, and cleaning margin before you set another nightly rate.",
    type: "website",
  },
};

const NAV = [
  { href: "/calculators", label: "Calculators" },
  { href: "/markets/morrisville-nc", label: "Markets" },
  { href: "/toolkit", label: "Toolkit" },
];

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const onSale = toolkitSales() !== null;
  return (
    <html lang="en" className={`${archivo.variable} ${fraunces.variable}`}>
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        <header className="border-b border-slate-200">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4">
            <Link href="/" className="font-display text-2xl font-semibold tracking-tight">
              Host<span className="text-amber-600">Math</span>
            </Link>
            <nav aria-label="Main" className="flex items-center gap-5 text-sm sm:gap-6 font-medium">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-slate-600 hover:text-slate-950"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/toolkit"
                className="hidden bg-slate-900 px-4 py-2 text-white hover:bg-slate-700 sm:block"
              >
                {onSale ? "Get the Toolkit" : "Preview the Toolkit"}
              </Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="border-t border-slate-200 bg-slate-50">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 text-sm text-slate-600 md:flex-row md:items-center md:justify-between">
            <p>
              <span className="font-display text-base font-semibold text-slate-900">
                HostMath
              </span>{" "}
              — run the numbers before you host.
            </p>
            <nav aria-label="Footer" className="flex gap-5">
              <Link href="/calculators" className="hover:text-slate-950">
                Calculators
              </Link>
              <Link href="/toolkit" className="hover:text-slate-950">
                Toolkit
              </Link>
              <Link href="/markets/morrisville-nc" className="hover:text-slate-950">
                Markets
              </Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
