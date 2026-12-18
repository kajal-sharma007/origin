import { smooth, unit } from "@/lib/motion";

export function samplePour(position: number) {
  const p = unit(position);
  const feed = smooth(.275, .353, p);
  const stop = smooth(.58, .717, p);
  const volume = .17 * smooth(.322, .417, p) + .63 * smooth(.365, .63, p) + .20 * smooth(.56, .725, p);
  return {
    feed, stop, volume,
    force: smooth(.327, .382, p) * (1 - smooth(.578, .721, p)),
    aftershock: smooth(.329, .422, p) * (1 - smooth(.655, .83, p)),
    steam: smooth(.37, .76, p) * (.73 + .19 * smooth(.73, .98, p)),
  };
}
