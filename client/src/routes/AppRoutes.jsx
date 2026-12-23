import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { usePermissions } from '../hooks/usePermissions';
import Loader from '../components/common/Loader';
import PublicLayout from '../layouts/PublicLayout';
import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import CustomerLayout from '../layouts/CustomerLayout';
import LandingPage from '../pages/public/LandingPage';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';
import Dashboard from '../pages/dashboard/Dashboard';
import Plans from '../pages/plans/Plans';
import CreatePlan from '../pages/plans/CreatePlan';
import EditPlan from '../pages/plans/EditPlan';
import Customers from '../pages/customers/Customers';
import CreateCustomer from '../pages/customers/CreateCustomer';
import CustomerProfile from '../pages/customers/CustomerProfile';
import Subscriptions from '../pages/subscriptions/Subscriptions';
import SubscriptionDetails from '../pages/subscriptions/SubscriptionDetails';
import Invoices from '../pages/invoices/Invoices';
import InvoiceDetails from '../pages/invoices/InvoiceDetails';
import Payments from '../pages/payments/Payments';
import PaymentDetails from '../pages/payments/PaymentDetails';
import DunningManagement from '../pages/dunning/DunningManagement';
import RevenueAnalytics from '../pages/analytics/RevenueAnalytics';
import BusinessSettings from '../pages/settings/BusinessSettings';
import ProfileSettings from '../pages/settings/ProfileSettings';
import CustomerDashboard from '../pages/customer-portal/CustomerDashboard';
import MySubscriptions from '../pages/customer-portal/MySubscriptions';
import MyInvoices from '../pages/customer-portal/MyInvoices';
import PortalInvoice from '../pages/customer-portal/PortalInvoice';
import InvoiceHistory from '../pages/customer-portal/InvoiceHistory';
import AccountSettings from '../pages/customer-portal/AccountSettings';

// The API enforces access; these guards only keep the UI consistent with it.
function Guard({ role }) {
  const { user, loading } = useAuth();
  const { home } = usePermissions();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace />;
  return user.role === role ? <Outlet /> : <Navigate to={home} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}><Route path="/" element={<LandingPage />} /></Route>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>
      <Route element={<Guard role="merchant" />}>
        <Route path="/app" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="plans" element={<Plans />} />
          <Route path="plans/new" element={<CreatePlan />} />
          <Route path="plans/:id/edit" element={<EditPlan />} />
          <Route path="customers" element={<Customers />} />
          <Route path="customers/new" element={<CreateCustomer />} />
          <Route path="customers/:id" element={<CustomerProfile />} />
          <Route path="subscriptions" element={<Subscriptions />} />
          <Route path="subscriptions/:id" element={<SubscriptionDetails />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="invoices/:id" element={<InvoiceDetails />} />
          <Route path="payments" element={<Payments />} />
          <Route path="payments/:id" element={<PaymentDetails />} />
          <Route path="dunning" element={<DunningManagement />} />
          <Route path="analytics" element={<RevenueAnalytics />} />
          <Route path="settings/business" element={<BusinessSettings />} />
          <Route path="settings/profile" element={<ProfileSettings />} />
        </Route>
      </Route>
      <Route element={<Guard role="customer" />}>
        <Route path="/portal" element={<CustomerLayout />}>
          <Route index element={<CustomerDashboard />} />
          <Route path="subscriptions" element={<MySubscriptions />} />
          <Route path="invoices" element={<MyInvoices />} />
          <Route path="invoices/:id" element={<PortalInvoice />} />
          <Route path="payments" element={<InvoiceHistory />} />
          <Route path="account" element={<AccountSettings />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
