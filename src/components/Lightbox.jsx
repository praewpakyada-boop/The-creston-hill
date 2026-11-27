import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { lockScroll } from "@/lib/scroll";

export default function Lightbox({ image, onClose }) {
  const { lang } = useLanguage();
  const isThai = lang === "th";
  const dialogRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (image) {
      lockScroll(true);
      if (!dialog.open) dialog.showModal();
    } else {
      if (dialog.open) dialog.close();
      lockScroll(false);
    }

    return () => {
      lockScroll(false);
    };
  }, [image]);

  // Fallback for browsers without native `closedby="any"` light-dismiss support.
  const handleBackdropClick = (e) => {
    const dialog = dialogRef.current;
    const box = contentRef.current?.getBoundingClientRect();
    if (!dialog || e.target !== dialog || !box) return;
    const outside =
      e.clientX < box.left ||
      e.clientX > box.right ||
      e.clientY < box.top ||
      e.clientY > box.bottom;
    if (outside) dialog.close();
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-label={image?.caption || (isThai ? "ตัวอย่างภาพขนาดเต็ม" : "Image preview")}
      onClose={onClose}
      onClick={handleBackdropClick}
      className="estate-dialog text-porcelain"
      data-testid="lightbox"
    >
      {image && (
        <div ref={contentRef} className="relative flex flex-col items-center p-2 sm:p-4">
          <form method="dialog" className="mb-3 self-end">
            <button
              type="submit"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-porcelain/25 bg-espresso/85 text-porcelain transition-colors duration-[350ms] ease-estate hover:border-champagne hover:text-champagne"
              aria-label={isThai ? "ปิด" : "Close"}
              data-testid="lightbox-close-button"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>
          <figure className="max-h-full">
            <img
              src={image.src}
              alt={image.caption || ""}
              loading="lazy"
              decoding="async"
              className="max-h-[78dvh] w-auto max-w-full bg-canvas object-contain"
            />
            {image.caption && (
              <figcaption
                className={`mt-4 text-center text-[12.5px] text-porcelain/85 ${
                  isThai ? "tracking-normal" : "uppercase tracking-[0.18em]"
                }`}
              >
                {image.caption}
              </figcaption>
            )}
          </figure>
        </div>
      )}
    </dialog>
  );
}
