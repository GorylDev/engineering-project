import "server-only";

import type { Metadata } from "next";

export const siteName = "Olfunara";
export const siteTitle = "Olfunara – odkrywaj perfumy według nut i okazji";
export const siteDescription =
  "Poznaj rodziny zapachowe, sprawdź przykładowe kompozycje i zawęź wybór perfum według nut lub okazji.";

function readSiteUrl(value: string | undefined) {
  if (!value) return undefined;

  try {
    const url = new URL(value);
    if (url.protocol === "https:" && url.href === `${url.origin}/`) return url;
  } catch {
    return undefined;
  }
}

export const siteUrl = readSiteUrl(process.env.SITE_URL);
export const privatePageRobots = { index: false, follow: true } as const;

export function publicPageMetadata(path: string, title: string, description: string): Metadata {
  if (!siteUrl) return { title, description };

  const image = {
    url: new URL("/olfunara-social.jpg", siteUrl),
    width: 1200,
    height: 630,
    alt: "Flakon perfum na tle w odcieniu śliwki",
  };

  return {
    title,
    description,
    alternates: { canonical: new URL(path, siteUrl) },
    openGraph: {
      type: "website",
      locale: "pl_PL",
      siteName,
      url: new URL(path, siteUrl),
      title,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
