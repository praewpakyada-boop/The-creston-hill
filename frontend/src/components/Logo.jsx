export function LogoMark({ className = "h-9 w-auto", stroke = "currentColor" }) {
  return (
    <svg viewBox="0 0 72 56" fill="none" className={className} aria-hidden="true">
      <circle cx="52" cy="14" r="5.5" stroke={stroke} strokeWidth="1.6" />
      <path
        d="M6 46 L26 16 L38 34 L46 24 L66 46"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 46 L33 27 L48 46"
        stroke={stroke}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.55"
      />
      <path d="M6 51 H66" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" opacity="0.4" />
    </svg>
  );
}

export function FullLogo({ className = "", dark = false }) {
  return (
    <div className={`flex items-center gap-3 ${className}`} data-testid="brand-logo">
      <LogoMark className={`h-9 w-auto ${dark ? "text-cream" : "text-ink"}`} />
      <div className="hidden leading-none sm:block">
        <span className={`block font-display text-lg md:text-xl font-medium tracking-[0.08em] ${dark ? "text-cream" : "text-ink"}`}>
          THE CRESTON HILL
        </span>
        <span className={`mt-1 block text-[9px] font-semibold uppercase tracking-[0.42em] ${dark ? "text-cream/60" : "text-sage"}`}>
          Khao Yai · Mu Si
        </span>
      </div>
    </div>
  );
}
