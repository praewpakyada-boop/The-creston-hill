import { Link, NavLink, useLocation } from "react-router-dom";
import { MapPin, Globe } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useCookieConsent } from "@/context/CookieConsentContext";
import { PrimaryLogo } from "@/components/Logo";
import { Reveal } from "@/components/motion";
import { EDITORIAL_EASE, EDITORIAL_VIEWPORT } from "@/lib/editorialMotion";
import { FOOTER_NAV } from "@/data/nav";
import { CONTACT } from "@/data/estate";
import { isJournalLive } from "@/data/journal";

const FOOTER_LANDSCAPE_IMAGE = "/assets/footer-private-viewing.jpg";

export default function Footer() {
  const { lang, t, to } = useLanguage();
  const { openPreferences } = useCookieConsent();
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  const hideAppointment = /\/(enquiry|enquire)$/.test(pathname);
  const isHome = pathname === "/" || pathname === "/th" || pathname === "/th/";
  const f = t.footer;
  const footerNavItems = isJournalLive()
    ? [...FOOTER_NAV, { key: "journal", path: "/journal", label: "JOURNAL" }]
    : FOOTER_NAV;

  return (
    <footer className="bg-espresso font-editorial-sans text-parchment/85" data-testid="site-footer">
      {/* Full-bleed golden-hour valley appointment banner with warm Dark Walnut veil for high contrast */}
      {!hideAppointment && (
        <section
          id="private-viewing"
          className="private-visit-banner flex w-full items-center justify-center overflow-hidden bg-[#4A3B34] px-5 text-center"
          data-testid="footer-appointment-banner"
        >
          <motion.img
            src={FOOTER_LANDSCAPE_IMAGE}
            alt={f.appointment.alt}
            loading="lazy"
            decoding="async"
            initial={reduce ? false : { opacity: 0, scale: 1.03 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={EDITORIAL_VIEWPORT}
            transition={reduce ? { duration: 0 } : { duration: 1.15, ease: EDITORIAL_EASE }}
            className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center"
            data-testid="footer-landscape"
            data-motion-image={reduce ? "static" : "scroll-fade"}
          />
          {/* Warm Dark Walnut scrim veil for effortless legibility over sunrise sky & lake */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(26,19,15,0.68) 0%, rgba(26,19,15,0.56) 50%, rgba(26,19,15,0.74) 100%), radial-gradient(ellipse at center, rgba(26,19,15,0.42) 0%, rgba(26,19,15,0.12) 75%)",
            }}
          />
          <Reveal
            y={18}
            duration={0.95}
            className="relative z-10 mx-auto flex max-w-5xl flex-col items-center"
            style={{ textShadow: "0 2px 16px rgba(16, 11, 8, 0.55)" }}
          >
            <span aria-hidden="true" className="h-px w-12 bg-[#D6BF99]" />
            {isHome && f.appointment.homeTag && (
              <p
                className={`mt-5 font-editorial-sans text-[14px] font-semibold text-[#FFFFFF] ${
                  isThai ? "tracking-[0.04em]" : "uppercase tracking-[0.22em]"
                }`}
                data-testid="home-private-visit-tag"
              >
                {f.appointment.homeTag}
              </p>
            )}
            <h2
              className={`mt-5 font-display text-[32px] font-normal text-[#FFFFFF] sm:text-[40px] md:text-[44px] ${
                isThai ? "leading-[1.38] tracking-normal" : "leading-[1.15] tracking-[0.02em]"
              }`}
              data-testid="footer-appointment-heading"
            >
              {f.appointment.heading}
            </h2>
            <p className="mt-4 max-w-xl font-editorial-sans text-[15.5px] font-normal leading-[1.78] text-[#F7F2EA]">
              <span className="block">{f.appointment.line1}</span>
              {f.appointment.line2 && <span className="block">{f.appointment.line2}</span>}
            </p>
            {f.appointment.policy?.confirmed === true && f.appointment.policy?.text && (
              <p
                className={`mt-5 border-y border-[#D6BF99]/70 px-5 py-2.5 font-editorial-sans text-[15px] font-normal leading-[1.7] text-[#FFFFFF] ${
                  isThai ? "tracking-normal" : "tracking-[0.02em]"
                }`}
                data-testid="footer-visit-policy"
              >
                {f.appointment.policy.text}
              </p>
            )}
            <Link
              to={to("/enquiry?interest=viewing")}
              className={`mt-8 inline-flex min-h-[48px] items-center justify-center border border-[#F7F2EA] bg-[#F7F2EA] px-9 py-3.5 font-editorial-sans text-[15px] font-medium text-[#3B2A22] shadow-[0_6px_24px_rgba(16,11,8,0.28)] transition-all duration-[400ms] ease-estate hover:-translate-y-[1.5px] hover:border-[#EFE7DC] hover:bg-[#EFE7DC] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F7F2EA] focus-visible:outline-offset-2 ${
                isThai ? "leading-[1.6] tracking-normal" : "uppercase tracking-[0.16em]"
              }`}
              style={{ textShadow: "none" }}
              data-testid="footer-banner-cta"
            >
              <span>{f.appointment.cta}</span>
            </Link>
            <p className="mt-5 font-editorial-sans text-[14px] font-normal leading-[1.7] text-[#F7F2EA]/95">
              {isThai
                ? "ดูแลโดยทีมที่ปรึกษาของเดอะ เครสตัน ฮิลล์ โดยตรง"
                : "Hosted directly by The Creston Hill advisory team"}
              {t.common.hours?.confirmed === true && t.common.hours?.value
                ? ` · ${t.common.hours.value}`
                : ""}
              {t.common.phone?.confirmed === true && t.common.phone?.value
                ? ` · ${t.common.phone.value}`
                : ""}
            </p>
          </Reveal>
        </section>
      )}

      {/* Main deep-espresso architectural footer bar */}
      <Reveal y={14} duration={0.85} className="container-x">
        {/* Tier 1: Stacked Brand Mark | Tagline (left) and Private Desk Email (right) */}
        <div className="flex flex-col items-start justify-between gap-8 py-10 md:flex-row md:items-center md:py-12">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
            <Link
              to={to("/")}
              aria-label="The Creston Hill — Home"
              className="inline-block shrink-0 transition-[opacity,transform] duration-[400ms] ease-estate hover:-translate-y-[1px] hover:opacity-85"
              data-testid="footer-logo-link"
            >
              <PrimaryLogo dark className="h-[60px] w-auto sm:h-[68px]" />
            </Link>

            <span aria-hidden="true" className="hidden h-14 w-px bg-[#C4AD8A]/45 sm:block" />

            <p
              className={`font-display text-[22px] font-light text-parchment sm:text-[26px] ${
                isThai ? "leading-[1.55] tracking-normal" : "leading-[1.25] tracking-[0.02em]"
              }`}
              data-testid="footer-tagline"
            >
              {f.taglineLines.map((line, i) => (
                <span key={i} className="block">
                  {line}
                </span>
              ))}
            </p>
          </div>

          <address
            className="flex flex-col items-start gap-3 not-italic md:items-end"
            data-testid="footer-contact"
          >
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 md:justify-end">
              {t.common.phone?.confirmed === true && t.common.phone?.value && (
                <a
                  href={`tel:${CONTACT.tel}`}
                  className="luxury-contact-link text-[15px] tracking-[0.02em] text-parchment tabular-nums"
                  data-testid="footer-phone-link"
                >
                  <span className="luxury-contact-label">{t.common.phone.value}</span>
                </a>
              )}
              <a
                href={`mailto:${CONTACT.email}`}
                className="luxury-contact-link text-[15px] tracking-[0.02em] text-parchment"
                data-testid="footer-email-link"
              >
                <span className="luxury-contact-label">{CONTACT.email}</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-[12px] uppercase tracking-[0.16em] text-parchment/88">
              <a
                href={CONTACT.googleMaps}
                target="_blank"
                rel="noopener noreferrer"
                title={f.mapsTooltip}
                aria-label={f.mapsTooltip}
                className="luxury-colophon-link inline-flex items-center gap-1.5 whitespace-nowrap"
                data-testid="footer-maps-link"
              >
                <MapPin className="h-3.5 w-3.5 opacity-80" strokeWidth={1.6} aria-hidden="true" />
                <span>{f.mapsLabel}</span>
                <span aria-hidden="true" className="text-[11px] opacity-80">↗</span>
              </a>
              <a
                href={CONTACT.facebook}
                target="_blank"
                rel="noopener noreferrer"
                title={f.facebookTooltip}
                aria-label={f.facebookTooltip}
                className="luxury-colophon-link inline-flex items-center gap-1.5 whitespace-nowrap"
                data-testid="footer-facebook-link"
              >
                <Globe className="h-3.5 w-3.5 opacity-80" strokeWidth={1.6} aria-hidden="true" />
                <span>{f.facebookLabel}</span>
                <span aria-hidden="true" className="text-[11px] opacity-80">↗</span>
              </a>
            </div>
          </address>
        </div>

        {/* Tier 2: Full-width horizontal navigation with 32px gaps (zero pipe dividers) */}
        <nav
          aria-label={f.explore}
          className="border-y border-[#A49386]/40 py-4 md:py-5"
          data-testid="footer-nav"
        >
          <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 md:justify-between">
            {footerNavItems.map((item) => (
              <li key={item.key} className="flex items-center justify-center">
                <NavLink
                  to={to(item.path)}
                  end={item.path === "/"}
                  className={`luxury-nav-link whitespace-nowrap py-1 text-[12.5px] font-normal text-parchment/90 ${
                    isThai ? "tracking-normal" : "uppercase tracking-[0.18em]"
                  }`}
                  data-testid={`footer-${item.key}-link`}
                >
                  {f.nav[item.key]}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Tier 3: Compact legal colophon, PDPA controller & policy links with 32px gaps */}
        <div className="flex flex-col gap-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-5 text-left md:flex-row md:items-center md:justify-between md:pb-[max(2rem,env(safe-area-inset-bottom))] md:pt-5">
          <div className="space-y-1.5 text-[13px] leading-relaxed text-parchment/82">
            <p className="text-parchment/95" data-testid="footer-legal">
              {f.legal}
            </p>
            <p className="text-parchment/82" data-testid="footer-pdpa-controller">
              {f.pdpaController}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-x-8 gap-y-2 text-[12.5px] text-parchment/85">
            <Link to={to("/privacy")} className="luxury-colophon-link whitespace-nowrap" data-testid="footer-privacy-link">
              {f.privacyLabel}
            </Link>
            <Link to={to("/terms")} className="luxury-colophon-link whitespace-nowrap" data-testid="footer-terms-link">
              {f.termsLabel}
            </Link>
            <button
              type="button"
              onClick={openPreferences}
              className="luxury-colophon-link cursor-pointer whitespace-nowrap"
              data-testid="footer-cookie-settings"
            >
              {f.cookieSettings}
            </button>
          </div>
        </div>
      </Reveal>
    </footer>
  );
}
