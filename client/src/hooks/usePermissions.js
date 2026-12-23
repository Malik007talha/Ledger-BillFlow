import { useAuth } from './useAuth';

export function usePermissions() {
  const { user } = useAuth();
  return {
    isMerchant: user?.role === 'merchant',
    isCustomer: user?.role === 'customer',
    home: user?.role === 'customer' ? '/portal' : '/app',
  };
}
