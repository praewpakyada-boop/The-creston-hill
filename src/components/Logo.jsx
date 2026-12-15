// Official vector artwork per the Logo System: deep espresso (#351712) on light grounds,
// warm parchment (#F7F3E8) reversed on dark. Artwork is never redrawn or retyped.
import logoMarkEspresso from "@/assets/brand/logo-mark-espresso.svg";
import logoMarkParchment from "@/assets/brand/logo-mark-parchment.svg";
import logoPrimaryEspresso from "@/assets/brand/logo-primary-espresso.svg";
import logoPrimaryParchment from "@/assets/brand/logo-primary-parchment.svg";
import logoSignatureEspresso from "@/assets/brand/logo-signature-espresso.png";
import logoSignatureParchment from "@/assets/brand/logo-signature-parchment.png";

// Mountain mark: secondary identifier only (favicon, avatars, small details).
export function LogoMark({ className = "h-9 w-auto", dark = false }) {
  return (
    <img
      src={dark ? logoMarkParchment : logoMarkEspresso}
      alt=""
      aria-hidden="true"
      width={119}
      height={28}
      loading="eager"
      decoding="async"
      className={className}
    />
  );
}

// Primary stacked signature: header, footer, hero, closing and brochure-style placements.
export function PrimaryLogo({ className = "h-28 w-auto", dark = false }) {
  return (
    <img
      src={dark ? logoPrimaryParchment : logoPrimaryEspresso}
      alt="The Creston Hill"
      width={183}
      height={125}
      loading="eager"
      fetchPriority="high"
      decoding="async"
      className={className}
      data-testid="brand-logo-primary"
    />
  );
}

// Secondary signature (mark | THE CRESTON HILL) for wide, short areas such as navigation.
export function FullLogo({ className = "h-[14px] w-auto md:h-4", dark = false }) {
  return (
    <img
      src={dark ? logoSignatureParchment : logoSignatureEspresso}
      alt="The Creston Hill"
      width={1688}
      height={120}
      loading="eager"
      decoding="async"
      className={className}
      data-testid="brand-logo"
    />
  );
}
