import type Lenis from "lenis";

export const motion = {
  stage: 0,
  local: 0,
  phase: 0,
  filmBottom: 0,
  x: 0,
  y: 0,
  blend: 0,
  inspecting: false,
  packageAngle: -.28,
  brewAngle: 0,
  lenis: null as Lenis | null,
};

const subscribers = new Set<() => void>();

export function publishMotion() {
  subscribers.forEach(listener => listener());
}

export function subscribeMotion(listener: () => void) {
  subscribers.add(listener);
  return () => { subscribers.delete(listener); };
}

export const unit = (value: number) => Math.min(1, Math.max(0, value));

export function smooth(start: number, end: number, value: number) {
  const t = unit((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

export function moveTo(position: number | HTMLElement) {
  if (motion.lenis) {
    motion.lenis.scrollTo(position, { force: true, duration: 1.05 });
    return;
  }
  const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
  if (typeof position === "number") window.scrollTo({ top: position, behavior });
  else position.scrollIntoView({ behavior });
}
