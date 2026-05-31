import { Validators } from '@angular/forms';

import {
  addressValidator,
  VOLTIX_EMAIL_VALIDATORS,
  VOLTIX_INDIAN_MOBILE_PATTERN,
  VOLTIX_MOBILE_VALIDATORS,
} from '../../../../../shared/validators/voltix-form.validators';
export const PHONE_PATTERN = VOLTIX_INDIAN_MOBILE_PATTERN;

export const adminConsumerFieldValidators = {
  consumerNumber: [],
  address: [Validators.required, addressValidator(10)],
  phoneNumber: VOLTIX_MOBILE_VALIDATORS,
  email: VOLTIX_EMAIL_VALIDATORS,
  customerType: [Validators.required],
};
