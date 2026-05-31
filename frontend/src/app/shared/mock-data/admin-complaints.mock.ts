import {
  AdminComplaintCategory,
  AdminComplaintPriority,
  AdminComplaintRecord,
  AdminComplaintStatus,
  AdminComplaintType,
} from '../../core/models/admin-complaint.models';
import { MOCK_CONSUMER_LIST } from './consumers.mock';

const TYPES: AdminComplaintType[] = [
  'Billing Issue',
  'Power Outage',
  'Meter Reading Issue',
  'Connection Issue',
  'Voltage Fluctuation',
  'Service Request',
];

const CATEGORIES: Record<AdminComplaintType, AdminComplaintCategory> = {
  'Billing Issue': 'Billing & Payments',
  'Power Outage': 'Technical / Infrastructure',
  'Meter Reading Issue': 'Metering',
  'Connection Issue': 'New Connection',
  'Voltage Fluctuation': 'Power Quality',
  'Service Request': 'General Service',
};

const STATUSES: AdminComplaintStatus[] = [
  'Open',
  'In Progress',
  'Assigned to SME',
  'Resolved',
  'Closed',
];

const PRIORITIES: AdminComplaintPriority[] = ['Critical', 'High', 'Medium', 'Low'];

const SMES = ['Rahul Sharma', 'Priya Patel', 'Ankit Verma', 'Sneha Joshi', 'Amit Singh'];

const DESCRIPTIONS: Record<AdminComplaintType, string> = {
  'Billing Issue':
    'Incorrect bill amount charged for the current billing cycle. Customer reports a discrepancy of approximately ₹1,200 compared to average monthly consumption.',
  'Power Outage':
    'Complete power outage reported in the residential area since early morning. Multiple households affected in Sector 12 block.',
  'Meter Reading Issue':
    'Meter reading appears abnormally high compared to actual usage. Customer suspects faulty meter or incorrect reading entry.',
  'Connection Issue':
    'New connection activation delayed beyond promised timeline. Application submitted three weeks ago with no field visit scheduled.',
  'Voltage Fluctuation':
    'Frequent voltage drops damaging household appliances. Customer requests urgent inspection of local transformer.',
  'Service Request':
    'Request for address update on consumer account records. New correspondence address needs to be reflected on bills.',
};

function formatDate(day: number, month: number, year: number): string {
  return new Date(year, month, day).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function sortKey(day: number, month: number, year: number): number {
  return new Date(year, month, day).getTime();
}

function buildComplaint(index: number): AdminComplaintRecord {
  const consumer = MOCK_CONSUMER_LIST[index % MOCK_CONSUMER_LIST.length]!;
  const type = TYPES[index % TYPES.length]!;
  const status = STATUSES[index % STATUSES.length]!;
  const priority = PRIORITIES[index % PRIORITIES.length]!;
  const day = 1 + (index % 28);
  const month = index % 12;
  const year = index % 2 === 0 ? 2025 : 2026;
  const updatedDay = Math.min(day + (index % 5) + 1, 28);
  const contactMethod = index % 2 === 0 ? 'Email' : 'Phone';
  const contactInfo = contactMethod === 'Email' ? consumer.email : consumer.phone;
  const assignedSME =
    status === 'Assigned to SME' || (status === 'In Progress' && index % 3 === 0)
      ? SMES[index % SMES.length]!
      : null;

  return {
    complaintId: `CMP${102400 + index}`,
    customerId: consumer.customerId,
    consumerNumber: consumer.consumerNumber,
    customerName: consumer.customerName,
    complaintType: type,
    complaintCategory: CATEGORIES[type],
    description: DESCRIPTIONS[type],
    submissionDate: formatDate(day, month, year),
    submissionDateSort: sortKey(day, month, year),
    status,
    priority,
    lastUpdatedDate: formatDate(updatedDay, month, year),
    lastUpdatedSort: sortKey(updatedDay, month, year),
    contactMethod,
    contactInfo,
    estimatedResolutionTime:
      type === 'Power Outage' ? '4 Hours' : type === 'Billing Issue' ? '2 Days' : '3 Days',
    adminNotes:
      status === 'Resolved' || status === 'Closed'
        ? 'Issue addressed by field team. Customer notified via registered contact.'
        : assignedSME
          ? `Assigned to ${assignedSME} for technical review.`
          : '',
    assignedSME,
    resolutionNotes:
      status === 'Resolved' || status === 'Closed' ? 'Resolution completed per field inspection.' : '',
    resolutionSummary: '',
  };
}

/**
 * US018 / US019 mock admin complaints — replace with AdminComplaintService.getComplaints() API.
 * TODO: Remove when backend is ready.
 */
export const MOCK_ADMIN_COMPLAINTS: AdminComplaintRecord[] = Array.from({ length: 32 }, (_, i) =>
  buildComplaint(i),
).sort((a, b) => b.submissionDateSort - a.submissionDateSort);
