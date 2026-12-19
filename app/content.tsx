import Image from "next/image";
import Link from "next/link";
import {
  business,
  photos,
  equipment,
  nav,
  pagePath,
  type Page,
} from "@/lib/business";
import { Button, CallLink, Location } from "./site";
import { InquiryForm } from "./inquiry-form";
import { inquiryDelivery } from "@/lib/inquiry-delivery";
import { inquiryCaptchaConfig } from "@/lib/inquiry-captcha";

const intro = {
  equipment: {
    title: "Office equipment sales & leasing",
    copy: "Choose the right machine for your team, from a small-office copier to a high-volume multifunction printer.",
  },
  service: {
    title: "Office equipment service & repair",
    copy: "Get help where it makes sense for your machine. We offer on-site service and repairs at our Albany shop.",
  },
  rentals: {
    title: "Copier & printer rentals",
    copy: "Get equipment for a day, a month or a longer project in the Capital District.",
  },
  about: {
    title: "Family-owned in Albany since 1978",
    copy: "Centurion Business Machines helps Capital District organizations choose, use and maintain their office equipment.",
  },
  contact: {
    title: "Contact Centurion",
    copy: "Call, email or stop by our Albany shop.",
  },
  "request-service": {
    title: "Request service",
    copy: "Tell us what needs repair. Include the make and model if you have them handy.",
  },
  "request-quote": {
    title: "Request a quote",
    copy: "Tell us what you need for your office, event or job site. We’ll use the details to discuss suitable equipment and availability.",
  },
  privacy: {
    title: "Privacy policy",
    copy: "How Centurion handles information you share through this website.",
  },
} as const;

const faqs = [
  [
    "Can someone come to my office?",
    "Yes. On-site repair is available for office equipment in the Albany Capital District. Call to discuss your machine and location.",
  ],
  [
    "Can I bring my machine to the shop?",
    "Yes. The shop is at 1252 Central Avenue in Albany. Call ahead to confirm that your machine is suitable for drop-off.",
  ],
  [
    "Do you repair typewriters?",
    "Yes. Tell us the make, model and issue when you call or request service.",
  ],
  [
    "What information should I provide?",
    "Share the equipment type, the make and model if you know them, and a description of the problem. For on-site service, include the equipment location.",
  ],
  [
    "What if a repair may cost more than the machine is worth?",
    "Ask about your repair options and whether a replacement would make more sense for your office.",
  ],
];

export function Interior({
  page,
  rental,
}: {
  page: Exclude<Page, "home">;
  rental: boolean;
}) {
  const { title, copy } = intro[page];
  const deliveryEnabled = Boolean(inquiryDelivery());
  const captchaSiteKey = inquiryCaptchaConfig()?.siteKey;
  const requestPage = page === "request-service" || page === "request-quote";
  const label = nav.find((item) => item.page === page)?.label ?? title;
  return (
    <>
      <section className="inner-hero">
        <div className="wrap">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href={pagePath("home")}>Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{label}</span>
          </nav>
          <h1>{title}</h1>
          <p>{copy}</p>
          {page === "service" && (
            <div className="actions">
              <Button page="request-service">Request Service</Button>
              <CallLink />
            </div>
          )}
          {page === "equipment" && (
            <div className="actions">
              <Button page="request-quote">Request a Quote</Button>
            </div>
          )}
          {page === "rentals" && (
            <div className="actions">
              <Button
                page="request-quote"

                query="?interest=rental"
              >
                Ask About Rentals
              </Button>
            </div>
          )}
        </div>
      </section>
      {page === "equipment" && (
        <section className="band">
          <div className="wrap">
            <h2>Browse equipment by category</h2>
            <div className="detail-grid">
              {equipment.map(({ title, items }) => (
                <article key={title}>
                  <h3>{title}</h3>
                  <p>{items}</p>
                </article>
              ))}
            </div>
            <div className="story-grid detail-story">
              <div className="story-image">
                <Image
                  src={photos.equipment.src}
                  alt={photos.equipment.alt}
                  fill
                  sizes="(max-width: 760px) 100vw, 48vw"
                />
              </div>
              <div>
                <h2>Buying, leasing and getting set up</h2>
                <p>
                  Ask about new and used equipment, leasing, delivery and
                  configuration. Centurion can help your team learn to use the
                  machine after installation.
                </p>
                <Button page="request-quote">
                  Discuss Your Equipment Needs
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}
      {page === "service" && (
        <section className="band">
          <div className="wrap">
            <h2>Choose how to get service</h2>
            <div className="detail-grid two">
              <article>
                <h3>On-site repair</h3>
                <p>
                  For large machines or equipment that needs to stay in place,
                  ask about a technician visit. Call for current scheduling and
                  service rates.
                </p>
              </article>
              <article>
                <h3>In-shop repair</h3>
                <p>
                  Bring a portable machine to our Albany shop after calling
                  ahead. Ask about the diagnostic fee and how estimates are
                  handled.
                </p>
              </article>
            </div>
            <div className="prose-block">
              <h2>Equipment we service</h2>
              <p>
                Copiers, printers, multifunction devices, scanners, fax
                machines, shredders, letter folders, time clocks and
                calculators. We also repair typewriters.
              </p>
              <h2>Repair questions</h2>
              {faqs.map(([question, answer]) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
      {page === "rentals" && (
        <section className="band">
          <div className="wrap">
            <h2>Choose a rental period</h2>
            <div className="detail-grid">
              <article>
                <h3>Daily</h3>
                <p>
                  For conferences, corporate events and short-term increases in
                  printing.
                </p>
              </article>
              <article>
                <h3>Monthly</h3>
                <p>
                  For temporary offices, productions, seasonal work or a machine
                  replacement.
                </p>
              </article>
              <article>
                <h3>Long-term</h3>
                <p>
                  For construction sites and projects where an office machine
                  needs to stay for an extended period.
                </p>
              </article>
            </div>
            <div className="prose-block">
              <h2>Ask about availability</h2>
              <p>
                Share your dates, delivery location and expected print volume so
                we can discuss equipment that fits.
              </p>
              <Button
                page="request-quote"

                query="?interest=rental"
              >
                Request a Rental Quote
              </Button>
            </div>
          </div>
        </section>
      )}
      {page === "about" && (
        <section className="band">
          <div className="wrap story-grid">
            <div className="story-image">
              <Image
                src={photos.typewriter.src}
                alt={photos.typewriter.alt}
                fill
                sizes="(max-width: 760px) 100vw, 48vw"
              />
            </div>
            <div>
              <h2>Practical advice from a local team</h2>
              <p>
                Our work includes sales, installation, training and repairs. We
                help offices find a machine that fits their day-to-day work and
                provide support when equipment needs attention.
              </p>
              <p>
                Our Albany shop repairs modern and legacy equipment, including
                typewriters. We also offer on-site support for businesses
                throughout the Capital District.
              </p>
              <Button page="contact" secondary>
                Contact the Albany Shop
              </Button>
            </div>
          </div>
        </section>
      )}
      {(page === "contact" || requestPage) && (
        <section className="band">
          <div className="wrap form-layout">
            <div>
              <h2>{page === "contact" ? "Send a message" : "Your request"}</h2>
              <InquiryForm
                type={
                  page === "contact"
                    ? "contact"
                    : page === "request-service"
                      ? "service"
                      : "quote"
                }
                rental={rental}
                deliveryEnabled={deliveryEnabled}
                captchaSiteKey={captchaSiteKey}
              />
            </div>
            <aside>
              <h2>Call or email the Albany shop</h2>
              <CallLink />
              <a className="email" href={"mailto:" + business.email}>
                {business.email}
              </a>
              <p>
                Call our Albany shop to discuss equipment, repair or rental
                options.
              </p>
            </aside>
          </div>
        </section>
      )}
      {page === "privacy" && (
        <section className="band">
          <div className="wrap prose-block">
            <h2>Information you provide</h2>
            <p>
              Centurion uses the contact and equipment details you share to
              respond, discuss options and coordinate next steps.
            </p>
            {deliveryEnabled && (
              <>
                <h2>How online inquiries are delivered</h2>
                <p>
                  The site uses an email delivery provider to route form
                  submissions to Centurion.
                </p>
              </>
            )}
            <h2>Website operation</h2>
            <p>
              Our hosting provider may process basic technical information to
              operate and protect the site.
            </p>
            {deliveryEnabled && captchaSiteKey && (
              <p>
                This site uses Google reCAPTCHA to protect online inquiries from
                spam. Google’s{" "}
                <a href="https://policies.google.com/privacy">Privacy Policy</a>{" "}
                and{" "}
                <a href="https://policies.google.com/terms">Terms of Service</a>{" "}
                apply.
              </p>
            )}
            <h2>Questions about your information</h2>
            <p>
              Contact <a href={"mailto:" + business.email}>{business.email}</a>{" "}
              with questions about your submission.
            </p>
          </div>
        </section>
      )}
      {["contact", "about", "service"].includes(page) && <Location />}
    </>
  );
}
