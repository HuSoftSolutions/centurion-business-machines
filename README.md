# Centurion Business Machines

Centurion’s Albany website redesign, prepared by HuSoft Solutions. The same equipment, repair, rental, contact and inquiry pages are available in three customer-review directions.

| Direction              | Homepage           | Design                                                                                        |
| ---------------------- | ------------------ | --------------------------------------------------------------------------------------------- |
| Modern Classic         | `/`                | Navy and blue, an equipment-led split hero and three clearly defined service areas            |
| Capital District Roots | `/design/heritage` | Forest green, warm paper, serif headings and an editorial layout centered on family ownership |
| Service First          | `/design/service`  | Charcoal with a warm accent, a full-width technician photograph and repair actions up front   |

Use the Design preview bar on any page to view that page in another design. The three directions share business information and form handling.

The [hosted Centurion review](https://centurion-business-machines.vercel.app/) is available to open without signing in. The Vercel project is connected to this repository’s `main` branch.

## Local development

Use Node.js 20.9 or newer and npm.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open [the local review site](http://localhost:3000). Leave the three mail variables blank for review. The form will validate input and explain that the preview could not send the request. Use fictitious information when reviewing forms.

```sh
npm run typecheck
npm run lint
npm run build
npm start
```

## Content and deployment

- Business details and design content are in `lib/business.ts`. Homepage layout and navigation are in `app/site.tsx`. Interior page content is in `app/content.tsx`.
- Next.js App Router renders pages on the server and pre-renders eligible pages. The forms use React Hook Form with shared Zod validation. The Node route validates again and sends plain-text transactional mail through Resend.
- For customer review, deploy to Vercel with `SITE_INDEXABLE=false` or unset. The Vercel project URL supplies the default metadata origin. Leave the mail variables unset so review submissions do not send email. The project’s Vercel URL can be shared for review. Use Vercel Deployment Protection when access needs to be restricted.
- Before launch, set `SITE_DESIGN` to the customer’s selection (`classic`, `heritage` or `service`). Set `SITE_INDEXABLE=true` to serve the selected design at the canonical URLs, remove the preview routes and switcher, and enable the sitemap.
- Configure `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL` through the hosting provider’s environment settings. Verify the sender in Resend before enabling forms. Rebuild after changing the design, indexing or public URL settings.
- The included basic rate limiter is per running instance. On Vercel it uses the platform-provided client IP. Other hosts share a fallback bucket until their trusted proxy integration is configured. Use provider-level rate limiting for multi-instance production deployment.
- See [content review](CONTENT_REVIEW.md), [domain migration](DOMAIN_MIGRATION.md), [launch checklist](LAUNCH_CHECKLIST.md) and [asset notes](ASSETS.md).

## Verification

The production build, TypeScript and ESLint passed. Chromium verified all 27 review URLs, navigation, contact links, redirects, the custom 404, metadata and structured data. Each homepage was captured and inspected at 375, 430, 768, 1024, 1440 and 1920 pixels. Seven automated axe scans found no violations in the selected rules. Form checks covered inline errors and focus, conditional fields, rental preselection, server-side rejection, spam defenses and the preview delivery fallback. No test email was sent.

A single unthrottled local Chromium run at a 375-pixel viewport measured LCP at 36 ms, 52 ms and 56 ms for Modern Classic, Capital District Roots and Service First, respectively. CLS was 0 for all three. Production field Core Web Vitals are pending.

Customer review screenshots are in `review/`. The production design choice, current opening hours, approved imagery and successful email delivery remain to be confirmed before launch.
