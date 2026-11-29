# Getothechopa moderated comments

Cloudflare Worker and D1 backend for the portfolio's Getothechopa comments. Public reads return approved comments only. New submissions enter as pending and are visible only in the signed-in moderation page.

## Live Cloudflare resources

- Worker: https://white-thunder-45bc.grabejudsg.workers.dev
- Private moderation page: https://white-thunder-45bc.grabejudsg.workers.dev/moderate/
- D1 database: `getothechopa-comments`
- Public site origin: `https://grabejud.github.io`

The Worker and database are already deployed in the Cloudflare account. The GitHub Pages change remains on the feature branch and will take effect after the pull request is merged and the site deployment completes.

## Local deployment

Requires Node.js 20+ and Wrangler. From this directory:

1. Log in to Cloudflare with `npx wrangler login`.
2. Apply the schema: `npx wrangler d1 migrations apply getothechopa-comments --remote`.
3. Set Worker secrets without committing them: `npx wrangler secret put ADMIN_PASSWORD`, `npx wrangler secret put ADMIN_SESSION_SECRET`, and `npx wrangler secret put RATE_LIMIT_SECRET`.
4. Deploy with `npx wrangler deploy`.
5. Keep the deployed Worker URL in the comments section's `data-comments-api` attribute in both `projects/digital-tools.html` and `content/projects/digital-tools.json`.

The private moderation URL is `<Worker URL>/moderate/`. The URL itself is not an access control; a password, signed 12-hour HttpOnly cookie, same-origin checks and private moderation API responses protect the moderation actions.

## Abuse and data handling

The endpoint uses a hidden honeypot, a 2.5-second minimum completion time, a five submissions per IP hash per hour limit, strict field lengths, same-origin restrictions, pending-by-default storage and an eight-attempt sign-in limit per IP hash per 15 minutes. It stores only an HMAC of the connecting IP for rate limits; raw IP addresses are not stored. No Turnstile keys are needed.

Run `npx wrangler dev` for local Worker development after Cloudflare access is configured.
