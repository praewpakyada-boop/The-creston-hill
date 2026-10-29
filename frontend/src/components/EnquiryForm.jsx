import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useLanguage } from "@/context/LanguageContext";
import { BANYAN } from "@/data/estate";
import { PUBLICATION_GATES } from "@/data/publication";

const API = `${process.env.REACT_APP_BACKEND_URL || ""}/api`;
export const INTERESTS = ["visit", "info", "land", "typeA", "typeB", "typeC", "typeD", "legacy", "banyan", "general"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+()\d\s-]{6,40}$/;

const blank = (interest) => ({ name: "", email: "", phone: "", interest, message: "", consent: false });

function Field({ id, label, hint, error, children }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="eyebrow">
          {label}
        </label>
        {hint && <span className="text-xs text-walnut-muted">{hint}</span>}
      </div>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-[#8C2F1B]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function EnquiryForm({ initialInterest = "visit" }) {
  const { t, lang, to } = useLanguage();
  const f = t.contact.form;
  const [form, setForm] = useState(() => blank(initialInterest));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed

  const set = (k) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((cur) => ({ ...cur, [k]: value }));
    if (errors[k]) setErrors((cur) => ({ ...cur, [k]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = f.errors.name;
    if (!EMAIL.test(form.email.trim())) next.email = f.errors.email;
    if (form.phone.trim() && !PHONE.test(form.phone.trim())) next.phone = f.errors.phone;
    if (!form.consent) next.consent = f.errors.consent;
    return next;
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(`enq-${Object.keys(next)[0]}`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      await axios.post(`${API}/enquiries`, {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        interest: form.interest,
        message: form.message.trim() || null,
        lang,
      });
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };

  // Fail closed until the real backend delivery path and responsible legal entity
  // have been verified. Preserve existing form implementation for later activation.
  if (!PUBLICATION_GATES.enquiryBackendVerified || !PUBLICATION_GATES.developerLegalNameApproved || !PUBLICATION_GATES.officialContactApproved) {
    return (
      <div className="border-y border-walnut/12 py-8" data-testid="enquiry-pending" role="status">
        <p className="eyebrow">PRIVATE ENQUIRY</p>
        <p className="lead mt-5">
          {lang === "th"
            ? "ระบบส่งคำขอส่วนตัวอยู่ระหว่างการตรวจสอบข้อมูลติดต่อ นิติบุคคล และการรับส่งข้อมูลอย่างปลอดภัย จึงยังไม่เปิดรับข้อมูลผ่านแบบฟอร์ม"
            : "Private enquiry is temporarily unavailable while the contact information, responsible entity and secure delivery are verified."}
        </p>
      </div>
    );
  }

  if (status === "sent") {
    return (
      <div className="border border-walnut/12 bg-porcelain p-8 md:p-12" role="status" data-testid="enquiry-success">
        <h3 className="display-md">{f.successTitle}</h3>
        <p className="lead mt-5">{f.successText}</p>
        <button
          type="button"
          onClick={() => {
            setForm(blank(initialInterest));
            setStatus("idle");
          }}
          className="link-line mt-10"
        >
          {f.another}
        </button>
      </div>
    );
  }

  const input =
    "mt-3 w-full border-0 border-b border-walnut/25 bg-transparent px-0 py-3 text-[16px] text-walnut outline-none transition-colors placeholder:text-walnut-muted/60 focus:border-walnut focus:ring-0";
  const describedBy = (k) => (errors[k] ? `enq-${k}-error` : undefined);

  return (
    <form onSubmit={submit} noValidate className="space-y-9" data-testid="enquiry-form">
      <div className="grid gap-9 sm:grid-cols-2">
        <Field id="enq-name" label={`${f.name} *`} error={errors.name}>
          <input id="enq-name" autoComplete="name" maxLength={120} value={form.name} onChange={set("name")} aria-invalid={!!errors.name} aria-describedby={describedBy("name")} className={input} data-testid="enquiry-name-input" />
        </Field>
        <Field id="enq-email" label={`${f.email} *`} error={errors.email}>
          <input id="enq-email" type="email" autoComplete="email" maxLength={200} value={form.email} onChange={set("email")} aria-invalid={!!errors.email} aria-describedby={describedBy("email")} className={input} data-testid="enquiry-email-input" />
        </Field>
        <Field id="enq-phone" label={f.phone} hint={f.phoneHint} error={errors.phone}>
          <input id="enq-phone" type="tel" autoComplete="tel" maxLength={40} value={form.phone} onChange={set("phone")} aria-invalid={!!errors.phone} aria-describedby={describedBy("phone")} className={input} data-testid="enquiry-phone-input" />
        </Field>
        <Field id="enq-interest" label={f.interest}>
          <select id="enq-interest" value={form.interest} onChange={set("interest")} className={`${input} cursor-pointer`} data-testid="enquiry-interest-select">
            {INTERESTS.map((k) => (
              <option key={k} value={k}>
                {f.interests[k]}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {form.interest === "banyan" && (
        <div className="border-l border-bronze/50 pl-5 text-sm leading-relaxed text-walnut-soft" data-testid="enquiry-banyan-note">
          {f.banyanNote}{" "}
          <a href={BANYAN.web} target="_blank" rel="noopener noreferrer" className="underline decoration-walnut/30 underline-offset-4 hover:text-walnut">
            {BANYAN.webLabel}
          </a>{" "}
          · <a href={`tel:${BANYAN.tel}`} className="hover:text-walnut">{BANYAN.phone}</a>
        </div>
      )}

      <Field id="enq-message" label={f.message} hint={f.messageHint}>
        <textarea id="enq-message" rows={4} maxLength={2000} value={form.message} onChange={set("message")} className={`${input} resize-y`} data-testid="enquiry-message-input" />
      </Field>

      <div>
        <label className="flex cursor-pointer items-start gap-4 text-sm text-walnut-soft">
          <input
            id="enq-consent"
            type="checkbox"
            checked={form.consent}
            onChange={set("consent")}
            aria-invalid={!!errors.consent}
            aria-describedby={describedBy("consent")}
            className="mt-0.5 h-5 w-5 shrink-0 accent-[#2F241D]"
            data-testid="enquiry-consent-checkbox"
          />
          <span>
            {f.consentPre}{" "}
            <Link to={to("/privacy")} target="_blank" className="text-walnut underline decoration-walnut/30 underline-offset-4">
              {f.consentLink}
            </Link>
            {f.consentPost}
          </span>
        </label>
        {errors.consent && (
          <p id="enq-consent-error" className="mt-2 text-sm text-[#8C2F1B]" role="alert">
            {errors.consent}
          </p>
        )}
      </div>

      {status === "failed" && (
        <div className="border border-[#8C2F1B]/30 bg-[#8C2F1B]/5 p-5 text-sm" role="alert" data-testid="enquiry-error">
          <p className="font-medium text-[#8C2F1B]">{f.failTitle}</p>
          <p className="mt-1 text-walnut-soft">{f.failText}</p>
        </div>
      )}

      <button type="submit" disabled={status === "sending"} className="btn-solid w-full disabled:opacity-60 sm:w-auto" data-testid="enquiry-submit-button">
        {status === "sending" ? `${f.sending}…` : f.submit}
      </button>
    </form>
  );
}
