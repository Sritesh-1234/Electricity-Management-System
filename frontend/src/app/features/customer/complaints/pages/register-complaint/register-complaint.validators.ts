import { Validators } from '@angular/forms';

import {
  VOLTIX_EMAIL_VALIDATORS,
  VOLTIX_MOBILE_VALIDATORS,
} from '../../../../../shared/validators/voltix-form.validators';

export const registerComplaintValidators = {
  complaintType: [Validators.required],
  category: [Validators.required],
  description: [Validators.required, Validators.minLength(20), Validators.maxLength(500)],
  contactMethod: [Validators.required],
  contactEmail: VOLTIX_EMAIL_VALIDATORS,
  contactPhone: VOLTIX_MOBILE_VALIDATORS,
};
