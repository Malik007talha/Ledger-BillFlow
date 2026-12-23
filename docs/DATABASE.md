# Database

All models have timestamps except `Counter` and `JobLock`. Tenant data carries `businessId`.

| Model | Key fields | Uniqueness |
|---|---|---|
| User | role, password hash, tokenVersion, reset token hash | email |
| Business | ownerId, profile, currency | |
| BusinessSettings | tax, dunning and cancellation rules | businessId |
| Customer | contact, address, userId, Stripe ids, archived | businessId + email |
| Plan | amount, interval, trialDays, status, archived | |
| Subscription | price snapshot, billingAnchor, periodIndex, nextBillingDate, status | |
| Invoice | number, lineItems, totals, status, retry and dunning fields | businessId + number; subscriptionId + periodStart |
| Payment | gateway, amount, status, transactionRef, refundedAmount | gateway + transactionRef |
| PaymentAttempt | invoiceId, attemptNumber, trigger, result | invoiceId + attemptNumber |
| DunningRecord | invoiceId, stage, scheduledFor, status | invoiceId + stage |
| Notification | recipient, template, delivery status | |
| Counter | invoice sequence per business | key |
| JobLock | cron coordination | name |

Card numbers are never stored; only Stripe customer and payment method ids.
