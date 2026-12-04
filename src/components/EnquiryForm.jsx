import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { ArrowRight, Calendar, CheckCircle2, ChevronDown, Loader2, Lock, LogIn } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useFirebase } from "@/context/FirebaseContext";
import { createFirestoreEnquiry } from "@/lib/firestoreEnquiries";
import { isValidEmail, isValidPhone } from "@/utils/validation";

const API = "/api";
export const INTERESTS = ["", "land", "viewing", "both"];

function getTomorrowIso() {
  return new Date(Date.now() + 31 * 3600000).toISOString().slice(0, 10);
}

export function normalizeInterest(value) {
  if (!value) return "";
  const v = String(value).toLowerCase();
  if (v === "viewing" || v === "visit") return "viewing";
  if (v === "both") return "both";
  if (v === "land") return "land";
  return "";
}

const blank = (interest) => ({
  name: "",
  email: "",
  phone: "",
  interest: normalizeInterest(interest),
  preferredDate: "",
  message: "",
  consent: false,
  marketingConsent: false,
});

function Field({ id, label, hint, error, isThai = false, children }) {
  return (
    <div className="flex h-full flex-col justify-end">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className={`font-editorial-sans text-[14px] font-medium text-[#4A3B34] ${
            isThai ? "tracking-normal" : "uppercase tracking-[0.18em]"
          }`}
        >
          {label}
        </label>
        {hint && (
          <span
            className={`shrink-0 font-editorial-sans text-[13px] text-[#4A3B34]/80 ${
              isThai ? "tracking-normal" : "tracking-[0.04em]"
            }`}
          >
            {hint}
          </span>
        )}
      </div>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 font-editorial-sans text-[12.5px] leading-snug text-[#8C2F1B]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function EnquiryForm({ initialInterest = "land", savedReferences = [] }) {
  const { t, lang, to } = useLanguage();
  const { user, signingIn, signInWithGoogle } = useFirebase();
  const isThai = lang === "th";
  const f = t.contact.form;
  const [form, setForm] = useState(() => blank(initialInterest));
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed
  const [serverError, setServerError] = useState("");
  const [receipt, setReceipt] = useState(null);
  const tomorrowIso = useMemo(() => getTomorrowIso(), []);

  useEffect(() => {
    if (!user) return;
    setForm((cur) => ({
      ...cur,
      name: cur.name || user.displayName || "",
      email: cur.email || user.email || "",
    }));
  }, [user]);

  const validateField = (key, data) => {
    const val = data[key];
    switch (key) {
      case "name": {
        const trimmed = val.trim();
        if (!trimmed) return f.errors.name;
        if (trimmed.length < 2) return f.errors.nameLength;
        return undefined;
      }
      case "email": {
        const trimmed = val.trim();
        if (!trimmed) return f.errors.emailRequired;
        if (!isValidEmail(trimmed)) return f.errors.email;
        return undefined;
      }
      case "phone": {
        if (!isValidPhone(val)) return f.errors.phone;
        return undefined;
      }
      case "interest": {
        return val && INTERESTS.includes(val) ? undefined : f.errors.interest;
      }
      case "message": {
        const trimmed = val.trim();
        if (!trimmed) return f.errors.message;
        if (trimmed.length > 2000) return f.errors.messageLength;
        return undefined;
      }
      case "consent": {
        return val ? undefined : f.errors.consent;
      }
      default:
        return undefined;
    }
  };

  const validateAll = (data) => {
    const next = {};
    for (const key of ["name", "email", "phone", "interest", "message", "consent"]) {
      const err = validateField(key, data);
      if (err) next[key] = err;
    }
    return next;
  };

  const set = (k) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    const nextForm = { ...form, [k]: value };
    if (k === "interest" && value !== "viewing" && value !== "both") {
      nextForm.preferredDate = "";
      setErrors((cur) => ({ ...cur, preferredDate: undefined }));
    }
    setForm(nextForm);
    if (status === "failed") {
      setStatus("idle");
      setServerError("");
    }
    if (touched[k] || errors[k]) {
      setErrors((cur) => ({ ...cur, [k]: validateField(k, nextForm) }));
    }
  };

  const handleBlur = (k) => () => {
    setTouched((cur) => ({ ...cur, [k]: true }));
    setErrors((cur) => ({ ...cur, [k]: validateField(k, form) }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    const allTouched = { name: true, email: true, phone: true, interest: true, message: true, consent: true };
    setTouched(allTouched);

    const next = validateAll(form);
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(`enq-${Object.keys(next)[0]}`)?.focus();
      return;
    }

    setStatus("sending");
    setServerError("");

    try {
      if (user && user.emailVerified) {
        const created = await createFirestoreEnquiry(user, {
          fullName: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          interest: form.interest,
          preferredDate: form.interest === "land" ? "" : form.preferredDate || "",
          preferredReferences: savedReferences,
          message: form.message.trim(),
          privacyAccepted: form.consent,
          marketingConsent: form.marketingConsent,
          lang,
        });
        setReceipt({
          referenceId: created.referenceId,
          receivedAt: created.receivedAt,
          name: form.name.trim(),
          email: form.email.trim(),
        });
        setStatus("sent");
        return;
      }

      const res = await axios.post(`${API}/enquiries`, {
        fullName: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        interest: form.interest,
        preferredDate: form.interest === "land" ? null : form.preferredDate || null,
        message: form.message.trim(),
        privacyAccepted: form.consent,
        marketingConsent: form.marketingConsent,
        lang,
      });

      if (res.data?.ok !== true || res.data?.persisted !== true || !res.data?.referenceId) throw new Error("Enquiry persistence not confirmed.");
      setReceipt({
        referenceId: res.data?.referenceId || null,
        receivedAt: res.data?.receivedAt || null,
        name: form.name.trim(),
        email: form.email.trim(),
      });
      setStatus("sent");
    } catch (err) {
      const data = err?.response?.data;
      if (data?.errors && typeof data.errors === "object") {
        const mapped = {};
        if (data.errors.fullName) mapped.name = data.errors.fullName;
        if (data.errors.email) mapped.email = data.errors.email;
        if (data.errors.phone) mapped.phone = data.errors.phone;
        if (data.errors.interest) mapped.interest = data.errors.interest;
        if (data.errors.message) mapped.message = data.errors.message;
        if (data.errors.preferredDate) mapped.preferredDate = data.errors.preferredDate;
        if (data.errors.privacyAccepted) mapped.consent = data.errors.privacyAccepted;
        setErrors((cur) => ({ ...cur, ...mapped }));
      }
      setServerError(typeof data?.message === "string" ? data.message : "");
      setStatus("failed");
    }
  };

  if (status === "sent") {
    return (
      <div className="border border-walnut/15 bg-porcelain p-8 md:p-12" role="status" data-testid="enquiry-success">
        <div className="flex items-center gap-3 text-mushroom">
          <CheckCircle2 className="h-5 w-5 shrink-0" strokeWidth={1.35} aria-hidden="true" />
          <p className="eyebrow !text-mushroom">{f.eyebrow}</p>
        </div>
        <h3 className="display-md mt-5 text-walnut">{f.successTitle}</h3>
        <p className="lead mt-4">{f.successText}</p>

        {receipt?.referenceId && (
          <div className="mt-8 border-y border-walnut/12 py-4">
            <p className="eyebrow">{f.referenceLabel}</p>
            <p className="mt-1.5 font-editorial-sans text-sm font-medium tracking-[0.16em] text-walnut tabular-nums">
              {receipt.referenceId}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            setForm(blank(initialInterest));
            setTouched({});
            setErrors({});
            setReceipt(null);
            setStatus("idle");
          }}
          className="link-line mt-8"
          data-testid="enquiry-reset-button"
        >
          <span>{f.another}</span>
          <ArrowRight className="btn-arrow h-3.5 w-3.5 shrink-0" strokeWidth={1.35} aria-hidden="true" />
        </button>
      </div>
    );
  }

  const showViewingDate = form.interest === "viewing" || form.interest === "both";

  const inputBase =
    "mt-2 min-h-[44px] w-full rounded-none border-0 border-b bg-transparent px-0 py-2.5 font-editorial-sans text-[17px] font-normal text-[#4A3B34] outline-none transition-colors duration-300 ease-estate placeholder:font-editorial-sans placeholder:text-[17px] placeholder:font-normal placeholder:text-[#7A6A5E]/75 focus:ring-0 disabled:opacity-60";
  const inputClass = (key) =>
    `${inputBase} ${errors[key] ? "border-[#8C2F1B] focus:border-[#8C2F1B]" : "border-[#4A3B34]/30 focus:border-[#4A3B34]"}`;
  const describedBy = (k) => (errors[k] ? `enq-${k}-error` : undefined);
  const busy = status === "sending";

  return (
    <form onSubmit={submit} noValidate aria-busy={busy} className="space-y-7" data-testid="enquiry-form">
      <Field id="enq-name" label={`${f.name} *`} error={errors.name} isThai={isThai}>
        <input
          id="enq-name"
          name="fullName"
          required
          disabled={busy}
          autoComplete="name"
          enterKeyHint="next"
          maxLength={120}
          placeholder={f.namePlaceholder}
          value={form.name}
          onChange={set("name")}
          onBlur={handleBlur("name")}
          aria-invalid={!!errors.name}
          aria-describedby={describedBy("name")}
          className={inputClass("name")}
          data-testid="enquiry-name-input"
        />
      </Field>

      <div className="grid gap-7 sm:grid-cols-2 sm:gap-6">
        <Field id="enq-email" label={`${f.email} *`} error={errors.email} isThai={isThai}>
          <input
            id="enq-email"
            name="email"
            type="email"
            inputMode="email"
            required
            disabled={busy}
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="next"
            maxLength={200}
            placeholder={f.emailPlaceholder}
            value={form.email}
            onChange={set("email")}
            onBlur={handleBlur("email")}
            aria-invalid={!!errors.email}
            aria-describedby={describedBy("email")}
            className={inputClass("email")}
            data-testid="enquiry-email-input"
          />
        </Field>

        <Field id="enq-phone" label={f.phone} hint={f.phoneHint} error={errors.phone} isThai={isThai}>
          <input
            id="enq-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            disabled={busy}
            autoComplete="tel"
            enterKeyHint="next"
            maxLength={40}
            placeholder={f.phonePlaceholder}
            value={form.phone}
            onChange={set("phone")}
            onBlur={handleBlur("phone")}
            aria-invalid={!!errors.phone}
            aria-describedby={describedBy("phone")}
            className={inputClass("phone")}
            data-testid="enquiry-phone-input"
          />
        </Field>
      </div>

      <div className={`grid gap-7 ${showViewingDate ? "sm:grid-cols-2 sm:gap-6" : ""}`}>
        <Field id="enq-interest" label={f.interest} error={errors.interest} isThai={isThai}>
          <div className="relative">
            <select
              id="enq-interest"
              name="interest"
              disabled={busy}
              value={form.interest}
              onChange={set("interest")}
              onBlur={handleBlur("interest")}
              style={{
                appearance: "none",
                WebkitAppearance: "none",
                MozAppearance: "none",
                backgroundImage: "none",
              }}
              className={`${inputClass("interest")} estate-select cursor-pointer appearance-none bg-none pr-8`}
              data-testid="enquiry-interest-select"
            >
              {INTERESTS.map((k) => (
                <option key={k} value={k}>
                  {k ? f.interests[k] : f.interestPlaceholder}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-0 top-1/2 mt-1 h-4 w-4 -translate-y-1/2 text-[#4A3B34]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </div>
        </Field>

        {showViewingDate && (
          <Field id="enq-preferred-date" label={f.preferredDate} hint={f.preferredDateHint} error={errors.preferredDate} isThai={isThai}>
            <div className="relative">
              <input
                id="enq-preferred-date"
                name="preferredDate"
                type="date"
                min={tomorrowIso}
                disabled={busy}
                value={form.preferredDate}
                onChange={set("preferredDate")}
                aria-invalid={!!errors.preferredDate}
                aria-describedby={errors.preferredDate ? "enq-preferred-date-error" : undefined}
                className={`${inputClass("preferredDate")} estate-date-input pr-8`}
                data-testid="enquiry-date-input"
              />
              <Calendar
                className="pointer-events-none absolute right-0 top-1/2 mt-1 h-4 w-4 -translate-y-1/2 text-[#4A3B34]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </div>
          </Field>
        )}
      </div>

      <Field id="enq-message" label={`${f.message} *`} error={errors.message} isThai={isThai}>
        <textarea
          id="enq-message"
          name="message"
          required
          disabled={busy}
          rows={3}
          maxLength={2000}
          placeholder={f.messagePlaceholder}
          value={form.message}
          onChange={set("message")}
          onBlur={handleBlur("message")}
          aria-invalid={!!errors.message}
          aria-describedby={describedBy("message")}
          className={`${inputClass("message")} resize-y`}
          data-testid="enquiry-message-input"
        />
      </Field>

      <div className="space-y-3.5 pt-1">
        <div>
          <label className="flex cursor-pointer items-start gap-3.5 font-editorial-sans text-[13.5px] leading-[1.55] text-[#4A3B34]/85">
            <input
              id="enq-consent"
              name="privacyAccepted"
              type="checkbox"
              disabled={busy}
              checked={form.consent}
              onChange={set("consent")}
              onBlur={handleBlur("consent")}
              aria-invalid={!!errors.consent}
              aria-describedby={describedBy("consent")}
              className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-[#2B211B]"
              data-testid="enquiry-consent-checkbox"
            />
            <span>
              {f.consentPre}{" "}
              <Link to={to("/privacy")} target="_blank" className="text-[#2B211B] underline decoration-[#4A3B34]/35 underline-offset-4 hover:opacity-75">
                {f.consentLink}
              </Link>
              {!isThai && "."}
              <span aria-hidden="true"> *</span>
            </span>
          </label>
          {errors.consent && (
            <p id="enq-consent-error" className="mt-2 font-editorial-sans text-[12.5px] leading-snug text-[#8C2F1B]" role="alert">
              {errors.consent}
            </p>
          )}
        </div>

        <label className="flex cursor-pointer items-start gap-3.5 font-editorial-sans text-[13.5px] leading-[1.55] text-[#4A3B34]/85">
          <input
            id="enq-marketing-consent"
            name="marketingConsent"
            type="checkbox"
            disabled={busy}
            checked={form.marketingConsent}
            onChange={set("marketingConsent")}
            className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-[#2B211B]"
            data-testid="enquiry-marketing-checkbox"
          />
          <span>{f.marketingConsent}</span>
        </label>
      </div>

      {status === "failed" && (
        <div className="border border-[#8C2F1B]/30 bg-[#8C2F1B]/5 p-5 font-editorial-sans text-sm" role="alert" data-testid="enquiry-error">
          <p className="font-medium text-[#8C2F1B]">{f.failTitle}</p>
          <p className="mt-1 text-walnut-soft">{serverError || f.failText}</p>
          {!user && (
            <button
              type="button"
              disabled={signingIn}
              onClick={async () => {
                const signedInUser = await signInWithGoogle();
                if (signedInUser) {
                  setStatus("idle");
                  setServerError("");
                }
              }}
              className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center gap-2 border border-[#4A3B34] bg-[#4A3B34] px-4 font-editorial-sans text-[11px] uppercase tracking-[0.16em] text-[#F7F2EA] transition-colors hover:bg-[#3B2F2A] disabled:opacity-60"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isThai ? "เข้าสู่ระบบด้วย Google เพื่อบันทึกคำขอ" : "Sign in with Google to Save Enquiry"}
              </span>
            </button>
          )}
        </div>
      )}

      <div className="pt-1">
        <button
          type="submit"
          disabled={busy}
          className={`inline-flex h-[56px] w-full cursor-pointer items-center justify-center gap-2 border-0 bg-[#4A3B34] px-8 font-editorial-sans text-[15px] font-medium text-[#F7F2EA] transition-colors duration-200 hover:bg-[#3B2F2A] disabled:cursor-wait disabled:opacity-65 ${
            isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.22em]"
          }`}
          data-testid="enquiry-submit-button"
        >
          {busy ? (
            <>
              <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
              <span>{f.sending}…</span>
            </>
          ) : (
            <span>{f.submit}</span>
          )}
        </button>

        <p className="mt-5 flex items-center gap-2.5 font-editorial-sans text-[13px] text-[#4A3B34]/75">
          <Lock className="h-3.5 w-3.5 shrink-0 text-[#4A3B34]" strokeWidth={1.6} aria-hidden="true" />
          <span>{f.confidentiality}</span>
        </p>
      </div>
    </form>
  );
}
