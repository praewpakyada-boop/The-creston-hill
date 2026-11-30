import crypto from "node:crypto";
import { put } from "@vercel/blob";

interface EnquiryRecord {
  referenceId: string;
  receivedAt: string;
  fullName: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
  privacyAccepted: boolean;
  marketingConsent: boolean;
  consentTimestamp: string;
  lang: string;
}

function parseBody(req: any): any {
  if (!req?.body) return {};
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

function isValidEmail(val: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
}

function makeReferenceId(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  const code = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `TCH-${y}${m}${d}-${code}`;
}

function privateBlobToken(): string {
  return (process.env.SITE_EDITOR_PRIVATE_BLOB_TOKEN || "").trim();
}

// PDPA-safe AES-256-GCM encryption at rest stored exclusively in Private Blob storage.
function encryptRecord(record: EnquiryRecord, secret: string): string {
  const key = crypto.createHash("sha256").update(secret).digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const plaintext = Buffer.from(JSON.stringify(record), "utf8");
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return JSON.stringify({
    v: 2,
    alg: "aes-256-gcm",
    referenceId: record.referenceId,
    receivedAt: record.receivedAt,
    iv: iv.toString("base64"),
    tag: authTag.toString("base64"),
    ciphertext: encrypted.toString("base64"),
  });
}

export default async function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");

  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed." });
  }

  const body = parseBody(req);
  const fullName = String(body.fullName || "").trim();
  const email = String(body.email || "").trim();
  const phone = String(body.phone || "").trim();
  const interest = String(body.interest || "").trim();
  const message = String(body.message || "").trim();
  const privacyAccepted = body.privacyAccepted === true;
  const marketingConsent = body.marketingConsent === true;
  const lang = body.lang === "th" ? "th" : "en";
  const consentTimestamp =
    typeof body.consentTimestamp === "string" && body.consentTimestamp.trim()
      ? body.consentTimestamp.trim()
      : new Date().toISOString();

  const errors: Record<string, string> = {};
  if (fullName.length < 2) {
    errors.fullName = lang === "th" ? "กรุณาระบุชื่อ-นามสกุล" : "Please enter your full name.";
  }
  if (!email || !isValidEmail(email)) {
    errors.email = lang === "th" ? "กรุณาระบุอีเมลที่ถูกต้อง" : "Please enter a valid email address.";
  }
  if (!interest) {
    errors.interest = lang === "th" ? "กรุณาเลือกหัวข้อที่สนใจ" : "Please select an area of interest.";
  }
  if (!message || message.length > 2000) {
    errors.message =
      lang === "th"
        ? "กรุณาระบุข้อความ (ไม่เกิน 2,000 ตัวอักษร)"
        : "Please enter a message (up to 2,000 characters).";
  }
  if (!privacyAccepted) {
    errors.privacyAccepted =
      lang === "th"
        ? "กรุณายอมรับประกาศความเป็นส่วนตัว (PDPA) ก่อนส่งข้อมูล"
        : "Please accept the Privacy Notice before submitting.";
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      ok: false,
      message: lang === "th" ? "กรุณาตรวจสอบข้อมูลที่กรอก" : "Please review the highlighted fields.",
      errors,
    });
  }

  // Fail closed: NEVER report enquiry success unless private encrypted storage is configured and succeeds.
  const token = privateBlobToken();
  if (!token) {
    return res.status(503).json({
      ok: false,
      message:
        lang === "th"
          ? "ระบบจัดเก็บข้อมูลยังไม่พร้อมใช้งานชั่วคราว กรุณาติดต่อทีมงานโดยตรงทางโทรศัพท์หรืออีเมล"
          : "Private enquiry storage is temporarily unavailable. Please contact our team directly by phone or email.",
    });
  }

  const now = new Date();
  const receivedAt = now.toISOString();
  const referenceId = makeReferenceId(now);

  const record: EnquiryRecord = {
    referenceId,
    receivedAt,
    fullName,
    email,
    phone,
    interest,
    message,
    privacyAccepted,
    marketingConsent,
    consentTimestamp,
    lang,
  };

  try {
    const sealed = encryptRecord(record, token);
    await put(`enquiries/${referenceId}.enc.json`, sealed, {
      token,
      access: "private",
      contentType: "application/json",
      addRandomSuffix: true,
      cacheControlMaxAge: 0,
    });

    return res.status(200).json({
      ok: true,
      referenceId,
      receivedAt,
      pdpaConsentRecorded: true,
      persisted: true,
    });
  } catch {
    return res.status(503).json({
      ok: false,
      message:
        lang === "th"
          ? "ไม่สามารถบันทึกข้อมูลได้ในขณะนี้ กรุณาลองใหม่อีกครั้งหรือติดต่อทีมงานโดยตรง"
          : "Unable to record your enquiry right now. Please try again or contact our team directly.",
    });
  }
}
