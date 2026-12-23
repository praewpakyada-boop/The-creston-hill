import crypto from "node:crypto";
import { put } from "@vercel/blob";
import { meterEnquiry } from "./_enquiryMeter.js";

const INTERESTS = ["land", "viewing", "both"] as const;
type Interest = typeof INTERESTS[number];
type Lang = "en" | "th";

interface EnquiryRecord {
  referenceId: string;
  receivedAt: string;
  fullName: string;
  email: string;
  phone: string;
  interest: Interest;
  preferredDate: string | null;
  message: string;
  privacyAccepted: true;
  marketingConsent: boolean;
  consentTimestamp: string;
  privacyNoticeVersion: string;
  lang: Lang;
}

type Persist = (pathname: string, sealed: string, token: string) => Promise<void>;
interface Dependencies {
  env: NodeJS.ProcessEnv;
  now: () => Date;
  persist: Persist;
  meter?: typeof meterEnquiry;
}

function parseBody(raw: unknown): Record<string, unknown> | null {
  try {
    if (typeof raw === "string" && Buffer.byteLength(raw) > 32768) return null;
    const body: unknown = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!body || typeof body !== "object" || Array.isArray(body)) return null;
    if (Buffer.byteLength(JSON.stringify(body)) > 32768) return null;
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

const readString = (v: unknown): string => typeof v === "string" ? v.trim() : "";
const isInterest = (v: string): v is Interest => INTERESTS.some(i => i === v);
const isEmail = (v: string) => v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isPhone = (v: string) => !v || (v.length <= 40 && /^[+\d().\s-]+$/.test(v) && v.replace(/\D/g, "").length >= 7 && v.replace(/\D/g, "").length <= 15);
function validViewingDate(v: string, now: Date): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v + "T00:00:00Z");
  if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== v) return false;
  const bangkokToday = new Date(now.getTime() + 7 * 3600000).toISOString().slice(0, 10);
  return v > bangkokToday;
}

function encryptionKey(raw: string): Buffer | null {
  if (!/^[A-Za-z0-9+/]{43}=$/.test(raw)) return null;
  const key = Buffer.from(raw, "base64");
  return key.length === 32 && key.toString("base64") === raw ? key : null;
}

function encryptRecord(record: EnquiryRecord, key: Buffer): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(record), "utf8"), cipher.final()]);
  return JSON.stringify({
    v: 3, alg: "aes-256-gcm",
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
    ciphertext: encrypted.toString("base64"),
  });
}

const persist: Persist = async (pathname, sealed, token) => {
  await put(pathname, sealed, {
    token, access: "private", contentType: "application/json",
    addRandomSuffix: false, allowOverwrite: false,
  });
};

export function createEnquiryHandler(deps: Dependencies) {
  return async function handler(req: any, res: any) {
    res.setHeader("Cache-Control", "no-store, max-age=0");
    res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return res.status(405).json({ ok: false, error: "Method not allowed." });
    }
    const contentType = req.headers?.["content-type"];
    if (typeof contentType !== "string" || contentType.split(";")[0].trim().toLowerCase() !== "application/json") {
      return res.status(415).json({ ok: false, error: "JSON required." });
    }
    const body = parseBody(req.body);
    if (!body) return res.status(400).json({ ok: false, error: "Invalid request body." });
    const lang: Lang = body.lang === "th" ? "th" : "en";
    const msg = (en: string, th: string) => lang === "th" ? th : en;
    const fullName = readString(body.fullName);
    const email = readString(body.email);
    const phone = readString(body.phone);
    const interest = readString(body.interest);
    const preferredDate = readString(body.preferredDate);
    const message = readString(body.message);
    const now = deps.now();
    const errors: Record<string, string> = {};
    if (fullName.length < 2 || fullName.length > 160) errors.fullName = msg("Enter your full name (2–160 characters).", "กรุณาระบุชื่อ-นามสกุล (2–160 ตัวอักษร)");
    if (!isEmail(email)) errors.email = msg("Enter a valid email address.", "กรุณาระบุอีเมลที่ถูกต้อง");
    if ((body.phone != null && typeof body.phone !== "string") || !isPhone(phone)) errors.phone = msg("Enter a valid telephone number.", "กรุณาระบุหมายเลขโทรศัพท์ที่ถูกต้อง");
    if (!isInterest(interest)) errors.interest = msg("Select an area of interest.", "กรุณาเลือกหัวข้อที่สนใจ");
    if ((body.preferredDate != null && typeof body.preferredDate !== "string") || (preferredDate && (interest === "land" || !validViewingDate(preferredDate, now)))) errors.preferredDate = msg("Choose a future viewing date.", "กรุณาเลือกวันที่เข้าชมล่วงหน้า");
    if (!message || message.length > 2000) errors.message = msg("Enter a message (up to 2,000 characters).", "กรุณาระบุข้อความไม่เกิน 2,000 ตัวอักษร");
    if (body.privacyAccepted !== true) errors.privacyAccepted = msg("Please confirm you have read the Privacy Notice.", "กรุณายืนยันว่าคุณได้อ่านประกาศความเป็นส่วนตัว");
    if (body.marketingConsent !== undefined && typeof body.marketingConsent !== "boolean") errors.marketingConsent = msg("Invalid marketing preference.", "ข้อมูลความยินยอมรับข่าวสารไม่ถูกต้อง");
    if (Object.keys(errors).length || !isInterest(interest)) {
      return res.status(400).json({ ok: false, message: msg("Please review the highlighted fields.", "กรุณาตรวจสอบข้อมูลที่กรอก"), errors });
    }
    const token = (deps.env.ENQUIRY_PRIVATE_BLOB_TOKEN || "").trim();
    const key = encryptionKey((deps.env.ENQUIRY_ENCRYPTION_KEY || "").trim());
    const privacyNoticeVersion = (deps.env.ENQUIRY_PRIVACY_NOTICE_VERSION || "").trim();
    if (!token || !key || !privacyNoticeVersion || privacyNoticeVersion.length > 100) {
      return res.status(503).json({ ok: false, message: msg("Enquiry storage is temporarily unavailable. Please contact our team directly.", "ระบบรับข้อมูลยังไม่พร้อมใช้งาน กรุณาติดต่อทีมงานโดยตรง") });
    }
    const limit = await (deps.meter ?? meterEnquiry)(req, deps.env, key, now.getTime());
    if (!limit.allowed) {
      if (limit.reason === "rate_limited") {
        res.setHeader("Retry-After", String(limit.retryAfterSeconds));
        return res.status(429).json({ ok: false, message: msg("Too many requests. Please try again later.", "ส่งคำขอบ่อยเกินไป กรุณาลองใหม่ภายหลัง") });
      }
      return res.status(503).json({ ok: false, message: msg("Enquiry storage is temporarily unavailable. Please contact our team directly.", "ระบบรับข้อมูลยังไม่พร้อมใช้งาน กรุณาติดต่อทีมงานโดยตรง") });
    }
    const receivedAt = now.toISOString();
    const referenceId = "TCH-" + receivedAt.slice(0, 10).replace(/-/g, "") + "-" + crypto.randomUUID().toUpperCase();
    const record: EnquiryRecord = {
      referenceId, receivedAt, fullName, email, phone, interest,
      preferredDate: preferredDate || null, message, privacyAccepted: true,
      marketingConsent: body.marketingConsent === true,
      consentTimestamp: receivedAt, privacyNoticeVersion, lang,
    };
    const scope = deps.env.VERCEL_ENV === "production" ? "production" : "preview";
    try {
      await deps.persist("enquiries/" + scope + "/" + referenceId + ".enc.json", encryptRecord(record, key), token);
      return res.status(200).json({ ok: true, referenceId, receivedAt, pdpaConsentRecorded: true, persisted: true });
    } catch {
      return res.status(503).json({ ok: false, message: msg("Unable to record your enquiry right now. Please try again or contact our team directly.", "ไม่สามารถบันทึกข้อมูลได้ในขณะนี้ กรุณาลองใหม่อีกครั้งหรือติดต่อทีมงานโดยตรง") });
    }
  };
}

export default createEnquiryHandler({ env: process.env, now: () => new Date(), persist });
