export {
  MOCK_CUSTOMER,
  MOCK_CURRENT_BILL,
  QUICK_ACTIONS,
} from '../../../core/data/mock-customer.data';

import { NavLink } from '../../../core/models/customer-dashboard.models';

export const NAV_LINKS: NavLink[] = [
  { label: 'Home', route: '/customer/dashboard', icon: 'pi pi-home' },
  { label: 'Bills', route: '/customer/bills', icon: 'pi pi-file' },
  { label: 'History', route: '/customer/bill-history', icon: 'pi pi-history' },
  { label: 'Complaints', route: '/customer/complaints', icon: 'pi pi-comments' },
  { label: 'Profile', route: '/customer/profile', icon: 'pi pi-user' },
];

export const PROJECT_NAME = 'Voltix';
