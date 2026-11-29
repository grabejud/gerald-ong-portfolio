# Getothechopa moderated comments

Cloudflare Worker and D1 backend for the portfolio's Getothechopa comments. Public reads return approved comments only. New submissions enter as pending and are visible only in the signed-in moderation page.

## Setup after Cloudflare is connected

Requires Node.js 20+ and Wrangler. From this directory:

1. Install Wrangler temporarily with `npx wrangler@latest` (or install it in your normal development environment).
2. Create the free D1 database: `npx wrangler d1 create getothechopa-comments`.
3. Put the returned database ID in `wrangler.toml` and set `ALLOWED_ORIGIN` to the exact website origin.
4. Apply the schema: `npx wrangler d1 migrations apply getothechopa-comments --remote`.
5. Set secrets without committing them: `npx wrangler secret put ADMIN_PASSWORD`, `npx wrangler secret put ADMIN_SESSION_SECRET`, and `npx wrangler secret put RATE_LIMIT_SECRET`. Use unique random values for the latter two.
6. Deploy: `npx wrangler deploy`.
7. Copy the deployed `workers.dev` URL into the `COMMENTS_API` constant in `projects/digital-tools.html` and deploy the site branch through the normal review/merge process.

The private moderation URL is `<Worker URL>/moderate/`. The URL itself is not an access control; the password, signed 12-hour HttpOnly cookie, same-site checks, and private pending API responses protect moderation.

## Abuse and data handling

The endpoint uses a hidden honeypot, a 2.5-second minimum completion time, a five submissions per IP hash per hour limit, strict field lengths, same-origin restrictions, pending-by-default storage and an eight-attempt sign-in limit per IP hash per 15 minutes. It stores only an HMAC of the connecting IP for rate limits; raw IP addresses are not stored. Worker secrets must be configured before deployment. No Turnstile keys are needed.

Run `npx wrangler dev` for local Worker development after configuring the D1 binding, and run `npx wrangler deploy` only after creating the Cloudflare resources and secrets.
