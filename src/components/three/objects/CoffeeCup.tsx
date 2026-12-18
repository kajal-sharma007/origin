import { useEffect, useMemo } from "react";
import { useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import {
  BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, LatheGeometry,
  LinearFilter, LinearMipmapLinearFilter, MirroredRepeatWrapping, SRGBColorSpace,
  type Texture, Vector2, Vector3,
} from "three";

import { stoneware } from "./StonewareMaterial";

const bowlProfile = [
  [0,-.78],[.37,-.78],[.42,-.779],[.453,-.765],[.466,-.743],[.469,-.715],
  [.463,-.683],[.51,-.646],[.60,-.593],[.69,-.525],[.776,-.442],[.847,-.343],
  [.900,-.23],[.935,-.10],[.957,.044],[.975,.198],[.995,.334],[.997,.386],
  [.993,.409],[.984,.428],[.970,.440],[.954,.444],[.942,.436],[.933,.420],
  [.930,.398],[.931,.37],[.927,.305],[.917,.206],[.901,.078],[.880,-.045],
  [.847,-.163],[.799,-.267],[.728,-.361],[.628,-.425],[.50,-.468],[.33,-.487],[0,-.491],
];
const saucerProfile = [
  [0,-.849],[.64,-.849],[.72,-.847],[.79,-.841],[.828,-.816],[.84,-.797],
  [.969,-.784],[1.127,-.761],[1.265,-.726],[1.40,-.671],[1.475,-.617],
  [1.518,-.575],[1.54,-.546],[1.541,-.525],[1.530,-.514],[1.514,-.517],
  [1.494,-.532],[1.471,-.554],[1.418,-.591],[1.343,-.626],[1.238,-.672],
  [1.113,-.705],[.969,-.728],[.815,-.751],[.656,-.752],[.578,-.756],[.514,-.777],[0,-.779],
];

function throwPot(profile: number[][], segments: number, strength: number) {
  const geometry = new LatheGeometry(profile.map(([radius, y]) => new Vector2(radius, y)), segments);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);
    const theta = Math.atan2(x, z);
    const radius = Math.hypot(x, z);
    const warp = strength * Math.min(1, radius) * (Math.sin(theta*3+.8)*.54 + Math.sin(theta*7-.2)*.21);
    const rise = strength*.51 * radius * (Math.sin(theta*4+.27) + Math.sin(theta*9)*.29);
    positions.setXYZ(i, x*(1+warp), y+rise, z*(1+warp));
  }
  positions.needsUpdate = true;
  geometry.computeVertexNormals();
  const normals = geometry.attributes.normal;
  for (let i = 0; i < profile.length; i++) {
    const end = segments*profile.length + i;
    const blended = new Vector3(normals.getX(i)+normals.getX(end),normals.getY(i)+normals.getY(end),normals.getZ(i)+normals.getZ(end)).normalize();
    normals.setXYZ(i,blended.x,blended.y,blended.z);
    normals.setXYZ(end,blended.x,blended.y,blended.z);
  }
  return geometry;
}

function handleGeometry() {
  const curve = new CatmullRomCurve3([
    new Vector3(.925,.284,.024), new Vector3(1.093,.302,.028), new Vector3(1.229,.281,.042),
    new Vector3(1.341,.198,.045), new Vector3(1.363,.073,.031), new Vector3(1.305,-.058,.017),
    new Vector3(1.182,-.171,.001), new Vector3(1.027,-.248,-.013), new Vector3(.831,-.269,-.024),
  ]);
  const sides = 20, rings = 42;
  const positions = [], indices = [], uv = [];
  const center = new Vector3(), tangent = new Vector3();
  for (let i = 0; i <= rings; i++) {
    const fraction = i / rings;
    curve.getPointAt(fraction, center);
    curve.getTangentAt(fraction, tangent);
    const grip = Math.sin(Math.PI*fraction);
    const flatten = .062 + grip*.020 + .004*Math.sin(fraction*17.);
    for (let j = 0; j <= sides; j++) {
      const angle = j / sides * Math.PI * 2;
      const rim = Math.cos(angle)*flatten;
      positions.push(center.x - tangent.y*rim, center.y + tangent.x*rim, center.z + Math.sin(angle)*(.097-.031*grip));
      uv.push(fraction,j/sides);
      if (i === rings || j === sides) continue;
      const a = i*(sides+1)+j, b = a+sides+1;
      indices.push(a,a+1,b,b,a+1,b+1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position",new Float32BufferAttribute(positions,3));
  geometry.setAttribute("uv",new Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const normals = geometry.attributes.normal;
  for (let i=0;i<=rings;i++) {
    const start = i*(sides+1), end = start+sides;
    const blended = new Vector3(normals.getX(start)+normals.getX(end),normals.getY(start)+normals.getY(end),normals.getZ(start)+normals.getZ(end)).normalize();
    normals.setXYZ(start,blended.x,blended.y,blended.z);
    normals.setXYZ(end,blended.x,blended.y,blended.z);
  }
  return geometry;
}

function prepareGlaze(source: Texture, anisotropy: number) {
  const map = source.clone();
  map.colorSpace = SRGBColorSpace;
  map.wrapS = map.wrapT = MirroredRepeatWrapping;
  map.anisotropy = anisotropy;
  map.minFilter = LinearMipmapLinearFilter;
  map.magFilter = LinearFilter;
  map.needsUpdate = true;
  return map;
}

export function CoffeeCup() {
  const source = useTexture("/materials/kiln-ivory.webp");
  const anisotropy = useThree(state => Math.min(8,state.gl.capabilities.getMaxAnisotropy()));
  const craft = useMemo(() => {
    const map = prepareGlaze(source,anisotropy);
    return {
      bowl: throwPot(bowlProfile, 136, .025),
      saucer: throwPot(saucerProfile, 122, .018),
      handle: handleGeometry(),
      clay: stoneware(map,false),
      plate: stoneware(map,true),
      map,
    };
  }, [source,anisotropy]);
  useEffect(() => () => {
    craft.bowl.dispose();
    craft.saucer.dispose();
    craft.handle.dispose();
    craft.clay.dispose();
    craft.plate.dispose();
    craft.map.dispose();
  }, [craft]);

  return (
    <group>
      <mesh geometry={craft.saucer} material={craft.plate} castShadow receiveShadow />
      <mesh geometry={craft.bowl} material={craft.clay} castShadow receiveShadow />
      <mesh geometry={craft.handle} material={craft.clay} castShadow receiveShadow />
    </group>
  );
}
