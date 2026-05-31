import {
  ComplaintRecord,
  ComplaintType,
} from '../../core/models/complaint.models';

/**
 * US008 — Complaint types and dynamic categories.
 * TODO: Replace with backend API — ComplaintService.getComplaintTypes()
 */
/** Matches backend normalizeComplaintType — BILLING_ISSUE, POWER_OUTAGE, METER_READING_ISSUE */
export const COMPLAINT_TYPE_OPTIONS: { label: string; value: ComplaintType }[] = [
  { label: 'Billing Issue', value: 'Billing Issue' },
  { label: 'Power Outage', value: 'Power Outage' },
  { label: 'Meter Reading Issue', value: 'Meter Reading Issue' },
];

/** Categories shown based on selected complaint type */
export const COMPLAINT_CATEGORIES_BY_TYPE: Record<ComplaintType, string[]> = {
  'Billing Issue': ['Incorrect Bill', 'Overcharged', 'Missing Bill'],
  'Power Outage': ['No Electricity', 'Frequent Cuts', 'Transformer Issue'],
  'Meter Reading Issue': ['Incorrect Reading', 'Meter Fault'],
  'Voltage Fluctuation': ['Low Voltage', 'High Voltage', 'Damaged Appliances'],
  'Service Request': ['New Connection', 'Disconnection', 'Address Change'],
};

/** Estimated resolution by complaint type */
export const ESTIMATED_RESOLUTION_BY_TYPE: Record<ComplaintType, string> = {
  'Billing Issue': '2 Days',
  'Power Outage': '4 Hours',
  'Meter Reading Issue': '3 Days',
  'Voltage Fluctuation': '2 Days',
  'Service Request': '5 Days',
};

/** Mock customer contact for auto-fill on register form */
export const MOCK_COMPLAINT_CONTACT = {
  email: 'john.doe@email.com',
  phone: '9876543210',
};

/**
 * US008 — Mock complaint history.
 * TODO: Replace with backend API — ComplaintService.getComplaints()
 */
export const MOCK_COMPLAINT_HISTORY: ComplaintRecord[] = [
  row('CMP102341', 'Billing Issue', 'Overcharged', '12 May 2026', 'Pending', '2 Days', 'Bill amount higher than usual usage.'),
  row('CMP102198', 'Power Outage', 'No Electricity', '08 May 2026', 'In Progress', '4 Hours', 'Complete power cut since morning in sector 12.'),
  row('CMP101876', 'Meter Reading Issue', 'Incorrect Reading', '02 May 2026', 'Resolved', '3 Days', 'Meter reading does not match consumption.'),
  row('CMP101554', 'Voltage Fluctuation', 'Low Voltage', '28 Apr 2026', 'Resolved', '2 Days', 'Lights dimming frequently during evening.'),
  row('CMP101203', 'Service Request', 'Address Change', '20 Apr 2026', 'Resolved', '5 Days', 'Need to update billing address after relocation.'),
  row('CMP100987', 'Billing Issue', 'Missing Bill', '15 Apr 2026', 'Resolved', '2 Days', 'Did not receive bill for March 2026.'),
  row('CMP100654', 'Power Outage', 'Frequent Cuts', '10 Apr 2026', 'In Progress', '4 Hours', 'Power cuts 3–4 times daily for past week.'),
  row('CMP100321', 'Meter Reading Issue', 'Meter Fault', '05 Apr 2026', 'Pending', '3 Days', 'Digital meter display blank since yesterday.'),
  row('CMP100112', 'Voltage Fluctuation', 'High Voltage', '01 Apr 2026', 'Resolved', '2 Days', 'Appliances damaged due to voltage surge.'),
  row('CMP099887', 'Service Request', 'New Connection', '25 Mar 2026', 'Resolved', '5 Days', 'Request new domestic connection for rental unit.'),
  row('CMP099501', 'Billing Issue', 'Incorrect Bill', '18 Mar 2026', 'Closed', '2 Days', 'Previous billing dispute closed after adjustment.'),
];

function row(
  complaintId: string,
  complaintType: ComplaintType,
  category: string,
  registeredDate: string,
  status: ComplaintRecord['status'],
  estimatedResolution: string,
  description: string,
): ComplaintRecord {
  return {
    complaintId,
    consumerNumber: '1234567890123',
    complaintType,
    category,
    registeredDate,
    status,
    estimatedResolution,
    description,
    contactMethod: 'Email',
    contactEmail: MOCK_COMPLAINT_CONTACT.email,
    contactPhone: MOCK_COMPLAINT_CONTACT.phone,
  };
}
