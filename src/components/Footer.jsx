import { useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useMedia } from "@/context/MediaContext";
import { PrimaryLogo } from "@/components/Logo";
import { Reveal } from "@/components/motion";
import { VisualSlotBadge, buildCropStyle } from "@/components/media/EditableMedia";
import { EDITORIAL_EASE, EDITORIAL_VIEWPORT } from "@/lib/editorialMotion";
import { FOOTER_NAV } from "@/data/nav";
import { CONTACT } from "@/data/estate";
import { isJournalLive } from "@/data/journal";

function resolveBannerConfig(pathname, isThai, hoursValue) {
  const clean = pathname.replace(/^\/th/, "") || "/";
  const hoursLine = isThai
    ? `ยินดีต้อนรับผู้เยี่ยมชมทุกวัน ${hoursValue || "09.00–18.00 น."}`
    : `Walk-in visitors are welcome daily, ${hoursValue ? hoursValue.replace(/^Daily,\s*/i, "") : "09:00–18:00"}.`;

  if (clean.startsWith("/location")) {
    return {
      slotId: "banner.location",
      image: "/assets/creston-iv-veranda.jpg",
      heading: isThai ? "ยินดีต้อนรับสู่เชิงเขาใหญ่" : "A QUIET ARRIVAL AWAITS.",
      line1: isThai ? "ก้าวออกจากความเร่งรีบสู่หุบเขาอันเงียบสงบ ทีมงานของเรายินดีต้อนรับและดูแลการเข้าชมเป็นการส่วนตัว" : "Step away from the city into the foothills of Khao Yai. Our estate team will welcome you for a private visit.",
      line2: hoursLine,
      cta: isThai ? "นัดหมายเข้าชม →" : "PRIVATE VIEWING →",
    };
  }
  if (clean.startsWith("/collections/architectural-language")) {
    return {
      slotId: "banner.archlang",
      image: "/assets/estate-lakeside.webp",
      heading: isThai ? "สัมผัสงานสถาปัตยกรรมท่ามกลางผืนดินจริง" : "SEE THE CRAFT IN ITS SETTING.",
      line1: isThai ? "หินธรรมชาติ ไม้ และแสงแห่งขุนเขา เข้าใจได้ดีที่สุดเมื่อได้ยืนสัมผัสในหุบเขาจริง" : "Stone, timber and mountain light are best experienced within the valley itself. Arrange a private visit with our estate team.",
      line2: hoursLine,
      cta: isThai ? "นัดหมายเข้าชม →" : "PRIVATE VIEWING →",
    };
  }
  if (/^\/collections\/(creston-|[abcd]$)/.test(clean)) {
    return {
      slotId: "banner.residence",
      image: "/assets/estate-lakeside.webp",
      heading: isThai ? "แบ่งปันรายละเอียดเป็นการส่วนตัว" : "SHARED PRIVATELY, IN PERSON.",
      line1: isThai
        ? "แบบแนวทางสถาปัตยกรรม ข้อมูลเฉพาะแปลง และข้อกำหนดการออกแบบ แบ่งปันโดยตรงผ่านทีมงานของเรา"
        : "Architectural briefs, site specifications and the estate’s design guidelines are shared personally by our estate team.",
      line2: null,
      cta: isThai ? "นัดหมายเข้าชม →" : "PRIVATE VIEWING →",
    };
  }
  if (clean.startsWith("/lifestyles")) {
    return {
      slotId: "banner.lifestyles",
      image: "/assets/estate-lake.webp",
      heading: isThai ? "มาสัมผัสหุบเขาด้วยตัวคุณเอง" : "COME AND SEE THE VALLEY.",
      line1: isThai ? "เฝ้ามองแสงที่เคลื่อนเปลี่ยนเหนือแนวเขาและผิวน้ำด้วยตัวคุณเอง นัดหมายเข้าชมเป็นการส่วนตัวกับทีมงานของเรา" : "Watch the light shift across the hills and still water in person. Arrange a private visit with our estate team.",
      line2: hoursLine,
      cta: isThai ? "นัดหมายเข้าชม →" : "PRIVATE VIEWING →",
    };
  }
  return {
    slotId: "banner.default",
    image: "/assets/footer-private-viewing.jpg",
    heading: isThai ? "สัมผัสหุบเขาด้วยตัวคุณเอง" : "EXPERIENCE THE VALLEY IN PERSON.",
    line1: isThai ? "สถานที่บางแห่งเข้าใจได้จริงเมื่อได้มายืนอยู่ตรงนั้น นัดหมายเดินชมผืนดินเป็นการส่วนตัวกับทีมงานของเรา" : "Some places are understood only by standing within them. Arrange a quiet walk across the land with our estate team.",
    line2: hoursLine,
    cta: isThai ? "นัดหมายเข้าชม →" : "PRIVATE VIEWING →",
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
  const hoursValue = t.common.hours?.confirmed === true ? t.common.hours.value : null;
  const banner = resolveBannerConfig(pathname, isThai, hoursValue);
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
      {/* Restored Original Photographic Appointment Banner with Soft Pearl Ivory Mist Veil & Bvlgari Parallax Arrival */}
      {!hideAppointment && (
        <section
          ref={bannerRef}
          id="private-viewing"
          className="relative flex min-h-[380px] w-full items-center justify-center overflow-hidden bg-[#EFE7DC] px-6 py-24 text-center md:min-h-[420px]"
          data-cursor-theme="light"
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
          {/* Restored soft Pearl Ivory editorial mist veil matching all 6 owner reference banners */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(247,242,234,0.82) 0%, rgba(247,242,234,0.68) 48%, rgba(247,242,234,0.34) 100%)",
            }}
          />
          <Reveal y={14} duration={0.5} className="relative z-10 mx-auto flex max-w-4xl flex-col items-center">
            <h2
              className={`font-display font-light text-[#4A3B34] ${
                isThai
                  ? "text-[30px] leading-[1.35] tracking-normal sm:text-[38px]"
                  : "text-[28px] uppercase leading-[1.18] tracking-[0.04em] sm:text-[36px] md:text-[40px]"
              }`}
              data-testid="footer-appointment-heading"
            >
              {banner.heading}
            </h2>
            <p className="mt-4 max-w-2xl font-editorial-sans text-[14.5px] font-normal leading-[1.72] text-[#4A3B34]/90">
              <span className="block">{banner.line1}</span>
              {banner.line2 && <span className="block">{banner.line2}</span>}
            </p>
            <Link
              to={to("/enquiry?interest=viewing")}
              className={`mt-8 inline-flex min-h-[46px] items-center justify-center border border-[#4A3B34] bg-[#4A3B34] px-8 py-3 font-editorial-sans text-[11.5px] font-medium text-[#F7F2EA] transition-colors duration-200 hover:border-[#5D4B43] hover:bg-[#5D4B43] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34] focus-visible:outline-offset-4 ${
                isThai ? "text-[14px] tracking-normal" : "uppercase tracking-[0.18em]"
              }`}
              data-testid="footer-banner-cta"
            >
              <span>{banner.cta}</span>
            </Link>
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
