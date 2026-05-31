import { SelectOption } from '../../../../auth/register/register.models';

export const ELECTRICAL_SECTION_OPTIONS: SelectOption[] = [
  { label: 'All', value: 'All' },
  { label: 'North Zone', value: 'North Zone' },
  { label: 'South Zone', value: 'South Zone' },
  { label: 'East Zone', value: 'East Zone' },
  { label: 'West Zone', value: 'West Zone' },
  { label: 'Central Zone', value: 'Central Zone' },
];

export const CUSTOMER_TYPE_FILTER_OPTIONS: SelectOption[] = [
  { label: 'All', value: 'All' },
  { label: 'Residential', value: 'Residential' },
  { label: 'Commercial', value: 'Commercial' },
];

export const CONSUMER_STAT_CARDS = [
  { key: 'total', label: 'Total Consumers', icon: 'pi pi-users', theme: 'action-icon-violet' },
  { key: 'residential', label: 'Residential', icon: 'pi pi-home', theme: 'action-icon-blue' },
  { key: 'commercial', label: 'Commercial', icon: 'pi pi-building', theme: 'action-icon-violet' },
  { key: 'active', label: 'Active Consumers', icon: 'pi pi-check-circle', theme: 'action-icon-blue' },
] as const;

export type ConsumerStatKey = (typeof CONSUMER_STAT_CARDS)[number]['key'];

export const CONNECTION_CONTROL_OPTIONS = [
  { label: 'Active', value: 'Active' as const, icon: 'pi pi-check' },
  { label: 'Inactive', value: 'Inactive' as const, icon: 'pi pi-times' },
];
