export type Language = 'en' | 'th';

export interface EnquiryPayload {
  fullName: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
  privacyAccepted: boolean;
  marketingConsent: boolean;
  consentTimestamp: string;
}

export interface ValidationErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  interest?: string;
  message?: string;
  privacyAccepted?: string;
}

export const INTEREST_OPTIONS = [
  'Land',
  'Arrange a viewing',
  'Both',
] as const;

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  const trimmed = phone.trim();
  if (!trimmed) return true; // optional unless provided
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 16 && /^[+\d\s().-]+$/.test(trimmed);
}

export function validateEnquiryPayload(
  input: Partial<EnquiryPayload>,
  lang: Language = 'en',
): { valid: boolean; errors: ValidationErrors; normalized: EnquiryPayload } {
  const fullName = (input.fullName ?? '').trim();
  const email = (input.email ?? '').trim();
  const phone = (input.phone ?? '').trim();
  const interest = (input.interest ?? '').trim();
  const message = (input.message ?? '').trim();
  const privacyAccepted = Boolean(input.privacyAccepted);
  const marketingConsent = Boolean(input.marketingConsent);
  const rawTimestamp = typeof input.consentTimestamp === 'string' ? input.consentTimestamp.trim() : '';
  const parsedTime = rawTimestamp ? Date.parse(rawTimestamp) : Number.NaN;
  const consentTimestamp = Number.isNaN(parsedTime) ? new Date().toISOString() : new Date(parsedTime).toISOString();

  const errors: ValidationErrors = {};

  if (fullName.length < 2) {
    errors.fullName =
      lang === 'th'
        ? 'กรุณาระบุชื่อ-นามสกุลของคุณ'
        : 'Please enter your full name (at least 2 characters).';
  }

  if (!email) {
    errors.email =
      lang === 'th' ? 'กรุณาระบุอีเมลของคุณ' : 'Please enter your email address.';
  } else if (!isValidEmail(email)) {
    errors.email =
      lang === 'th'
        ? 'รูปแบบอีเมลไม่ถูกต้อง'
        : 'Please enter a valid email address.';
  }

  if (phone && !isValidPhone(phone)) {
    errors.phone =
      lang === 'th'
        ? 'กรุณาระบุหมายเลขโทรศัพท์ที่ถูกต้อง'
        : 'Please enter a valid contact number.';
  }

  if (!interest) {
    errors.interest =
      lang === 'th'
        ? 'กรุณาเลือกหัวข้อที่สนใจ'
        : 'Please select an area of interest.';
  }

  if (!message) {
    errors.message =
      lang === 'th'
        ? 'โปรดระบุข้อความหรือวันที่ที่สะดวก'
        : 'Please enter your message or preferred viewing dates.';
  } else if (message.length > 2000) {
    errors.message =
      lang === 'th'
        ? 'ข้อความต้องมีความยาวไม่เกิน 2,000 ตัวอักษร'
        : 'Please keep your message within 2,000 characters.';
  }

  if (!privacyAccepted) {
    errors.privacyAccepted =
      lang === 'th'
        ? 'กรุณายืนยันการรับทราบประกาศความเป็นส่วนตัว'
        : 'Please acknowledge the Privacy Notice prior to submitting.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      fullName,
      email,
      phone,
      interest,
      message,
      privacyAccepted,
      marketingConsent,
      consentTimestamp,
    },
  };
}

export function formatReferenceCode(date: Date, sequence: number): string {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const seq = String(sequence).padStart(4, '0');
  return `TCH-${yyyy}${mm}${dd}-${seq}`;
}
