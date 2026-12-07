import { useCallback, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { EASE } from "@/components/motion";
import { lockScroll } from "@/lib/scroll";
import { formatSlideCounter, nextSlideIndex, prevSlideIndex, wrapIndex } from "@/utils/lightbox";

export default function LightboxGallery({ images, activeIndex, onChangeIndex, onClose }) {
  const { lang, t } = useLanguage();
  const isThai = lang === "th";
  const lb = t.lightbox;
  const reduce = useReducedMotion();
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const touchStartX = useRef(null);
  const isOpen = activeIndex !== null && activeIndex >= 0 && images.length > 0;
  const safeIndex = isOpen ? wrapIndex(activeIndex, images.length) : 0;
  const activeImage = images[safeIndex] ?? null;

  const goPrev = useCallback(() => {
    if (images.length <= 1) return;
    onChangeIndex(prevSlideIndex(safeIndex, images.length));
  }, [images.length, onChangeIndex, safeIndex]);

  const goNext = useCallback(() => {
    if (images.length <= 1) return;
    onChangeIndex(nextSlideIndex(safeIndex, images.length));
  }, [images.length, onChangeIndex, safeIndex]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    if (isOpen) {
      lockScroll(true);
      if (!dialog.open) dialog.showModal();
      window.requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });
    } else {
      if (dialog.open) dialog.close();
      lockScroll(false);
    }

    return () => {
      lockScroll(false);
    };
  }, [isOpen]);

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

  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      } else if (event.key === "Home") {
        event.preventDefault();
        onChangeIndex(0);
      } else if (event.key === "End") {
        event.preventDefault();
        onChangeIndex(images.length - 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, goNext, goPrev, onChangeIndex, images.length]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.changedTouches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 48) return;
    if (delta < 0) goNext();
    else goPrev();
  };

  return (
    <dialog
      ref={dialogRef}
      id="lifestyle-lightbox-dialog"
      closedby="any"
      aria-labelledby="lightbox-caption"
      aria-modal="true"
      onClose={onClose}
      className="estate-dialog estate-dialog-fullscreen text-[#4A3B34]"
      data-testid="lightbox-dialog"
    >
      {activeImage && (
        <div
          className="relative flex h-full w-full flex-col justify-between bg-[#F7F2EA]"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          {/* Top editorial bar */}
          <div className="container-x z-10 flex shrink-0 items-center justify-between gap-4 border-b border-[#D8D0C5] pb-4 pt-[max(1rem,env(safe-area-inset-top))] sm:pb-6 sm:pt-[max(1.5rem,env(safe-area-inset-top))]">
            <div className="flex min-w-0 items-center gap-4">
              <span
                className="font-editorial-sans text-[11px] font-medium tabular-nums tracking-[0.24em] text-[#4A3B34]"
                data-testid="lightbox-counter"
              >
                {formatSlideCounter(safeIndex, images.length)}
              </span>
              <span aria-hidden="true" className="hidden h-3.5 w-px bg-[#D8D0C5] sm:block" />
              <p
                className={`hidden truncate font-editorial-sans text-[10.5px] font-medium text-[#625D58] sm:block ${
                  isThai ? "text-[12px] tracking-normal" : "uppercase tracking-[0.28em]"
                }`}
              >
                {lb.eyebrow}
              </p>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label={lb.close}
              className={`inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-2.5 border border-[#D8D0C5] bg-[#F7F2EA] px-3.5 font-medium text-[#4A3B34] transition-colors duration-200 ease-estate hover:border-[#4A3B34] hover:bg-[#4A3B34] hover:text-[#F7F2EA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A3B34] sm:px-4 ${
                isThai ? "text-[12.5px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.22em]"
              }`}
              data-testid="lightbox-close"
            >
              <span className="hidden sm:inline">{t.common.close}</span>
              <X className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          {/* Center image stage */}
          <div
            className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center px-4 py-4 sm:px-16 sm:py-6 lg:px-24"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={(e) => {
              if (e.target === e.currentTarget) onClose();
            }}
          >
            {images.length > 1 && (
              <button
                type="button"
                onClick={goPrev}
                aria-label={lb.previous}
                className="absolute left-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center border border-[#D8D0C5] bg-[#F7F2EA] text-[#4A3B34] transition-colors duration-200 ease-estate hover:border-[#4A3B34] hover:bg-[#4A3B34] hover:text-[#F7F2EA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A3B34] sm:left-6 sm:h-12 sm:w-12"
                data-testid="lightbox-prev"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.4} aria-hidden="true" />
              </button>
            )}

            <figure className="flex max-h-full max-w-full flex-col items-center justify-center border border-[#D8D0C5] bg-[#EFE7DC] p-2">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeImage.src}
                  src={activeImage.src}
                  alt={activeImage.cap}
                  referrerPolicy="no-referrer"
                  initial={reduce ? false : { opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
                  transition={{ duration: reduce ? 0.01 : 0.28, ease: EASE }}
                  className="max-h-[60dvh] w-auto max-w-full object-contain sm:max-h-[66dvh]"
                  data-testid="lightbox-image"
                />
              </AnimatePresence>
            </figure>

            {images.length > 1 && (
              <button
                type="button"
                onClick={goNext}
                aria-label={lb.next}
                className="absolute right-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center border border-[#D8D0C5] bg-[#F7F2EA] text-[#4A3B34] transition-colors duration-200 ease-estate hover:border-[#4A3B34] hover:bg-[#4A3B34] hover:text-[#F7F2EA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A3B34] sm:right-6 sm:h-12 sm:w-12"
                data-testid="lightbox-next"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.4} aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Bottom caption and thumbnail strip */}
          <div className="container-x z-10 shrink-0 border-t border-[#D8D0C5] bg-[#EFE7DC]/55 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:py-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <p
                  id="lightbox-caption"
                  aria-live="polite"
                  className="font-display text-lg font-light leading-snug text-[#4A3B34] sm:text-xl"
                  data-testid="lightbox-caption"
                >
                  {activeImage.cap}
                </p>
                <p
                  className={`mt-1 hidden text-[#625D58] md:block ${
                    isThai ? "text-[12px] tracking-normal" : "text-[11px] uppercase tracking-[0.2em]"
                  }`}
                >
                  {lb.hint}
                </p>
              </div>

              {images.length > 1 && (
                <nav
                  aria-label={lb.thumbnailsLabel}
                  className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0"
                  data-testid="lightbox-thumbnails"
                >
                  {images.map((item, idx) => {
                    const active = idx === safeIndex;
                    return (
                      <button
                        key={item.src}
                        type="button"
                        onClick={() => onChangeIndex(idx)}
                        aria-label={`${lb.counterLabel} ${idx + 1} ${lb.of} ${images.length}: ${item.cap}`}
                        aria-current={active ? "true" : undefined}
                        className={`relative h-12 w-16 shrink-0 cursor-pointer overflow-hidden border transition-all duration-200 ease-estate focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34] ${
                          active
                            ? "border-[#4A3B34] opacity-100 ring-1 ring-[#C4AD8A]"
                            : "border-[#D8D0C5] opacity-60 hover:border-[#81736A] hover:opacity-95"
                        }`}
                        data-testid={`lightbox-thumb-${idx}`}
                      >
                        <img
                          src={item.src}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </nav>
              )}
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
