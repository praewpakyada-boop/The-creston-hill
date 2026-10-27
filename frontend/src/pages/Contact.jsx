import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { MapPin, Phone, Mail, Clock, Send, Navigation } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import { IMG } from "@/images";
import PageHero from "@/components/PageHero";
import Lightbox from "@/components/Lightbox";
import { Reveal } from "@/components/motion";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const INTENT_KEYS = ["visit", "info", "banyan", "typeA", "typeB", "typeC", "typeD", "general"];

export default function Contact() {
  const { t, lang } = useLanguage();
  usePageMeta(t.contact.metaTitle, t.contact.metaDesc);
  const [searchParams] = useSearchParams();
  const [lightbox, setLightbox] = useState(null);

  const rawIntent = searchParams.get("intent") || searchParams.get("interest") || "visit";
  const initialInterest = INTENT_KEYS.includes(rawIntent) ? rawIntent : "visit";

  const [form, setForm] = useState({ name: "", email: "", phone: "", interest: initialInterest, message: "" });
  const [sending, setSending] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await axios.post(`${API}/enquiries`, { ...form, lang });
      toast.success(t.contact.form.success);
      setForm({ name: "", email: "", phone: "", interest: "visit", message: "" });
    } catch (err) {
      toast.error(t.contact.form.error);
    } finally {
      setSending(false);
    }
  };

  const cards = [
    { icon: MapPin, title: t.contact.visitTitle, body: t.contact.address, testid: "contact-address-card" },
    { icon: Phone, title: t.contact.callTitle, body: t.common.phone, href: "tel:+66807773636", testid: "contact-phone-card" },
    { icon: Mail, title: t.contact.writeTitle, body: t.common.email, href: "mailto:info@thecrestonhill.com", testid: "contact-email-card" },
    { icon: Clock, title: t.contact.hoursTitle, body: t.contact.hoursLines.join(" · "), testid: "contact-hours-card" },
  ];

  const inputCls =
    "w-full rounded-xl border border-ink/12 bg-white px-4 py-3.5 text-sm text-ink outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-stone focus:border-gold focus:ring-2 focus:ring-gold/20";

  return (
    <div data-testid="contact-page">
      <PageHero
        image={IMG.road}
        overline={t.contact.heroOverline}
        lines={t.contact.heroLines}
        lead={t.contact.heroLead}
        testid="contact-hero"
      />

      {/* INFO CARDS */}
      <section className="container-x py-20 md:py-28" data-testid="contact-info">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => {
            const Icon = c.icon;
            const inner = (
              <>
                <span className="inline-flex rounded-full bg-parch p-3 text-gold">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="mt-5 text-[11px] font-bold uppercase tracking-[0.24em] text-sage">{c.title}</h2>
                <p className="mt-2.5 text-sm font-medium leading-relaxed text-ink">{c.body}</p>
              </>
            );
            const cls = "block rounded-3xl border border-ink/8 bg-white p-7 shadow-soft";
            return (
              <Reveal key={c.testid}>
                {c.href ? (
                  <a href={c.href} className={`${cls} transition-transform duration-300 hover:-translate-y-1`} data-testid={c.testid}>
                    {inner}
                  </a>
                ) : (
                  <div className={cls} data-testid={c.testid}>
                    {inner}
                  </div>
                )}
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* FORM */}
      <section className="bg-parch/70 py-20 md:py-28" data-testid="contact-form-section">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="overline">{t.contact.form.overline}</p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-tight md:text-5xl">{t.contact.form.title}</h2>
              <p className="mt-5 max-w-md text-base leading-relaxed text-mist">{t.contact.form.lead}</p>
            </Reveal>
          </div>
          <div className="lg:col-span-7">
            <Reveal delay={0.12}>
              <form onSubmit={submit} className="rounded-3xl border border-ink/8 bg-white p-7 shadow-soft md:p-10" data-testid="enquiry-form">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="enq-name" className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-sage">
                      {t.contact.form.name} *
                    </label>
                    <input id="enq-name" required maxLength={120} value={form.name} onChange={set("name")} className={inputCls} data-testid="enquiry-name-input" />
                  </div>
                  <div>
                    <label htmlFor="enq-email" className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-sage">
                      {t.contact.form.email} *
                    </label>
                    <input id="enq-email" type="email" required value={form.email} onChange={set("email")} className={inputCls} data-testid="enquiry-email-input" />
                  </div>
                  <div>
                    <label htmlFor="enq-phone" className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-sage">
                      {t.contact.form.phone}
                    </label>
                    <input id="enq-phone" maxLength={40} value={form.phone} onChange={set("phone")} className={inputCls} data-testid="enquiry-phone-input" />
                  </div>
                  <div>
                    <label htmlFor="enq-interest" className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-sage">
                      {t.contact.form.interest}
                    </label>
                    <select id="enq-interest" value={form.interest} onChange={set("interest")} className={inputCls} data-testid="enquiry-interest-select">
                      {INTENT_KEYS.map((k) => (
                        <option key={k} value={k}>
                          {t.contact.form.interests[k]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mt-5">
                  <label htmlFor="enq-message" className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-sage">
                    {t.contact.form.message}
                  </label>
                  <textarea id="enq-message" rows={4} maxLength={2000} value={form.message} onChange={set("message")} className={inputCls} data-testid="enquiry-message-input" />
                </div>
                <label className="mt-5 flex items-start gap-3 text-sm text-ink/80">
                  <input type="checkbox" required className="mt-1 h-4 w-4 accent-gold" data-testid="enquiry-consent-checkbox" />
                  <span>
                    {t.contact.form.consentPre}{" "}
                    <Link to="/privacy" target="_blank" className="link-underline font-semibold">
                      {t.contact.form.consentLink}
                    </Link>
                    {t.contact.form.consentPost}
                  </span>
                </label>
                <button type="submit" disabled={sending} className="btn-primary mt-7 disabled:opacity-60" data-testid="enquiry-submit-button">
                  {sending ? t.contact.form.sending : t.contact.form.submit} <Send className="h-4 w-4" />
                </button>
              </form>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ACCESS + MAP */}
      <section className="container-x py-20 md:py-28" data-testid="contact-access">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Reveal>
              <p className="overline">{t.contact.accessOverline}</p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-tight md:text-4xl">{t.contact.accessTitle}</h2>
            </Reveal>
            <ol className="mt-10 space-y-0">
              {t.contact.steps.map((s, i) => (
                <Reveal key={i} delay={i * 0.07}>
                  <li className="relative flex gap-5 pb-8 last:pb-0" data-testid={`access-step-${i}`}>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-white font-display text-sm font-semibold text-gold">
                      {i + 1}
                    </span>
                    {i < t.contact.steps.length - 1 && <span className="absolute left-[17px] top-10 h-[calc(100%-2.5rem)] w-px bg-ink/10" />}
                    <p className="pt-1.5 text-sm leading-relaxed text-ink/85 md:text-base">{s}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
            <Reveal delay={0.2}>
              <div className="mt-10 rounded-3xl border border-ink/8 bg-white p-7 shadow-soft" data-testid="travel-times-card">
                <h3 className="font-display text-xl font-medium">{t.contact.timesTitle}</h3>
                <ul className="mt-4 divide-y divide-ink/6">
                  {t.contact.times.map((row, i) => (
                    <li key={i} className="flex items-center justify-between py-3 text-sm" data-testid={`travel-time-${i}`}>
                      <span className="font-medium text-ink/85">{row.from}</span>
                      <span className="font-semibold text-gold">{row.value}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs leading-relaxed text-stone">{t.contact.timesNote}</p>
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-6">
            <Reveal delay={0.1}>
              <div className="overflow-hidden rounded-3xl border border-ink/8 shadow-soft" data-testid="contact-map">
                <iframe
                  title={t.contact.mapLabel}
                  src="https://www.google.com/maps?q=Mu%20Si,%20Pak%20Chong%20District,%20Nakhon%20Ratchasima&output=embed"
                  className="h-[380px] w-full md:h-[460px]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <a
                href="https://maps.app.goo.gl/XourNEePexq2GCku7"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline mt-5"
                data-testid="contact-open-map-button"
              >
                <Navigation className="h-4 w-4" /> Google Maps
              </a>
              <button
                onClick={() => setLightbox({ src: IMG.routeMap, caption: t.contact.routeArchive })}
                className="group mt-8 block w-full overflow-hidden rounded-3xl border border-ink/8 bg-white p-3 shadow-soft"
                data-testid="route-archive-button"
              >
                <img
                  src={IMG.routeMap}
                  alt={t.contact.routeArchive}
                  loading="lazy"
                  className="w-full rounded-2xl object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.02]"
                />
                <p className="px-2 py-3 text-left text-[11px] uppercase tracking-[0.18em] text-stone">{t.contact.routeArchive}</p>
              </button>
            </Reveal>
          </div>
        </div>
      </section>

      <Lightbox image={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}
