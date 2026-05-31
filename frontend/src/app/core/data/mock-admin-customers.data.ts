/** Mock taken values — TODO: replace with API uniqueness checks */
export const MOCK_TAKEN_ADMIN_EMAILS = ['admin@test.com', 'customer@test.com'];
export const MOCK_TAKEN_ADMIN_USER_IDS = ['admin', 'customer', 'johndoe'];
export { MOCK_TAKEN_CONSUMER_NUMBERS } from '../../shared/mock-data/consumers.mock';

export const DEFAULT_TEMP_PASSWORD = 'Temp@123';

const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const LOWER = 'abcdefghjkmnpqrstuvwxyz';
const DIGIT = '23456789';
const SPECIAL = '@#$!';

function pick(pool: string): string {
  return pool[Math.floor(Math.random() * pool.length)]!;
}

/** Generates a strong temporary password for first-login use */
export function generateTemporaryPassword(): string {
  let password =
    pick(UPPER) + pick(LOWER) + pick(DIGIT) + pick(SPECIAL);
  const all = UPPER + LOWER + DIGIT + SPECIAL;

  while (password.length < 8) {
    password += pick(all);
  }

  return password
    .split('')
    .sort(() => Math.random() - 0.5)
    .join('');
}

export function generateCustomerId(): string {
  const suffix = Math.floor(100000 + Math.random() * 900000);
  return `CUS-${suffix}`;
}
