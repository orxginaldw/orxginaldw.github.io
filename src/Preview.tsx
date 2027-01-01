import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { enter, fade, leave, modalSpring, rest } from "./motion";

export default function Preview({ src, title, onClose }: { src: string; title?: string; onClose: () => void }) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopImmediatePropagation();
      onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey, true);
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
      <div className="absolute inset-0 bg-slate-900/50" />
      <motion.div
        className="relative z-[1] flex w-[min(960px,100%)] max-h-[min(90vh,900px)] flex-col overflow-hidden rounded-xl border border-[var(--glass-border)] bg-[#f7f8fc] shadow-[var(--shadow)]"
        initial={enter}
        animate={rest}
        exit={leave}
        transition={modalSpring}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex h-12 shrink-0 items-center gap-3 border-b border-[rgb(120_145_200_/_0.16)] px-4">
          <div className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">{title}</div>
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
          {!loaded && <div className="absolute h-7 w-7 animate-spin rounded-full border-2 border-[rgb(120_145_200_/_0.25)] border-t-[#1878f1]" />}
          <img
            src={src}
            alt=""
            className={"max-h-[min(78vh,780px)] max-w-full rounded-lg object-contain transition-opacity duration-150 " + (loaded ? "opacity-100" : "opacity-0")}
            onLoad={() => setLoaded(true)}
          />
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
