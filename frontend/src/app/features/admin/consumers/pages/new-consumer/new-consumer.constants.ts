import { SelectOption } from '../../../../auth/register/register.models';

export const ADMIN_CONSUMER_TYPE_OPTIONS: SelectOption[] = [
  { label: 'Residential', value: 'Residential' },
  { label: 'Commercial', value: 'Commercial' },
];

/** 13-digit numeric consumer number */
export const CONSUMER_NUMBER_PATTERN = /^\d{13}$/;
