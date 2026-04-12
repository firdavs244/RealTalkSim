const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  if (!email.trim()) return 'Email is required';
  if (!EMAIL_REGEX.test(email)) return 'Please enter a valid email';
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Password is required';
  if (password.length < 8) return 'Password must be at least 8 characters';
  return null;
}

export function validateFullName(name: string): string | null {
  if (!name.trim()) return 'Full name is required';
  if (name.trim().length < 2) return 'Name must be at least 2 characters';
  return null;
}

export function validateConfirmPassword(password: string, confirm: string): string | null {
  if (!confirm) return 'Please confirm your password';
  if (password !== confirm) return 'Passwords do not match';
  return null;
}

export interface PasswordStrength {
  level: 'weak' | 'medium' | 'strong';
  percent: number;
}

export function getPasswordStrength(password: string): PasswordStrength {
  if (password.length < 8) return { level: 'weak', percent: 33 };
  const hasNumber = /\d/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasSpecial = /[^a-zA-Z0-9]/.test(password);
  if (hasNumber && hasUpper && hasSpecial) return { level: 'strong', percent: 100 };
  if (hasNumber) return { level: 'medium', percent: 66 };
  return { level: 'medium', percent: 66 };
}
