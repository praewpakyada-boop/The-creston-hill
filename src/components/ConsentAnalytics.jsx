import { Analytics } from "@vercel/analytics/react";
import { useCookieConsent } from "@/context/CookieConsentContext";

export default function ConsentAnalytics() {
  const { consent, filterAnalyticsEvent } = useCookieConsent();

  if (consent?.analytics !== true) return null;

  return <Analytics beforeSend={filterAnalyticsEvent} />;
}
