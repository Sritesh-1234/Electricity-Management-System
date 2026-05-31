import { SelectOption } from '../../../../auth/register/register.models';
import { ELECTRICAL_SECTION_OPTIONS } from '../../../consumers/pages/consumer-list/consumer-list.constants';

export const ADMIN_CUSTOMER_TYPE_OPTIONS: SelectOption[] = [
  { label: 'Residential', value: 'Residential' },
  { label: 'Commercial', value: 'Commercial' },
];

export const ADMIN_ELECTRICAL_SECTION_OPTIONS: SelectOption[] =
  ELECTRICAL_SECTION_OPTIONS.filter((option) => option.value !== 'All');

/** 13-digit numeric consumer number */
export const CONSUMER_NUMBER_PATTERN = /^\d{13}$/;
