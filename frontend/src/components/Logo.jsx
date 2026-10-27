// Official artwork per the Logo System: deep espresso (#351712) on light grounds,
// warm parchment (#F7F3E8) reversed on dark. Artwork is never redrawn or retyped.
const BRAND = "/assets/brand";

// Mountain mark: secondary identifier only (favicon, avatars, small details).
export function LogoMark({ className = "h-9 w-auto", dark = false }) {
  return (
    <img
      src={`${BRAND}/logo-mark-${dark ? "parchment" : "espresso"}.png`}
      alt=""
      aria-hidden="true"
      className={className}
    />
  );
}

// Primary stacked signature: hero, closing and brochure-style placements.
export function PrimaryLogo({ className = "h-28 w-auto", dark = false }) {
  return (
    <img
      src={`${BRAND}/logo-primary-${dark ? "parchment" : "espresso"}.png`}
      alt="The Creston Hill"
      className={className}
      data-testid="brand-logo-primary"
    />
  );
}

// Secondary signature (mark | THE CRESTON HILL) for wide, short areas such as navigation.
export function FullLogo({ className = "h-[14px] w-auto md:h-4", dark = false }) {
  return (
    <img
      src={`${BRAND}/logo-signature-${dark ? "parchment" : "espresso"}.png`}
      alt="The Creston Hill"
      className={className}
      data-testid="brand-logo"
    />
  );
}
