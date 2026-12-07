import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  business,
  indexable,
  pageKeys,
  pagePath,
  pages,
  siteUrl,
  type Page,
} from "@/lib/business";
import { Home, Shell } from "../site";
import { Interior } from "../content";

type Props = {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<{ interest?: string | string[] }>;
};

function route(slug: string[] = []): Page {
  if (slug.length === 0) return "home";
  const [page] = slug;
  if (
    slug.length !== 1 ||
    page === "home" ||
    !pageKeys.includes(page as Page)
  ) {
    notFound();
  }
  return page as Page;
}

export function generateStaticParams() {
  return pageKeys.map((page) => ({
    slug: pagePath(page).split("/").filter(Boolean),
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = route((await params).slug);
  const { title, description } = pages[page];
  const canonical = pagePath(page);
  return {
    title,
    description,
    alternates: { canonical },
    robots: {
      index: indexable,
      follow: indexable,
    },
    openGraph: {
      title,
      description,
      type: "website",
      url: canonical,
      siteName: business.name,
      images: [{ url: "/images/social.jpg", alt: "Commercial office copier" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/social.jpg"],
    },
  };
}

function StructuredData({ page }: { page: Page }) {
  const id = new URL("/#business", siteUrl).href;
  const organization = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": id,
    name: business.name,
    url: siteUrl.origin,
    telephone: "+1-518-458-9665",
    email: business.email,
    foundingDate: String(business.since),
    image: new URL("/images/social.jpg", siteUrl).href,
    address: {
      "@type": "PostalAddress",
      streetAddress: business.street,
      addressLocality: business.city,
      addressRegion: business.state,
      postalCode: business.zip,
      addressCountry: "US",
    },
    areaServed: { "@type": "Place", name: business.area + " of New York" },
  };
  const service =
    page === "home"
      ? null
      : {
          "@context": "https://schema.org",
          "@type": "Service",
          name: pages[page].title,
          description: pages[page].description,
          provider: { "@id": id },
          areaServed: business.area,
          url: new URL(pagePath(page), siteUrl).href,
        };
  const data =
    service && ["service", "equipment", "rentals"].includes(page)
      ? [organization, service]
      : organization;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export default async function SitePage({ params, searchParams }: Props) {
  const page = route((await params).slug);
  const rental =
    page === "request-quote" && (await searchParams).interest === "rental";
  return (
    <Shell page={page}>
      <StructuredData page={page} />
      {page === "home" ? <Home /> : <Interior page={page} rental={rental} />}
    </Shell>
  );
}
