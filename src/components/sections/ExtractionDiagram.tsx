"use client";

import { useEffect, useRef, useState } from "react";
import type { grindSizes } from "@/config/brewing";
import { smooth, unit } from "@/lib/motion";

const width = 700;
const height = 425;
const center = 349;
const bed = { left: 254, right: 444, top: 120, bottom: 171 };
const outlet = 221;
const vesselBottom = 400;

const photograph = "/brewing/extraction-glass.webp";
const groundTexture = "/brewing/extraction-grounds.webp";

type GrindSize = typeof grindSizes[number];
type Photography = { equipment: HTMLImageElement; grounds: HTMLImageElement | null };

function loadImage(source: string) {
  const image = new Image();
  image.src = source;
  return image.decode().then(() => image);
}

function bedOutline() {
  const path = new Path2D();
  path.moveTo(bed.left, bed.top + 3);
  path.bezierCurveTo(285, bed.top - 5, 416, bed.top - 5, bed.right, bed.top + 3);
  path.lineTo(bed.right, bed.bottom - 4);
  path.quadraticCurveTo(center, bed.bottom + 5, bed.left, bed.bottom - 4);
  path.closePath();
  return path;
}

function carafeInterior() {
  const path = new Path2D();
  path.moveTo(287, 242);
  path.bezierCurveTo(290, 280, 263, 319, 259, 374);
  path.bezierCurveTo(256, 391, 279, 399, center, vesselBottom);
  path.bezierCurveTo(419, 399, 443, 391, 440, 374);
  path.bezierCurveTo(435, 319, 407, 280, 411, 242);
  path.closePath();
  return path;
}

function prepareFrame(assets: Photography, grain: number, groundsArea: Path2D) {
  const plate = document.createElement("canvas");
  plate.width = width * 2;
  plate.height = height * 2;
  const ctx = plate.getContext("2d");
  if (!ctx) return null;
  ctx.scale(2, 2);
  ctx.drawImage(assets.equipment, 0, 0, width, height);
  const texture = assets.grounds;
  if (!texture) return plate;

  const pattern = ctx.createPattern(texture, "repeat");
  if (!pattern) return plate;
  const scale = grain * 29 / texture.naturalWidth;
  pattern.setTransform(new DOMMatrix().translateSelf(bed.left, bed.top).scaleSelf(scale, scale));
  ctx.save();
  ctx.clip(groundsArea);
  ctx.globalAlpha = .76;
  ctx.fillStyle = pattern;
  ctx.fillRect(bed.left, bed.top - 5, bed.right - bed.left, bed.bottom - bed.top + 10);
  const light = ctx.createLinearGradient(bed.left, 0, bed.right, 0);
  light.addColorStop(0, "#bb622742");
  light.addColorStop(.13, "#ac60252c");
  light.addColorStop(.56, "#1a0906a1");
  light.addColorStop(1, "#1a0b08cb");
  ctx.fillStyle = light;
  ctx.fillRect(bed.left, bed.top - 5, bed.right - bed.left, bed.bottom - bed.top + 10);
  ctx.globalAlpha = .4;
  ctx.globalCompositeOperation = "screen";
  ctx.drawImage(assets.equipment, 0, 0, width, height);
  ctx.restore();
  return plate;
}

function wetGrounds(ctx: CanvasRenderingContext2D, area: Path2D, progress: number, release: number) {
  const wetting = smooth(.08, .33, progress);
  const penetration = smooth(.15, release + .14, progress);
  const edge = bed.top - 4 + penetration * (bed.bottom - bed.top + 9);
  const damp = ctx.createLinearGradient(0, edge - 21, 0, edge + 4);
  damp.addColorStop(0, `rgba(25, 8, 4, ${wetting * .55})`);
  damp.addColorStop(.73, `rgba(96, 39, 12, ${wetting * .39})`);
  damp.addColorStop(1, "#5f260000");
  ctx.save();
  ctx.clip(area);
  ctx.fillStyle = damp;
  const spread = Math.min(14, penetration * 65, (1 - penetration) * 55);
  ctx.beginPath();
  ctx.moveTo(bed.left, bed.top - 5);
  ctx.lineTo(bed.right, bed.top - 5);
  ctx.lineTo(bed.right, edge + 4 - spread);
  ctx.quadraticCurveTo(center + 18, edge + 4 + spread, bed.left, edge + 4 - spread);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const retained = wetting * (1 - smooth(release + .04, .83, progress));
  const depth = retained * (6 + release * 14);
  const contact = bed.top - 1;
  const water = ctx.createLinearGradient(0, contact - depth, 0, contact + 3);
  water.addColorStop(0, `rgba(229, 182, 133, ${retained * .32})`);
  water.addColorStop(1, `rgba(131, 69, 32, ${retained * .065})`);
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.ellipse(center, contact - depth * .38, 89, 2 + depth * .47, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `rgba(243, 191, 142, ${retained * .33})`;
  ctx.lineWidth = .65;
  ctx.stroke();

  const bloom = smooth(.11, .23, progress) * (1 - smooth(.34, .74, progress));
  for (let index = 0; index < 18; index++) {
    const life = (progress * 3 + index * .163) % 1;
    const offset = Math.sin(index * 12.33) * (12 + wetting * 28);
    const radius = (.25 + index % 4 * .19) * (1 + life * .6);
    const x = center + offset + life * Math.sign(offset) * 6;
    const y = contact - depth * .3 + 2 * Math.sin(index * 7.19);
    ctx.strokeStyle = `rgba(226, 159, 95, ${bloom * Math.sin(life * Math.PI) * .68})`;
    ctx.lineWidth = .45;
    ctx.beginPath();
    ctx.ellipse(x, y, radius, radius * .55, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function waterStream(ctx: CanvasRenderingContext2D, progress: number) {
  const head = (bed.top + 12) * smooth(0, .13, progress);
  const tail = (bed.top + 12) * smooth(.55, .69, progress);
  const intensity = smooth(.005, .073, progress) * (1 - smooth(.53, .69, progress));
  if (head - tail < .1) return;
  const offset = Math.sin(progress * 55) * .85;
  const light = ctx.createLinearGradient(center - 2, 0, center + 2, 0);
  light.addColorStop(0, `rgba(169, 115, 68, ${intensity * .37})`);
  light.addColorStop(.36, `rgba(255, 238, 201, ${intensity * .91})`);
  light.addColorStop(.62, `rgba(244, 210, 166, ${intensity * .51})`);
  light.addColorStop(1, `rgba(122, 81, 50, ${intensity * .23})`);
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.moveTo(center - 2, tail - 11);
  ctx.quadraticCurveTo(center - 2.3 + offset, (head + tail) * .5, center - .85 + offset, head - 11);
  ctx.quadraticCurveTo(center + .25 + offset, head - 9, center + 1.05 + offset, head - 11);
  ctx.quadraticCurveTo(center + 2.4 + offset, (head + tail) * .5, center + 2.1, tail - 11);
  ctx.closePath();
  ctx.fill();

  for (let index = 0; index < 4; index++) {
    const travelling = (progress * 8 + index * .251) % 1;
    const y = travelling * bed.top;
    if (y < tail || y + 6 > head - 11) continue;
    ctx.strokeStyle = `rgba(255, 238, 212, ${intensity * (.2 + (1 - travelling) * .27)})`;
    ctx.lineWidth = .55;
    ctx.beginPath();
    ctx.moveTo(center - .52, y);
    ctx.quadraticCurveTo(center - .4 + offset, y + 3, center - .38 + offset, y + 6);
    ctx.stroke();
  }

  const splash = smooth(.10, .17, progress) * (1 - smooth(.56, .70, progress));
  for (let index = 0; index < 7; index++) {
    const phase = progress * 10.4 + index * .37;
    const arc = phase - Math.floor(phase);
    const distance = arc * (9 + index % 4 * 3);
    const x = center + (index % 2 ? distance : -distance);
    const y = bed.top - arc * (1 - arc) * (19 + index % 3 * 18);
    ctx.fillStyle = `rgba(245, 194, 132, ${splash * (1 - arc) * .69})`;
    ctx.beginPath();
    ctx.ellipse(x, y, .45 + index % 3 * .18, .65, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function collectCoffee(ctx: CanvasRenderingContext2D, glass: Path2D, plate: HTMLCanvasElement, progress: number, release: number) {
  const drain = unit((progress - release) / (1 - release));
  const volume = smooth(.07, .96, drain);
  const surface = vesselBottom - 11 - volume * 59;
  const radius = 88 - volume * 7;
  const depth = 3 + volume * 6;
  if (volume > .001) {
    ctx.save();
    ctx.clip(glass);
    const body = ctx.createLinearGradient(0, surface, 0, vesselBottom);
    body.addColorStop(0, "#482513f8");
    body.addColorStop(.27, "#2b1308fa");
    body.addColorStop(.8, "#200d06f9");
    body.addColorStop(1, "#5c2b11e8");
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(center - radius, surface);
    ctx.bezierCurveTo(center - radius, surface + depth * 1.4, center + radius, surface + depth * 1.4, center + radius, surface);
    ctx.lineTo(center + 95, vesselBottom + 6);
    ctx.lineTo(center - 95, vesselBottom + 6);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.globalAlpha = .26;
    ctx.globalCompositeOperation = "screen";
    ctx.drawImage(plate, 0, 0, width, height);
    ctx.restore();

    const liquid = ctx.createLinearGradient(center - radius, surface, center + radius, surface);
    liquid.addColorStop(0, "#b07743f2");
    liquid.addColorStop(.19, "#713d1fe8");
    liquid.addColorStop(.53, "#2c1309f5");
    liquid.addColorStop(.87, "#391d10ed");
    liquid.addColorStop(1, "#895329f4");
    ctx.fillStyle = liquid;
    ctx.beginPath();
    ctx.ellipse(center, surface, radius, depth, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(center, surface, radius - .6, depth, 0, .16, Math.PI - .16);
    ctx.strokeStyle = `rgba(175, 105, 51, ${volume * .57})`;
    ctx.lineWidth = .65;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(center, surface, radius, depth, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalAlpha = .25;
    ctx.globalCompositeOperation = "screen";
    ctx.drawImage(plate, 0, 0, width, height);
    ctx.restore();
  }

  if (drain <= 0 || drain >= 1) return;
  const flow = smooth(.09, .27, drain) * (1 - smooth(.62, .88, drain));
  const droplets = smooth(0, .1, drain) * (1 - smooth(.91, 1, drain));
  const settled = smooth(.07, .27, drain);
  const coffee = ctx.createLinearGradient(center - 1.6, 0, center + 2.1, 0);
  coffee.addColorStop(0, `rgba(60, 22, 7, ${flow})`);
  coffee.addColorStop(.4, `rgba(206, 124, 59, ${flow * .9})`);
  coffee.addColorStop(.8, `rgba(107, 48, 17, ${flow})`);
  coffee.addColorStop(1, "#47230e00");
  ctx.fillStyle = coffee;
  ctx.beginPath();
  ctx.moveTo(center - 1.3, outlet - 4);
  ctx.quadraticCurveTo(center - 1.5, outlet + 38, center - .6, outlet + (surface - outlet) * settled);
  ctx.lineTo(center + .65, outlet + (surface - outlet) * settled);
  ctx.quadraticCurveTo(center + 1.7, outlet + 40, center + 1.4, outlet - 4);
  ctx.closePath();
  ctx.fill();

  for (let index = 0; index < 7; index++) {
    const fall = (drain - index * .127) / .107;
    if (fall < 0 || fall >= 1) continue;
    const y = outlet + fall * fall * (surface - outlet);
    const x = center + Math.sin(index * 2 + fall * 3) * .83;
    ctx.fillStyle = `rgba(128, 61, 26, ${droplets * .86})`;
    ctx.beginPath();
    ctx.ellipse(x, y, .93, 1.1 + fall * 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(245, 167, 86, ${droplets * .82})`;
    ctx.beginPath();
    ctx.ellipse(x - .35, y - .6, .34, .74 + fall, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (volume <= .001) return;
  for (let index = 0; index < 2; index++) {
    const phase = (drain * 8 + index * .5) % 1;
    ctx.beginPath();
    ctx.ellipse(center, surface, 3 + phase * 37, .8 + phase * 3.7, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(243, 175, 106, ${droplets * (1 - phase) * .77})`;
    ctx.lineWidth = .75;
    ctx.stroke();
  }
}

export function ExtractionDiagram({ grind, replay }: { grind: GrindSize; replay: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [assets, setAssets] = useState<Photography | null>(null);

  useEffect(() => {
    let stopped = false;
    Promise.all([loadImage(photograph), loadImage(groundTexture).catch(() => null)])
      .then(([equipment, grounds]) => { if (!stopped) setAssets({ equipment, grounds }); })
      .catch(() => undefined);
    return () => { stopped = true; };
  }, []);

  useEffect(() => {
    const element = canvas.current;
    if (!element || !assets) return;
    const ctx = element.getContext("2d", { alpha: false });
    const groundsArea = bedOutline();
    const glass = carafeInterior();
    const plate = prepareFrame(assets, grind.grain, groundsArea);
    if (!ctx || !plate) return;
    const preferences = matchMedia("(prefers-reduced-motion: reduce)");
    let elapsed = preferences.matches ? grind.duration : 0;
    let previous: number | undefined;
    let visible = false;
    let frame = 0;

    function draw() {
      if (!ctx || !element || !plate) return;
      const progress = unit(elapsed / grind.duration);
      ctx.setTransform(element.width / width, 0, 0, element.height / height, 0, 0);
      ctx.drawImage(plate, 0, 0, width, height);
      wetGrounds(ctx, groundsArea, progress, grind.breakthrough);
      collectCoffee(ctx, glass, plate, progress, grind.breakthrough);
      waterStream(ctx, progress);
    }

    function animate(now: number) {
      if (!element) return;
      elapsed += previous === undefined ? 0 : Math.min(65, now - previous);
      previous = now;
      draw();
      element.dataset.extraction = elapsed < grind.duration ? "running" : "complete";
      frame = elapsed < grind.duration ? requestAnimationFrame(animate) : 0;
    }

    function schedule() {
      cancelAnimationFrame(frame);
      previous = undefined;
      if (preferences.matches) elapsed = grind.duration;
      frame = visible && elapsed < grind.duration ? requestAnimationFrame(animate) : 0;
      element?.setAttribute("data-extraction", elapsed >= grind.duration ? "complete" : "ready");
      draw();
    }

    function resize() {
      if (!element) return;
      const resolution = Math.min(window.devicePixelRatio, 2);
      element.width = Math.round(element.clientWidth * resolution);
      element.height = Math.round(element.clientHeight * resolution);
      draw();
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .25;
      schedule();
    }, { threshold: .25 });
    observer.observe(element);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(element);
    preferences.addEventListener("change", schedule);
    resize();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      preferences.removeEventListener("change", schedule);
    };
  }, [assets, grind, replay]);

  return <canvas className="extraction-canvas" ref={canvas} width={width} height={height} aria-hidden="true" />;
}
