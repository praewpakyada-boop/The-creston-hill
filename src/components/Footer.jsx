import { useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { PrimaryLogo } from "@/components/Logo";
import MagneticButton from "@/components/MagneticButton";
import { Reveal } from "@/components/motion";
import { VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";
import { EDITORIAL_EASE, EDITORIAL_VIEWPORT } from "@/lib/editorialMotion";
import { FOOTER_NAV } from "@/data/nav";
import { CONTACT } from "@/data/estate";
import { isJournalLive } from "@/data/journal";

function resolveBannerConfig(pathname, isThai) {
  const clean = pathname.replace(/^\/th(?=\/|$)/, "") || "/";
  let slotId = "banner.default";
  let image = "/assets/footer-private-viewing.jpg";
  if (clean.startsWith("/location")) {
    slotId = "banner.location";
    image = "/assets/creston-iv-veranda.jpg";
  } else if (clean.startsWith("/collections/architectural-language")) {
    slotId = "banner.archlang";
    image = "/assets/estate-lakeside.webp";
  } else if (/^\/collections\/(creston-|[abcd]$)/.test(clean)) {
    slotId = "banner.residence";
    image = "/assets/estate-lakeside.webp";
  } else if (clean.startsWith("/lifestyles")) {
    slotId = "banner.lifestyles";
    image = "/assets/estate-lake.webp";
  }
  return {
    slotId, image,
    tag: isThai ? "06 / 06 · นัดหมายเข้าชม" : "06 / 06 · PRIVATE VIEWING",
    heading: isThai ? "นัดหมายเข้าชมเป็นการส่วนตัว" : "A Private Viewing",
    line1: isThai ? "การเข้าชมแต่ละครั้งจัดเป็นการเฉพาะ ทีมงานจะพาคุณชมแปลงที่ดินและบ้านตัวอย่างด้วยตนเอง" : "Each viewing is arranged individually. Our team will accompany you across the land and the show houses.",
    line2: isThai ? "ยินดีต้อนรับการเยี่ยมชม การพาชมโดยทีมงานกรุณานัดหมายล่วงหน้า" : "Visits welcome. Guided viewings by confirmed appointment.",
    cta: isThai ? "สอบถามข้อมูล →" : "ENQUIRY →",
  };
}

export default function Footer() {
  const { lang, t, to } = useLanguage();
  const { resolveSlot } = useMedia();
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  const isThai = lang === "th";
  const hideAppointment = /\/(enquiry|enquire)$/.test(pathname);
  const f = t.footer;
  const banner = resolveBannerConfig(pathname, isThai);
  const resolvedBanner = resolveSlot(banner.slotId, lang, { src: banner.image, alt: f.appointment.alt });
  const bannerHasPhoto = !resolvedBanner.empty && Boolean(resolvedBanner.src);

  const footerNavItems = isJournalLive()
    ? [...FOOTER_NAV, { key: "journal", path: "/journal", label: "JOURNAL" }]
    : FOOTER_NAV;

  const bannerRef = useRef(null);
  const { scrollYProgress: bannerProgress } = useScroll({
    target: bannerRef,
    offset: ["start end", "end start"],
  });
  const bannerY = useTransform(bannerProgress, [0, 1], ["-9%", "9%"]);
  const bannerScale = useTransform(bannerProgress, [0, 0.5, 1], [1.22, 1.16, 1.18]);

  return (
    <footer className="bg-[#4A3B34] font-editorial-sans text-[#F7F2EA]/88" data-cursor-theme="dark" data-testid="site-footer">
      {/* Sculpted Luxury Private Viewing Finale — Deep Cinematic Valley Plate + Double-Framed Espresso Glass Invitation */}
      {!hideAppointment && (
        <section
          ref={bannerRef}
          id="private-viewing"
          className="relative flex min-h-[460px] w-full items-center justify-center overflow-hidden bg-[#2A201A] px-5 py-24 text-center md:min-h-[520px] md:py-28"
          data-cursor-theme="dark"
          data-testid="footer-appointment-banner"
        >
          {bannerHasPhoto && (
            <motion.div
              className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
              style={reduce ? undefined : { y: bannerY, scale: bannerScale }}
            >
              <motion.img
                src={resolvedBanner.src}
                alt={resolvedBanner.alt || f.appointment.alt}
                loading="lazy"
                decoding="async"
                style={buildCropStyle(resolvedBanner)}
                initial={reduce ? false : { opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={EDITORIAL_VIEWPORT}
                transition={reduce ? { duration: 0 } : { duration: 1.0, ease: EDITORIAL_EASE }}
                className="pointer-events-none h-full w-full select-none object-cover object-center"
                data-testid="footer-landscape"
              />
            </motion.div>
          )}
          <VisualSlotBadge slotId={banner.slotId} empty={!bannerHasPhoto} position="top-right" />
          {/* Rich Espresso-Walnut Cinematic Vignette (Zero washed-out fog, razor-sharp contrast) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(28,21,17,0.52) 0%, rgba(28,21,17,0.44) 48%, rgba(28,21,17,0.72) 100%)",
            }}
          />
          <Reveal
            y={14}
            duration={0.55}
            className="relative z-10 mx-auto flex w-full max-w-[820px] flex-col items-center px-6 py-8 text-center"
          >
            <div className="flex items-center justify-center gap-4">
              <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond" />
              <p
                className={`font-editorial-sans text-[#DFCFAF] drop-shadow-[0_1px_10px_rgba(16,11,8,0.55)] ${
                  isThai ? "text-[15px] tracking-normal md:text-[16.5px]" : "text-[12px] uppercase tracking-[0.28em] md:text-[13px]"
                }`}
              >
                {isThai ? "การนัดหมายส่วนตัว" : "PRIVATE APPOINTMENT"}
              </p>
              <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond" />
            </div>

            {banner.line2 && (
              <p
                className={`mt-6 max-w-[34ch] text-balance font-display font-light text-[#F7F2EA] drop-shadow-[0_2px_16px_rgba(16,11,8,0.65)] ${
                  isThai
                    ? "text-[23px] leading-[1.45] sm:text-[27px] md:text-[32px]"
                    : "text-[24px] leading-[1.32] sm:text-[30px] md:text-[36px]"
                }`}
              >
                {banner.line2}
              </p>
            )}
            <MagneticButton className="mt-9">
              <Link
                to={to("/enquiry?interest=viewing")}
                className={`group inline-flex min-h-[54px] items-center justify-center overflow-hidden border border-[#F7F2EA]/85 bg-[#2A201A]/35 px-11 py-3.5 font-editorial-sans font-medium text-[#F7F2EA] backdrop-blur-[2px] transition-colors duration-400 hover:border-[#F7F2EA] hover:bg-[#F7F2EA] hover:text-[#2A201A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F7F2EA] focus-visible:outline-offset-4 ${
                  isThai ? "text-[16px] tracking-normal md:text-[17px]" : "text-[13px] uppercase tracking-[0.22em] md:text-[13.5px]"
                }`}
                data-testid="footer-banner-cta"
              >
                <span className="relative block overflow-hidden leading-[1.3]">
                  <span className="block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">
                    {banner.cta}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-full block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full"
                  >
                    {banner.cta}
                  </span>
                </span>
              </Link>
            </MagneticButton>
          </Reveal>
        </section>
      )}

      {/* Restored Dark Walnut Corporate Footer */}
      <Reveal y={12} duration={0.7} className="container-x">
        {/* Tier 1: Original Logo | Two-Line Tagline (left) and Phone | Email / Google Maps | Facebook (right) */}
        <div className="flex flex-col items-start justify-between gap-8 py-10 md:flex-row md:items-center md:py-12">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-7">
            <Link
              to={to("/")}
              aria-label="The Creston Hill — Home"
              className="inline-block shrink-0 transition-opacity duration-200 hover:opacity-85"
              data-testid="footer-logo-link"
            >
              <PrimaryLogo dark className="h-[58px] w-auto sm:h-[64px]" />
            </Link>

            <span aria-hidden="true" className="hidden h-12 w-px bg-[#F7F2EA]/25 sm:block" />

            <div className="text-left">
              <p
                className={`font-display text-[22px] font-light text-[#F7F2EA] sm:text-[24px] ${
                  isThai ? "leading-[1.5] tracking-normal" : "leading-[1.26] tracking-[0.01em]"
                }`}
                data-testid="footer-tagline"
              >
                {f.taglineLines.map((line, i) => (
                  <span key={i} className="block">
                    {line}
                  </span>
                ))}
              </p>
              <p
                className={`mt-2 flex items-center gap-2 font-editorial-sans text-[11.5px] text-[#C4AD8A] ${
                  isThai ? "tracking-normal" : "tracking-[0.12em]"
                }`}
                data-testid="footer-philosophy-signature"
              >
                <span aria-hidden="true" className="inline-block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                <span>
                  {isThai ? "ความสงบคือที่สุดของความมีระดับ" : "Serenity Is the Ultimate Sophistication."}
                </span>
              </p>
            </div>
          </div>

          <address
            className="flex flex-col items-start gap-2.5 not-italic md:items-end"
            data-testid="footer-contact"
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[14px] text-[#F7F2EA] md:justify-end">
              {t.common.phone?.confirmed === true && t.common.phone?.value && (
                <>
                  <a
                    href={`tel:${CONTACT.tel}`}
                    className="luxury-contact-link tracking-[0.02em] text-[#F7F2EA] tabular-nums"
                    data-testid="footer-phone-link"
                  >
                    <span className="luxury-contact-label">{t.common.phone.value}</span>
                  </a>
                  <span aria-hidden="true" className="text-[#F7F2EA]/30">|</span>
                </>
              )}
              <a
                href={`mailto:${CONTACT.email}`}
                className="luxury-contact-link tracking-[0.02em] text-[#F7F2EA]"
                data-testid="footer-email-link"
              >
                <span className="luxury-contact-label">{CONTACT.email}</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] uppercase tracking-[0.16em] text-[#F7F2EA]/85">
              <a
                href={CONTACT.googleMaps}
                target="_blank"
                rel="noopener noreferrer"
                title={f.mapsTooltip}
                aria-label={f.mapsTooltip}
                className="luxury-colophon-link inline-flex items-center gap-1 whitespace-nowrap"
                data-testid="footer-maps-link"
              >
                <span>{f.mapsLabel}</span>
                <span aria-hidden="true">↗</span>
              </a>
              <span aria-hidden="true" className="text-[#F7F2EA]/25">|</span>
              <a
                href={CONTACT.facebook}
                target="_blank"
                rel="noopener noreferrer"
                title={f.facebookTooltip}
                aria-label={f.facebookTooltip}
                className="luxury-colophon-link inline-flex items-center gap-1 whitespace-nowrap"
                data-testid="footer-facebook-link"
              >
                <span>{f.facebookLabel}</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </address>
        </div>

        {/* Tier 2: Full-width horizontal navigation bar with subtle vertical pipe separators */}
        <nav
          aria-label={f.explore}
          className="border-y border-[#F7F2EA]/16 py-4"
          data-testid="footer-nav"
        >
          <ul className="grid grid-cols-2 gap-y-3 sm:grid-cols-4 md:flex md:items-center md:justify-between">
            {footerNavItems.map((item, idx) => (
              <li
                key={item.key}
                className={`flex flex-1 items-center justify-center ${
                  idx > 0 ? "md:border-l md:border-[#F7F2EA]/16" : ""
                }`}
              >
                <NavLink
                  to={to(item.path)}
                  end={item.path === "/"}
                  className={`luxury-nav-link whitespace-nowrap px-3 py-1 text-[11px] font-normal text-[#F7F2EA]/90 ${
                    isThai ? "text-[13.5px] tracking-normal" : "uppercase tracking-[0.18em]"
                  }`}
                  data-testid={`footer-${item.key}-link`}
                >
                  {f.nav[item.key]}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Tier 3: Legal Colophon & PDPA Controller (left) | Policy Links (right) */}
        <div className="flex flex-col gap-4 pb-[max(2.25rem,env(safe-area-inset-bottom))] pt-5 text-left md:flex-row md:items-center md:justify-between">
          <div className="space-y-1 text-[12px] leading-relaxed text-[#F7F2EA]/78">
            <p className="text-[#F7F2EA]/92" data-testid="footer-legal">
              {f.legal}
            </p>
            <p data-testid="footer-pdpa-controller">
              {f.pdpaController}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-[#F7F2EA]/82">
            <Link to={to("/privacy")} className="luxury-colophon-link whitespace-nowrap" data-testid="footer-privacy-link">
              {f.privacyLabel}
            </Link>
            <span aria-hidden="true" className="text-[#F7F2EA]/25">|</span>
            <Link to={to("/terms")} className="luxury-colophon-link whitespace-nowrap" data-testid="footer-terms-link">
              {f.termsLabel}
            </Link>
          </div>
        </div>
      </Reveal>
    </footer>
  );
}
