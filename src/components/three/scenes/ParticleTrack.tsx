import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial } from "three";
import type { FilmProgress } from "../FilmPlates";
import { motion, smooth } from "@/lib/motion";

const vertex = `
  attribute vec3 seed;
  uniform float clock;
  uniform float compact;
  uniform float heat;
  uniform float opening;
  varying float alpha;
  varying float variation;

  void main() {
    variation = seed.x;
    if (opening > .001) {
      float drift = fract(clock*(.021+seed.z*.016)+seed.y);
      float x = mix(.12,.97,seed.x) + sin(drift*6.+seed.z*8.)*.043;
      float y = drift*1.92-.96;
      float light = smoothstep(0.,.23,drift) * (1.-smoothstep(.71,1.,drift));
      alpha = opening * (.09+seed.z*.30) * light;
      gl_Position = vec4(x,y,0.,1.);
      gl_PointSize = mix(1.8,4.8,pow(seed.z,4.)) * mix(1.,.77,compact);
      return;
    }
    float sector = 6.2832 * seed.y;
    float drift = fract(clock*(.085+seed.z*.037)+seed.x);
    vec2 points = vec2(mix(-.53,-.32,compact),mix(.05,.26,compact)) + vec2(sin(drift*6.+sector)*.28, drift*.94-.48);
    alpha = heat * sin(drift*3.14159)*(.06+seed.z*.37);
    gl_Position = vec4(points,0.,1.);
    gl_PointSize = mix(1.15,3.1,pow(seed.y,5.0)) * mix(1.,.84,compact) + heat*seed.x*.52;
  }
`;

const fragment = `
  uniform float opening;
  varying float alpha;
  varying float variation;
  void main() {
    vec2 p = gl_PointCoord - .5;
    float edge = smoothstep(.52,.13,length(p + sin(p.y*14. + variation*6.)*.053));
    vec3 ember = mix(vec3(.42,.12,.025),vec3(.98,.48,.12),pow(variation,2.4));
    if (opening > .001) ember = mix(ember, vec3(.57,.36,.21), .79);
    gl_FragColor = vec4(ember,alpha*edge);
    #include <colorspace_fragment>
  }
`;

export function ParticleTrack({ film }: { film: RefObject<FilmProgress> }) {
  const ref = useRef<Points>(null);
  const shader = useRef<ShaderMaterial>(null);
  const compact = useThree(state => state.size.width < 768);
  const count = compact ? 122 : 322;
  const geometry = useMemo(() => {
    const geometry = new BufferGeometry();
    const points = new Float32Array(count * 3);
    let random = 79457;
    for (let i = 0; i < points.length; i++) {
      random = (Math.imul(1664525, random) + 1013904223) | 0;
      points[i] = (random >>> 0) / 4294967296;
    }
    geometry.setAttribute("position", new Float32BufferAttribute(new Float32Array(count * 3), 3));
    geometry.setAttribute("seed", new Float32BufferAttribute(points, 3));
    return geometry;
  }, [count]);
  const uniforms = useMemo(() => ({
    clock: { value: 0 }, compact: { value: 0 }, heat: { value: 0 }, opening: { value: 0 },
  }), []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock }) => {
    if (!ref.current || !shader.current) return;
    const t = motion.stage + motion.local;
    const heat = smooth(3.31, 3.53, t) * (1 - smooth(3.59, 3.64, t));
    const opening = 1 - smooth(.16, .61, t);
    ref.current.visible = film.current.drawn && heat + opening > .012;
    if (!ref.current.visible) return;
    geometry.setDrawRange(0, opening > .001 ? (compact ? 35 : 72) : count);
    const u = shader.current.uniforms;
    u.clock.value = clock.elapsedTime;
    u.compact.value = Number(compact);
    u.heat.value = heat;
    u.opening.value = opening;
  });

  return (
    <points ref={ref} geometry={geometry} renderOrder={3} frustumCulled={false} visible={false}>
      <shaderMaterial ref={shader} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} transparent depthTest={false} depthWrite={false} toneMapped={false} />
    </points>
  );
}
