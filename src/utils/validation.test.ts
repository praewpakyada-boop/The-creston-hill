import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatReferenceCode,
  isValidEmail,
  isValidPhone,
  validateEnquiryPayload,
} from './validation';

test('isValidEmail validates standard addresses and rejects malformed inputs', () => {
  assert.equal(isValidEmail('guest@crestonhill.com'), true);
  assert.equal(isValidEmail('  family.office+ky@example.co.th  '), true);
  assert.equal(isValidEmail(''), false);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail('name@domain'), false);
  assert.equal(isValidEmail('name@domain.c'), false);
});

test('isValidPhone allows empty optional phone and validates international formats', () => {
  assert.equal(isValidPhone(''), true);
  assert.equal(isValidPhone('   '), true);
  assert.equal(isValidPhone('+66 80 777 3636'), true);
  assert.equal(isValidPhone('(02) 555-1234'), true);
  assert.equal(isValidPhone('12345'), false);
  assert.equal(isValidPhone('abc-def-ghij'), false);
  assert.equal(isValidPhone('+66 80 777 3636 ext 9999999'), false);
});

test('validateEnquiryPayload rejects empty required fields in English and Thai', () => {
  const enResult = validateEnquiryPayload({}, 'en');
  assert.equal(enResult.valid, false);
  assert.ok(enResult.errors.fullName);
  assert.ok(enResult.errors.email);
  assert.ok(enResult.errors.interest);
  assert.ok(enResult.errors.message);
  assert.ok(enResult.errors.privacyAccepted);
  assert.equal(enResult.errors.phone, undefined);

  const thResult = validateEnquiryPayload(
    { fullName: 'ก', email: 'bad', phone: '123', interest: '', message: '   ', privacyAccepted: false },
    'th',
  );
  assert.equal(thResult.valid, false);
  assert.match(thResult.errors.fullName ?? '', /กรุณา/);
  assert.match(thResult.errors.email ?? '', /อีเมล/);
  assert.match(thResult.errors.phone ?? '', /โทรศัพท์/);
  assert.match(thResult.errors.message ?? '', /ข้อความ/);
  assert.match(thResult.errors.privacyAccepted ?? '', /ความเป็นส่วนตัว/);
});

test('validateEnquiryPayload normalizes valid submission and rejects oversized message', () => {
  const ok = validateEnquiryPayload(
    {
      fullName: '  Arthit Wattana  ',
      email: '  arthit@example.com  ',
      phone: '  +66 81 234 5678  ',
      interest: 'A private visit',
      message: '  We would like to visit this Saturday afternoon.  ',
      privacyAccepted: true,
    },
    'en',
  );
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});
  assert.equal(ok.normalized.fullName, 'Arthit Wattana');
  assert.equal(ok.normalized.email, 'arthit@example.com');
  assert.equal(ok.normalized.phone, '+66 81 234 5678');
  assert.equal(ok.normalized.message, 'We would like to visit this Saturday afternoon.');

  const tooLong = validateEnquiryPayload(
    {
      fullName: 'Arthit Wattana',
      email: 'arthit@example.com',
      interest: 'A private visit',
      message: 'a'.repeat(2001),
      privacyAccepted: true,
    },
    'en',
  );
  assert.equal(tooLong.valid, false);
  assert.ok(tooLong.errors.message);
});

test('formatReferenceCode produces deterministic zero-padded reference codes', () => {
  const date = new Date(Date.UTC(2026, 10, 18));
  assert.equal(formatReferenceCode(date, 1), 'TCH-20261118-0001');
  assert.equal(formatReferenceCode(date, 42), 'TCH-20261118-0042');
});
