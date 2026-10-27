import { Link } from "react-router-dom";
import { Phone, Mail, Clock, MapPin, Facebook } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { LogoMark } from "@/components/Logo";

export default function Footer() {
  const { t } = useLanguage();
  const links = [
    { to: "/estate", label: t.nav.estate, id: "estate" },
    { to: "/masterplan", label: t.nav.masterplan, id: "masterplan" },
    { to: "/residences", label: t.nav.residences, id: "residences" },
    { to: "/legacy", label: t.nav.legacy, id: "legacy" },
    { to: "/developments", label: t.nav.developments, id: "developments" },
    { to: "/amenities", label: t.nav.amenities, id: "amenities" },
    { to: "/experience", label: t.nav.experience, id: "experience" },
    { to: "/contact", label: t.nav.contact, id: "contact" },
  ];

  return (
    <footer className="bg-ink text-cream/80" data-testid="site-footer">
      <div className="container-x grid gap-12 py-16 md:py-24 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-3">
            <LogoMark className="h-10 w-auto text-cream" />
            <div className="leading-none">
              <span className="block font-display text-xl font-medium tracking-[0.08em] text-cream">
                THE CRESTON HILL
              </span>
              <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.42em] text-cream/50">
                Khao Yai · Mu Si
              </span>
            </div>
          </div>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-cream/60">{t.footer.tagline}</p>
          <p className="mt-6 max-w-md text-xs leading-relaxed text-cream/40">{t.footer.banyanNote}</p>
        </div>
        <div className="lg:col-span-3">
          <h4 className="overline !text-cream/50">{t.footer.explore}</h4>
          <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 lg:grid-cols-1">
            {links.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className="text-sm text-cream/70 transition-colors duration-300 hover:text-honey"
                  data-testid={`footer-${l.id}-link`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-4">
          <h4 className="overline !text-cream/50">{t.footer.contact}</h4>
          <ul className="mt-6 space-y-4 text-sm text-cream/70">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-honey" />
              <span>{t.contact.address}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-honey" />
              <a href="tel:+66807773636" className="hover:text-honey" data-testid="footer-phone-link">
                {t.common.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-honey" />
              <a href="mailto:info@thecrestonhill.com" className="hover:text-honey" data-testid="footer-email-link">
                {t.common.email}
              </a>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-honey" />
              <span>{t.common.hours}</span>
            </li>
            <li className="flex gap-3">
              <Facebook className="mt-0.5 h-4 w-4 shrink-0 text-honey" />
              <a
                href="https://www.facebook.com/share/1CL4gweMe2/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-honey"
                data-testid="footer-facebook-link"
              >
                {t.legal.facebook}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="container-x flex flex-col gap-3 py-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-cream/40">
            <p data-testid="footer-legal">{t.footer.legal}</p>
            <Link to="/privacy" className="hover:text-honey" data-testid="footer-privacy-link">
              {t.legal.privacy}
            </Link>
            <Link to="/terms" className="hover:text-honey" data-testid="footer-terms-link">
              {t.legal.terms}
            </Link>
          </div>
          <p className="max-w-xl text-[11px] leading-relaxed text-cream/30">{t.footer.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
