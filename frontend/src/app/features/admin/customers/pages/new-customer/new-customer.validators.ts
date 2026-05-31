import { Validators } from '@angular/forms';

import {
  addressValidator,
  fullNameValidator,
  VOLTIX_EMAIL_VALIDATORS,
  VOLTIX_INDIAN_MOBILE_PATTERN,
  VOLTIX_MOBILE_VALIDATORS,
} from '../../../../../shared/validators/voltix-form.validators';
import { CONSUMER_NUMBER_PATTERN } from './new-customer.constants';

export const PHONE_PATTERN = VOLTIX_INDIAN_MOBILE_PATTERN;

export const adminCustomerFieldValidators = {
  fullName: [
    Validators.required,
    Validators.maxLength(50),
    fullNameValidator(),
  ],
  address: [Validators.required, addressValidator(10)],
  phoneNumber: VOLTIX_MOBILE_VALIDATORS,
  email: VOLTIX_EMAIL_VALIDATORS,
  customerType: [Validators.required],
  consumerNumber: [
    Validators.required,
    Validators.pattern(CONSUMER_NUMBER_PATTERN),
  ],
  electricalSection: [Validators.required],
  userId: [
    Validators.required,
    Validators.minLength(5),
    Validators.maxLength(20),
  ],
};
