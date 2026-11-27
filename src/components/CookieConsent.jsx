import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronUp, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { useLanguage } from "@/context/LanguageContext";
import { useCookieConsent } from "@/context/CookieConsentContext";
import { EASE } from "@/components/motion";
import { lockScroll } from "@/lib/scroll";
import { createDefaultPreferences } from "@/utils/cookieConsent";

const OPTIONAL_KEYS = ["analytics", "preferences", "media"];

function PreferenceSwitch({ id, checked, onChange, label, enabledText, disabledText }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={`${label}: ${checked ? enabledText : disabledText}`}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center border transition-colors duration-200 ease-estate after:absolute after:-inset-2 after:content-[''] focus-visible:outline focus-visible:outline-1 focus-visible:outline-mushroom ${
        checked
          ? "border-mushroom bg-mushroom"
          : "border-walnut/25 bg-limestone/80 hover:border-walnut/45"
      }`}
      data-testid={`cookie-toggle-${id}`}
    >
      <span
        aria-hidden="true"
        className={`block h-5 w-5 bg-parchment transition-transform duration-200 ease-estate ${
          checked ? "translate-x-[22px]" : "translate-x-[3px]"
        }`}
      />
    </button>
  );
}

export default function CookieConsent() {
  const { lang, t, to } = useLanguage();
  const isThai = lang === "th";
  const c = t.cookies;
  const reduce = useReducedMotion();
  const {
    consent,
    bannerVisible,
    preferencesOpen,
    acceptAll,
    rejectNonEssential,
    savePreferences,
    openPreferences,
    closePreferences,
  } = useCookieConsent();

  const dialogRef = useRef(null);
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const [delayElapsed, setDelayElapsed] = useState(false);

  useEffect(() => {
    if (!bannerVisible) {
      setDelayElapsed(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setDelayElapsed(true), 3000);
    return () => window.clearTimeout(timer);
  }, [bannerVisible]);
  const [draft, setDraft] = useState(() => ({
    analytics: consent?.analytics ?? false,
    preferences: consent?.preferences ?? false,
    media: consent?.media ?? false,
  }));

  useEffect(() => {
    if (!preferencesOpen) return;
    const base = consent ?? createDefaultPreferences();
    setDraft({
      analytics: Boolean(base.analytics),
      preferences: Boolean(base.preferences),
      media: Boolean(base.media),
    });
  }, [preferencesOpen, consent]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    if (preferencesOpen) {
      lockScroll(true);
      if (!dialog.open) dialog.showModal();
    } else {
      if (dialog.open) dialog.close();
      lockScroll(false);
    }

    return () => {
      lockScroll(false);
    };
  }, [preferencesOpen]);

  // Fallback for browsers without native <dialog closedby="any"> light-dismiss support (e.g. Safari).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || typeof HTMLDialogElement === "undefined" || "closedBy" in HTMLDialogElement.prototype) {
      return undefined;
    }

    const handleBackdropClick = (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const isDialogContent =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!isDialogContent) {
        dialog.close();
      }
    };

    dialog.addEventListener("click", handleBackdropClick);
    return () => dialog.removeEventListener("click", handleBackdropClick);
  }, []);

  const handleAcceptAll = () => {
    acceptAll();
    toast.success(c.savedToast);
  };

  const handleRejectAll = () => {
    rejectNonEssential();
    toast.success(c.savedToast);
  };

  const handleSaveCustom = () => {
    savePreferences(draft);
    toast.success(c.savedToast);
  };

  return (
    <>
      <AnimatePresence>
        {bannerVisible && delayElapsed && (
          <motion.aside
            key="cookie-consent-banner"
            role="region"
            aria-label={c.eyebrow}
            aria-describedby="cookie-banner-summary"
            data-testid="cookie-consent-banner"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16, transition: { duration: 0.25, ease: EASE } }}
            transition={{ duration: 0.45, ease: EASE }}
            className="fixed inset-x-0 bottom-0 z-[65] border-t border-parchment/15 bg-espresso/96 text-parchment shadow-[0_-12px_36px_-14px_rgba(74,59,52,0.35)] backdrop-blur-md"
          >
            <div className="mx-auto max-w-[1360px] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] pt-4 sm:px-8 sm:py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="eyebrow !text-creston-ivory/90">{c.eyebrow}</p>
                <Link
                  to={to("/privacy")}
                  className={`text-parchment/75 underline decoration-parchment/30 underline-offset-4 transition-colors hover:text-parchment ${
                    isThai ? "text-[12.5px] tracking-normal" : "text-[11px] uppercase tracking-[0.18em]"
                  }`}
                  data-testid="cookie-banner-privacy-link"
                >
                  {c.detailsLink}
                </Link>
              </div>

              <h2 className="mt-2 font-display text-[22px] font-light leading-snug text-parchment sm:text-[24px]">
                {c.title}
              </h2>

              <p
                id="cookie-banner-summary"
                className="mt-2 text-[13.5px] leading-relaxed text-parchment/82 sm:text-[14px]"
              >
                {c.summary}
              </p>

              {/* Expandable quick details disclosure */}
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setDetailsExpanded((v) => !v)}
                  aria-expanded={detailsExpanded}
                  aria-controls="cookie-banner-details"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-creston-ivory transition-colors hover:text-parchment"
                  data-testid="cookie-banner-details-toggle"
                >
                  <span>{detailsExpanded ? c.hideDetails : c.moreDetails}</span>
                  {detailsExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>

                {detailsExpanded && (
                  <div
                    id="cookie-banner-details"
                    data-testid="cookie-banner-details-panel"
                    className="mt-2.5 border-t border-parchment/15 pt-3 text-[12.5px] leading-relaxed text-parchment/78"
                  >
                    <p>{c.detailsSummary}</p>
                    <dl className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      <div>
                        <dt className="font-medium text-parchment">{c.categories.essential.title}</dt>
                        <dd className="text-parchment/65">{c.alwaysActive}</dd>
                      </div>
                      <div>
                        <dt className="font-medium text-parchment">{c.categories.analytics.title}</dt>
                        <dd className="text-parchment/65">{c.disabledLabel}</dd>
                      </div>
                      <div>
                        <dt className="font-medium text-parchment">{c.categories.preferences.title}</dt>
                        <dd className="text-parchment/65">{c.disabledLabel}</dd>
                      </div>
                      <div>
                        <dt className="font-medium text-parchment">{c.categories.media.title}</dt>
                        <dd className="text-parchment/65">{c.disabledLabel}</dd>
                      </div>
                    </dl>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:mt-5 sm:gap-3">
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="inline-flex min-h-[44px] items-center justify-center border border-parchment bg-parchment px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-espresso transition-colors duration-200 ease-estate hover:border-creston-ivory hover:bg-creston-ivory whitespace-nowrap shrink-0"
                  data-testid="cookie-accept-all"
                >
                  {c.acceptAll}
                </button>

                <button
                  type="button"
                  onClick={handleRejectAll}
                  className="inline-flex min-h-[44px] items-center justify-center border border-parchment/35 px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-parchment transition-colors duration-200 ease-estate hover:border-parchment hover:bg-parchment/10 whitespace-nowrap shrink-0"
                  data-testid="cookie-reject-non-essential"
                >
                  {c.rejectAll}
                </button>

                <button
                  type="button"
                  onClick={openPreferences}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 px-2 text-[11px] font-medium uppercase tracking-[0.2em] text-creston-ivory transition-colors duration-200 ease-estate hover:text-parchment whitespace-nowrap shrink-0"
                  data-testid="cookie-manage-preferences"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" strokeWidth={1.4} aria-hidden="true" />
                  <span>{c.manage}</span>
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Accessible Preferences Dialog with declarative closedby="any" + JS fallback */}
      <dialog
        ref={dialogRef}
        id="cookie-preferences-dialog"
        closedby="any"
        aria-labelledby="cookie-preferences-title"
        aria-describedby="cookie-preferences-lead"
        onClose={closePreferences}
        className="estate-dialog w-[min(94vw,42rem)] text-left text-walnut"
        data-testid="cookie-preferences-dialog"
      >
        <div className="flex max-h-[min(86dvh,760px)] flex-col overflow-hidden border border-walnut/15 bg-parchment shadow-[0_24px_64px_-20px_rgba(53,23,18,0.45)]">
          {/* Header */}
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-walnut/12 px-6 py-5 sm:px-8">
            <div>
              <p className="eyebrow">{c.modalEyebrow}</p>
              <h2 id="cookie-preferences-title" className="display-md mt-1.5 text-walnut">
                {c.modalTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={closePreferences}
              aria-label={t.common.close}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-walnut/15 text-walnut transition-colors hover:border-walnut hover:bg-walnut hover:text-parchment"
              data-testid="cookie-preferences-close"
            >
              <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5 sm:px-8">
            <p id="cookie-preferences-lead" className="text-[14px] leading-relaxed text-walnut-soft">
              {c.modalLead}
            </p>

            <div className="mt-5 divide-y divide-walnut/12 border-y border-walnut/12">
              {/* Strictly necessary (always on) */}
              <div className="flex items-start justify-between gap-5 py-4" data-testid="cookie-category-essential">
                <div className="min-w-0">
                  <h3 className="font-display text-[20px] font-light text-walnut">
                    {c.categories.essential.title}
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-walnut-soft">
                    {c.categories.essential.desc}
                  </p>
                </div>
                <span className="shrink-0 pt-1 text-[11px] font-medium uppercase tracking-[0.2em] text-mushroom">
                  {c.alwaysActive}
                </span>
              </div>

              {/* Optional toggleable categories */}
              {OPTIONAL_KEYS.map((key) => {
                const item = c.categories[key];
                const isChecked = Boolean(draft[key]);
                return (
                  <div
                    key={key}
                    className="flex items-start justify-between gap-5 py-4"
                    data-testid={`cookie-category-${key}`}
                  >
                    <div className="min-w-0">
                      <label htmlFor={key} className="block cursor-pointer font-display text-[20px] font-light text-walnut">
                        {item.title}
                      </label>
                      <p className="mt-1 text-[13px] leading-relaxed text-walnut-soft">
                        {item.desc}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5 pt-1">
                      <PreferenceSwitch
                        id={key}
                        checked={isChecked}
                        onChange={(nextVal) =>
                          setDraft((prev) => ({ ...prev, [key]: nextVal }))
                        }
                        label={item.title}
                        enabledText={c.enabledLabel}
                        disabledText={c.disabledLabel}
                      />
                      <span className="text-[10.5px] uppercase tracking-[0.16em] text-walnut-muted">
                        {isChecked ? c.enabledLabel : c.disabledLabel}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between gap-4 text-xs text-walnut-muted">
              <Link
                to={to("/privacy")}
                onClick={closePreferences}
                className="link-line"
                data-testid="cookie-modal-privacy-link"
              >
                {c.detailsLink}
              </Link>
            </div>
          </div>

          {/* Sticky Footer actions */}
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5 border-t border-walnut/12 bg-ivory/80 px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:gap-3 sm:px-8 sm:py-4">
            <button
              type="button"
              onClick={handleRejectAll}
              className="btn-line !min-h-[44px] !px-5 whitespace-nowrap shrink-0"
              data-testid="cookie-modal-reject"
            >
              {c.rejectAll}
            </button>
            <button
              type="button"
              onClick={handleSaveCustom}
              className="btn-line !min-h-[44px] !border-mushroom !px-5 !text-mushroom hover:!bg-mushroom hover:!text-parchment whitespace-nowrap shrink-0"
              data-testid="cookie-modal-save"
            >
              {c.savePreferences}
            </button>
            <button
              type="button"
              onClick={handleAcceptAll}
              className="btn-solid !min-h-[44px] !px-5 whitespace-nowrap shrink-0"
              data-testid="cookie-modal-accept"
            >
              {c.acceptAll}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
