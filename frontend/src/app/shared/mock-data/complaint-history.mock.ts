import {
  ComplaintHistoryRecord,
  ComplaintRecord,
  ComplaintStatus,
  ComplaintType,
} from '../../core/models/complaint.models';

/** Default date range: past 12 months */
export function getDefaultComplaintHistoryDateRange(): { from: Date; to: Date } {
  const to = new Date();
  const from = new Date();
  from.setMonth(from.getMonth() - 12);
  from.setHours(0, 0, 0, 0);
  to.setHours(23, 59, 59, 999);
  return { from, to };
}

const NOTES_BY_STATUS: Record<
  ComplaintStatus,
  { customer: string; service: string; resolution: string }
> = {
  Pending: {
    customer: 'Awaiting initial response from support team.',
    service: 'Ticket logged. Assignment pending.',
    resolution: '',
  },
  'In Progress': {
    customer: 'Technician visit scheduled.',
    service: 'Field team dispatched. Investigation ongoing.',
    resolution: '',
  },
  Resolved: {
    customer: 'Satisfied with resolution provided.',
    service: 'Issue fixed. Awaiting customer confirmation.',
    resolution: 'Standard resolution applied.',
  },
  Closed: {
    customer: 'Case closed after verification.',
    service: 'Archived after successful closure.',
    resolution: 'Case closed and archived.',
  },
};

function formatDisplayDate(iso: string): string {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function hist(
  complaintId: string,
  complaintType: ComplaintType,
  category: string,
  dateIso: string,
  status: ComplaintStatus,
  description: string,
  resolutionIso: string | null,
): ComplaintHistoryRecord {
  const submissionDate = formatDisplayDate(dateIso);
  const notes = NOTES_BY_STATUS[status];
  return {
    complaintId,
    complaintType,
    category,
    submissionDate,
    submissionDateIso: dateIso,
    status,
    estimatedResolution: 'Within 7 business days',
    description,
    resolutionDate: resolutionIso ? formatDisplayDate(resolutionIso) : null,
    customerNotes: notes.customer,
    serviceTeamNotes: notes.service,
    resolutionDetails: resolutionIso
      ? `Resolved on ${formatDisplayDate(resolutionIso)}. ${notes.resolution}`
      : null,
  };
}

/**
 * US010 — Mock complaint history (18 records).
 * TODO: Replace with backend API — ComplaintService.getComplaintHistory()
 */
export const MOCK_COMPLAINT_HISTORY_LIST: ComplaintHistoryRecord[] = [
  hist('CMP102341', 'Billing Issue', 'Overcharged', '2026-05-12', 'Pending', 'Bill amount higher than usual usage.', null),
  hist('CMP102198', 'Power Outage', 'No Electricity', '2026-05-08', 'In Progress', 'Complete power cut since morning in sector 12.', null),
  hist('CMP101876', 'Meter Reading Issue', 'Incorrect Reading', '2026-05-02', 'Resolved', 'Meter reading does not match consumption.', '2026-05-05'),
  hist('CMP101554', 'Voltage Fluctuation', 'Low Voltage', '2026-04-28', 'Resolved', 'Lights dimming frequently during evening.', '2026-04-30'),
  hist('CMP101203', 'Service Request', 'Address Change', '2026-04-20', 'Resolved', 'Need to update billing address after relocation.', '2026-04-24'),
  hist('CMP100987', 'Billing Issue', 'Missing Bill', '2026-04-15', 'Resolved', 'Did not receive bill for March 2026.', '2026-04-17'),
  hist('CMP100654', 'Power Outage', 'Frequent Cuts', '2026-04-10', 'In Progress', 'Power cuts 3–4 times daily for past week.', null),
  hist('CMP100321', 'Meter Reading Issue', 'Meter Fault', '2026-04-05', 'Pending', 'Digital meter display blank since yesterday.', null),
  hist('CMP100112', 'Voltage Fluctuation', 'High Voltage', '2026-04-01', 'Resolved', 'Appliances damaged due to voltage surge.', '2026-04-03'),
  hist('CMP099887', 'Service Request', 'New Connection', '2026-03-25', 'Resolved', 'Request new domestic connection for rental unit.', '2026-03-30'),
  hist('CMP099501', 'Billing Issue', 'Incorrect Bill', '2026-03-18', 'Closed', 'Previous billing dispute closed after adjustment.', '2026-03-20'),
  hist('CMP099210', 'Power Outage', 'Transformer Issue', '2026-03-10', 'Closed', 'Transformer failure in locality resolved.', '2026-03-11'),
  hist('CMP098876', 'Meter Reading Issue', 'Incorrect Reading', '2026-02-22', 'Closed', 'Reading corrected after field visit.', '2026-02-25'),
  hist('CMP098543', 'Voltage Fluctuation', 'Damaged Appliances', '2026-02-14', 'Resolved', 'Voltage stabilizer recommended and installed.', '2026-02-18'),
  hist('CMP098201', 'Service Request', 'Disconnection', '2026-01-28', 'Closed', 'Temporary disconnection for renovation completed.', '2026-02-01'),
  hist('CMP097890', 'Billing Issue', 'Overcharged', '2026-01-15', 'Closed', 'Adjustment credited to next bill cycle.', '2026-01-20'),
  hist('CMP097456', 'Power Outage', 'Frequent Cuts', '2025-12-20', 'Closed', 'Feeder maintenance completed in area.', '2025-12-22'),
  hist('CMP097102', 'Service Request', 'Address Change', '2025-11-08', 'Closed', 'Address updated in billing system.', '2025-11-12'),
];

/** Map a live complaint record to history format for newly registered items */
export function mapRecordToHistory(record: ComplaintRecord): ComplaintHistoryRecord {
  const iso = parseDisplayToIso(record.registeredDate);
  return {
    complaintId: record.complaintId,
    complaintType: record.complaintType,
    category: record.category,
    submissionDate: record.registeredDate,
    submissionDateIso: iso,
    status: record.status,
    estimatedResolution: record.estimatedResolution,
    description: record.description,
    resolutionDate: record.status === 'Resolved' || record.status === 'Closed' ? record.registeredDate : null,
    customerNotes: 'Submitted via online portal.',
    serviceTeamNotes: record.status === 'Pending' ? 'Awaiting team assignment.' : 'Case under review.',
    resolutionDetails:
      record.status === 'Resolved' || record.status === 'Closed'
        ? 'Issue addressed as per standard procedure.'
        : null,
  };
}

function parseDisplayToIso(display: string): string {
  const d = new Date(display.replace(/(\d{2}) (\w{3}) (\d{4})/, '$2 $1, $3'));
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
