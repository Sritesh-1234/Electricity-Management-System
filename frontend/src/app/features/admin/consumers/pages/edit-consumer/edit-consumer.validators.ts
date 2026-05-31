import { Validators } from '@angular/forms';

import {
  addressValidator,
  fullNameValidator,
  VOLTIX_INDIAN_MOBILE_PATTERN,
  VOLTIX_MOBILE_VALIDATORS,
} from '../../../../../shared/validators/voltix-form.validators';

export const PHONE_PATTERN = VOLTIX_INDIAN_MOBILE_PATTERN;

export const editConsumerFieldValidators = {
  fullName: [
    Validators.required,
    Validators.maxLength(50),
    fullNameValidator(),
  ],
  address: [Validators.required, addressValidator(10)],
  phoneNumber: VOLTIX_MOBILE_VALIDATORS,
  customerType: [Validators.required],
};
