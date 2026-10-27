import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import usePageMeta from "@/hooks/usePageMeta";
import { PrimaryLogo } from "@/components/Logo";
import { Reveal } from "@/components/motion";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

function formatApiErrorDetail(detail) {
  if (detail == null) return "Something went wrong. Please try again.";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail))
    return detail.map((e) => (e && typeof e.msg === "string" ? e.msg : JSON.stringify(e))).filter(Boolean).join(" ");
  if (detail && typeof detail.msg === "string") return detail.msg;
  return String(detail);
}

export default function Login() {
  const { t } = useLanguage();
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  usePageMeta(t.auth.loginTitle, t.auth.loginLead);

  const googleLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + "/private";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const endpoint = mode === "login" ? "login" : "register";
      const payload = mode === "login" ? { email: form.email, password: form.password } : form;
      const { data } = await axios.post(`${API}/auth/${endpoint}`, payload, { withCredentials: true });
      setUser(data);
      navigate("/private", { replace: true, state: { user: data } });
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally {
      setBusy(false);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-ink/12 bg-white px-4 py-3.5 text-sm text-ink outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-stone focus:border-gold focus:ring-2 focus:ring-gold/20";

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-6 pb-28 pt-28" data-testid="login-page">
      <Reveal className="w-full max-w-md">
        <div className="rounded-3xl border border-ink/8 bg-white p-8 shadow-soft md:p-10">
          <div className="flex justify-center">
            <PrimaryLogo className="h-24 w-auto" />
          </div>
          <h1 className="mt-8 text-center font-display text-2xl font-medium md:text-3xl">{t.auth.loginTitle}</h1>
          <p className="mt-3 text-center text-sm leading-relaxed text-mist">{t.auth.loginLead}</p>

          <button
            onClick={googleLogin}
            className="mt-8 flex w-full items-center justify-center gap-3 rounded-full border border-ink/15 bg-white px-6 py-3.5 text-sm font-semibold text-ink transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-gold"
            data-testid="google-signin-button"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
              <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.16 3.57-8.81z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3c-1.07.72-2.44 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.1A12 12 0 0 0 12 24z" />
              <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.28v-3.1H1.29a12 12 0 0 0 0 10.76l3.98-3.1z" />
              <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44A11.97 11.97 0 0 0 12 0 12 12 0 0 0 1.29 6.62l3.98 3.1C6.22 6.88 8.87 4.77 12 4.77z" />
            </svg>
            {t.auth.google}
          </button>

          <div className="my-6 flex items-center gap-4">
            <span className="h-px flex-1 bg-ink/10" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-stone">{t.auth.orContinue}</span>
            <span className="h-px flex-1 bg-ink/10" />
          </div>

          <form onSubmit={submit} className="space-y-4" data-testid="login-form">
            {mode === "register" && (
              <input
                required
                maxLength={120}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder={t.auth.name}
                className={inputCls}
                data-testid="login-name-input"
              />
            )}
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder={t.auth.email}
              className={inputCls}
              data-testid="login-email-input"
            />
            <input
              required
              type="password"
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder={t.auth.password}
              className={inputCls}
              data-testid="login-password-input"
            />
            {error && (
              <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" data-testid="login-error">
                {error}
              </p>
            )}
            <button type="submit" disabled={busy} className="btn-primary w-full justify-center disabled:opacity-60" data-testid="login-submit-button">
              {mode === "login" ? t.auth.signInBtn : t.auth.createBtn}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-mist">
            {mode === "login" ? t.auth.noAccount : t.auth.haveAccount}{" "}
            <button
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError("");
              }}
              className="font-semibold text-gold hover:underline"
              data-testid="login-mode-toggle"
            >
              {mode === "login" ? t.auth.createOne : t.auth.signInInstead}
            </button>
          </p>
        </div>
        <div className="mt-6 text-center">
          <Link to="/" className="link-underline inline-flex items-center gap-2" data-testid="login-back-home-link">
            <ArrowLeft className="h-4 w-4" /> The Creston Hill
          </Link>
        </div>
      </Reveal>
    </div>
  );
}
