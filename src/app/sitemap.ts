import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";
import { markets } from "@/lib/markets";

const CALC_SLUGS = [
  "airbnb-payout",
  "break-even-occupancy",
  "cleaning-fee-margin",
  "rental-income-projection",
  "target-nightly-rate",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/calculators`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/toolkit`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/markets`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
  ];
  for (const slug of CALC_SLUGS) {
    pages.push({ url: `${base}/calculators/${slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.8 });
  }
  for (const m of markets) {
    pages.push({ url: `${base}/markets/${m.slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.7 });
  }
  return pages;
}
