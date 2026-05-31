import { SelectOption } from './register.models';

export const CUSTOMER_TYPE_OPTIONS: SelectOption[] = [
  { label: 'Residential', value: 'Residential' },
  { label: 'Commercial', value: 'Commercial' },
];

export const ELECTRICITY_SECTION_OPTIONS: SelectOption[] = [
  { label: 'Office', value: 'Office' },
  { label: 'Region', value: 'Region' },
];

export const REGISTER_HERO_FEATURES = [
  { icon: 'pi pi-file', label: 'Bill Tracking' },
  { icon: 'pi pi-wallet', label: 'Online Payments' },
  { icon: 'pi pi-comments', label: 'Complaint Management' },
  { icon: 'pi pi-shield', label: 'Secure Access' },
] as const;
