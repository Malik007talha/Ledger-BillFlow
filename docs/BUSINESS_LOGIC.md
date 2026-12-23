# Business rules

## Billing
- Billing is in advance. Dates are UTC calendar days; `CRON_TIMEZONE` only affects when jobs fire.
- Period boundaries are calculated from the billing anchor, so 31 January gives 28 February, then 31 March.
- A trial delays the anchor. Price, interval and currency are copied onto the subscription.
- Missed periods (server down) are billed one per job run until caught up.
- A unique index prevents two invoices for one period.
- One currency per business, locked once a plan or invoice exists.

## Invoices
`draft -> pending -> paid`, with `failed`, `overdue` and `cancelled`. Recurring invoices start as `pending`; one-off invoices start as `draft`. Discount applies before tax.

## Payments
- An invoice is marked paid only from a result retrieved from Stripe, a signed webhook, or a merchant's offline-payment record.
- Saved cards are charged only if the customer ticked the consent box.
- Each automatic charge has a unique attempt row and Stripe idempotency key. Unknown outcomes are reconciled; after 23 hours they are flagged `review` for a manual check.
- Refunds are made in Stripe; `charge.refunded` reduces reported revenue. The invoice stays paid.

## Dunning
- Starts on a failed payment or a passed due date.
- Reminders go out at `reminderDays` and card retries at `retryDays`, counted from that start.
- After `finalActionAfterDays` the subscription is suspended, cancelled or left alone.
- Payment stops retries and reminders and reactivates the subscription. Suspended periods are not billed retroactively.

## Metrics
- **MRR:** active and past-due subscriptions, after discount, before tax; weekly x 52/12, quarterly / 3, yearly / 12. Trials and suspended are excluded.
- **Total revenue:** successful payments minus refunds, including tax.
- **Churn:** of subscriptions started more than 30 days ago and live 30 days ago, the share that ended since.
- **Pending / overdue:** unpaid invoices split by due date.

## Known limits
- A crash between claiming and sending a reminder leaves it `sending`; it is not resent.
- A crash just after an invoice is saved can skip its automatic email; use "Email" on the invoice.
- No proration or plan switching: cancel and create a new subscription.
