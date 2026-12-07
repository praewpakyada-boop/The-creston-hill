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
      className="estate-dialog text-[#4A3B34]"
      data-testid="lightbox"
    >
      {image && (
        <div ref={contentRef} className="relative flex flex-col items-center border border-[#D8D0C5] bg-[#F7F2EA] p-4 sm:p-6">
          <form method="dialog" className="mb-3 self-end">
            <button
              type="submit"
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border border-[#D8D0C5] bg-[#F7F2EA] text-[#4A3B34] transition-colors duration-[350ms] ease-estate hover:border-[#4A3B34] hover:bg-[#4A3B34] hover:text-[#F7F2EA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34]"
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
              className="max-h-[76dvh] w-auto max-w-full border border-[#D8D0C5] bg-[#EFE7DC] object-contain"
            />
            {image.caption && (
              <figcaption
                className={`mt-4 text-center text-[12.5px] text-[#625D58] ${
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
