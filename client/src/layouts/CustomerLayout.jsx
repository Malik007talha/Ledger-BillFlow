import { CreditCard, FileText, LayoutDashboard, Repeat, User } from 'lucide-react';
import AppShell from './AppShell';

const links = [
  ['/portal', 'Dashboard', LayoutDashboard],
  ['/portal/subscriptions', 'My subscriptions', Repeat],
  ['/portal/invoices', 'My invoices', FileText],
  ['/portal/payments', 'Payment history', CreditCard],
  ['/portal/account', 'Account settings', User],
];

export default function CustomerLayout() {
  return <AppShell links={links} settingsPath="/portal/account" />;
}
