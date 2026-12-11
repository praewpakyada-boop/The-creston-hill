import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { PrimaryLogo } from "@/components/Logo";

const COPY = {
  en: {
    eyebrow: "PRE-PUBLISH EDITORIAL ACCESS",
    title: "The Creston Hill Preview",
    lead: "This site is currently locked for private review and editing before public launch. Enter the access password to continue.",
    label: "Access Password",
    hint: "Use the pre-publish password configured in your environment.",
    placeholder: "Enter access password",
    showPassword: "Show password",
    hidePassword: "Hide password",
    submit: "Unlock Site Preview",
    submitting: "Verifying…",
    emptyError: "Error: Please enter the site access password.",
    invalidError: "Error: Incorrect password. Please check your password and try again.",
    networkError: "Error: Unable to verify access right now. Please try again.",
    switchLang: "TH",
    switchAria: "เปลี่ยนเป็นภาษาไทย",
    previewBadge: "Pre-Publish Mode",
    lockButton: "Lock",
    lockAria: "Lock pre-publish site preview",
  },
  th: {
    eyebrow: "สิทธิ์การเข้าถึงก่อนเผยแพร่",
    title: "หน้าตรวจสอบ เดอะ เครสตัน ฮิลล์",
    lead: "เว็บไซต์นี้ถูกล็อกไว้สำหรับการตรวจสอบและแก้ไขก่อนเผยแพร่อย่างเป็นทางการ กรุณากรอกรหัสผ่านเพื่อเข้าชม",
    label: "รหัสผ่านเข้าชมเว็บไซต์",
    hint: "ใช้รหัสผ่านก่อนเผยแพร่ที่ตั้งค่าไว้ในระบบ",
    placeholder: "กรอกรหัสผ่าน",
    showPassword: "แสดงรหัสผ่าน",
    hidePassword: "ซ่อนรหัสผ่าน",
    submit: "ปลดล็อกหน้าตรวจสอบ",
    submitting: "กำลังตรวจสอบ…",
    emptyError: "ข้อผิดพลาด: กรุณากรอกรหัสผ่านเข้าชมเว็บไซต์",
    invalidError: "ข้อผิดพลาด: รหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบและลองใหม่อีกครั้ง",
    networkError: "ข้อผิดพลาด: ไม่สามารถตรวจสอบสิทธิ์ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง",
    switchLang: "EN",
    switchAria: "Switch to English",
    previewBadge: "โหมดก่อนเผยแพร่",
    lockButton: "ล็อก",
    lockAria: "ล็อกหน้าตรวจสอบก่อนเผยแพร่",
  },
};

export default function SitePasswordGate({ children }) {
  const [status, setStatus] = useState({ checked: false, enabled: false, unlocked: false, failed: false });
  const [lang, setLang] = useState(() =>
    typeof window !== "undefined" && window.location.pathname.startsWith("/th") ? "th" : "en",
  );
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);
  const fieldId = useId();
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;

  const c = COPY[lang];

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/site-gate/status", {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!res.ok) {
        setStatus({ checked: true, enabled: true, unlocked: false, failed: true });
        return;
      }
      const data = await res.json();
      setStatus({
        checked: true,
        enabled: Boolean(data?.enabled),
        unlocked: Boolean(data?.unlocked),
        failed: false,
      });
    } catch {
      setStatus({ checked: true, enabled: true, unlocked: false, failed: true });
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  useEffect(() => {
    if (status.checked && status.enabled && !status.unlocked) {
      window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [status.checked, status.enabled, status.unlocked]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setInteracted(true);
    if (!password.trim()) {
      setError(c.emptyError);
      inputRef.current?.focus();
      return;
    }

    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/site-gate/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password, lang }),
      });
      if (res.ok) {
        setPassword("");
        setInteracted(false);
        setStatus({ checked: true, enabled: true, unlocked: true });
        return;
      }
      const data = await res.json().catch(() => null);
      setError(data?.message || c.invalidError);
      inputRef.current?.focus();
    } catch {
      setError(c.networkError);
      inputRef.current?.focus();
    } finally {
      setBusy(false);
    }
  };

  const handleLock = async () => {
    try {
      await fetch("/api/site-gate/lock", {
        method: "POST",
        credentials: "same-origin",
      });
    } finally {
      setPassword("");
      setError("");
      setInteracted(false);
      setStatus({ checked: true, enabled: true, unlocked: false });
    }
  };

  if (!status.checked) {
    return (
      <div
        className="flex min-h-dvh items-center justify-center bg-parchment"
        aria-busy="true"
        data-testid="site-gate-loading"
      >
        <PrimaryLogo className="h-16 w-auto opacity-75" />
      </div>
    );
  }

  if (status.failed) {
    return (
      <div
        className="relative flex min-h-dvh flex-col items-center justify-center bg-espresso px-6 text-parchment"
        data-testid="site-gate-unavailable"
      >
        <div className="w-full max-w-md border border-[#D8D0C5] bg-[#F7F2EA] px-7 py-10 text-center text-[#4A3B34]">
          <PrimaryLogo className="mx-auto h-16 w-auto" />
          <p className="mt-6 text-[14.5px] leading-relaxed text-walnut-soft">{c.networkError}</p>
          <button
            type="button"
            onClick={() => {
              setStatus({ checked: false, enabled: false, unlocked: false, failed: false });
              fetchStatus();
            }}
            className="btn-solid mt-6 w-full justify-center"
          >
            {lang === "th" ? "ลองใหม่อีกครั้ง" : "Retry"}
          </button>
        </div>
      </div>
    );
  }

  if (status.enabled && !status.unlocked) {
    const showClientEmptyError = interacted && !password.trim() && !error;
    const activeError = error || (showClientEmptyError ? c.emptyError : "");
    const hasError = Boolean(activeError);

    return (
      <div
        className="relative flex min-h-dvh flex-col items-center justify-center bg-espresso px-[max(1.25rem,env(safe-area-inset-left))] pb-[max(3rem,env(safe-area-inset-bottom))] pt-[calc(4.5rem+env(safe-area-inset-top))] text-parchment"
        data-testid="site-password-gate"
      >
        <div className="absolute right-[max(1.5rem,env(safe-area-inset-right))] top-[max(1.5rem,env(safe-area-inset-top))]">
          <button
            type="button"
            onClick={() => setLang((prev) => (prev === "th" ? "en" : "th"))}
            aria-label={c.switchAria}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-parchment/25 px-3.5 py-2 text-[11.5px] font-medium uppercase tracking-[0.2em] text-parchment/85 transition-colors hover:border-creston-ivory hover:text-parchment"
            data-testid="site-gate-lang-toggle"
          >
            {c.switchLang}
          </button>
        </div>

        <div className="w-full max-w-md border border-[#D8D0C5] bg-[#F7F2EA] px-7 py-10 text-[#4A3B34] shadow-[0_32px_90px_-30px_rgba(74,59,52,0.45)] sm:px-10 sm:py-12">
          <div className="flex flex-col items-center text-center">
            <PrimaryLogo className="h-16 w-auto" />
            <p className="eyebrow mt-7 !text-mushroom">{c.eyebrow}</p>
            <h1 className="display-md mt-3 text-walnut">{c.title}</h1>
            <p className="mt-3.5 text-[14.5px] leading-relaxed text-walnut-soft">{c.lead}</p>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-8 space-y-5"
            data-testid="site-gate-form"
          >
            <div>
              <label
                htmlFor={fieldId}
                className="block text-[11.5px] font-medium uppercase tracking-[0.2em] text-walnut"
              >
                {c.label}
              </label>
              <p id={hintId} className="mt-1 text-[13px] text-walnut-muted">
                {c.hint}
              </p>

              <div className="relative mt-2.5">
                <input
                  ref={inputRef}
                  id={fieldId}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="done"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  onBlur={() => setInteracted(true)}
                  placeholder={c.placeholder}
                  aria-invalid={hasError ? "true" : "false"}
                  aria-describedby={hasError ? `${hintId} ${errorId}` : hintId}
                  className={`min-h-[48px] w-full rounded-none border bg-canvas px-4 py-3.5 pr-12 text-[16px] text-walnut outline-none transition-colors placeholder:text-walnut-muted/75 focus:border-mushroom ${
                    hasError ? "border-[#8C2F1B] bg-[#8C2F1B]/[0.04]" : "border-walnut/20"
                  }`}
                  data-testid="site-gate-password-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? c.hidePassword : c.showPassword}
                  aria-pressed={showPassword}
                  className="absolute right-0.5 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center text-walnut-muted transition-colors hover:text-walnut"
                  data-testid="site-gate-toggle-visibility"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  )}
                </button>
              </div>

              {hasError && (
                <p
                  id={errorId}
                  role="alert"
                  className="mt-2.5 border-l-2 border-[#8C2F1B] pl-3 text-[13.5px] leading-snug text-[#8C2F1B]"
                  data-testid="site-gate-error"
                >
                  {activeError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={busy}
              className="btn-solid w-full justify-center disabled:opacity-60"
              data-testid="site-gate-submit"
            >
              <Lock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>{busy ? c.submitting : c.submit}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
