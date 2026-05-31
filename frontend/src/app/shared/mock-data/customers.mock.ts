import { AdminCustomerRecord } from '../../core/models/admin-consumer.models';

/**
 * US012 mock customers for admin customer search.
 * TODO: Replace with AdminCustomerService.searchCustomers() API response.
 */
function withLabel(
  customer: Omit<AdminCustomerRecord, 'displayLabel' | 'electricalSection' | 'customerDbId'> & {
    electricalSection?: string;
    customerDbId?: number;
  },
): AdminCustomerRecord {
  const dbId =
    customer.customerDbId ??
    (Number.parseInt(customer.customerId.replace(/^CUS/i, ''), 10) || 0);

  return {
    ...customer,
    customerDbId: dbId,
    electricalSection: customer.electricalSection ?? 'North Zone',
    displayLabel: `${customer.customerId} — ${customer.customerName}`,
  };
}

export const MOCK_ADMIN_CUSTOMERS: AdminCustomerRecord[] = [
  withLabel({
    customerId: 'CUS10234',
    customerName: 'John Doe',
    email: 'john.doe@example.com',
    phone: '9876543210',
    customerType: 'Residential',
    consumerNumbers: ['1234567890123'],
  }),
  withLabel({
    customerId: 'CUS10235',
    customerName: 'Priya Shah',
    email: 'priya.shah@example.com',
    phone: '9123456780',
    customerType: 'Commercial',
    consumerNumbers: ['2345678901234'],
  }),
  withLabel({
    customerId: 'CUS10236',
    customerName: 'Rahul Patel',
    email: 'rahul.patel@example.com',
    phone: '9988776655',
    customerType: 'Residential',
    consumerNumbers: [],
  }),
  withLabel({
    customerId: 'CUS10237',
    customerName: 'Ananya Gupta',
    email: 'ananya.gupta@example.com',
    phone: '9012345678',
    customerType: 'Residential',
    consumerNumbers: ['3456789012345', '4567890123456'],
  }),
  withLabel({
    customerId: 'CUS10238',
    customerName: 'Vikram Singh',
    email: 'vikram.singh@example.com',
    phone: '8899001122',
    customerType: 'Commercial',
    consumerNumbers: ['5678901234567'],
  }),
  withLabel({
    customerId: 'CUS10239',
    customerName: 'Meera Joshi',
    email: 'meera.joshi@example.com',
    phone: '8765432109',
    customerType: 'Residential',
    consumerNumbers: [],
  }),
  withLabel({
    customerId: 'CUS10240',
    customerName: 'Arjun Desai',
    email: 'arjun.desai@example.com',
    phone: '9654321098',
    customerType: 'Commercial',
    consumerNumbers: ['6789012345678'],
  }),
  withLabel({
    customerId: 'CUS10241',
    customerName: 'Kavya Reddy',
    email: 'kavya.reddy@example.com',
    phone: '9543210987',
    customerType: 'Residential',
    consumerNumbers: ['7890123456789'],
  }),
  withLabel({
    customerId: 'CUS10242',
    customerName: 'Sanjay Kumar',
    email: 'sanjay.kumar@example.com',
    phone: '9432109876',
    customerType: 'Commercial',
    consumerNumbers: [],
  }),
  withLabel({
    customerId: 'CUS10243',
    customerName: 'Neha Sharma',
    email: 'neha.sharma@example.com',
    phone: '9321098765',
    customerType: 'Residential',
    consumerNumbers: ['8901234567890', '9012345678901'],
  }),
  withLabel({
    customerId: 'CUS10244',
    customerName: 'Rohan Mehta',
    email: 'rohan.mehta@example.com',
    phone: '9210987654',
    customerType: 'Commercial',
    consumerNumbers: ['0123456789012'],
  }),
];
