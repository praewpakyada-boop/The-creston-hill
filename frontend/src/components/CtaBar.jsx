import { Link } from "react-router-dom";
import { Phone, CalendarCheck, FileText, MessageCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function CtaBar() {
  const { t } = useLanguage();

  const actions = [
    {
      key: "call",
      label: t.common.call,
      icon: Phone,
      href: "tel:+66807773636",
      testid: "cta-call-button",
    },
    {
      key: "line",
      label: t.common.line,
      icon: MessageCircle,
      href: "https://line.me/R/ti/p/@thecrestonhill",
      external: true,
      testid: "cta-line-button",
    },
    {
      key: "visit",
      label: t.common.bookVisit,
      short: t.common.bookVisitShort,
      icon: CalendarCheck,
      to: "/contact?intent=visit",
      testid: "cta-book-visit-button",
      primary: true,
    },
    {
      key: "info",
      label: t.common.requestInfo,
      short: t.common.requestInfoShort,
      icon: FileText,
      to: "/contact?intent=info",
      testid: "cta-request-info-button",
    },
  ];

  const itemClass = (a) =>
    `flex items-center justify-center gap-2 px-4 py-3 text-[11px] font-bold uppercase tracking-wider transition-colors duration-300 md:rounded-full md:px-6 md:py-3 md:text-xs md:normal-case md:tracking-normal ${
      a.primary ? "bg-ink text-cream md:hover:bg-sage" : "text-ink hover:text-gold"
    }`;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white/92 backdrop-blur-xl md:inset-x-auto md:bottom-6 md:left-1/2 md:-translate-x-1/2 md:rounded-full md:border md:border-ink/10 md:shadow-lift"
      data-testid="cta-bar"
    >
      <div className="grid grid-cols-4 divide-x divide-ink/8 md:flex md:divide-x-0 md:gap-1 md:p-1.5">
        {actions.map((a) => {
          const Icon = a.icon;
          const content = (
            <>
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate md:hidden">{a.short || a.label}</span>
              <span className="hidden truncate md:inline">{a.label}</span>
            </>
          );
          return a.to ? (
            <Link key={a.key} to={a.to} className={itemClass(a)} data-testid={a.testid}>
              {content}
            </Link>
          ) : (
            <a
              key={a.key}
              href={a.href}
              className={itemClass(a)}
              data-testid={a.testid}
              {...(a.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {content}
            </a>
          );
        })}
      </div>
    </div>
  );
}
