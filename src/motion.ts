export const cardSpring = { type: "spring" as const, stiffness: 320, damping: 26, mass: 0.7 };

export const enter = { opacity: 0, y: 14, scale: 0.98 };
export const rest = { opacity: 1, y: 0, scale: 1 };
export const leave = { opacity: 0, scale: 0.96 };

export const pageTransition = { duration: 0.2, ease: [0.22, 1, 0.36, 1] as const };
export const fade = { duration: 0.16 };

export const modalSpring = cardSpring;

export function stagger(index: number) {
  return { ...cardSpring, delay: Math.min(index, 12) * 0.03 };
}
