import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import usePageMeta from "@/hooks/usePageMeta";
import { PrimaryLogo } from "@/components/Logo";
import { Reveal } from "@/components/motion";

const API = `${process.env.REACT_APP_BACKEND_URL || ""}/api`;

function formatApiErrorDetail(detail) {
  if (detail == null) return "Something went wrong. Please try again.";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail))
    return detail.map((e) => (e && typeof e.msg === "string" ? e.msg : JSON.stringify(e))).filter(Boolean).join(" ");
  if (detail && typeof detail.msg === "string") return detail.msg;
  return String(detail);
}

export default function Login() {
  const { t, to } = useLanguage();
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  usePageMeta(t.auth.loginTitle, t.auth.loginLead, { noindex: true });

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
      navigate(to("/private"), { replace: true, state: { user: data } });
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally {
      setBusy(false);
    }
  };

  const inputCls =
    "w-full border-0 border-b border-walnut/25 bg-transparent px-0 py-3 text-[16px] text-walnut outline-none transition-colors placeholder:text-walnut-muted focus:border-walnut";

  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-5 pb-24 pt-32" data-testid="login-page">
      <Reveal className="w-full max-w-md">
        <div className="border border-walnut/12 bg-porcelain p-8 md:p-12">
          <div className="flex justify-center">
            <PrimaryLogo className="h-20 w-auto" />
          </div>
          <h1 className="display-md mt-10 text-center">{t.auth.loginTitle}</h1>
          <p className="mt-4 text-center text-[15px] leading-relaxed text-walnut-soft">{t.auth.loginLead}</p>

          <button
            onClick={googleLogin}
            className="btn-line mt-10 w-full"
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
            <span className="h-px flex-1 bg-walnut/12" />
            <span className="eyebrow">{t.auth.orContinue}</span>
            <span className="h-px flex-1 bg-walnut/12" />
          </div>

          <form onSubmit={submit} className="space-y-6" data-testid="login-form">
            {mode === "register" && (
              <input
                required
                maxLength={120}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder={t.auth.name}
                aria-label={t.auth.name}
                autoComplete="name"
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
              aria-label={t.auth.email}
              autoComplete="email"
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
              aria-label={t.auth.password}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              className={inputCls}
              data-testid="login-password-input"
            />
            {error && (
              <p className="border border-[#8C2F1B]/30 bg-[#8C2F1B]/5 px-4 py-3 text-sm text-[#8C2F1B]" role="alert" data-testid="login-error">
                {error}
              </p>
            )}
            <button type="submit" disabled={busy} className="btn-solid w-full disabled:opacity-60" data-testid="login-submit-button">
              {mode === "login" ? t.auth.signInBtn : t.auth.createBtn}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-walnut-soft">
            {mode === "login" ? t.auth.noAccount : t.auth.haveAccount}{" "}
            <button
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError("");
              }}
              className="text-walnut underline decoration-walnut/30 underline-offset-4 hover:decoration-bronze"
              data-testid="login-mode-toggle"
            >
              {mode === "login" ? t.auth.createOne : t.auth.signInInstead}
            </button>
          </p>
        </div>
        <div className="mt-6 text-center">
          <Link to={to("/")} className="link-line" data-testid="login-back-home-link">
            ← The Creston Hill
          </Link>
        </div>
      </Reveal>
    </div>
  );
}
