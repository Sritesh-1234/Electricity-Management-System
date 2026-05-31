export interface PasswordRuleCheck {
  key: string;
  label: string;
  passed: boolean;
}

export interface PasswordStrength {
  label: 'Weak' | 'Medium' | 'Strong';
  percent: number;
  barClass: string;
}

const SPECIAL =
  /[@$!%*?&#^()_+\-=[\]{}|;:'",.<>/\\`~]/;

export function getPasswordRuleChecks(password: string): PasswordRuleCheck[] {
  return [
    {
      key: 'minLength',
      label: 'At least 8 characters',
      passed: password.length >= 8,
    },
    {
      key: 'uppercase',
      label: 'One uppercase letter',
      passed: /[A-Z]/.test(password),
    },
    {
      key: 'lowercase',
      label: 'One lowercase letter',
      passed: /[a-z]/.test(password),
    },
    {
      key: 'number',
      label: 'One number',
      passed: /\d/.test(password),
    },
    {
      key: 'special',
      label: 'One special character',
      passed: SPECIAL.test(password),
    },
  ];
}

export function getPasswordStrength(password: string): PasswordStrength | null {
  if (!password) {
    return null;
  }

  let score = 0;
  if (password.length >= 8) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (SPECIAL.test(password)) score++;

  if (score <= 2) {
    return { label: 'Weak', percent: 33, barClass: 'auth-strength-weak' };
  }
  if (score <= 4) {
    return { label: 'Medium', percent: 66, barClass: 'auth-strength-medium' };
  }
  return { label: 'Strong', percent: 100, barClass: 'auth-strength-strong' };
}

export function getFailedRuleLabel(password: string): string | null {
  const failed = getPasswordRuleChecks(password).find((rule) => !rule.passed);
  if (!failed) {
    return null;
  }
  return `✗ Missing ${failed.label.toLowerCase()}`;
}
