import test from 'node:test';
import assert from 'node:assert/strict';
import { formatRedactionSummary, redactSensitiveNumbers } from './redact';

test('redacts Indian mobile numbers in common formats', () => {
  const input = 'Call me on +91 98765 43210 or 9876543210 or 098765-43210.';
  const result = redactSensitiveNumbers(input);
  assert.equal(result.counts.phones, 3);
  assert.equal(result.totalRemoved, 3);
  assert.doesNotMatch(result.sanitizedText, /98765/);
  assert.match(result.sanitizedText, /\[PHONE REMOVED\]/);
});

test('redacts 12-digit Aadhaar-like numbers with spaces, dashes, or continuous', () => {
  const input = 'My IDs are 2345 6789 0123 and 3456-7890-1234 and 456789012345.';
  const result = redactSensitiveNumbers(input);
  assert.equal(result.counts.aadhaar, 3);
  assert.doesNotMatch(result.sanitizedText, /2345|3456|456789012345/);
});

test('redacts long bank account and card numbers', () => {
  const input = 'Account 00234567890123 and card 4111 2222 3333 4444 debited.';
  const result = redactSensitiveNumbers(input);
  assert.equal(result.counts.accounts, 2);
  assert.doesNotMatch(result.sanitizedText, /00234567890123|4111/);
});

test('preserves helplines, years, day counts, and rupee amounts', () => {
  const input = 'Called 1930 and 14448 in 2026 after waiting 35 days for ₹18,500 refund.';
  const result = redactSensitiveNumbers(input);
  assert.equal(result.totalRemoved, 0);
  assert.equal(result.sanitizedText, input);
});

test('formats helpful privacy summary text', () => {
  const clean = redactSensitiveNumbers('No numbers here');
  assert.equal(formatRedactionSummary(clean), 'Sensitive numbers are removed before lookup.');

  const dirty = redactSensitiveNumbers('Phone 9876543210 and Aadhaar 2345 6789 0123');
  assert.match(formatRedactionSummary(dirty), /1 phone number/);
  assert.match(formatRedactionSummary(dirty), /1 Aadhaar-like number/);
});
