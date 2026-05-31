import { Validators } from '@angular/forms';

import { RESOLUTION_NOTES_MAX_LENGTH } from './complaint-details.constants';

export const smeComplaintActionValidators = {
  status: [Validators.required],
  resolutionNotes: [Validators.required, Validators.maxLength(RESOLUTION_NOTES_MAX_LENGTH)],
  resolutionSummary: [Validators.maxLength(RESOLUTION_NOTES_MAX_LENGTH)],
};
