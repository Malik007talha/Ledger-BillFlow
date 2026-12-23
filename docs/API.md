# API

Base path `/api`. JSON responses:

```json
{ "success": true, "message": "OK", "data": {}, "meta": { "page": 1, "limit": 10, "total": 0, "pages": 1 } }
{ "success": false, "message": "Please check the highlighted fields", "errors": [{ "field": "email", "message": "Enter a valid email" }] }
```

Authentication is an httpOnly `token` cookie. Every POST, PUT and DELETE needs an `X-Requested-With` header (the Stripe webhook is exempt). Lists accept `page`, `limit` (max 100), and where noted `search` and `status`. Money is in minor units; rates are basis points.

## Auth
| Method | Path | Body |
|---|---|---|
| POST | /auth/register | name, email, password (10+), businessName, currency |
| POST | /auth/login | email, password |
| GET | /auth/me | |
| POST | /auth/logout | ends all sessions for the user |
| POST | /auth/forgot-password | email |
| POST | /auth/reset-password | token, password |
| PUT | /auth/profile | name |
| PUT | /auth/password | currentPassword, newPassword |

## Merchant (role `merchant`, scoped to their business)
| Method | Path | Notes |
|---|---|---|
| GET, PUT | /business | name, email, phone, address, taxId, currency |
| GET, PUT | /settings | taxRateBps, invoicePrefix, invoiceDueDays, emailInvoices, autoCharge, retryDays, reminderDays, finalActionAfterDays, finalAction, customerCancellation |
| GET, POST | /plans | search, status. name, description, amount, interval, trialDays, status |
| GET, PUT, DELETE | /plans/:id | GET includes subscribers; DELETE archives |
| GET, POST | /customers | search, status=archived. name, email, phone, company, taxId, address |
| GET, PUT, DELETE | /customers/:id | GET includes history and balance; DELETE archives |
| POST | /customers/:id/restore, /invite | |
| GET, POST | /subscriptions | search, status. customerId, planId, startDate, discountBps, totalCycles |
| GET | /subscriptions/:id | |
| POST | /subscriptions/:id/cancel | atPeriodEnd |
| POST | /subscriptions/:id/resume | |
| GET, POST | /invoices | search, status. customerId, discountBps, lineItems[{description, quantity, unitAmount}]; creates a draft |
| GET | /invoices/:id, /invoices/:id/pdf | |
| POST | /invoices/:id/finalize, /cancel, /email | |
| POST | /invoices/:id/mark-paid | note |
| GET | /payments, /payments/:id, /payments/gateways | status |
| GET | /dunning/queue, /reminders, /attempts | |
| GET | /dashboard | stats and recent activity |
| GET | /analytics/revenue | months (3-24) |
| GET | /notifications | email log |

## Customer portal (role `customer`)
| Method | Path | Notes |
|---|---|---|
| GET | /portal/dashboard, /subscriptions, /invoices, /payments, /account | |
| POST | /portal/subscriptions/:id/cancel, /resume | follows the business policy |
| GET | /portal/invoices/:id, /portal/invoices/:id/pdf | |
| POST | /portal/invoices/:id/pay | saveCard; returns clientSecret |
| POST | /portal/invoices/:id/confirm | paymentIntentId; verified with Stripe |
| PUT | /portal/account/:id | name, phone, company, taxId, address |
| DELETE | /portal/account/:id/card | |

## Other
`POST /webhooks/stripe` (signature verified), `GET /health`.
