import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  business,
  conceptKeys,
  indexable,
  launchConcept,
  pageKeys,
  pagePath,
  pages,
  siteUrl,
  type Concept,
  type Page,
} from "@/lib/business";
import { Home, Shell } from "../site";
import { Interior } from "../content";

type Props = {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<{ interest?: string | string[] }>;
};

function route(slug: string[] = []) {
  const isDesign = slug[0] === "design";
  const concept = (isDesign ? slug[1] : "classic") as Concept;
  const page = ((isDesign ? slug[2] : slug[0]) || "home") as Page;
  if (
    !conceptKeys.includes(concept) ||
    !pageKeys.includes(page) ||
    (isDesign ? slug.length > 3 || concept === "classic" : slug.length > 1) ||
    slug.includes("home")
  )
    notFound();
  if (indexable && isDesign) notFound();
  return { concept: indexable ? launchConcept : concept, page };
}

export function generateStaticParams() {
  return conceptKeys
    .filter((concept) => !indexable || concept === "classic")
    .flatMap((concept) =>
      pageKeys.map((page) => ({
        slug: pagePath(page, concept).split("/").filter(Boolean),
      })),
    );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = route((await params).slug);
  const { title, description } = pages[page];
  const canonical = pagePath(page, "classic");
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
          url: new URL(pagePath(page, "classic"), siteUrl).href,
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
  const { concept, page } = route((await params).slug);
  const rental =
    page === "request-quote" && (await searchParams).interest === "rental";
  return (
    <Shell
      concept={concept}
      page={page}
      query={rental ? "?interest=rental" : ""}
    >
      <StructuredData page={page} />
      {page === "home" ? (
        <Home concept={concept} />
      ) : (
        <Interior page={page} concept={concept} rental={rental} />
      )}
    </Shell>
  );
}
