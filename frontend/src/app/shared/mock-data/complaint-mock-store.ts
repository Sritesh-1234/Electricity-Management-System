import { AdminComplaintRecord } from '../../core/models/admin-complaint.models';
import { MOCK_ADMIN_COMPLAINTS } from './admin-complaints.mock';

/** Shared in-memory complaint store — used by admin and SME services */
let mockComplaints: AdminComplaintRecord[] = [...MOCK_ADMIN_COMPLAINTS];

export const complaintMockStore = {
  getAll(): AdminComplaintRecord[] {
    return [...mockComplaints];
  },

  findById(complaintId: string): AdminComplaintRecord | null {
    return (
      mockComplaints.find(
        (c) => c.complaintId.toUpperCase() === complaintId.trim().toUpperCase(),
      ) ?? null
    );
  },

  update(
    complaintId: string,
    patch: Partial<AdminComplaintRecord>,
  ): AdminComplaintRecord | null {
    const index = mockComplaints.findIndex(
      (c) => c.complaintId.toUpperCase() === complaintId.toUpperCase(),
    );
    if (index === -1) {
      return null;
    }

    const now = new Date();
    mockComplaints[index] = {
      ...mockComplaints[index]!,
      ...patch,
      lastUpdatedDate: now.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      lastUpdatedSort: now.getTime(),
    };

    return { ...mockComplaints[index]! };
  },
};
