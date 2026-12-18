import { Color, MeshPhysicalMaterial, Texture } from "three";

export function stoneware(texture: Texture, saucer: boolean) {
  const material = new MeshPhysicalMaterial({
    color: saucer ? "#dcc8a4" : "#e4d2b1",
    roughness: .49,
    metalness: 0,
    envMapIntensity: .73,
    clearcoat: .22,
    clearcoatRoughness: .38,
    specularIntensity: .70,
  });

  material.onBeforeCompile = shader => {
    shader.uniforms.clayMap = { value: texture };
    shader.uniforms.clayFoot = { value: new Color("#8f6948") };
    shader.uniforms.claySaucer = { value: saucer ? 1 : 0 };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>
        varying vec3 clayPosition;
        varying vec3 clayAxis;
      `)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        clayPosition = position;
        clayAxis = normal;
      `);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 clayPosition;
        varying vec3 clayAxis;
        uniform sampler2D clayMap;
        uniform vec3 clayFoot;
        uniform float claySaucer;

        vec3 sampleSlip(vec3 p, vec3 n) {
          vec3 weight = pow(abs(n), vec3(5.));
          weight /= max(dot(weight, vec3(1.)), .001);
          vec3 materialXY = texture2D(clayMap, p.xy * vec2(.84,1.02) + vec2(.31,.47)).rgb;
          vec3 materialXZ = texture2D(clayMap, p.xz * .74 + vec2(.18,.30)).rgb;
          vec3 materialZY = texture2D(clayMap, p.zy * vec2(.88,1.02) + vec2(.63,.19)).rgb;
          return materialXY * weight.z + materialXZ * weight.y + materialZY * weight.x;
        }
      `)
      .replace("#include <color_fragment>", `#include <color_fragment>
        vec3 localAxis = normalize(clayAxis);
        vec3 mineral = sampleSlip(clayPosition, localAxis);
        float relief = dot(mineral,vec3(.34,.5,.16));
        float r = length(clayPosition.xz);
        float turn = atan(clayPosition.z,clayPosition.x);
        float thinRim = smoothstep(.389,.447,clayPosition.y + sin(turn*7.)*.013) * (1.-claySaucer);
        float saucerRim = smoothstep(1.39,1.50,r) * claySaucer;
        float rim = max(thinRim,saucerRim);
        float kiln = (.42 + .58*smoothstep(-.59,.38,clayPosition.y))*(1.-claySaucer)+claySaucer;
        float bodySlip = .76 + .30 * kiln;
        float inside = smoothstep(.08,.64,-dot(localAxis.xz,normalize(clayPosition.xz + vec2(1e-5))));
        float potteryWell = inside * (1.-smoothstep(-.43,.35,clayPosition.y)) * (1.-claySaucer);
        float dryClay = (1.-smoothstep(-.759,-.714,clayPosition.y)) * (1.-claySaucer);
        float warmRim = rim * (.14 + .43*smoothstep(.36,.63,relief));
        vec3 glaze = diffuseColor.rgb * mix(vec3(.55),mineral*1.32,.55) * bodySlip;
        glaze *= 1. - .23 * potteryWell;
        glaze = mix(glaze,glaze * vec3(1.14,.86,.65),warmRim);
        diffuseColor.rgb = mix(glaze,clayFoot*(.86 + .35*relief),dryClay*.80);
      `)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + (.57-relief)*.29 - rim*.105 + dryClay*.27, .30, .91);
      `)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        float surfaceHeight = relief*.0042;
        vec3 dx = dFdx(-vViewPosition);
        vec3 dy = dFdy(-vViewPosition);
        vec3 dU = cross(dy,normal);
        vec3 dV = cross(normal,dx);
        float determinant = dot(dx,dU);
        vec3 gradient = sign(determinant) * (dFdx(surfaceHeight)*dU + dFdy(surfaceHeight)*dV);
        normal = normalize(abs(determinant)*normal - gradient);
      `);
  };

  return material;
}
