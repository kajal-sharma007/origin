import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";

const floor = 1;

export function RenderQuality({ compact }: { compact: boolean }) {
  const setDpr = useThree(state => state.setDpr);
  const quality = useRef({ level: 1, native: 1, good: 0, late: 0, frames: 0, cool: 0, reportAt: 0 });
  const profile = useRef(false);

  useEffect(() => {
    profile.current = new URLSearchParams(location.search).has("profile");
    const state = quality.current;
    state.native = Math.max(floor, Math.min(devicePixelRatio, compact ? 1.55 : 2));
    state.level = state.native;
    state.frames = 0;
    state.cool = 80;
    setDpr(state.level);
  }, [compact, setDpr]);

  useFrame(({ gl, clock }, delta) => {
    const sample = quality.current;
    if (profile.current && clock.elapsedTime > sample.reportAt) {
      sample.reportAt = clock.elapsedTime + .5;
      const { render, memory, programs } = gl.info;
      gl.domElement.dataset.profile = JSON.stringify({
        dpr: gl.getPixelRatio(), calls: render.calls, triangles: render.triangles,
        textures: memory.textures, geometries: memory.geometries, programs: programs?.length ?? 0,
      });
    }
    // Ignore the gaps around demand rendering, background tabs and asset upload.
    if (delta > .095 || delta <= 0 || sample.native <= floor) return;
    if (sample.cool > 0) {
      sample.cool--;
      return;
    }
    sample.frames++;
    sample.good += Number(delta < .019);
    sample.late += Number(delta > .024);
    if (sample.frames < 72) return;
    const next = sample.late > 25 ? Math.max(floor, sample.level - .19)
      : sample.good > 67 ? Math.min(sample.native, sample.level + .09)
      : sample.level;
    sample.frames = sample.good = sample.late = 0;
    if (next !== sample.level) {
      sample.level = next;
      sample.cool = 105;
      setDpr(next);
    }
  }, -25);

  return null;
}
