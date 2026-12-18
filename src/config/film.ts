export const plates = {
  opening: { file: "/film/opening.webp", aspect: 1.5, framing: .72, depth: .7, grade: .95 },
  field: { file: "/film/terraces.webp", aspect: 1.5, framing: .58, depth: .31, grade: .90 },
  cherry: { file: "/film/cherry.webp", aspect: 1.5, framing: .70, depth: .79, grade: .95 },
  branch: { file: "/film/harvest-branch.webp", aspect: 16 / 9, framing: .54, depth: 0, grade: 1 },
  picking: { file: "/film/hand-picked.webp", aspect: 16 / 9, framing: .43, depth: 0, grade: 1 },
  seed: { file: "/film/seed.webp", aspect: 1.5, framing: .68, depth: .58, grade: .95 },
  roast: { file: "/film/roast.webp", aspect: 1.5, framing: .32, depth: -.88, grade: .97 },
  cooling: { file: "/film/cooling-tray.webp", aspect: 16 / 9, framing: .47, depth: 0, grade: .94 },
  hopper: { file: "/film/beans-into-grinder.webp", aspect: 16 / 9, framing: .43, depth: 0, grade: 1 },
  grounds: { file: "/film/grounds-in-basket.webp", aspect: 16 / 9, framing: .49, depth: 0, grade: 1 },
  tamp: { file: "/film/tamp-and-level.webp", aspect: 16 / 9, framing: .55, depth: 0, grade: .94 },
  table: { file: "/images/walnut-set.webp", aspect: 1.5, framing: .65, depth: .51, grade: .96 },
  finish: { file: "/film/ivory-finish.webp", aspect: 1.5, framing: .69, depth: .51, grade: .97 },
} as const;

export type PlateId = keyof typeof plates;

// Each point spends this many seconds reaching its chapter position from the preceding point.
export const journeyPlayback = [
  ["top", .29, 1.3],
  ["origin", .32, 2.2], ["origin", .74, 3.0],
  ["harvest", .23, 1.4], ["harvest", .71, 5.8],
  ["roast", .24, 1.45], ["roast", .67, 3.65], ["roast", .89, 2.3],
  ["grind", .20, 1.45], ["grind", .79, 5.5],
  ["brew", .23, 1.55], ["brew", .755, 6.1], ["brew", .755, 1.1],
] as const;

export const filmClips: Partial<Record<PlateId, { src: string; start: number; end: number }>> = {
  branch: { src: "/film/harvest-branch.mp4", start: 2.235, end: 2.38 },
  picking: { src: "/film/hand-picked.mp4", start: 2.38, end: 2.65 },
  cooling: { src: "/film/cooling-tray.mp4", start: 3.64, end: 3.97 },
  hopper: { src: "/film/beans-into-grinder.mp4", start: 4.14, end: 4.405 },
  grounds: { src: "/film/grounds-in-basket.mp4", start: 4.405, end: 4.67 },
  tamp: { src: "/film/tamp-and-level.mp4", start: 4.67, end: 4.96 },
};

type Cue = { at: number; plate: PlateId; transition: number };

// The transition belongs to the incoming shot. 1 is foliage, 2 is heat, 3 dips through shadow, and 4 cuts directly.
const cues: readonly Cue[] = [
  { at: 0, plate: "opening", transition: 0 },
  { at: .70, plate: "opening", transition: 0 },
  { at: 1.20, plate: "field", transition: 1 },
  { at: 1.40, plate: "field", transition: 0 },
  { at: 1.56, plate: "cherry", transition: 1 },
  { at: 2.15, plate: "cherry", transition: 0 },
  { at: 2.21, plate: "branch", transition: 3 },
  { at: 2.35, plate: "branch", transition: 0 },
  { at: 2.41, plate: "picking", transition: 4 },
  { at: 2.60, plate: "picking", transition: 0 },
  { at: 2.70, plate: "seed", transition: 4 },
  { at: 3.05, plate: "seed", transition: 0 },
  { at: 3.23, plate: "roast", transition: 2 },
  { at: 3.61, plate: "roast", transition: 0 },
  { at: 3.67, plate: "cooling", transition: 3 },
  { at: 4.04, plate: "cooling", transition: 0 },
  { at: 4.16, plate: "hopper", transition: 4 },
  { at: 4.36, plate: "hopper", transition: 0 },
  { at: 4.45, plate: "grounds", transition: 4 },
  { at: 4.64, plate: "grounds", transition: 0 },
  { at: 4.70, plate: "tamp", transition: 4 },
  { at: 4.99, plate: "tamp", transition: 0 },
  { at: 5.11, plate: "table", transition: 3 },
  { at: 5.91, plate: "table", transition: 0 },
  { at: 5.998, plate: "finish", transition: 5 },
] as const;

const shots = cues.map((from, index) => ({
  from, to: cues[Math.min(index + 1, cues.length - 1)],
  preload: cues[Math.min(index + 2, cues.length - 1)].plate,
}));

export function readShot(time: number) {
  let index = shots.length - 1;
  while (index > 0 && time < shots[index].from.at) index--;
  return shots[index];
}
