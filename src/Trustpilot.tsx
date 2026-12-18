import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { api } from "./api";
import { modalSpring, pageTransition } from "./motion";
import "./Trustpilot.css";

const url = "https://www.trustpilot.com/review/binwoken.sh";
const starPath =
  "M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z";
const starSpring = { type: "spring" as const, stiffness: 640, damping: 36, mass: 0.45 };

export default function Trustpilot() {
  const [score, setScore] = useState(0);
  const [reviews, setReviews] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const fill = hovered ?? score;

  useEffect(() => {
    api.trustpilot().then((row) => {
      setScore(row.score);
      setReviews(row.reviews);
    });
  }, []);

  return (
    <div className="mt-auto px-3 pb-4">
      <motion.div
        className="trustpilot-card"
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={modalSpring}
      >
        <a className="trustpilot-logo" href={url} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" className="trustpilot-logo-mark" aria-hidden="true">
            <path d={starPath} />
          </svg>
          <span className="trustpilot-logo-text">Trustpilot</span>
        </a>
        <div className="trustpilot-rating" onMouseLeave={() => setHovered(null)}>
          {[1, 2, 3, 4, 5].map((star) => {
            const amount = Math.min(1, Math.max(0, fill - (star - 1)));
            const lit = amount > 0;
            const half = star - 0.5;
            return (
              <motion.span
                key={star}
                className="trustpilot-star"
                animate={{ scale: lit ? 1.08 : 1 }}
                whileTap={{ scale: 0.88 }}
                transition={starSpring}
              >
                <label className="trustpilot-half trustpilot-half-start" onMouseEnter={() => setHovered(half)}>
                  <input
                    type="radio"
                    name="trustpilot-star"
                    value={half}
                    onChange={() => {
                      window.open("https://www.trustpilot.com/evaluate/binwoken.sh", "_blank", "noopener,noreferrer");
                    }}
                  />
                </label>
                <label className="trustpilot-half trustpilot-half-end" onMouseEnter={() => setHovered(star)}>
                  <input
                    type="radio"
                    name="trustpilot-star"
                    value={star}
                    onChange={() => {
                      window.open("https://www.trustpilot.com/evaluate/binwoken.sh", "_blank", "noopener,noreferrer");
                    }}
                  />
                </label>
                <svg className="trustpilot-star-svg" viewBox="0 0 24 24" aria-hidden="true">
                  <path d={starPath} />
                </svg>
                <motion.svg
                  className="trustpilot-star-svg trustpilot-star-on"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  initial={false}
                  animate={{ clipPath: `inset(0 ${Math.round((1 - amount) * 100)}% 0 0)` }}
                  transition={pageTransition}
                >
                  <path d={starPath} />
                </motion.svg>
              </motion.span>
            );
          })}
        </div>
        <a className="trustpilot-summary" href={url} target="_blank" rel="noopener noreferrer">
          TrustScore <strong>{score.toFixed(1)}</strong>
          <span className="trustpilot-dot">|</span>
          <span className="trustpilot-reviews">
            <strong>{reviews}</strong> reviews
          </span>
        </a>
      </motion.div>
    </div>
  );
}
