export interface IsbnValidationResult {
  valid: boolean;
  normalized: string;
  formatted: string;
  message: string;
}

export function normalizeIsbn(input: string): string {
  return input.replace(/[-\s]/g, '').trim();
}

export function validateIsbn13(input: string): IsbnValidationResult {
  const digits = normalizeIsbn(input);

  if (!digits) {
    return {
      valid: false,
      normalized: '',
      formatted: '',
      message: 'ISBN-13 is required (13 digits starting with 978 or 979).',
    };
  }

  if (!/^\d+$/.test(digits)) {
    return {
      valid: false,
      normalized: digits,
      formatted: input,
      message: 'ISBN-13 must contain only digits and optional hyphens.',
    };
  }

  if (digits.length !== 13) {
    return {
      valid: false,
      normalized: digits,
      formatted: input,
      message: `Enter all 13 digits (${digits.length}/13 entered).`,
    };
  }

  if (!digits.startsWith('978') && !digits.startsWith('979')) {
    return {
      valid: false,
      normalized: digits,
      formatted: input,
      message: 'ISBN-13 prefix must begin with 978 or 979.',
    };
  }

  let sum = 0;
  for (let i = 0; i < 12; i += 1) {
    const digit = Number(digits[i]);
    sum += i % 2 === 0 ? digit : digit * 3;
  }
  const expectedCheck = (10 - (sum % 10)) % 10;
  const actualCheck = Number(digits[12]);

  if (expectedCheck !== actualCheck) {
    return {
      valid: false,
      normalized: digits,
      formatted: input,
      message: `Invalid ISBN-13 checksum (expected check digit ${expectedCheck}).`,
    };
  }

  const formatted = `${digits.slice(0, 3)}-${digits.slice(3, 4)}-${digits.slice(4, 7)}-${digits.slice(7, 12)}-${digits.slice(12)}`;

  return {
    valid: true,
    normalized: digits,
    formatted,
    message: 'Valid ISBN-13 checksum verified',
  };
}

export function validateEmail(email: string): { valid: boolean; message: string } {
  const trimmed = email.trim();
  if (!trimmed) {
    return {
      valid: false,
      message: 'Enter a valid institutional or personal email address.',
    };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return {
      valid: false,
      message: 'Enter a valid institutional or personal email address.',
    };
  }
  return {
    valid: true,
    message: 'Email format verified',
  };
}

export function getTierLoanLimit(tier: 'Standard' | 'Faculty Plus' | 'Researcher'): number {
  switch (tier) {
    case 'Faculty Plus':
      return 15;
    case 'Researcher':
      return 25;
    default:
      return 5;
  }
}
