import { UserRole } from '../../../core/models/auth.models';

export {
  LOGIN_REDIRECT_BY_ROLE,
  MOCK_LOGIN_CREDENTIALS,
  REMEMBER_ME_STORAGE_KEY,
} from '../../../core/data/mock-auth.data';

export interface RoleOption {
  label: UserRole;
  value: UserRole;
  icon: string;
  description: string;
}

export const LOGIN_ROLE_OPTIONS: RoleOption[] = [
  {
    label: 'Customer',
    value: 'Customer',
    icon: 'pi pi-user',
    description: 'Pay bills & track complaints',
  },
  {
    label: 'Admin',
    value: 'Admin',
    icon: 'pi pi-shield',
    description: 'Manage system operations',
  },
  {
    label: 'SME',
    value: 'SME',
    icon: 'pi pi-briefcase',
    description: 'Support & escalation desk',
  },
];

export const LOGIN_HERO_FEATURES = [
  { icon: 'pi pi-file', label: 'Bill Management' },
  { icon: 'pi pi-comments', label: 'Complaint Tracking' },
  { icon: 'pi pi-wallet', label: 'Secure Payments' },
  { icon: 'pi pi-lock', label: 'Role Based Access' },
] as const;
