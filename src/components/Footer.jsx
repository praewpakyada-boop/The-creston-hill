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
import logoMarkParchment from "@/assets/brand/logo-mark-parchment.svg";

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
    line1: isThai ? "การเข้าชมแต่ละครั้งจัดเป็นการเฉพาะ ทีมงานจะพาคุณชมแปลงที่ดินและบ้านตัวอย่างด้วยตนเอง" : "Each viewing is arranged individually. Our team will accompany you across the land and architectural references.",
    line2: isThai
      ? "ขอเชิญสัมผัสความสงบแห่งหุบเขาเขาใหญ่ด้วยตนเอง การพาชมโครงการจัดขึ้นเป็นการส่วนตัวโดยการนัดหมายล่วงหน้า"
      : "An invitation to experience the valley in stillness. Private viewings are arranged by confirmed appointment.",
    cta: isThai ? "นัดหมายเข้าชมเป็นการส่วนตัว →" : "ARRANGE A PRIVATE VIEWING →",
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

  // Insert Architectural Language directly after Collections for a balanced 8-item (4x2) estate directory
  const navWithArchLang = FOOTER_NAV.flatMap((item) =>
    item.key === "collections"
      ? [
          item,
          {
            key: "architecturalLanguage",
            path: "/collections/architectural-language",
            label: isThai ? "ภาษาสถาปัตยกรรม" : "ARCHITECTURAL LANGUAGE",
          },
        ]
      : [item],
  );
  const footerNavItems = isJournalLive()
    ? [...navWithArchLang, { key: "journal", path: "/journal", label: "JOURNAL" }]
    : navWithArchLang;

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

      {/* Architectural Monograph Colophon — Tactile Venetian Espresso Plaster & 12-Column Swiss Composition */}
      <div className="heritage-footer-colophon relative overflow-hidden border-t border-[#C4AD8A]/28">
        {/* Whisper-Subtle Mountain Crest Watermark embedded in the Venetian plaster */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
        >
          <img
            src={logoMarkParchment}
            alt=""
            className="w-[min(860px,82vw)] translate-y-6 object-contain opacity-[0.038]"
          />
        </div>

        {/* Centered Champagne Diamond Crest Divider */}
        <div aria-hidden="true" className="container-x relative z-10 flex items-center justify-center pt-10 md:pt-12">
          <span className="h-px flex-1 bg-[#F7F2EA]/12" />
          <span className="mx-5 block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
          <span className="h-px flex-1 bg-[#F7F2EA]/12" />
        </div>

        <Reveal y={12} duration={0.7} className="container-x relative z-10">
          {/* Tier 1: 12-Column Balanced Monograph Colophon (Brand Philosophy | Directory | Private Advisory) */}
          <div className="grid grid-cols-1 gap-12 py-12 text-left md:grid-cols-12 md:gap-10 md:py-16">
            {/* Cols 1–5: Original Brand Mark & Signature Philosophy */}
            <div className="md:col-span-5">
              <Link
                to={to("/")}
                aria-label="The Creston Hill — Home"
                className="inline-block shrink-0 transition-opacity duration-200 hover:opacity-85"
                data-testid="footer-logo-link"
              >
                <PrimaryLogo dark className="h-[62px] w-auto sm:h-[68px]" />
              </Link>

              <div className="mt-7 flex items-center gap-2.5">
                <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                <p
                  className={`font-editorial-sans text-[#C4AD8A] ${
                    isThai ? "text-[12.5px] tracking-normal" : "text-[10px] uppercase tracking-[0.26em]"
                  }`}
                >
                  {isThai ? "โครงการที่ดินเพื่อการอยู่อาศัยส่วนบุคคล · เขาใหญ่" : "PRIVATE RESIDENTIAL ESTATE · KHAO YAI"}
                </p>
              </div>

              <p
                className={`mt-4 font-display text-[26px] font-light text-[#F7F2EA] sm:text-[31px] ${
                  isThai ? "leading-[1.48] tracking-normal" : "leading-[1.2] tracking-[0.005em]"
                }`}
                data-testid="footer-tagline"
              >
                {f.taglineLines.map((line, i) => (
                  <span key={i} className="block">
                    {line}
                  </span>
                ))}
              </p>

              <p className="mt-4 max-w-[38ch] font-editorial-sans text-[13px] leading-[1.78] text-[#F7F2EA]/68">
                {isThai
                  ? "ผืนดินเพื่อการอยู่อาศัยส่วนบุคคล ท่ามกลางแนวสันเขาเขาใหญ่และภาษาสถาปัตยกรรม American Contemporary อันยืนยาว"
                  : "Private residential land framed by Khao Yai’s natural ridges and one enduring American Contemporary architectural language."}
              </p>
            </div>

            {/* Cols 6–9: Curated Two-Column Estate Directory */}
            <nav
              aria-label={f.explore}
              className="border-t border-[#F7F2EA]/14 pt-8 md:col-span-4 md:border-l md:border-t-0 md:pl-9 md:pt-1"
              data-testid="footer-nav"
            >
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                <p
                  className={`font-editorial-sans text-[#C4AD8A] ${
                    isThai ? "text-[12.5px] tracking-normal" : "text-[10px] uppercase tracking-[0.26em]"
                  }`}
                >
                  {isThai ? "สารบัญโครงการ" : f.explore}
                </p>
              </div>

              <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3.5">
                {footerNavItems.map((item) => (
                  <li key={item.key}>
                    <NavLink
                      to={to(item.path)}
                      end={item.path === "/"}
                      className={`luxury-nav-link inline-block py-0.5 text-[11.5px] font-normal text-[#F7F2EA]/88 transition-colors hover:text-[#F7F2EA] ${
                        isThai ? "text-[14px] tracking-normal" : "uppercase tracking-[0.18em]"
                      }`}
                      data-testid={`footer-${item.key}-link`}
                    >
                      {f.nav[item.key] || item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Cols 10–12: Private Advisory & Verified Coordinates */}
            <address
              className="flex flex-col items-start border-t border-[#F7F2EA]/14 pt-8 not-italic md:col-span-3 md:border-l md:border-t-0 md:pl-9 md:pt-1"
              data-testid="footer-contact"
            >
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="block bg-[#C4AD8A] editorial-diamond editorial-diamond--small" />
                <p
                  className={`font-editorial-sans text-[#C4AD8A] ${
                    isThai ? "text-[12.5px] tracking-normal" : "text-[10px] uppercase tracking-[0.26em]"
                  }`}
                >
                  {isThai ? "ติดต่อฝ่ายที่ปรึกษา" : "PRIVATE ADVISORY"}
                </p>
              </div>

              <div className="mt-6 flex flex-col items-start gap-2.5">
                {t.common.phone?.confirmed === true && t.common.phone?.value && (
                  <a
                    href={`tel:${CONTACT.tel}`}
                    className="luxury-contact-link font-display text-[22px] font-light tracking-[0.03em] text-[#F7F2EA] tabular-nums"
                    data-testid="footer-phone-link"
                  >
                    <span className="luxury-contact-label">{t.common.phone.value}</span>
                  </a>
                )}
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="luxury-contact-link text-[13.5px] tracking-[0.03em] text-[#F7F2EA]/86"
                  data-testid="footer-email-link"
                >
                  <span className="luxury-contact-label">{CONTACT.email}</span>
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 text-[10.5px] uppercase tracking-[0.18em] text-[#F7F2EA]/86">
                <a
                  href={CONTACT.googleMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={f.mapsTooltip}
                  aria-label={f.mapsTooltip}
                  className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#F7F2EA]/22 px-3 py-1.5 whitespace-nowrap transition-colors duration-300 hover:border-[#C4AD8A] hover:text-[#F7F2EA]"
                  data-testid="footer-maps-link"
                >
                  <span>{f.mapsLabel}</span>
                  <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={CONTACT.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={f.facebookTooltip}
                  aria-label={f.facebookTooltip}
                  className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#F7F2EA]/22 px-3 py-1.5 whitespace-nowrap transition-colors duration-300 hover:border-[#C4AD8A] hover:text-[#F7F2EA]"
                  data-testid="footer-facebook-link"
                >
                  <span>{f.facebookLabel}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </address>
          </div>

          {/* Tier 2: Quiet Legal Colophon & PDPA Controller */}
          <div className="flex flex-col gap-4 border-t border-[#F7F2EA]/14 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-6 text-left md:flex-row md:items-center md:justify-between">
            <div className="space-y-1 text-[12px] leading-relaxed text-[#F7F2EA]/76">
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
              <span aria-hidden="true" className="block bg-[#C4AD8A]/70 editorial-diamond editorial-diamond--small" />
              <Link to={to("/terms")} className="luxury-colophon-link whitespace-nowrap" data-testid="footer-terms-link">
                {f.termsLabel}
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
