export const journeyShaders = `
  uniform vec2 uSubject;
  uniform vec3 uProcess;

  vec3 ripenCherry(vec3 original) {
    float fruit = smoothstep(.011,.11,original.r-original.g) * smoothstep(.024,.13,original.r);
    float light = max(original.r,dot(original,vec3(.29,.57,.14)));
    vec3 green = light * vec3(.53,.69,.18) + vec3(.005,.009,.001);
    vec3 blush = light * vec3(.93,.48,.085);
    vec3 color = mix(green,blush,smoothstep(.04,.63,uProcess.x));
    return mix(original,mix(color,original,smoothstep(.39,1.,uProcess.x)),fruit);
  }

  float roastCrease(vec2 uv) {
    return uv.y - .72*uv.x - .039 - sin(uv.x*17.)*.018;
  }

  vec3 roastBean(vec3 original, vec2 uv) {
    float heated = uProcess.y;
    float surface = smoothstep(.022,.16,original.r);
    float light = max(original.r,dot(original,vec3(.29,.57,.14)));
    vec3 green = light * vec3(.72,.83,.44) + vec3(.015,.019,.006);
    vec3 amber = light * vec3(.98,.64,.245);
    vec3 colored = mix(green,amber,smoothstep(.04,.51,heated));
    colored = mix(colored,original,smoothstep(.38,.96,heated));
    float crack = uProcess.z;
    float creaseDistance = abs(roastCrease(uv));
    float warmth = exp(-creaseDistance*109.)*surface*crack;
    return mix(original,colored,surface) + vec3(.137,.049,.011)*warmth;
  }

`;
