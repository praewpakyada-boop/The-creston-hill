import crypto from "node:crypto";
import { get, del } from "@vercel/blob";
import enquiryHandler from "../api/enquiries.js";

// Opt-in build-time check. Never reads existing customer records.
async function verify(): Promise<void> {
  if (process.env.CRESTON_VERIFY_PRODUCTION_ENQUIRY !== "1") return;
  if (process.env.VERCEL_ENV !== "production") throw new Error("Production environment required");
  const token = process.env.ENQUIRY_PRIVATE_BLOB_TOKEN;
  const key = Buffer.from(process.env.ENQUIRY_ENCRYPTION_KEY || "", "base64");
  if (!token || key.length !== 32) throw new Error("Configuration unavailable");
  const nonce = crypto.randomUUID();
  const email = "qa-enquiry@example.invalid";
  const message = "Synthetic acceptance check " + nonce;
  let status = 0;
  let result: { persisted?: boolean; referenceId?: string } = {};
  const response = {
    setHeader(_name: string, _value: string) {},
    status(code: number) { status = code; return this; },
    json(body: typeof result) { result = body; return this; },
  };
  await enquiryHandler({
    method: "POST",
    headers: { "content-type": "application/json", "x-vercel-forwarded-for": "192.0.2.254" },
    body: { fullName: "Synthetic QA", email, phone: "", interest: "land", message,
      privacyAccepted: true, marketingConsent: false, lang: "en" },
  }, response);
  if (status !== 200 || !result.persisted || !/^TCH-\d{8}-[A-F0-9-]{36}$/.test(result.referenceId || "")) {
    throw new Error("Synthetic write failed");
  }
  const pathname = "enquiries/production/" + result.referenceId + ".enc.json";
  try {
    const blob = await get(pathname, { access: "private", token, useCache: false });
    if (!blob || blob.statusCode !== 200 || !blob.stream) throw new Error("Read failed");
    const sealed = JSON.parse(await new Response(blob.stream).text()) as {
      v: number; alg: string; iv: string; tag: string; ciphertext: string;
    };
    if (sealed.v !== 3 || sealed.alg !== "aes-256-gcm") throw new Error("Invalid envelope");
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(sealed.iv, "base64"));
    decipher.setAuthTag(Buffer.from(sealed.tag, "base64"));
    const plaintext = Buffer.concat([decipher.update(Buffer.from(sealed.ciphertext, "base64")), decipher.final()]);
    const record = JSON.parse(plaintext.toString("utf8"));
    if (record.referenceId !== result.referenceId || record.email !== email || record.message !== message ||
        record.privacyAccepted !== true || record.marketingConsent !== false) throw new Error("Round trip failed");
  } finally {
    // Only the synthetic object created by this invocation is eligible for deletion.
    await del(pathname, { token });
  }
  console.log("Production synthetic enquiry write, private read, decryption and cleanup passed.");
}

verify().catch(() => {
  console.error("Production synthetic enquiry acceptance failed. Check private configuration and cleanup.");
  process.exitCode = 1;
});
