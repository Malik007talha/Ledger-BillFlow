# Ledger BillFlow

Recurring billing and subscription management. React, Vite and Tailwind on the front; Express, MongoDB and Mongoose behind it.

## Verification status

Checked: server syntax, import resolution for client and server, and unit tests for billing dates, invoice totals, MRR, churn and currency formatting.

**Not yet checked:** dependency installation, running against MongoDB, the Vite build, the UI in a browser, Stripe payments and SMTP delivery. Work through "Acceptance checklist" below before using this with real customers.

## Requirements

Node.js 20+, MongoDB 6+ (local or Atlas), and for live features a Stripe account and an SMTP server.

## Setup

```bash
cd server
cp .env.example .env      # set JWT_SECRET and MONGODB_URI
npm install
npm test
npm run seed              # optional demo data; prints the login
npm run dev               # http://localhost:5000

cd ../client              # in a second terminal
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

Commit the generated `package-lock.json` files and run `npm audit` in both folders.

## What needs credentials

| Feature | Variables | Without them |
|---|---|---|
| Card payments, retries | `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET` | Online payment is unavailable; offline payments can be recorded |
| Email | `SMTP_*` | Emails are logged as `skipped`. In development, password and invite links print to the server console |
| Local gateway | `LOCAL_PAYMENT_GATEWAY_*` | Not operational. Credentials alone are not enough, see below |

### Stripe test mode

```bash
stripe listen --forward-to localhost:5000/api/webhooks/stripe
```

Put the printed `whsec_...` value in `STRIPE_WEBHOOK_SECRET`. Test cards: `4242 4242 4242 4242` succeeds, `4000 0000 0000 0002` is declined, `4000 0000 0000 0341` saves but fails later charges (useful for dunning).

In production, subscribe the endpoint to `payment_intent.succeeded`, `payment_intent.payment_failed`, `payment_intent.processing` and `charge.refunded`.

**One Stripe account per deployment.** All merchants' customer payments go to the account behind `STRIPE_SECRET_KEY`. Run one business per deployment (set `ALLOW_REGISTRATION=false` after registering), or add Stripe Connect before offering this to independent merchants.

### Local gateway

`server/integrations/payments/local.gateway.js` is a template only. Implement its methods from the provider's documentation, add the provider's webhook route and checkout UI, then make `isConfigured()` return `hasCredentials()`.

## Acceptance checklist

1. Register, sign out, sign in, reset a password.
2. Create a plan and a customer; subscribe them. An invoice should appear at once (unless the plan has a trial).
3. Download the PDF; with SMTP set, confirm the email arrives.
4. Invite the customer, set their password, pay with a test card and save it.
5. Confirm the invoice turns paid and the dashboard totals change.
6. Use the decline card: the invoice fails, reminders are scheduled and the subscription is past due.
7. Check a second merchant account cannot open the first one's record URLs.
8. Check desktop, tablet and phone widths in light and dark.

Jobs run every 15 minutes. Run one server with `ENABLE_JOBS=true` while testing.

## Deployment

Simplest option, one origin for API and UI:

```bash
cd client && npm ci && VITE_API_URL=/api npm run build
cd ../server && npm ci --omit=dev
NODE_ENV=production SERVE_CLIENT=true TRUST_PROXY=1 npm start
```

- Terminate HTTPS in front of the app; production cookies require it.
- Set `CLIENT_URL` to the public URL.
- If the UI and API are hosted separately, keep them on the same site (for example `app.example.com` and `api.example.com`), because the session cookie is `SameSite=Lax`.
- The host must run continuously for cron jobs. Database locks allow several instances.
- Enable MongoDB backups.

## Git

```bash
git init && git add . && git commit -m "Ledger BillFlow"
git remote add origin <your-repository-url> && git push -u origin main
```

See `docs/` for the API, database and business rules.
