import {
  AdminComplaintPriority,
  AdminComplaintStatus,
  AdminComplaintTimelineStep,
} from '../../../../../core/models/admin-complaint.models';

export const ADMIN_COMPLAINT_STATUS_UPDATE_OPTIONS: {
  label: string;
  value: AdminComplaintStatus;
}[] = [
  { label: 'Open', value: 'Open' },
  { label: 'In Progress', value: 'In Progress' },
  { label: 'Assigned to SME', value: 'Assigned to SME' },
  { label: 'Resolved', value: 'Resolved' },
];

export const ADMIN_COMPLAINT_PRIORITY_OPTIONS: {
  label: string;
  value: AdminComplaintPriority;
}[] = [
  { label: 'Low', value: 'Low' },
  { label: 'Medium', value: 'Medium' },
  { label: 'High', value: 'High' },
  { label: 'Critical', value: 'Critical' },
];

export const SME_USER_OPTIONS: { label: string; value: string; role: string }[] = [
  { label: 'Rahul Sharma', value: 'Rahul Sharma', role: 'SME' },
  { label: 'Priya Patel', value: 'Priya Patel', role: 'SME' },
  { label: 'Ankit Verma', value: 'Ankit Verma', role: 'SME' },
  { label: 'Sneha Joshi', value: 'Sneha Joshi', role: 'SME' },
  { label: 'Amit Singh', value: 'Amit Singh', role: 'SME' },
];

export const ADMIN_NOTES_MAX_LENGTH = 500;

const TIMELINE_STAGES: { label: string; subtext: string }[] = [
  { label: 'Complaint Registered', subtext: 'Complaint submitted by customer' },
  { label: 'Assigned to SME', subtext: 'Escalated to SME for handling' },
  { label: 'In Progress', subtext: 'Resolution work underway' },
  { label: 'Resolved', subtext: 'Issue addressed and completed' },
];

/** Maps complaint status to the active timeline stage index. */
function activeStageIndex(status: AdminComplaintStatus): number {
  switch (status) {
    case 'Open':
      return 0;
    case 'Assigned to SME':
      return 1;
    case 'In Progress':
      return 2;
    case 'Resolved':
      return 3;
    default:
      return 0;
  }
}

export function buildComplaintTimeline(status: AdminComplaintStatus): AdminComplaintTimelineStep[] {
  const activeIdx = activeStageIndex(status);

  return TIMELINE_STAGES.map((stage, index) => {
    let state: AdminComplaintTimelineStep['state'] = 'pending';
    if (index < activeIdx || (status === 'Resolved' && index <= activeIdx)) {
      state = 'done';
    } else if (index === activeIdx) {
      state = 'active';
    }
    return { ...stage, state };
  });
}
