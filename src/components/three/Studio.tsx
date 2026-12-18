import { Suspense, useEffect, useRef, useState, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, useGLTF, useTexture } from "@react-three/drei";
import { DirectionalLight, Group, HemisphereLight, MathUtils } from "three";
import { motion, smooth, subscribeMotion } from "@/lib/motion";
import type { FilmProgress } from "./FilmPlates";
import { BrewingScene } from "./scenes/BrewingScene";
import { ProductPackaging } from "./objects/ProductPackaging";

function Pouch() {
  const group = useRef<Group>(null);
  const active = useRef(0);
  const [blend, setBlend] = useState(0);
  const target = useRef<{ x: number; y: number; scale: number } | null>(null);
  const viewport = useThree(state => state.viewport);
  const size = useThree(state => state.size);
  useEffect(() => {
    const collection = document.getElementById("collection");
    const slots = Array.from(document.querySelectorAll(".blend-art"));
    const panels = Array.from(document.querySelectorAll(".blend"));
    const rail = document.querySelector(".collection-viewport");
    const header = document.querySelector("header");
    function measure() {
      if (motion.stage !== 7 || !motion.inspecting || !rail) {
        target.current = null;
        if (collection) collection.dataset.pouchReady = "false";
        return;
      }
      if (active.current !== motion.blend) {
        active.current = motion.blend;
        setBlend(motion.blend);
      }
      const slot = slots[motion.blend]?.getBoundingClientRect();
      const panel = panels[motion.blend]?.getBoundingClientRect();
      if (!slot || !panel) return;
      const units = viewport.height / size.height;
      const x = slot.left - panel.left + rail.getBoundingClientRect().left + slot.width * .5 - size.width * .5;
      const y = slot.top + slot.height * .454 - (header?.getBoundingClientRect().height ?? 78) - size.height * .5;
      target.current = { x: x * units, y: -y * units, scale: Math.min(1.7, slot.height * units / 3.65) };
      if (collection) collection.dataset.pouchReady = "true";
    }
    measure();
    const unsubscribe = subscribeMotion(measure);
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("resize", measure);
      unsubscribe();
      if (collection) delete collection.dataset.pouchReady;
    };
  }, [viewport.height, size.height, size.width]);

  useFrame((_, elapsed) => {
    if (!group.current) return;
    const point = target.current;
    group.current.visible = !!point;
    if (!point) return;
    const rate = 1 - Math.exp(-Math.min(elapsed, .13) * 8);
    group.current.position.set(point.x, point.y, 0);
    group.current.scale.setScalar(point.scale);
    group.current.rotation.y = MathUtils.lerp(group.current.rotation.y, motion.packageAngle + motion.x*.23, rate);
    group.current.rotation.x = MathUtils.lerp(group.current.rotation.x, -.045 + motion.y*.065, rate);
  });
  return <group ref={group} visible={false}><ProductPackaging index={blend} /></group>;
}

function CupShot({ film }: { film: RefObject<FilmProgress> }) {
  const group = useRef<Group>(null);
  const width = useThree(state => state.size.width);
  const viewport = useThree(state => state.viewport);
  useFrame(() => {
    if (!group.current) return;
    const local = motion.local;
    const compact = width < 768;
    const finish = motion.stage === 5 ? Math.max(0,(local-.76)/.24) : 0;
    group.current.position.set(compact ? .03 : viewport.width*(.236-finish*.036), compact ? .84+smooth(.52,.86,local)*.88 : -.58+finish*.04, 0);
    group.current.scale.setScalar((compact ? Math.min(1.03, viewport.width / 4.12) : 1.19) * (1 - (local > .78 ? (local-.78)*.38 : 0)));
  });
  return <group ref={group}><BrewingScene film={film} /></group>;
}

export function Studio({ film }: { film: RefObject<FilmProgress> }) {
  const ambient = useRef<HemisphereLight>(null);
  const rim = useRef<DirectionalLight>(null);
  const fill = useRef<DirectionalLight>(null);
  useFrame(() => {
    if (!ambient.current || !rim.current || !fill.current) return;
    const brew = motion.stage === 5 && film.current.studio > .62;
    ambient.current.intensity = brew ? .25 : .66;
    rim.current.intensity = brew ? .07 : 1.90;
    fill.current.intensity = brew ? .15 : .83;
  });

  const [seenStudio, setStudio] = useState(false);
  useEffect(() => {
    let studioRequested = false;
    function loadForStage() {
      if (!studioRequested && motion.stage >= 4 && motion.stage <= 7) {
        studioRequested = true;
        setStudio(true);
        useGLTF.preload("/models/pouch.glb", false, true);
        useTexture.preload("/materials/kiln-ivory.webp");
      }
    }
    loadForStage();
    return subscribeMotion(loadForStage);
  }, []);

  return (
    <>
      <hemisphereLight ref={ambient} args={["#e9debf", "#514236", .66]} />
      <directionalLight ref={rim} position={[4.1, 5.2, -2.9]} color="#ffe1bc" intensity={1.90} />
      <directionalLight ref={fill} position={[-4.3, 1.6, 6]} color="#fff0d9" intensity={.83} />
      {seenStudio && <>
        <Suspense fallback={null}><Environment files="/models/studio.hdr" environmentIntensity={.74} environmentRotation={[0, -.80, 0]} /></Suspense>
        <Suspense fallback={null}><CupShot film={film} /></Suspense>
        <Suspense fallback={null}><Pouch /></Suspense>
      </>}
    </>
  );
}
