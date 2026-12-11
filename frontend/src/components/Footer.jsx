import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { PrimaryLogo } from "@/components/Logo";
import { SECTIONS } from "@/data/nav";
import { CONTACT } from "@/data/estate";
import { PUBLICATION_GATES } from "@/data/publication";

export default function Footer() {
  const { t, to, alternate } = useLanguage();

  return (
    <footer className="bg-walnut text-porcelain/75" data-testid="site-footer">
      <div className="container-x grid gap-14 pb-14 pt-20 md:pt-28 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <PrimaryLogo dark className="h-20 w-auto md:h-24" />
          <p className="mt-8 max-w-xs font-display text-2xl font-light leading-snug text-porcelain">{t.footer.tagline}</p>
        </div>

        <nav aria-label={t.footer.explore} className="lg:col-span-4">
          <p className="eyebrow !text-porcelain/70">{t.footer.explore}</p>
          <ul className="mt-6 grid grid-cols-1 gap-y-3 sm:grid-cols-2 sm:gap-x-8">
            {SECTIONS.map((s) => (
              <li key={s.key}>
                <Link to={to(s.path)} className="text-sm transition-colors duration-300 hover:text-porcelain" data-testid={`footer-${s.key}-link`}>
                  {t.nav[s.key]}
                </Link>
              </li>
            ))}
            <li>
              <Link to={to("/developments")} className="text-sm transition-colors duration-300 hover:text-porcelain" data-testid="footer-developments-link">
                {t.nav.developments}
              </Link>
            </li>
            <li>
              <Link to={to("/private")} className="text-sm transition-colors duration-300 hover:text-porcelain" data-testid="footer-private-link">
                {t.nav.private}
              </Link>
            </li>
          </ul>
        </nav>

        <div className="lg:col-span-4">
          <p className="eyebrow !text-porcelain/70">{t.footer.contact}</p>
          {PUBLICATION_GATES.officialContactApproved && PUBLICATION_GATES.developerLegalNameApproved ? (
          <address className="mt-6 space-y-3 text-sm not-italic">
            <p className="max-w-xs leading-relaxed">{t.contact.details.address}</p>
            <p>
              <a href={`tel:${CONTACT.tel}`} className="hover:text-porcelain" data-testid="footer-phone-link">
                {CONTACT.phone}
              </a>
            </p>
            <p>
              <a href={`mailto:${CONTACT.email}`} className="hover:text-porcelain" data-testid="footer-email-link">
                {CONTACT.email}
              </a>
            </p>
            <p className="max-w-xs leading-relaxed text-porcelain/75">{t.common.hours}</p>
          </address>
          ) : (
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-porcelain/70">
              {t.nav.switchTo === "EN" ? "ข้อมูลติดต่ออย่างเป็นทางการอยู่ระหว่างการยืนยัน" : "Official contact details are pending verification."}
            </p>
          )}
          <div className="mt-7 flex flex-wrap gap-x-7 gap-y-3 text-[11px] uppercase tracking-[0.22em]">
            {PUBLICATION_GATES.officialContactApproved && (
              <a href={CONTACT.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-porcelain" data-testid="footer-facebook-link">Facebook</a>
            )}
            <Link to={alternate} className="hover:text-porcelain" aria-label={t.nav.switchLabel}>
              {t.nav.switchTo}
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-porcelain/10">
        <div className="container-x flex flex-col gap-5 py-8 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-porcelain/70">
            <p data-testid="footer-legal">{t.footer.legal}</p>
            <Link to={to("/privacy")} className="hover:text-porcelain" data-testid="footer-privacy-link">
              {t.legal.privacy}
            </Link>
            <Link to={to("/terms")} className="hover:text-porcelain" data-testid="footer-terms-link">
              {t.legal.terms}
            </Link>
          </div>
          <p className="max-w-2xl text-[11px] leading-relaxed text-porcelain/65">{t.footer.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
