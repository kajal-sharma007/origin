import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { LinearFilter, LinearMipmapLinearFilter, Mesh, ShaderMaterial, SRGBColorSpace, Texture, TextureLoader, Vector2, Vector3, Vector4, VideoTexture } from "three";
import { filmClips, plates, readShot, type PlateId } from "@/config/film";
import { motion, smooth } from "@/lib/motion";
import { Footage } from "./Footage";
import { journeyShaders } from "./journey-shaders";

export type FilmProgress = { drawn: boolean; studio: number };

const vertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, .997, 1.);
  }
`;

const fragment = `
  varying vec2 vUv;
  uniform sampler2D uFrom;
  uniform sampler2D uTo;
  uniform sampler2D uLeaves;
  uniform vec4 uA;
  uniform vec4 uB;
  uniform vec4 uShot;
  uniform vec4 uFocus;
  uniform vec2 uTravel;
  uniform vec2 uTable;
  uniform vec2 uView;
  uniform vec2 uFramed;
  uniform vec2 uCameraMove;
  uniform vec2 uFoliageAnchor;
  uniform vec2 uPointer;
  uniform float uClock;
  ${journeyShaders}
  const vec3 shutterColor = vec3(.030,.015,.008);

  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * .1031);
    q += dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),u.x),u.y);
  }
  vec2 cover(vec2 uv, float imageAspect, float origin, float width) {
    float aspect = uView.x * width;
    vec2 inset = min(vec2(1.), vec2(aspect / imageAspect, imageAspect / aspect));
    return (uv - .5) * inset + vec2(mix(.5, origin, 1. - inset.x), .5);
  }
  vec3 sampleShot(sampler2D image, vec4 meta, float focus, float travel, float table, float subject, float frame, float drift, float shutter) {
    if (abs(frame) > .5) {
      float width = mix(.512,.899,uView.y);
      float height = min(mix(.76,.53,uView.y),width*uView.x/mix(1.43,1.24,uView.y));
      vec2 size = vec2(width,height);
      vec2 center = vec2(mix(frame < 0. ? .305 : .694,.5,uView.y),mix(.494,.574+height*.5,uView.y));
      vec2 view = (vUv-center)/size + .5;
      vec2 edge = min(view,1.-view);
      float coverage = smoothstep(-.001, .001, min(edge.x,edge.y));
      vec3 mat = frame > 1.5 ? sRGBTransferEOTF(vec4(.9098,.851,.7569,1.)).rgb : vec3(.019,.011,.008);
      if (coverage < .001) {
        vec2 outside = max(-edge,0.);
        float shade = exp(-length(outside)*72.) * .15 * (1.-smoothstep(0.,.74,view.y));
        return mat * (1.-shade);
      }
      float aspect = uView.x * size.x / size.y;
      vec2 inset = min(vec2(1.),vec2(aspect / meta.x,meta.x / aspect));
      float zoom = 1.018 + drift*.065;
      vec2 offset = vec2((drift-.5)*.028, sin(drift*3.14159)*.016);
      if (frame < 0.) offset.x = -offset.x;
      vec2 uv = (view-.5) * inset / zoom + vec2(mix(.5,meta.y,1.-inset.x),.5) + offset*inset;
      vec4 sampled = texture2D(image, uv);
      vec3 action = subject > 3.5 ? sRGBTransferEOTF(sampled).rgb : sampled.rgb;
      return mix(mat, mix(action*meta.w,shutterColor,shutter), coverage);
    }
    vec2 uv = vUv;
    float crop = 1.024 + travel;
    vec2 aim = vec2(mix(.57, .64, uView.y), .5);
    if (subject > 4.5) {
      crop += .025*sin(uClock*.83) + uPointer.y*.018;
      uv += uPointer*vec2(.019,.014) + vec2(sin(uClock*.46)*.013, cos(uClock*.58)*.008);
    }
    uv = aim + (uv - aim) / crop;
    float field = step(.304,meta.z) * (1.-step(.317,meta.z));
    float hillside = mix(.22,.70,1.-smoothstep(.29,.67,uv.y));
    uv += uTravel * (abs(meta.z) + .1 + field*hillside);
    uv.y -= table * uView.y * .139;
    uv = cover(uv, meta.x, meta.y, 1.);
    if (meta.z < 0.) uv.x = 1.-uv.x;
    if (subject > 1.5 && subject < 2.5) {
      vec2 center = vec2(.686,.55);
      float growth = 1. + (uProcess.y-.8)*.13 + uProcess.z*.054;
      uv = center + (uv-center)/growth;
      float seam = roastCrease(uv);
      float closed = 1. - smoothstep(.32,.69,uProcess.y);
      uv.y += sign(seam)*exp(-abs(seam)*38.)*closed*.019;
    }
    float r = max(abs(vUv.x-uFocus.z) - .14, 0.);
    float blur = focus * (.0008 + .0027 * r);
    vec2 spread = vec2(blur, blur * meta.x);
    vec3 color = texture2D(image, uv).rgb;
    float awayFromSubject = smoothstep(.19,.46,length((vUv-vec2(uFocus.z,.54))*vec2(1.,.8)));
    if (focus * awayFromSubject > .18) {
      color *= .62;
      color += (texture2D(image, uv + spread).rgb + texture2D(image, uv - spread).rgb) * .19;
    }
    if (subject > .5 && subject < 1.5) color = ripenCherry(color);
    else if (subject > 1.5 && subject < 2.5) color = roastBean(color,uv);
    else if (subject > 4.5) {
      float light = .53 + sin(uClock*.63)*.14 + uPointer.x*.16;
      float surface = smoothstep(.027,.32,color.r);
      float glint = exp(-pow((uv.x*.81 + uv.y*.26-light)/.165,2.))*surface;
      color = color * (.92 + glint*.57) + vec3(.056,.021,.006)*glint;
    }
    return mix(color*meta.w,shutterColor,shutter);
  }
  void main() {
    float t = uShot.x;
    float flash = sin(t * 3.14159265);
    float cloud = 0.;
    if (uShot.y > .5 && uShot.y < 2.5 && flash > .02) cloud = noise(vUv * vec2(10.9, 5.4) + t * .19);
    float mask = t;
    float shutter = 0.;
    if (uShot.y > .5 && uShot.y < 1.5) {
      float diagonal = vUv.x * .64 + (1.-vUv.y) * .36 + (cloud-.5)*.19;
      mask = smoothstep(diagonal-.045,diagonal+.045,t*1.20-.10);
    } else if (uShot.y > 1.5 && uShot.y < 2.5) {
      float shimmer = sin(vUv.y*55. + cloud*12. - uClock*1.35);
      mask = smoothstep(.3,.72,t + (cloud-.5)*.43*flash + shimmer*.063*flash);
    } else if (uShot.y > 2.5 && uShot.y < 3.5) {
      mask = step(.5,t);
      float bar = (vUv.x*.6 + vUv.y*.4 - .5) * 1.6;
      shutter = pow(max(0.,sin(t*3.14159265)),3.) * (.38 + .39*smoothstep(-.55,.64,bar*(2.*mask-1.)));
    } else if (uShot.y > 3.5 && uShot.y < 4.5) {
      mask = step(.5,t);
    } else if (uShot.y > 4.5) {
      float bar = vUv.x * .76 + (1. - vUv.y) * .24;
      mask = smoothstep(bar-.07,bar+.07,t*1.14-.07);
    }

    vec3 color;
    if (mask <= .002) color = sampleShot(uFrom, uA, uFocus.x, uFocus.w, uTable.x, uSubject.x, uFramed.x, uCameraMove.x, shutter);
    else if (mask >= .998) color = sampleShot(uTo, uB, uFocus.y, uFocus.w*.57, uTable.y, uSubject.y, uFramed.y, uCameraMove.y, shutter);
    else color = mix(sampleShot(uFrom, uA, uFocus.x, uFocus.w, uTable.x, uSubject.x, uFramed.x, uCameraMove.x, 0.), sampleShot(uTo, uB, uFocus.y, uFocus.w*.57, uTable.y, uSubject.y, uFramed.y, uCameraMove.y, 0.), mask);

    float dawn = uShot.z;
    if (dawn > .001) {
      float distanceFog = noise(vec2(vUv.x*4.-uClock*.018,vUv.y*17.2+uClock*.013));
      float lowFog = exp(-pow((vUv.y-.48)/.115,2.))*(.44+.56*distanceFog)*dawn*.077;
      color = mix(color, vec3(.55,.53,.40), lowFog);
    }

    if (uShot.w > .001) {
      vec2 fit = min(vec2(1.),vec2(uView.x / 1.5, 1.5 / uView.x));
      // The source cuts through foliage at its right and bottom edges. Keep both edges past the view.
      vec2 shift = clamp(uTravel, vec2(-.014,-.010), vec2(.014,.010));
      vec2 anchor = uFoliageAnchor + shift - vec2(uView.y*.031,0.);
      float projection = mix(1.07,.87,uView.y);
      vec2 foreground = anchor + (vUv - vec2(1.,0.))*fit/projection;
      float bend = smoothstep(.06,.95,foreground.y);
      float tip = pow(clamp(.97-foreground.x,0.,1.),1.35);
      float sway = sin(uClock*.78 + foreground.y*4.3);
      float flutter = sin(uClock*1.39 + foreground.x*15. + foreground.y*10.);
      foreground += vec2(sway*.006 + flutter*tip*.016, cos(uClock*.95+foreground.y*6.1)*tip*.009)*bend;
      vec4 leaves = texture2D(uLeaves, foreground);
      float edgeWidth = clamp(fwidth(leaves.a)*.42, .022, .11);
      float cutout = smoothstep(.53-edgeWidth,.53+edgeWidth,leaves.a)*uShot.w;
      vec3 foliage = leaves.rgb * vec3(.76,.81,.70);
      color = mix(color, foliage, cutout);
    }

    float grain = hash(gl_FragCoord.xy + floor(uClock*16.)*13.2) - .5;
    float shadow = smoothstep(.52, 1.12, length((vUv-.5)*vec2(1.18,.90)));
    float openFrame = 1. - step(.5,abs(mix(uFramed.x,uFramed.y,mask)));
    color = color * (1. - shadow*.16*openFrame) + grain * mix(.001,.0042,openFrame) * (1. - min(1.,dot(color,vec3(.3,.57,.13))));
    gl_FragColor = vec4(max(color, vec3(0.)), 1.);
    #include <colorspace_fragment>
  }
`;

function readyTexture(texture: Texture, anisotropy: number) {
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = anisotropy;
  return texture;
}

function subjectKind(plate: PlateId, isVideo: boolean) {
  if (filmClips[plate]) return isVideo ? 4 : 3;
  if (plate === "opening") return 5;
  if (plate === "cherry") return 1;
  return plate === "roast" ? 2 : 0;
}

function frameStyle(plate: PlateId, stage: number) {
  if ((plate === "cherry" && stage === 2) || plate === "branch" || plate === "picking" || (plate === "seed" && stage === 2)) return 2;
  if (plate === "cooling") return -1;
  return plate === "hopper" || plate === "grounds" || plate === "tamp" ? 1 : 0;
}

function shotTravel(plate: PlateId, position: number) {
  const clip = filmClips[plate];
  return clip ? smooth(clip.start, clip.end, position) : motion.local;
}

export function FilmPlates({ report }: { report: (drawn: boolean, studio: number) => void }) {
  const plane = useRef<Mesh>(null);
  const material = useRef<ShaderMaterial>(null);
  const size = useThree(state => state.size);
  const anisotropy = useThree(state => Math.min(8, state.gl.capabilities.getMaxAnisotropy()));
  const assets = useRef({
    currentShot: null as ReturnType<typeof readShot> | null,
    textures: new Map<PlateId, Texture>(),
    footage: new Map<PlateId, Footage>(),
    waiting: new Set<PlateId>(),
    loader: new TextureLoader(),
    leaves: null as Texture | null,
    live: true,
  });
  const uniforms = useMemo(() => ({
    uFrom: { value: null }, uTo: { value: null }, uLeaves: { value: null },
    uA: { value: new Vector4() }, uB: { value: new Vector4() },
    uShot: { value: new Vector4() }, uFocus: { value: new Vector4() },
    uTravel: { value: new Vector2() }, uTable: { value: new Vector2() }, uView: { value: new Vector2() }, uClock: { value: 0 },
    uSubject: { value: new Vector2() }, uProcess: { value: new Vector3() }, uFramed: { value: new Vector2() },
    uCameraMove: { value: new Vector2() }, uFoliageAnchor: { value: new Vector2() }, uPointer: { value: new Vector2() },
  }), []);

  useEffect(() => {
    const state = assets.current;
    state.live = true;
    state.loader.load("/film/foreground.webp", texture => {
      if (state.live) state.leaves = readyTexture(texture, anisotropy);
      else texture.dispose();
    }, undefined, () => undefined);
    return () => {
      state.live = false;
      state.textures.forEach(texture => texture.dispose());
      state.textures.clear();
      state.footage.forEach(clip => clip.dispose());
      state.footage.clear();
      state.waiting.clear();
      state.currentShot = null;
      state.leaves?.dispose();
      state.leaves = null;
    };
  }, [anisotropy]);

  useFrame(({ camera, clock }, delta) => {
    const state = assets.current;
    if (!plane.current || !material.current) return;
    const inStory = motion.stage <= 5;
    plane.current.visible = false;
    report(false, 0);
    if (!inStory) return;

    const position = motion.stage + motion.local;
    const shot = readShot(position);
    if (state.currentShot !== shot) {
      state.currentShot = shot;
      for (const key of [shot.from.plate, shot.to.plate, shot.preload]) {
        const clip = filmClips[key];
        if (clip && !state.footage.has(key)) state.footage.set(key, new Footage(clip.src));
        if (state.textures.has(key) || state.waiting.has(key)) continue;
        state.waiting.add(key);
        state.loader.load(plates[key].file, texture => {
          if (state.live) state.textures.set(key, readyTexture(texture, anisotropy));
          else texture.dispose();
        }, undefined, () => { state.waiting.delete(key); });
      }
    }
    function frame(key: PlateId) {
      const clip = filmClips[key];
      if (!clip) return state.textures.get(key);
      return state.footage.get(key)?.sample((position - clip.start) / (clip.end - clip.start)) ?? state.textures.get(key);
    }
    const left = frame(shot.from.plate);
    const right = shot.from.plate === shot.to.plate ? left : frame(shot.to.plate);
    if (!left && !right) return;
    const blend = !left ? 1 : !right || shot.from.plate === shot.to.plate ? 0 : smooth(shot.from.at, shot.to.at, position);
    const fromId = left ? shot.from.plate : shot.to.plate;
    const toId = right ? shot.to.plate : shot.from.plate;
    const from = plates[fromId];
    const to = plates[toId];
    const u = material.current.uniforms;
    const compact = size.width < 768 ? 1 : 0;
    const dawn = smooth(.91, 1.21, position) * (1 - smooth(1.85, 2.17, position));
    const leafIn = smooth(.88, 1.18, position);
    const leafOut = smooth(1.35, 1.58, position);
    const leaves = state.leaves ? leafIn * (1-leafOut) : 0;
    const rack = Math.max(.0, Math.sin(blend * Math.PI)) * (shot.to.transition === 1 ? .48 : .37);
    const cupFocus = smooth(5.28, 5.77, position) * (1 - smooth(5.81, 6.10, position)) * .51;
    const focus = Math.max(rack, cupFocus);
    const creep = position < 1 ? .201 - smooth(0, 1, position) * .136 : .035 + .051 * smooth(.05, .8, motion.local);
    u.uFrom.value = left ?? right;
    u.uTo.value = right ?? left;
    u.uLeaves.value = state.leaves ?? left ?? right;
    u.uA.value.set(from.aspect, from.framing, from.depth, from.grade);
    u.uTable.value.set(Number(from === plates.table), Number(to === plates.table));
    u.uB.value.set(to.aspect, to.framing, to.depth, to.grade);
    u.uShot.value.set(blend, shot.to.transition, dawn, leaves);
    u.uFoliageAnchor.value.set(.87 + leafIn*.09 - leafOut*.071, .038 + leafIn*.028);
    u.uSubject.value.set(subjectKind(fromId, (left ?? right) instanceof VideoTexture), subjectKind(toId, (right ?? left) instanceof VideoTexture));
    u.uFramed.value.set(frameStyle(fromId,motion.stage),frameStyle(toId,motion.stage));
    u.uCameraMove.value.set(shotTravel(fromId,position),shotTravel(toId,position));
    const pointer = u.uPointer.value;
    const response = 1 - Math.exp(-Math.min(delta,.10)*5.8);
    pointer.x += (motion.x - pointer.x) * response;
    pointer.y += (motion.y - pointer.y) * response;
    u.uProcess.value.set(smooth(1.575, 1.77, position), smooth(3.24, 3.71, position),
      smooth(3.45, 3.51, position) * (1 - smooth(3.52, 3.60, position)));
    u.uFocus.value.set(focus, focus * .64, compact ? .5 : .67, creep);
    u.uView.value.set(size.width / size.height, compact);
    const tracking = (smooth(1.08, 1.87, position) - .5) * dawn;
    u.uTravel.value.set(camera.position.x * .037 + tracking * .125, (camera.position.y - .8) * .011 - tracking * .026);
    u.uClock.value = clock.elapsedTime;
    const studio = shot.from.plate === "table" ? 1 - (shot.to.plate === "table" ? 0 : blend) : shot.to.plate === "table" ? blend : 0;
    report(true, studio);
    plane.current.visible = true;
  }, -21);

  return (
    <mesh ref={plane} visible={false} renderOrder={-90} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} depthTest={false} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}
