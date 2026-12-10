import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { enter, fade, leave, modalSpring, rest } from "./motion";

export default function ImagePreview({ src, title, onClose }: { src: string; title?: string; onClose: () => void }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[400] flex items-center justify-center p-5 max-sm:p-3"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={fade}
      onClick={onClose}
    >
      <motion.div
        className="absolute inset-0 bg-slate-900/50"
        initial={{ backdropFilter: "blur(0px)", WebkitBackdropFilter: "blur(0px)" }}
        animate={{ backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}
        exit={{ backdropFilter: "blur(0px)", WebkitBackdropFilter: "blur(0px)" }}
        transition={fade}
      />
      <motion.div
        className="relative z-[1] flex w-[min(960px,100%)] max-h-[min(90vh,900px)] flex-col overflow-hidden rounded-xl bg-[#f7f8fc] shadow-[0_28px_80px_rgba(15,23,42,0.28)]"
        initial={enter}
        animate={rest}
        exit={leave}
        transition={modalSpring}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex h-12 shrink-0 items-center gap-3 border-b border-[rgb(120_145_200_/_0.16)] px-4">
          <div className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">{title || "Preview"}</div>
          <button
            type="button"
            aria-label="Close"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-black/5 hover:text-foreground"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>
        <div className="relative flex min-h-0 flex-1 items-center justify-center bg-[var(--modal-soft-bg)] p-4 max-sm:p-3">
          {!ready && <div className="absolute h-7 w-7 animate-spin rounded-full border-2 border-[rgb(120_145_200_/_0.25)] border-t-[#1878f1]" />}
          <img
            src={src}
            alt=""
            className={"max-h-[min(78vh,780px)] max-w-full rounded-lg object-contain transition-opacity duration-150 " + (ready ? "opacity-100" : "opacity-0")}
            onLoad={() => setReady(true)}
          />
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
