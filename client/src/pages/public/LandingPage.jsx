import { Link } from 'react-router-dom';
import { BarChart3, FileText, Bell, CreditCard } from 'lucide-react';

const features = [
  [FileText, 'Recurring invoices', 'Weekly to yearly plans, trials, taxes and PDF invoices issued on schedule.'],
  [CreditCard, 'Verified payments', 'Card payments through Stripe, confirmed on the server before an invoice is marked paid.'],
  [Bell, 'Dunning', 'Staged reminders and card retries, with a suspend or cancel rule you choose.'],
  [BarChart3, 'Revenue reporting', 'MRR, churn, overdue amounts and collections calculated from your own records.'],
];

export default function LandingPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16">
    <h1
  className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl"
  style={{ fontFamily: "'Playfair Display', serif" }}>
  Subscription billing that keeps its own books straight.
    </h1>
      <p className="muted mt-4 max-w-xl text-base">Create plans, subscribe customers and let invoices, collections and reminders run on time.</p>
      <Link to="/register" className="mt-8 inline-block btn-primary rounded-md px-5 py-3 text-sm font-medium text-white">Create your business account</Link>
      <div className="mt-16 grid gap-4 sm:grid-cols-2">
        {features.map(([Icon, title, text]) => (
          <div key={title} className="card p-5">
            <Icon size={20} className="text-[var(--color-primary)]" />
            <h2 className="mt-3 font-semibold">{title}</h2>
            <p className="muted mt-1">{text}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
