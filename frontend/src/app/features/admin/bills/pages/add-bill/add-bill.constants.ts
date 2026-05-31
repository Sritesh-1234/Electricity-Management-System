import { AdminBillPaymentStatus } from '../../../../../core/models/admin-bill.models';

export const BILL_STATUS_OPTIONS: { label: string; value: AdminBillPaymentStatus }[] = [
  { label: 'Unpaid', value: 'Unpaid' },
  { label: 'Paid', value: 'Paid' },
];

/** Energy rate per unit (kWh) for bill calculation */
export const ENERGY_UNIT_RATE = 8.5;

/** Example consumer numbers shown in helper text */
export const EXAMPLE_CONSUMER_NUMBERS = ['CN10023456789', 'CN10023456790'];

export const ADD_BILL_FIELD_ERRORS: Record<string, string> = {
  required: 'This field is required.',
  consumerNumber: 'Please enter valid Consumer Number.',
  consumerNotFound: 'Consumer number does not exist.',
  previousReading: 'Previous reading is required.',
  currentReading: 'Current reading must be greater than or equal to previous reading.',
  readingMin: 'Reading must be zero or greater.',
  serviceCharges: 'Service charges must be zero or greater.',
  fixedCharges: 'Fixed charges must be zero or greater.',
  otherCharges: 'Other charges must be zero or greater.',
  billAmountMin: 'Calculated bill amount must be greater than 0.',
  lateFeeMin: 'Late fee must be zero or a positive number.',
  billDateBeforeDue: 'Bill date must be before due date.',
  dueDateAfterBill: 'Due date must be after bill date.',
  disconnectionAfterDue: 'Disconnection date must be after due date.',
  invalidDateSequence: 'Please maintain valid billing date sequence.',
  duplicateBill: 'Bill already exists for this billing period.',
};
