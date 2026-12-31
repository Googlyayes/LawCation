import type { RedactionResult } from './types.ts';

/**
 * Strips sensitive personal numbers (Aadhaar-like 12-digit IDs, Indian phone
 * numbers, card numbers, and long bank account numbers) strictly on the client
 * before lookup or summary generation. Short legal/helpline numbers such as
 * 1930, 1915, 14448, 14454, 15100, years, and rupee amounts are preserved.
 */
export function redactSensitiveNumbers(input: string): RedactionResult {
  if (!input) {
    return {
      sanitizedText: '',
      counts: { phones: 0, aadhaar: 0, accounts: 0 },
      totalRemoved: 0,
    };
  }

  let text = input;
  let phones = 0;
  let aadhaar = 0;
  let accounts = 0;

  // 1. Spaced or hyphenated 16-digit card numbers (e.g. 4111-1111-1111-1111 or 4111 1111 1111 1111)
  text = text.replace(
    /(?<!\d)(?:\d{4}[-\s]){3}\d{4}(?!\d)/g,
    () => {
      accounts += 1;
      return '[ACCOUNT NUMBER REMOVED]';
    }
  );

  // 2. 12-digit Aadhaar-like numbers (grouped 4-4-4 or continuous 12 digits)
  // Avoid matching already-replaced brackets and +91 prefixed 10-digit phones (which start with +91 / 91).
  text = text.replace(
    /(?<!\d)(?<!\+)\b(\d{4})[-\s](\d{4})[-\s](\d{4})\b(?!\d)/g,
    () => {
      aadhaar += 1;
      return '[AADHAAR REMOVED]';
    }
  );

  // 3. International/STD Indian phone numbers with +91 prefix
  text = text.replace(
    /(?<!\d)\+?91[-\s]?([6-9]\d{4}[-\s]?\d{5}|[6-9]\d{9})\b(?!\d)/g,
    (match) => {
      if (match.includes('+91') || /^91[-\s]/.test(match)) {
        phones += 1;
        return '[PHONE REMOVED]';
      }
      return match;
    }
  );

  // 4. Bare 12-digit numbers starting with 2-9 (Aadhaar-like; exclude 91 + 10-digit phone already handled)
  text = text.replace(
    /(?<!\d)\b91[6-9]\d{9}\b(?!\d)/g,
    () => {
      phones += 1;
      return '[PHONE REMOVED]';
    }
  );

  text = text.replace(
    /(?<!\d)\b[2-9]\d{11}\b(?!\d)/g,
    () => {
      aadhaar += 1;
      return '[AADHAAR REMOVED]';
    }
  );

  // 5. Indian mobile numbers: optional leading 0, 10 digits starting 6-9 (with optional single separator)
  text = text.replace(
    /(?<!\d)(?:0[-\s]?)?[6-9]\d{4}[-\s]?\d{5}(?!\d)/g,
    () => {
      phones += 1;
      return '[PHONE REMOVED]';
    }
  );

  // 6. Bank account / long numeric IDs: 9 to 18 continuous digits (excluding comma-formatted rupee amounts)
  text = text.replace(
    /(?<!\d)\d{9,18}(?!\d)/g,
    () => {
      accounts += 1;
      return '[ACCOUNT NUMBER REMOVED]';
    }
  );

  // 7. Also catch spaced/hyphenated bank account sequences like 12345 67890 12 or 1234-56789012
  text = text.replace(
    /(?<!\d)\b\d{3,6}[-\s]\d{3,6}[-\s]\d{2,6}\b(?!\d)/g,
    (match) => {
      const digitCount = match.replace(/\D/g, '').length;
      if (digitCount >= 9 && digitCount <= 18) {
        if (digitCount === 12 && /^\d{4}[-\s]\d{4}[-\s]\d{4}$/.test(match)) {
          aadhaar += 1;
          return '[AADHAAR REMOVED]';
        }
        accounts += 1;
        return '[ACCOUNT NUMBER REMOVED]';
      }
      return match;
    }
  );

  return {
    sanitizedText: text,
    counts: { phones, aadhaar, accounts },
    totalRemoved: phones + aadhaar + accounts,
  };
}

export interface RedactionSummaryLabels {
  defaultLine: string;
  removedPrefix: string;
  phoneOne: string;
  phoneMany: string;
  aadhaarOne: string;
  aadhaarMany: string;
  accountOne: string;
  accountMany: string;
}

export function formatRedactionSummary(
  result: RedactionResult,
  labels?: RedactionSummaryLabels
): string {
  if (result.totalRemoved === 0) {
    return labels?.defaultLine ?? 'Sensitive numbers are removed before lookup.';
  }

  const parts: string[] = [];
  if (result.counts.phones > 0) {
    const unit =
      result.counts.phones === 1
        ? labels?.phoneOne ?? 'phone number'
        : labels?.phoneMany ?? 'phone numbers';
    parts.push(`${result.counts.phones} ${unit}`);
  }
  if (result.counts.aadhaar > 0) {
    const unit =
      result.counts.aadhaar === 1
        ? labels?.aadhaarOne ?? 'Aadhaar-like number'
        : labels?.aadhaarMany ?? 'Aadhaar-like numbers';
    parts.push(`${result.counts.aadhaar} ${unit}`);
  }
  if (result.counts.accounts > 0) {
    const unit =
      result.counts.accounts === 1
        ? labels?.accountOne ?? 'account number'
        : labels?.accountMany ?? 'account numbers';
    parts.push(`${result.counts.accounts} ${unit}`);
  }

  if (labels) {
    return `${labels.removedPrefix} ${parts.join(', ')}.`;
  }
  return `Removed ${parts.join(', ')} on your device before lookup.`;
}
