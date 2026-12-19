# Centurion Business Machines

Centurion’s Albany website, prepared by HuSoft Solutions. Centurion selected **Modern Classic** for the homepage and supporting equipment, repair, rental and contact pages. Earlier design links redirect to the matching page on the selected site.

The [hosted Centurion site](https://centurion-business-machines.vercel.app/) is available before the custom domain cutover. Vercel deploys this repository’s `main` branch.

## Local development

Use Node.js 20.9 or newer and npm.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open [the local site](http://localhost:3000). With the mail variables blank, visitors can test the inquiry forms. The browser validates entries locally and no message is sent.

```sh
npm run typecheck
npm run lint
npm run build
npm start
```

## Content and deployment

- Business details and image references are in `lib/business.ts`. Homepage layout and navigation are in `app/site.tsx`. Interior page content is in `app/content.tsx`.
- Next.js App Router renders pages on the server and pre-renders eligible pages. The forms use React Hook Form with shared Zod validation. The Node route validates again and sends plain-text transactional mail through Resend.
- Keep `SITE_INDEXABLE=false` or unset until the custom domain is approved and connected. The Vercel project URL supplies the default metadata origin. Use Vercel Deployment Protection when access needs to be restricted.
- At launch, set `NEXT_PUBLIC_SITE_URL` to the approved custom URL and `SITE_INDEXABLE=true` to enable indexing and the sitemap. Rebuild after changing either setting.
- Online inquiry forms are always visible. Configure reCAPTCHA and set `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL` to enable message delivery. Use a comma-separated list in `CONTACT_TO_EMAIL` to send each inquiry to multiple recipients. Verify the sender, recipients and delivery before using forms with customers.
- The included basic rate limiter is per running instance. On Vercel it uses the platform-provided client IP. Other hosts share a fallback bucket until their trusted proxy integration is configured. Use provider-level rate limiting for multi-instance production deployment.
- See [content review](CONTENT_REVIEW.md), [domain migration](DOMAIN_MIGRATION.md), [launch checklist](LAUNCH_CHECKLIST.md) and [asset notes](ASSETS.md).

The original design review screenshots are archived in `review/`. The current opening hours, approved imagery and custom domain cutover remain to be confirmed before public launch.

## Inquiry form spam protection

1. In Google Cloud, [create a score-based website key (reCAPTCHA v3)](https://docs.cloud.google.com/recaptcha/docs/create-key-website) for `centurionbusiness.com` with domain verification enabled. Add `centurion-business-machines.vercel.app` if that address will accept inquiries. Use a separate key for other preview or development hosts.
2. In the same project, enable the reCAPTCHA Enterprise API (`recaptchaenterprise.googleapis.com`) and [create a server API key restricted to that API](https://docs.cloud.google.com/docs/authentication/api-keys-use).
3. In Vercel’s Production environment, set `RECAPTCHA_SITE_KEY` to the website Key ID, `RECAPTCHA_PROJECT_ID` to the Google Cloud project ID and `RECAPTCHA_API_KEY` to the server API key. Mark `RECAPTCHA_API_KEY` as sensitive and redeploy after saving all three.

Contact, service and quote forms generate a fresh token on each submission. The server checks the token, form action and hostname and requires a score of at least 0.5 before sending email. Local previews with mail delivery disabled continue to validate entries without contacting Google.
