import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect } from "react";

export default function Lightbox({ image, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <AnimatePresence>
      {image && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/85 p-4 backdrop-blur-sm md:p-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          data-testid="lightbox"
        >
          <button
            onClick={onClose}
            className="absolute right-5 top-5 rounded-full bg-cream/10 p-3 text-cream transition-colors hover:bg-cream/25"
            aria-label="Close"
            data-testid="lightbox-close-button"
          >
            <X className="h-5 w-5" />
          </button>
          <motion.figure
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="max-h-full"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={image.src}
              alt={image.caption || ""}
              className="max-h-[78vh] w-auto max-w-full rounded-lg object-contain shadow-lift"
            />
            {image.caption && (
              <figcaption className="mt-4 text-center text-xs uppercase tracking-[0.22em] text-cream/70">
                {image.caption}
              </figcaption>
            )}
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
