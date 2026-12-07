import Image from "next/image";
import Link from "next/link";
import {
  CalendarDays,
  MapPin,
  Menu,
  Phone,
  Printer,
  Wrench,
} from "lucide-react";
import {
  business,
  conceptKeys,
  concepts,
  nav,
  pagePath,
  type Concept,
  type Page,
} from "@/lib/business";
import { ServiceAreaMap } from "./service-area-map";

const services = [
  {
    page: "equipment",
    icon: Printer,
    title: "Equipment sales & leasing",
    copy: "New and used copiers, printers and office equipment, with help choosing, installing and setting up the right machine.",
    action: "Explore equipment",
  },
  {
    page: "service",
    icon: Wrench,
    title: "Service & repair",
    copy: "On-site and in-shop repairs for copiers, printers, typewriters and other office machines.",
    action: "See repair services",
  },
  {
    page: "rentals",
    icon: CalendarDays,
    title: "Equipment rentals",
    copy: "Daily, monthly and long-term options for events, job sites and temporary offices.",
    action: "Explore rentals",
  },
] as const;

export function Brand({ concept }: { concept: Concept }) {
  return (
    <Link
      className="brand"
      href={pagePath("home", concept)}
      aria-label={business.name + " home"}
    >
      <Image
        src="/centurion-mark.svg"
        width={45}
        height={45}
        alt=""
        unoptimized
      />
      <span>
        <strong>Centurion</strong>
        <small>Business Machines</small>
      </span>
    </Link>
  );
}

export function CallLink({ label = business.phone }: { label?: string }) {
  return (
    <a className="call" href={business.phoneHref}>
      <Phone size={17} aria-hidden="true" />
      {label}
    </a>
  );
}

export function Button({
  page,
  concept,
  children,
  secondary = false,
  query = "",
}: {
  page: Page;
  concept: Concept;
  children: React.ReactNode;
  secondary?: boolean;
  query?: string;
}) {
  return (
    <Link
      className={secondary ? "button secondary" : "button"}
      href={pagePath(page, concept) + query}
    >
      {children}
    </Link>
  );
}

export function Hours() {
  return (
    <dl className="hours">
      {business.hours.map(({ days, time }) => (
        <div key={days}>
          <dt>{days}</dt>
          <dd>{time}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Address() {
  return (
    <address>
      {business.street}
      <br />
      {business.city}, {business.state} {business.zip}
    </address>
  );
}

function NavLinks({ concept, page }: { concept: Concept; page: Page }) {
  return nav.map(({ page: target, label }) => (
    <Link
      aria-current={page === target ? "page" : undefined}
      key={target}
      href={pagePath(target, concept)}
    >
      {label}
    </Link>
  ));
}

export function Shell({
  children,
  concept,
  page,
  query = "",
}: {
  children: React.ReactNode;
  concept: Concept;
  page: Page;
  query?: string;
}) {
  const review = process.env.SITE_INDEXABLE !== "true";
  return (
    <div className={"site " + concept}>
      <a className="skip" href="#content">
        Skip to content
      </a>
      {review && (
        <aside className="review">
          <div className="wrap review-inner">
            <span>Design preview</span>
            <nav aria-label="Compare designs">
              {conceptKeys.map((key) => (
                <Link
                  key={key}
                  href={pagePath(page, key) + query}
                  aria-current={key === concept ? "page" : undefined}
                >
                  {concepts[key].label}
                </Link>
              ))}
            </nav>
          </div>
        </aside>
      )}
      <header className="site-header">
        <div className="utility">
          <div className="wrap utility-inner">
            <span>
              <MapPin size={15} aria-hidden="true" /> Albany, New York
            </span>
            <CallLink />
          </div>
        </div>
        <div className="wrap header-inner">
          <Brand concept={concept} />
          <nav className="desktop-nav" aria-label="Main navigation">
            <NavLinks concept={concept} page={page} />
          </nav>
          <Button page="request-service" concept={concept}>
            Request Service
          </Button>
          <details className="mobile-menu">
            <summary>
              <Menu size={20} aria-hidden="true" /> Menu
            </summary>
            <nav aria-label="Mobile navigation">
              <NavLinks concept={concept} page={page} />
              <Button page="request-service" concept={concept}>
                Request Service
              </Button>
            </nav>
          </details>
        </div>
      </header>
      <main id="content">{children}</main>
      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-grid">
            <section aria-label="Company">
              <Brand concept={concept} />
              <p>Serving the Capital District since {business.since}.</p>
            </section>
            <nav aria-label="Footer navigation">
              <h2>Explore</h2>
              <NavLinks concept={concept} page={page} />
            </nav>
            <section>
              <h2>Visit or call</h2>
              <Address />
              <CallLink />
              <a className="email" href={"mailto:" + business.email}>
                {business.email}
              </a>
            </section>
            <section>
              <h2>Business hours</h2>
              <Hours />
            </section>
          </div>
          <div className="footer-bottom">
            <small>
              © {new Date().getFullYear()} {business.name}
            </small>
            <Link href={pagePath("privacy", concept)}>Privacy Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function Location({ concept }: { concept: Concept }) {
  return (
    <section className="location band">
      <div className="wrap location-grid">
        <div className="location-intro">
          <p className="kicker">Central Avenue, Albany</p>
          <h2>Visit our Albany shop.</h2>
          <Address />
          <a className="button secondary" href={business.directions}>
            Get Directions
          </a>
        </div>
        <ServiceAreaMap />
        <div className="location-details">
          <div>
            <h3>Talk to someone local</h3>
            <CallLink />
            <a className="email" href={"mailto:" + business.email}>
              {business.email}
            </a>
            <Link className="text-link" href={pagePath("contact", concept)}>
              Contact us
            </Link>
          </div>
          <div>
            <h3>Business hours</h3>
            <Hours />
          </div>
        </div>
      </div>
    </section>
  );
}

export function Home({ concept }: { concept: Concept }) {
  const design = concepts[concept];
  const ordered =
    concept === "service" ? [services[1], services[0], services[2]] : services;
  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <p className="kicker">
              {concept === "service"
                ? "Albany copier & printer repair"
                : concept === "heritage"
                  ? "Family-owned in Albany, NY"
                  : "Serving the Capital District since 1978"}
            </p>
            <h1>{design.headline}</h1>
            <p className="hero-intro">{design.intro}</p>
            <div className="actions">
              <Button page="request-service" concept={concept}>
                Request Service
              </Button>
              {concept === "service" ? (
                <CallLink />
              ) : (
                <Button page="equipment" concept={concept} secondary>
                  Explore Equipment
                </Button>
              )}
            </div>
            {concept === "heritage" && (
              <p className="established">
                Serving the Capital District since 1978
              </p>
            )}
          </div>
          <div className="hero-photo">
            <Image
              src={design.image}
              alt={design.alt}
              fill
              preload
              sizes={
                concept === "service"
                  ? "100vw"
                  : "(max-width: 760px) 100vw, 55vw"
              }
            />
          </div>
        </div>
      </section>
      <section className="offers band">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">
              {concept === "heritage" ? "For your office" : "How we can help"}
            </p>
            <h2>
              {concept === "classic"
                ? "Find the right solution for your office."
                : concept === "heritage"
                  ? "From the first setup to the next repair."
                  : "What do you need today?"}
            </h2>
          </div>
          <div className="offer-grid">
            {ordered.map(({ page, icon: Icon, title, copy, action }) => (
              <article className="offer" key={page}>
                <span className="offer-icon">
                  <Icon size={27} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                  <Link className="text-link" href={pagePath(page, concept)}>
                    {action}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="story band">
        <div className="wrap story-grid">
          <div className="story-image">
            <Image
              src={
                concept === "heritage"
                  ? concepts.classic.image
                  : concept === "service"
                    ? concepts.heritage.image
                    : concepts.service.image
              }
              alt={
                concept === "heritage"
                  ? concepts.classic.alt
                  : concept === "service"
                    ? concepts.heritage.alt
                    : concepts.service.alt
              }
              fill
              sizes="(max-width: 760px) 100vw, 48vw"
            />
          </div>
          <div>
            <p className="kicker">
              {concept === "service"
                ? "From printers to typewriters"
                : "Family-owned since 1978"}
            </p>
            <h2>
              {concept === "service"
                ? "Bring it to us, or we’ll come to you."
                : "Local support after the sale."}
            </h2>
            <p>
              Get help choosing equipment, setting it up and keeping it running.
              Our Albany shop also handles in-shop repairs, including
              typewriters, and offers on-site service for machines that are
              difficult to move.
            </p>
            <div className="actions">
              <Button
                page={concept === "service" ? "request-service" : "about"}
                concept={concept}
                secondary
              >
                {concept === "service" ? "Request Service" : "About Centurion"}
              </Button>
            </div>
          </div>
        </div>
      </section>
      <Location concept={concept} />
    </>
  );
}
