# Imagine Entrepreneurs

French-Canadian demonstration website for Imagine Entrepreneurs Inc.: a company homepage and a private project inquiry form.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/imagine run dev` — frontend; use the managed workflow for injected routing and port configuration
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/imagine` — React / TypeScript / Tailwind website at `/`
- `lib/api-spec/openapi.yaml` — inquiry and upload contracts
- `artifacts/api-server/src/routes/quotes.ts` — private inquiry processing
- `artifacts/api-server/src/lib/quote-files.ts` — file signature validation, optimization, immutable final storage
- `lib/db/src/schema/quotes.ts` — inquiries and upload capabilities

## Architecture decisions

- This is a demonstration, not a replacement for the current company website. Do not connect imaginepatio.com or change its DNS/redirects without approval and a separate migration/SEO plan.
- The site is only for showing the entrepreneur what a website could look like, not for public launch. The user wants no visible demonstration notices or editorial disclaimers anywhere; retain functional form feedback and privacy information without draft caveats.
- Exactly two public pages, `/` and `/soumission`, entirely in natural Québec French. Privacy information belongs in a dialog, not a third page. No accounts, dashboards, blog, or commerce.
- The user explicitly prohibits authentication for visitors. Inquiry attachments instead use random single-use bearer capabilities, short-lived direct-to-private-storage PUT URLs, transactionally claimed tokens, and no public document retrieval endpoint.
- Temporary PUT objects are reprocessed to new private object keys on submission to prevent later overwrites through an unexpired PUT URL. Source uploads remain available during their token lifetime so a failed transaction can be retried.
- Resend is connected, but notification delivery remains disabled pending owner address confirmation. Configure `QUOTE_RECIPIENT_EMAIL`, a verified `QUOTE_SENDER_EMAIL`, and explicitly enable `QUOTE_EMAIL_ENABLED=true` only with approval. Never claim an email was sent before Resend accepts it.

## Product

Outdoor structures (patios, terraces, balconies, fences, pergolas, privacy screens) are the primary specialization; residential renovations are secondary. Portfolio and materials are editorial, not a retail catalog.

## User preferences

- Use the new-site brief as the functional requirements source; the accompanying “effet wow” document supplies visual guidance, not a request to preserve or modify the old site.
- Use the latest supplied white-and-gold logo. The user authorized reuse of Imagine Entrepreneurs' project photos from the supplied Houzz profile; retain accurate project titles, locations and source links. Do not republish individual reviews without authorization. Describe material textures accurately without editorial disclaimers or attributing them to completed projects.
- Do not fabricate testimonials, credentials, email addresses, photos of staff, or completed-project totals.
- Business phone is provisionally 514 617-4787 as specified in the brief; Houzz lists a different number. Keep it centralized for confirmation.
- The user wants a small visual in every content section and dislikes the monospaced tag font. Favor warm neutrals over green for this site.
- The accent color must be visibly present across the site and establish clear visual hierarchy, not be limited to small labels.
- Use exactly `#1B1B1B` for the navbar, materials, testimonials, main CTA and footer backgrounds, and the neutral base of the quote-page photo overlay.
- The user chose the gold used for “votre projet” as the site accent: `hsl(30 58% 66%)` (nearest hex `#DBA876`). Use charcoal text on gold buttons and light surfaces; reserve gold text for dark backgrounds. Darkened gold/bronze text looked like the rejected old accent, so do not reintroduce brown variants for contrast. Keep hover fills in the lighter gold family.
- Use a real map, not an illustrative territory sketch. Use the actual Houzz award badges from the supplied business profile, not invented badge designs.
- The map should be clean and simple: retain city names, major roads and water, but omit businesses, buildings, local streets and secondary labels. Keep the service-city list above it. The user wants no explanatory band, activation button or external-map button underneath; show a non-interactive map that never captures scrolling, with required attribution compactly overlaid inside a corner.
- Keep scrolling lightweight: the user reported severe sluggishness. Avoid fixed SVG noise, blurred sticky headers, scroll-gated content reveals and stacks of hidden full-size photos.
- Revalidate professional credentials and current statistics before production; do not imply that 32 Houzz projects equal all completed projects.

## Gotchas

- All uploaded construction files remain private. Never mount the generic unprotected storage serving routes.
- Before public launch: confirm phone, owner notification email/provider, approved project photography and testimonial rights, privacy responsibility/retention, and production canonical URL.
- The demonstration is deliberately `noindex` with crawling disallowed until its factual, privacy, and media approvals are complete. Remove those safeguards only for an approved launch.
- As of the initial source review, the official website returned a Cloudflare 526 certificate error; branding extracted from that error page is not company branding.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
