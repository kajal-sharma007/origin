"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ACESFilmicToneMapping } from "three";
import { motion, subscribeMotion } from "@/lib/motion";
import { updateWebGL } from "@/components/animations/Experience";
import { RenderQuality } from "./RenderQuality";
import { CameraRig } from "./CameraRig";
import { FilmPlates, type FilmProgress } from "./FilmPlates";
import { Studio } from "./Studio";
import { ParticleTrack } from "./scenes/ParticleTrack";

export default function ExperienceCanvas() {
  const wrapper = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [lost, setLost] = useState(false);
  const [compact, setCompact] = useState(() => matchMedia("(max-width: 767px)").matches);
  const film = useRef<FilmProgress>({ drawn: false, studio: 0 });
  const running = useRef(false);
  const clipped = useRef(-1);
  const report = useCallback((drawn: boolean, studio: number) => {
    film.current.drawn = drawn;
    film.current.studio = studio;
  }, []);

  useEffect(() => {
    const mobile = matchMedia("(max-width: 767px)");
    const onChange = () => setCompact(mobile.matches);
    mobile.addEventListener("change", onChange);
    return () => mobile.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const renderState = () => {
      const stage = motion.stage;
      const packaging = Number(stage === 7 && motion.inspecting);
      const enabled = !lost && !document.hidden && (stage <= 5 || packaging === 1);
      const bottom = Math.round(motion.filmBottom);
      if (wrapper.current && clipped.current !== bottom) {
        clipped.current = bottom;
        wrapper.current.style.clipPath = bottom > 0 ? `inset(0 0 ${bottom}px 0)` : "";
      }
      if (running.current !== enabled) {
        if (wrapper.current) wrapper.current.dataset.visible = String(enabled);
        running.current = enabled;
        setActive(enabled);
      }
    };
    const unsubscribe = subscribeMotion(renderState);
    document.addEventListener("visibilitychange", renderState);
    renderState();
    return () => {
      unsubscribe();
      document.removeEventListener("visibilitychange", renderState);
    };
  }, [lost]);

  useEffect(() => {
    const canvas = wrapper.current?.querySelector("canvas");
    if (!canvas) return;
    const onLost = (event: Event) => {
      event.preventDefault();
      setLost(true);
      updateWebGL("fallback");
    };
    const onRestore = () => {
      setLost(false);
      updateWebGL("ready");
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestore);
    return () => {
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestore);
    };
  }, []);

  return (
    <div className="experience-layer" ref={wrapper} aria-hidden="true">
      {/* The fixed canvas keeps its bounds when the journey strip scrolls. */}
      <Canvas
        resize={{ scroll: false }}
        dpr={[1, 2]}
        shadows="percentage"
        camera={{ position: [0, .2, 8.2], fov: 42, near: .1, far: 44 }}
        frameloop={active ? "always" : "demand"}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance", toneMapping: ACESFilmicToneMapping }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          gl.toneMappingExposure = 1.01;
          updateWebGL("ready");
        }}
      >
        <CameraRig compact={compact} />
        <FilmPlates report={report} />
        <ParticleTrack film={film} />
        <Studio film={film} />
        <RenderQuality compact={compact} />
      </Canvas>
    </div>
  );
}
