export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function isStrongPassword(value: string): boolean {
  // At least 8 chars, one letter, one number.
  return value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value);
}

export function required(value: string): boolean {
  return value.trim().length > 0;
}

export interface FieldErrors {
  [field: string]: string | undefined;
}

export function validateLoginForm(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!required(email)) errors.email = 'Email is required.';
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.';
  if (!required(password)) errors.password = 'Password is required.';
  return errors;
}

export function validateRegisterForm(
  name: string,
  email: string,
  password: string,
  confirmPassword: string
): FieldErrors {
  const errors: FieldErrors = {};
  if (!required(name)) errors.name = 'Name is required.';
  if (!required(email)) errors.email = 'Email is required.';
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.';
  if (!required(password)) errors.password = 'Password is required.';
  else if (!isStrongPassword(password)) {
    errors.password = 'Use at least 8 characters, including a letter and a number.';
  }
  if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.';
  return errors;
}
