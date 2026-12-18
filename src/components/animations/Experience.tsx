"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import { startScrollController } from "./ScrollController";
import { LoadingScreen } from "./LoadingScreen";

const ExperienceCanvas = dynamic(() => import("@/components/three/ExperienceCanvas"), { ssr: false });

export function updateWebGL(status: "ready" | "fallback") {
  document.documentElement.dataset.webgl = status;
  window.dispatchEvent(new Event("origin:webgl"));
}

class WebGLFallback extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { updateWebGL("fallback"); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function Experience() {
  const [enabled, setEnabled] = useState(false);

  useEffect(startScrollController, []);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function configure() {
      cancelAnimationFrame(frame);
      if (reduced.matches || new URLSearchParams(location.search).get("webgl") === "off") {
        setEnabled(false);
        updateWebGL("fallback");
        return;
      }
      frame = requestAnimationFrame(() => {
        let supported = false;
        try {
          const force3d = new URLSearchParams(location.search).get("webgl") === "on";
          const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: !force3d });
          supported = !!gl;
          gl?.getExtension("WEBGL_lose_context")?.loseContext();
        } catch { /* Keep the photographic experience. */ }
        if (!supported) updateWebGL("fallback");
        setEnabled(supported);
      });
    }
    configure();
    reduced.addEventListener("change", configure);
    return () => {
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", configure);
    };
  }, []);

  return (
    <>
      <LoadingScreen />
      {enabled && <WebGLFallback><ExperienceCanvas /></WebGLFallback>}
    </>
  );
}
