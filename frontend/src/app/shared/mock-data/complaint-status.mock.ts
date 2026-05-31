import {
  ComplaintRecord,
  ComplaintStatus,
  ComplaintTimelineStep,
  ComplaintTrackingDetail,
} from '../../core/models/complaint.models';

/**
 * US009 — Build tracking detail from a complaint record.
 * TODO: Replace with backend API — ComplaintService.getComplaintTracking(complaintId)
 */
export function buildComplaintTrackingDetail(record: ComplaintRecord): ComplaintTrackingDetail {
  return {
    complaintId: record.complaintId,
    consumerNumber: record.consumerNumber,
    submissionDate: record.registeredDate,
    complaintType: record.complaintType,
    category: record.category,
    status: record.status,
    description: record.description,
    contactMethod: record.contactMethod,
    contactEmail: record.contactEmail,
    contactPhone: record.contactPhone,
    assignedTeam: ASSIGNED_TEAM_BY_TYPE[record.complaintType],
    expectedResolutionDate: computeExpectedResolutionDate(
      record.registeredDate,
      record.estimatedResolution,
    ),
    timeline: buildTimelineForStatus(record.status, record.registeredDate),
  };
}

const ASSIGNED_TEAM_BY_TYPE: Record<ComplaintRecord['complaintType'], string> = {
  'Billing Issue': 'Billing Support Team',
  'Power Outage': 'Field Operations — Zone 4',
  'Meter Reading Issue': 'Meter Services Unit',
  'Voltage Fluctuation': 'Technical Support Team',
  'Service Request': 'Customer Service Desk',
};

/** Customer-facing timeline uses the Phase 7 three-step flow. */
export function buildTimelineForStatus(
  status: ComplaintStatus,
  submissionDate: string,
): ComplaintTimelineStep[] {
  const resolved = status === 'Resolved' || status === 'Closed';
  const inProgress = status === 'In Progress';

  return [
    {
      label: 'Registered',
      subtext: submissionDate,
      state: 'done',
    },
    {
      label: 'In Progress',
      subtext: resolved ? 'Work completed' : inProgress ? 'Team is working on your complaint' : 'Awaiting service team action',
      state: resolved ? 'done' : inProgress ? 'active' : 'pending',
    },
    {
      label: 'Resolved',
      subtext: resolved ? 'Issue resolved' : 'Resolution pending',
      state: resolved ? 'done' : 'pending',
    },
  ];
}

function computeExpectedResolutionDate(registeredDate: string, estimate: string): string {
  const base = parseDisplayDate(registeredDate);
  if (estimate.includes('Hour')) {
    base.setHours(base.getHours() + 4);
  } else {
    const days = parseInt(estimate, 10) || 2;
    base.setDate(base.getDate() + days);
  }
  return base.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function parseDisplayDate(display: string): Date {
  return new Date(display.replace(/(\d{2}) (\w{3}) (\d{4})/, '$2 $1, $3'));
}
