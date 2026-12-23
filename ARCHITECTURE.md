Ledger BillFlow – Project Architecture

1. Project Overview

Project Name: Ledger BillFlow
Project Type: Full-Stack SaaS Billing and Subscription Management Platform
Architecture: MERN Stack (Client-Server Architecture)
Frontend: React.js + Vite + Tailwind CSS
Backend: Node.js + Express.js
Database: MongoDB + Mongoose
Scheduler: Node-cron
Payment Gateway: Stripe + Configurable Local Payment Gateway
PDF Generation: PDFKit
Email Service: Nodemailer

Ledger BillFlow is a complete SaaS platform designed to manage recurring subscriptions, customers, subscription plans, automatic invoices, payments, payment retries, dunning reminders, and business revenue analytics.

The application follows a modular architecture with clear separation between frontend, backend, database, integrations, and business logic.

---

2. Root Project Structure

ledger-billflow/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── constants/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   ├── validators/
│   ├── jobs/
│   ├── integrations/
│   ├── utils/
│   ├── templates/
│   ├── uploads/
│   ├── app.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
├── docs/
│   ├── API.md
│   ├── DATABASE.md
│   └── BUSINESS_LOGIC.md
│
├── .gitignore
├── README.md
└── ARCHITECTURE.md

---

3. Frontend Architecture

The frontend must use React.js with Vite and Tailwind CSS.

3.1 Assets

assets/
├── images/
├── icons/
├── logos/
└── fonts/

Store static images, logos, icons, and fonts.

3.2 Components

components/
├── common/
│   ├── Button.jsx
│   ├── Input.jsx
│   ├── Select.jsx
│   ├── Modal.jsx
│   ├── Dropdown.jsx
│   ├── Loader.jsx
│   ├── Pagination.jsx
│   ├── SearchBar.jsx
│   ├── StatusBadge.jsx
│   └── ConfirmDialog.jsx
│
├── dashboard/
│   ├── StatCard.jsx
│   ├── RevenueChart.jsx
│   ├── SubscriptionChart.jsx
│   ├── RecentTransactions.jsx
│   └── RecentInvoices.jsx
│
├── customers/
│   ├── CustomerTable.jsx
│   ├── CustomerForm.jsx
│   ├── CustomerDetails.jsx
│   └── CustomerFilters.jsx
│
├── plans/
│   ├── PlanCard.jsx
│   ├── PlanForm.jsx
│   └── PlanTable.jsx
│
├── subscriptions/
│   ├── SubscriptionTable.jsx
│   ├── SubscriptionDetails.jsx
│   └── SubscriptionForm.jsx
│
├── invoices/
│   ├── InvoiceTable.jsx
│   ├── InvoiceDetails.jsx
│   └── InvoicePreview.jsx
│
├── payments/
│   ├── PaymentTable.jsx
│   └── PaymentDetails.jsx
│
├── dunning/
│   ├── ReminderTable.jsx
│   └── RetryHistory.jsx
│
└── navigation/
    ├── Sidebar.jsx
    ├── Header.jsx
    ├── MobileSidebar.jsx
    └── UserMenu.jsx

3.3 Layouts

layouts/
├── AuthLayout.jsx
├── DashboardLayout.jsx
├── CustomerLayout.jsx
└── PublicLayout.jsx

Responsibilities:

- AuthLayout: Authentication pages.
- DashboardLayout: Merchant dashboard with sidebar and header.
- CustomerLayout: Customer portal layout.
- PublicLayout: Public landing pages.

3.4 Pages

pages/
├── public/
│   └── LandingPage.jsx
│
├── auth/
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── ForgotPassword.jsx
│   └── ResetPassword.jsx
│
├── dashboard/
│   └── Dashboard.jsx
│
├── customers/
│   ├── Customers.jsx
│   ├── CreateCustomer.jsx
│   └── CustomerProfile.jsx
│
├── plans/
│   ├── Plans.jsx
│   ├── CreatePlan.jsx
│   └── EditPlan.jsx
│
├── subscriptions/
│   ├── Subscriptions.jsx
│   └── SubscriptionDetails.jsx
│
├── invoices/
│   ├── Invoices.jsx
│   └── InvoiceDetails.jsx
│
├── payments/
│   ├── Payments.jsx
│   └── PaymentDetails.jsx
│
├── dunning/
│   └── DunningManagement.jsx
│
├── analytics/
│   └── RevenueAnalytics.jsx
│
├── settings/
│   ├── BusinessSettings.jsx
│   └── ProfileSettings.jsx
│
└── customer-portal/
    ├── CustomerDashboard.jsx
    ├── MySubscriptions.jsx
    ├── MyInvoices.jsx
    ├── InvoiceHistory.jsx
    └── AccountSettings.jsx

3.5 Frontend Services

services/
├── api.js
├── auth.service.js
├── dashboard.service.js
├── customer.service.js
├── plan.service.js
├── subscription.service.js
├── invoice.service.js
├── payment.service.js
├── dunning.service.js
├── analytics.service.js
└── settings.service.js

All backend API communication must go through Axios service modules.

3.6 Frontend State Management

context/
├── AuthContext.jsx
├── ThemeContext.jsx
└── NotificationContext.jsx

Use React Context for authentication, theme, and global notifications.

3.7 Frontend Hooks

hooks/
├── useAuth.js
├── useTheme.js
├── useDebounce.js
├── usePagination.js
└── usePermissions.js

3.8 Frontend Validation

validators/
├── auth.schema.js
├── customer.schema.js
├── plan.schema.js
├── subscription.schema.js
├── invoice.schema.js
└── settings.schema.js

Use React Hook Form and Zod for form validation.

---

4. Backend Architecture

The backend must follow a modular MVC architecture with a separate service layer.

4.1 Configuration

config/
├── database.js
├── environment.js
├── cors.js
├── stripe.js
└── mail.js

Responsibilities:

- database.js: MongoDB connection.
- environment.js: Environment variable configuration.
- cors.js: Cross-origin configuration.
- stripe.js: Stripe client initialization.
- mail.js: SMTP configuration.

4.2 Database Models

models/
├── User.js
├── Business.js
├── Customer.js
├── Plan.js
├── Subscription.js
├── Invoice.js
├── Payment.js
├── PaymentAttempt.js
├── DunningRecord.js
├── Notification.js
└── BusinessSettings.js

Model Responsibilities

User

- Merchant and customer authentication.
- User role and account information.
- Password hashing.

Business

- Business profile.
- Business ownership.
- Business details and currency.

Customer

- Customer information.
- Billing address.
- Merchant ownership.

Plan

- Plan name and description.
- Pricing and billing interval.
- Trial configuration.

Subscription

- Customer and plan references.
- Subscription status.
- Billing dates.
- Next billing date.

Invoice

- Unique invoice number.
- Customer reference.
- Subscription reference.
- Amount, tax, and discount.
- Due date and invoice status.
- PDF file reference.

Payment

- Payment amount.
- Payment gateway.
- Transaction reference.
- Payment status.

PaymentAttempt

- Payment retry history.
- Attempt number.
- Failure reason.
- Next retry date.

DunningRecord

- Reminder history.
- Reminder status.
- Scheduled reminder date.
- Retry tracking.

Notification

- Email and application notification history.

BusinessSettings

- Billing settings.
- Currency.
- Tax configuration.
- Dunning configuration.
- Payment preferences.

---

5. Backend Controllers

controllers/
├── auth.controller.js
├── business.controller.js
├── customer.controller.js
├── plan.controller.js
├── subscription.controller.js
├── invoice.controller.js
├── payment.controller.js
├── webhook.controller.js
├── dunning.controller.js
├── dashboard.controller.js
├── analytics.controller.js
├── notification.controller.js
└── settings.controller.js

Controllers receive HTTP requests, validate request data, call appropriate services, and return standardized API responses.

Business logic must not be unnecessarily duplicated inside controllers.

---

6. Backend Routes

routes/
├── auth.routes.js
├── business.routes.js
├── customer.routes.js
├── plan.routes.js
├── subscription.routes.js
├── invoice.routes.js
├── payment.routes.js
├── webhook.routes.js
├── dunning.routes.js
├── dashboard.routes.js
├── analytics.routes.js
├── notification.routes.js
└── settings.routes.js

All protected routes must use authentication and authorization middleware.

API Route Examples

/api/auth
/api/business
/api/customers
/api/plans
/api/subscriptions
/api/invoices
/api/payments
/api/webhooks
/api/dunning
/api/dashboard
/api/analytics
/api/notifications
/api/settings

---

7. Backend Services

services/
├── auth.service.js
├── business.service.js
├── customer.service.js
├── plan.service.js
├── subscription.service.js
├── invoice.service.js
├── payment.service.js
├── billing.service.js
├── dunning.service.js
├── analytics.service.js
├── notification.service.js
├── email.service.js
└── pdf.service.js

Service Responsibilities

Billing Service

- Calculate billing cycles.
- Process recurring billing.
- Determine invoice generation dates.
- Prevent duplicate billing.

Subscription Service

- Create subscriptions.
- Manage renewals.
- Update subscription status.
- Handle cancellations.

Invoice Service

- Create invoices.
- Calculate totals.
- Update invoice status.
- Maintain invoice history.

Payment Service

- Process payments.
- Verify payment results.
- Manage transactions.
- Prevent duplicate payment processing.

Dunning Service

- Schedule reminders.
- Track failed payments.
- Manage payment retries.
- Stop retries after successful payment.

Analytics Service

- Calculate MRR.
- Calculate churn.
- Calculate revenue.
- Calculate overdue amounts.
- Generate dashboard statistics.

---

8. Payment Gateway Integrations

integrations/
├── payments/
│   ├── paymentGateway.interface.js
│   ├── stripe.gateway.js
│   ├── local.gateway.js
│   └── paymentFactory.js
│
└── email/
    └── nodemailer.provider.js

Payment gateway architecture must support multiple providers.

Stripe must be fully integrated using its official SDK and secure webhook verification.

The local gateway module must be configurable and implement the actual provider API when credentials and documentation are available.

Never simulate successful payment transactions.

---

9. Scheduled Jobs – Node-cron

jobs/
├── billing.job.js
├── invoice-generation.job.js
├── payment-retry.job.js
├── dunning-reminder.job.js
├── subscription-renewal.job.js
└── overdue-invoice.job.js

Scheduled Job Responsibilities

Billing Job

- Find subscriptions due for billing.
- Process billing cycles.

Invoice Generation Job

- Generate recurring invoices.
- Prevent duplicate invoice creation.

Payment Retry Job

- Identify eligible failed payments.
- Retry according to configured retry policies.

Dunning Reminder Job

- Send staged overdue reminders.
- Track reminder history.

Subscription Renewal Job

- Update subscription renewal dates.
- Process renewals safely.

Overdue Invoice Job

- Identify unpaid invoices past their due dates.
- Update overdue statuses.

All scheduled operations must be idempotent, timezone-aware, and safe against duplicate execution.

For production deployment with multiple server instances, implement a distributed locking or database-backed job coordination mechanism.

---

10. Middleware Architecture

middleware/
├── auth.middleware.js
├── role.middleware.js
├── error.middleware.js
├── validate.middleware.js
├── rateLimit.middleware.js
├── businessAccess.middleware.js
└── notFound.middleware.js

Responsibilities:

- Authentication verification.
- Role-based access control.
- Centralized error handling.
- Request validation.
- Rate limiting.
- Business ownership verification.
- Invalid route handling.

Ensure users cannot access another merchant's business data.

---

11. Utility Functions

utils/
├── generateInvoiceNumber.js
├── calculateBillingDate.js
├── calculateInvoiceTotal.js
├── calculateMRR.js
├── calculateChurn.js
├── formatCurrency.js
├── apiResponse.js
├── asyncHandler.js
└── paymentIdempotency.js

Use reusable utility functions to avoid duplicated business logic.

All monetary calculations must use safe decimal arithmetic and appropriate currency precision.

---

12. Email Templates

templates/
├── welcome-email.html
├── invoice-email.html
├── payment-success.html
├── payment-failed.html
├── payment-reminder.html
├── subscription-renewal.html
└── subscription-cancelled.html

All emails must use professional, responsive HTML templates.

---

13. Application Workflow

Subscription and Billing Workflow

Merchant
   |
   v
Creates Subscription Plan
   |
   v
Registers Customer
   |
   v
Customer Subscribes to Plan
   |
   v
Subscription Created
   |
   v
Billing Scheduler Checks Due Date
   |
   v
Invoice Generated
   |
   v
Payment Attempted
   |
   +----------------------+
   |                      |
   v                      v
Payment Successful     Payment Failed
   |                      |
   v                      v
Invoice Marked Paid   Dunning Process
   |                      |
   v                      v
Email Confirmation    Reminder and Retry
   |                      |
   v                      v
Dashboard Updated    Payment Retried
                          |
                   +------+------+
                   |             |
                   v             v
                Success        Failure
                   |             |
                   v             v
              Mark Paid     Apply Configured
                            Subscription Policy

---

14. Database Relationships

User
 |
 +---- Business
         |
         +---- Customers
         |
         +---- Plans
         |
         +---- Subscriptions
         |       |
         |       +---- Customer
         |       |
         |       +---- Plan
         |
         +---- Invoices
         |       |
         |       +---- Subscription
         |       |
         |       +---- Customer
         |
         +---- Payments
         |       |
         |       +---- Invoice
         |
         +---- PaymentAttempts
         |
         +---- DunningRecords
         |
         +---- Notifications
         |
         +---- BusinessSettings

Use MongoDB ObjectId references and proper indexing.

Enforce business-level data isolation throughout the application.

---

15. Security Architecture

Implement the following security standards:

- JWT-based authentication.
- bcryptjs password hashing.
- Protected API endpoints.
- Role-based authorization.
- Business-level access control.
- Helmet security headers.
- Express rate limiting.
- Strict input validation.
- Secure CORS configuration.
- Stripe webhook signature verification.
- Payment idempotency.
- Secure environment variables.
- Safe error responses.
- No sensitive payment information stored unnecessarily.

Use appropriate token storage and secure cookie configuration where applicable.

---

16. Environment Variables

Client .env.example

VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=Ledger BillFlow
VITE_STRIPE_PUBLISHABLE_KEY=

Server .env.example

NODE_ENV=development
PORT=5000

MONGODB_URI=mongodb://127.0.0.1:27017/ledger_billflow

CLIENT_URL=http://localhost:5173

JWT_SECRET=
JWT_EXPIRES_IN=7d

SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM=

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

LOCAL_PAYMENT_GATEWAY_API_URL=
LOCAL_PAYMENT_GATEWAY_API_KEY=
LOCAL_PAYMENT_GATEWAY_SECRET=

Never commit actual secrets to GitHub.

---

17. Design System

Use a consistent professional SaaS design system.

Design Requirements

- Modern dashboard interface.
- Clean sidebar navigation.
- Responsive header.
- Consistent typography.
- Reusable buttons and form elements.
- Professional tables.
- Dashboard statistics cards.
- Interactive charts.
- Consistent spacing.
- Accessible color contrast.
- Subtle shadows and borders.

Theme Support

Implement:

- Light Mode.
- Dark Mode.
- Persistent theme preference.
- Consistent colors across all pages.

Avoid excessive gradients, unnecessary animations, and inconsistent component styling.

---

18. Code Quality and Development Standards

1. Follow a clean and modular folder structure.
2. Use reusable components.
3. Separate business logic from controllers.
4. Use async/await consistently.
5. Handle errors centrally.
6. Validate all incoming requests.
7. Use meaningful variable and function names.
8. Avoid unnecessary code duplication.
9. Keep API responses consistent.
10. Use proper database indexes.
11. Keep frontend and backend responsibilities separate.
12. Do not leave placeholder functionality.
13. Do not use hardcoded dashboard statistics.
14. Do not expose confidential credentials.
15. Keep code readable and maintainable.

---

19. Final Architecture Requirements

The complete Ledger BillFlow application must follow this architecture.

All modules must be implemented and connected as one complete application.

The frontend must communicate with the backend through REST APIs.

The backend must communicate with MongoDB through Mongoose.

Recurring billing, invoice generation, payment retries, and dunning reminders must work through the scheduled job system.

Payment integrations must communicate with real payment providers.

The dashboard must display real database-driven analytics.

Authentication and authorization must be enforced on all protected resources.

The application must support responsive layouts and both light and dark modes.

Important: This architecture is the structural blueprint for the complete Ledger BillFlow project. It is not a phased development plan. Implement the entire application in one complete implementation according to the Master Prompt and this architecture document.

Do not omit any required module or provide an incomplete prototype.

---

## Implementation notes (differences from this blueprint)

- Validation schemas are in one `validators/schemas.js` on each side.
- Plan and business logic sits in their controllers; there are no separate plan or business services.
- `assets/` is not created (there are no static assets). PDFs are generated on request, not stored in `uploads/`.
- Additions: portal routes, `Counter` and `JobLock` models, `AppShell` layout, a few shared components.
- `customer-portal/InvoiceHistory.jsx` is the payment history page; `PortalInvoice.jsx` is invoice details.
