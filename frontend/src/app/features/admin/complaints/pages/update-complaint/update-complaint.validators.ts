import { Validators } from '@angular/forms';

import { ADMIN_NOTES_MAX_LENGTH } from './update-complaint.constants';

export const updateComplaintFieldValidators = {
  status: [Validators.required],
  priority: [Validators.required],
  adminNotes: [Validators.maxLength(ADMIN_NOTES_MAX_LENGTH)],
};
