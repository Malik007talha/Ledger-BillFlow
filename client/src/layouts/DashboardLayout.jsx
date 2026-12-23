import { BarChart3, Bell, Building2, CreditCard, FileText, LayoutDashboard, Layers, Repeat, Users } from 'lucide-react';
import AppShell from './AppShell';

const links = [
  ['/app', 'Overview', LayoutDashboard],
  ['/app/plans', 'Plans', Layers],
  ['/app/customers', 'Customers', Users],
  ['/app/subscriptions', 'Subscriptions', Repeat],
  ['/app/invoices', 'Invoices', FileText],
  ['/app/payments', 'Payments', CreditCard],
  ['/app/dunning', 'Dunning', Bell],
  ['/app/analytics', 'Analytics', BarChart3],
  ['/app/settings/business', 'Business settings', Building2],
];

export default function DashboardLayout() {
  return <AppShell links={links} settingsPath="/app/settings/profile" />;
}
