import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BufferGeometry, Float32BufferAttribute, Group, InstancedMesh, Mesh, MeshPhysicalMaterial,
  Object3D, ShaderMaterial, Vector2,
} from "three";
import { motion, smooth } from "@/lib/motion";
import { samplePour } from "@/config/pour";
import type { FilmProgress } from "../FilmPlates";
import { CoffeeCup } from "../objects/CoffeeCup";
import { coffeeFragment, coffeeVertex, planeVertex, shadowFragment, steamFragment } from "./espresso-shaders";

const hitX = -.129;
const hitZ = -.036;
const sourceY = 4.65;

function buildRibbon() {
  const rings = 42, sides = 12;
  const positions = new Float32Array((rings+1)*(sides+1)*3);
  const geometry = new BufferGeometry();
  const normals = new Float32Array(positions.length);
  const indices: number[] = [];
  const wave = Array.from({length:sides+1}, (_,i) => [Math.cos(i/sides*Math.PI*2),Math.sin(i/sides*Math.PI*2)]);
  for (let ring = 0; ring < rings; ring++) {
    for (let side = 0; side < sides; side++) {
      const a = ring*(sides+1)+side, b = a+sides+1;
      indices.push(a,a+1,b,a+1,b+1,b);
    }
  }
  const position = new Float32BufferAttribute(positions,3);
  const normal = new Float32BufferAttribute(normals,3);
  geometry.setAttribute("position",position);
  geometry.setAttribute("normal",normal);
  geometry.setIndex(indices);

  return {
    geometry,
    shape(level: number, feed: number, stop: number, force: number, time: number) {
      const height = sourceY-level;
      const start = Math.pow(stop,.71);
      const end = Math.pow(feed,1.43);
      for (let ring = 0; ring <= rings; ring++) {
        const t = start+(end-start)*ring/rings;
        const flow = Math.sin(t*46.-time*22.)*.075+Math.sin(t*25.-time*17.)*.087;
        const wobble = Math.sin(t*12.-time*6.1)*.019*Math.sin(t*Math.PI);
        const x = hitX + .67*(1-t)*(1-t) - .13*sinArc(t) + wobble;
        const z = hitZ + .19*(1-t) + .018*Math.sin(t*19.-time*8.)*sinArc(t);
        const y = sourceY-t*height;
        const onset = .81+.19*smooth(0,.24,t);
        const tip = .45+.55*smooth(0,.105,end-t+force*.11);
        const radius = (.062-.030*Math.pow(t,.55)) * (1+flow) * onset * (.58+.42*force) * tip;
        for (let side = 0; side <= sides; side++) {
          const [c,s] = wave[side];
          const index = ring*(sides+1)+side;
          position.setXYZ(index,x+c*radius,y+c*radius*.19*(1-t),z+s*radius*.66);
          normal.setXYZ(index,c,.18*c*(1-t),s);
        }
      }
      position.needsUpdate = normal.needsUpdate = true;
    },
  };
}

function sinArc(value: number) {
  return Math.sin(value*Math.PI);
}

export function BrewingScene({ film }: { film: RefObject<FilmProgress> }) {
  const shot = useRef<Group>(null);
  const cup = useRef<Group>(null);
  const column = useRef<Mesh>(null);
  const surface = useRef<Mesh>(null);
  const liquid = useRef<ShaderMaterial>(null);
  const steam = useRef<ShaderMaterial>(null);
  const steamMesh = useRef<Mesh>(null);
  const shadow = useRef<ShaderMaterial>(null);
  const droplets = useRef<InstancedMesh>(null);
  const rig = useMemo(() => new Object3D(), []);
  const lightAim = useMemo(() => new Object3D(), []);
  const ribbon = useMemo(() => buildRibbon(), []);
  const stream = useMemo(() => new MeshPhysicalMaterial({
    color: "#5c240c", roughness: .265, metalness: 0, clearcoat: .43,
    clearcoatRoughness: .24, specularIntensity: .64, envMapIntensity: 1.04,
  }), []);
  const coffee = useMemo(() => ({ tick: {value: 0}, fill: {value: 0}, force: {value: 0}, energy: {value: 0}, hit: {value: new Vector2()} }), []);
  const vapor = useMemo(() => ({ tick: {value: 0}, density: {value: 0} }), []);
  const shade = useMemo(() => ({ occlusion: {value: 1} }), []);
  useEffect(() => () => {
    ribbon.geometry.dispose();
    stream.dispose();
  }, [ribbon, stream]);

  useFrame(({ clock, camera }, dt) => {
    if (!shot.current) return;
    shot.current.visible = motion.stage === 5 && film.current.studio > .62;
    if (!shot.current.visible || !cup.current || !surface.current || !liquid.current || !column.current || !droplets.current) return;
    const frame = motion.local;
    const shotTime = frame * 16;
    const {feed, stop, volume, force, aftershock, steam: heat} = samplePour(frame);
    const level = -.436 + .758 * Math.pow(volume,.53);
    const radius = .576 + .317 * Math.pow(volume,.51);
    const track = smooth(.72,.89,frame);
    const rotation = -.28 + .60*track + motion.brewAngle*.55*track;
    cup.current.rotation.y += (rotation-cup.current.rotation.y)*(1-Math.exp(-Math.min(dt,.13)*12));
    surface.current.visible = volume > .002;
    surface.current.position.y = level;
    surface.current.scale.setScalar(radius);
    const u = liquid.current.uniforms;
    u.tick.value = shotTime;
    u.fill.value = volume;
    u.force.value = force;
    u.energy.value = aftershock;
    u.hit.value.set(hitX/radius, -hitZ/radius);

    column.current.visible = feed > .006 && stop < .994;
    if (column.current.visible) ribbon.shape(level,feed,stop,force,shotTime);
    droplets.current.visible = force > .009 || (frame > .57 && frame < .758);
    if (droplets.current.visible) {
      const tail = smooth(.58,.679,frame)*(1-smooth(.688,.758,frame));
      for (let i = 0; i < droplets.current.count; i++) {
        const age = (shotTime*(1.35+(i%5)*.064)+i*.374) % 1;
        const angle = i*2.39996;
        const fall = i > 11;
        const distance = age*(.097+(.036*(i%5)));
        const lift = age*(1-age)*(.49+.087*(i%4));
        const streamDrop = tail* (.62+.38*Math.sin(i*2.1)**2);
        const drop = fall ? (.011+.003*(i%4))*streamDrop : (.010+.006*(i%3))*force*(1-age*.81);
        rig.position.set(hitX+Math.cos(angle)*distance, fall ? level+(.47+(i%4)*.16)*(1-age*age) : level+lift, hitZ+Math.sin(angle)*distance*.86);
        rig.scale.set(drop,drop*(fall ? 1.8 : 1.22),drop);
        rig.updateMatrix();
        droplets.current.setMatrixAt(i,rig.matrix);
      }
      droplets.current.instanceMatrix.needsUpdate = true;
    }

    if (steam.current && steamMesh.current) {
      steamMesh.current.visible = heat > .015;
      steamMesh.current.rotation.y = Math.atan2(camera.position.x - .45,camera.position.z);
      steam.current.uniforms.tick.value = clock.elapsedTime;
      steam.current.uniforms.density.value = heat;
    }
    if (shadow.current) shadow.current.uniforms.occlusion.value = .95 + .12*smooth(.14,.49,frame);
  });

  return (
    <group ref={shot} visible={false}>
      <primitive object={lightAim} position={[0,-.24,0]} />
      <directionalLight
        position={[3.75,5.25,-1.85]} target={lightAim} color="#ffe2c0" intensity={2.75} castShadow
        shadow-mapSize={[768,768]} shadow-camera-left={-3.2} shadow-camera-right={3.2}
        shadow-camera-bottom={-3.0} shadow-camera-top={2.7} shadow-camera-near={.4} shadow-camera-far={13}
        shadow-bias={-.00036} shadow-normalBias={.023} shadow-radius={5.0}
      />
      <directionalLight position={[-2.5,2.8,4.0]} color="#d6dddf" intensity={.36} />
      <mesh position={[-.10,-.861,.02]} rotation={[-Math.PI/2,0,0]} scale={[5.37,4.47,1]} renderOrder={-3}>
        <planeGeometry />
        <shaderMaterial ref={shadow} uniforms={shade} vertexShader={planeVertex} fragmentShader={shadowFragment} transparent depthWrite={false} />
      </mesh>
      <mesh receiveShadow position={[0,-.857,0]} rotation={[-Math.PI/2,0,0]} renderOrder={-2}>
        <planeGeometry args={[11,9]} />
        <shadowMaterial opacity={.23} depthWrite={false} />
      </mesh>
      <group ref={cup}>
        <CoffeeCup />
        <mesh ref={surface} visible={false} rotation={[-Math.PI/2,0,0]}>
          <circleGeometry args={[1,112]} />
          <shaderMaterial ref={liquid} uniforms={coffee} vertexShader={coffeeVertex} fragmentShader={coffeeFragment} />
        </mesh>
      </group>
      <mesh ref={column} geometry={ribbon.geometry} material={stream} frustumCulled={false} visible={false} />
      <instancedMesh ref={droplets} args={[undefined,undefined,18]} frustumCulled={false} visible={false}>
        <icosahedronGeometry args={[1,2]} />
        <meshPhysicalMaterial color="#804019" roughness={.22} clearcoat={.48} />
      </instancedMesh>
      <mesh ref={steamMesh} position={[-.04,1.31,-.23]} scale={[1.41,2.16,1]} visible={false}>
        <planeGeometry />
        <shaderMaterial ref={steam} uniforms={vapor} vertexShader={planeVertex} fragmentShader={steamFragment} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

