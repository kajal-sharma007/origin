import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { CanvasTexture, Color, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, SRGBColorSpace } from "three";
import { blends } from "@/config/story";

const width = 448;
const height = 672;

function ridge(context: CanvasRenderingContext2D, index: number) {
  context.lineWidth = 1.45;
  for (let row = 0; row < 14; row++) {
    let previous = 0;
    context.beginPath();
    for (let x = -30; x <= width + 30; x += 3) {
      const u = x / width;
      const relief = Math.sin(u * 5.73 + row * .174) * (24 + row * .45);
      const slope = Math.cos(u * 8.7 + row * .092) * 16 + Math.sin(u * 16.8 - row * .12) * 10;
      const y = 437 + row * 13.6 + relief + slope + index * Math.sin(u * 7.);
      if (x === -30) context.moveTo(x, y);
      else context.quadraticCurveTo(x - 1.5, previous, x, y);
      previous = y;
    }
    context.stroke();
  }
}

function botanical(context: CanvasRenderingContext2D) {
  context.lineWidth = 1.3;
  for (let leaflet = 0; leaflet < 6; leaflet++) {
    const side = leaflet % 2 ? 1 : -1;
    const startX = 223 + side * 12;
    const startY = 652 - leaflet * 33;
    const tipX = startX + side * (157 - leaflet * 11);
    const tipY = startY - 108 + leaflet * 2;
    context.beginPath();
    context.moveTo(startX, startY);
    context.bezierCurveTo(startX + side * 13, startY - 89, tipX + side * 39, tipY - 15, tipX, tipY);
    context.bezierCurveTo(tipX + side * 1, tipY + 62, startX + side * 39, startY - 7, startX, startY);
    context.moveTo(startX, startY);
    context.quadraticCurveTo(startX + side * 75, startY - 50, tipX, tipY);
    for (let vein = 1; vein < 6; vein++) {
      const t = vein / 7;
      const x = startX + (tipX - startX) * t;
      const y = startY + (tipY - startY) * t;
      const extension = (1 - t) * (22 - leaflet);
      context.moveTo(x, y);
      context.quadraticCurveTo(x - side * extension, y - extension, x - side * extension * 1.54, y - extension * 1.16);
      context.moveTo(x, y);
      context.quadraticCurveTo(x + side * extension, y + extension * .31, x + side * extension * 1.52, y + extension * .39);
    }
    context.stroke();
  }
}

function sunrise(context: CanvasRenderingContext2D) {
  context.save();
  context.beginPath();
  context.rect(0, 411, width, 191);
  context.clip();
  const centerX = 277;
  const centerY = 573;
  context.lineWidth = 1.35;
  for (let ray = 0; ray < 33; ray++) {
    const angle = Math.PI + ray / 32 * Math.PI;
    const r = 155 + (ray % 4) * 28;
    context.beginPath();
    context.moveTo(centerX + 49 * Math.cos(angle), centerY + 49 * Math.sin(angle));
    context.lineTo(centerX + r * Math.cos(angle), centerY + r * Math.sin(angle));
    context.stroke();
  }
  context.beginPath();
  context.arc(centerX, centerY, 48, Math.PI, Math.PI * 2);
  context.stroke();
  context.restore();
  context.save();
  context.beginPath();
  context.rect(0, 567, width, 105);
  context.clip();
  context.translate(0, 112);
  ridge(context, 2);
  context.restore();
}

function grove(context: CanvasRenderingContext2D) {
  context.save();
  context.translate(18, 16);
  botanical(context);
  context.restore();
  context.lineWidth = 1.3;
  context.beginPath();
  context.ellipse(244, 533, 39, 45, -.48, 0, Math.PI * 2);
  context.ellipse(314, 577, 37, 41, -.2, 0, Math.PI * 2);
  context.stroke();
  for (let line = 1; line <= 6; line++) {
    context.beginPath();
    context.ellipse(245, 533, 6 + line * 4, 42 - line * 2, -.48, 1.3, 4.5);
    context.ellipse(315, 577, 5 + line * 4, 37 - line * 1.6, -.2, 1.1, 4.6);
    context.stroke();
  }
}

function ember(context: CanvasRenderingContext2D) {
  context.save();
  context.translate(-58, 80);
  context.rotate(-.17);
  context.scale(1.3, 1.02);
  ridge(context, 2);
  context.restore();
}

function drift(context: CanvasRenderingContext2D) {
  context.lineWidth = 1.25;
  for (let row = 0; row < 22; row++) {
    const y = 476 + row * 8.8;
    context.beginPath();
    context.moveTo(-10, y + 22);
    context.bezierCurveTo(118, y - 35 - row * 2, 209, y + 40, 290, y + 4);
    context.bezierCurveTo(344, y - 23, 405, y - 29 - row * 2, width + 10, y - 53);
    context.stroke();
  }
}

function drawTracked(context: CanvasRenderingContext2D, copy: string, y: number, spacing: number) {
  const glyphs = Array.from(copy);
  const measure = glyphs.reduce((sum, glyph) => sum + context.measureText(glyph).width, 0) + spacing * (glyphs.length - 1);
  let x = (width - measure) / 2;
  for (const glyph of glyphs) {
    context.fillText(glyph, x, y);
    x += context.measureText(glyph).width + spacing;
  }
}

function makeLabel(index: number) {
  const blend = blends[index];
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  context.strokeStyle = blend.foil + "9b";
  if (index === 0) ridge(context, 0);
  if (index === 1) botanical(context);
  if (index === 2) sunrise(context);
  if (index === 3) grove(context);
  if (index === 4) ember(context);
  if (index === 5) drift(context);

  context.fillStyle = "#f4e6cc";
  const face = getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim();
  context.font = `600 79px ${face || "Georgia"}`;
  drawTracked(context, "ORIGIN.", 240, -3.8);
  context.font = "20px sans-serif";
  drawTracked(context, blend.name.toUpperCase(), 299, 7.4);
  context.font = "13px sans-serif";
  drawTracked(context, blend.roast.toUpperCase(), 341, 2.95);
  context.fillStyle = blend.foil;
  context.fillRect(199, 370, 50, 1);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function ProductPackaging({ index = 0 }: { index?: number }) {
  const { nodes } = useGLTF("/models/pouch.glb", false, true);
  const asset = nodes.Mesh as Mesh;
  const label = useMemo(() => makeLabel(index), [index]);
  const paper = useMemo(() => {
    const original = asset.material as MeshStandardMaterial;
    const stock = new Color(blends[index].color);
    const material = new MeshPhysicalMaterial({
      map: original.map, normalMap: original.normalMap, roughnessMap: original.roughnessMap,
      roughness: .72, metalness: .015, clearcoat: .055, clearcoatRoughness: .66,
      specularIntensity: .37, envMapIntensity: .82,
    });
    material.onBeforeCompile = shader => {
      shader.uniforms.uBrand = { value: label };
      shader.uniforms.uPaper = { value: stock };
      shader.uniforms.uAssetScale = { value: asset.scale };
      shader.uniforms.uAssetPivot = { value: asset.position };
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>
          varying vec3 vPouch;
          varying vec3 vPouchNormal;
          uniform vec3 uAssetScale;
          uniform vec3 uAssetPivot;
        `)
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          vPouch = position * uAssetScale + uAssetPivot;
          vPouchNormal = normal;
        `);
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>
          uniform sampler2D uBrand;
          uniform vec3 uPaper;
          varying vec3 vPouch;
          varying vec3 vPouchNormal;
        `)
        .replace("#include <color_fragment>", `#include <color_fragment>
          float source = dot(diffuseColor.rgb, vec3(.299,.587,.114));
          vec3 paper = uPaper * (.69 + sqrt(source)*1.17);
          vec2 coordinates = (vPouch.xy-vec2(0.,-.10)) / vec2(.77, 1.41) + .5;
          vec4 label = texture2D(uBrand, coordinates);
          float bounds = step(0.,coordinates.x)*step(coordinates.x,1.)*step(0.,coordinates.y)*step(coordinates.y,1.);
          float front = smoothstep(.27,.55,normalize(vPouchNormal).z)*step(.04,vPouch.z);
          diffuseColor.rgb = mix(paper,label.rgb * (.86 + source*.37), label.a * bounds * front);
        `);
    };
    return material;
  }, [asset, index, label]);
  useEffect(() => () => label.dispose(), [label]);
  useEffect(() => () => paper.dispose(), [paper]);

  return <group scale={1.43}><mesh geometry={asset.geometry} material={paper} position={asset.position} quaternion={asset.quaternion} scale={asset.scale} castShadow receiveShadow /></group>;
}
