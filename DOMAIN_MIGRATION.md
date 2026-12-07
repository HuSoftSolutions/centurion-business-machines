# Domain migration

1. Identify the registrar, registered holder and authoritative nameservers. Obtain a read-only export of the active zone and record registrar, DNS, web hosting and email dependencies.
2. Inventory all apex and www records plus unrelated subdomains. Preserve MX, SPF, DKIM, DMARC, provider verification records, and any DNSSEC configuration. Record current values and TTLs for rollback.
3. Verify client ownership and obtain registrar and DNS access. If a transfer is needed, confirm eligibility, timing, unlock process and authorization code with the client. Move to a client-owned registrar account with independent recovery and delegated access for HuSoft Solutions. Keep DNS hosting independent of the website.
4. Validate the selected design in a protected staging deployment. Test HTTPS, mobile navigation, redirects, approved email delivery and key pages before selecting a cutover time.
5. With client authorization, lower relevant website record TTLs ahead of cutover when practical. Point only the required website records at the approved host. If nameservers also change, recreate and verify the complete zone, then coordinate DNSSEC and delegation.
6. Verify apex and www behavior, SSL certificates, HTTP-to-HTTPS conversion, legacy redirects, indexing settings and sitemap. Test inbound and outbound business email with approval.
7. Track errors, DNS propagation, SSL status and request delivery. If critical checks fail, restore the recorded website DNS records and recheck certificate and email behavior. Retain the previous hosting service until rollback is no longer needed.
