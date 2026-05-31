import { AdminComplaintStatus, AdminComplaintTimelineStep } from '../../../../../core/models/admin-complaint.models';
import { SmeUpdatableStatus } from '../../models/sme-complaint.models';

export const SME_STATUS_UPDATE_OPTIONS: { label: string; value: SmeUpdatableStatus }[] = [
  { label: 'In Progress', value: 'In Progress' },
  { label: 'Resolved', value: 'Resolved' },
];

export const RESOLUTION_NOTES_MAX_LENGTH = 500;

const SME_TIMELINE_STAGES: { label: string; subtext: string }[] = [
  { label: 'Complaint Registered', subtext: 'Customer submitted the complaint' },
  { label: 'Assigned to SME', subtext: 'Complaint assigned for specialist review' },
  { label: 'In Progress', subtext: 'Investigation and resolution underway' },
  { label: 'Resolved', subtext: 'Issue addressed and verified' },
];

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

export function buildSmeComplaintTimeline(status: AdminComplaintStatus): AdminComplaintTimelineStep[] {
  const activeIdx = activeStageIndex(status);

  return SME_TIMELINE_STAGES.map((stage, index) => {
    let state: AdminComplaintTimelineStep['state'] = 'pending';
    if (index < activeIdx || (status === 'Resolved' && index <= activeIdx)) {
      state = 'done';
    } else if (index === activeIdx) {
      state = 'active';
    }
    return { ...stage, state };
  });
}
