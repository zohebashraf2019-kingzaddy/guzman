# Production plan (not built; integrations stay disabled without credentials)

1. **Database + migrations**: Postgres (e.g. Vercel Postgres / Supabase). Tables: products, resources, product_components, stock, maintenance_blocks, blackout_dates, requests, request_lines, allocations, payments, audit_log, staff_users. Prices in integer cents.
2. **Staff login**: protected `/admin` with role permissions (owner, staff, driver). Replaces the public `/demo/owner`, which must be removed or gated at launch.
3. **Server validation**: every form re-validated server-side (zod); never trust client totals.
4. **Atomic stock checks**: place hold / confirm inside one transaction with row locks on affected resources (`SELECT … FOR UPDATE`), reusing the logic in `lib/inventory.ts`. Hold expiry released by a scheduled job.
5. **Anti-spam**: honeypot + rate limit per IP + Turnstile on request and contact forms.
6. **Email routing**: requests to gzmpartyrentals@icloud.com through a transactional provider (Resend/Postmark) with verified domain; bilingual customer receipts in the chosen language.
7. **Payments**: deposit links via Stripe (or GZM's current processor). Webhooks verified by signature, idempotency keys, duplicate event handling, deposit amount from an owner-set rule only.
8. **Audit history**: every status, price and stock change logged with user and time.
9. **Launch switch**: set `NEXT_PUBLIC_SITE_MODE=production`, submit sitemap, keep `/demo` disallowed.

Until these exist the site must not claim live availability, payment processing or sent emails. It currently doesn't.
