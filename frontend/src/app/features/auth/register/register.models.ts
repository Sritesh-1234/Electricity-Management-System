/** Re-export core models for convenience inside the register feature */
export type {
  CustomerRegistrationRequest,
  CustomerRegistrationResponse,
} from '../../../core/models/customer-registration.models';

export interface SelectOption {
  label: string;
  value: string;
}
