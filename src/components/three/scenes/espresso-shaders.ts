export const noise = `
float hash(vec2 p) {
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p) {
  vec2 i=floor(p), f=fract(p);
  vec2 s=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),s.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),s.x),s.y);
}
float fbm(vec2 p) {
  return noise(p)*.54+noise(p*2.04)*.29+noise(p*4.09)*.17;
}
`;

export const planeVertex = `
varying vec2 uvPlane;
void main() {
  uvPlane=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}
`;

export const coffeeVertex = `
varying vec2 uvPlane;
varying vec3 worldPosition;
uniform float tick;
uniform float energy;
uniform vec2 hit;
void main() {
  uvPlane=uv;
  vec3 p=position;
  float r=length(p.xy);
  float d=length(p.xy-hit);
  float meniscus=pow(clamp(r,0.,1.),23.)*.014;
  float wave=sin(d*36.-tick*16.)*exp(-d*4.)*(1.-smoothstep(.85,1.,r))*energy*.015;
  p.z+=meniscus+wave;
  worldPosition=(modelMatrix*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(worldPosition,1.);
}
`;

export const coffeeFragment = `
varying vec2 uvPlane;
varying vec3 worldPosition;
uniform float tick;
uniform float energy;
uniform float fill;
uniform float force;
uniform vec2 hit;
${noise}

float tinyBubbles(vec2 p,float coverage) {
  vec2 cell=floor(p);
  float chance=hash(cell+3.73);
  vec2 origin=vec2(hash(cell+1.3),hash(cell+8.7))*.42+.29;
  float r=length(fract(p)-origin);
  float radius=mix(.07,.26,chance);
  float edge=max(fwidth(r),.025);
  float rim=smoothstep(radius-edge*2.,radius-edge*.8,r)*(1.-smoothstep(radius,radius+edge,r));
  return rim * step(.732,chance)*coverage;
}
void main() {
  vec2 p=(uvPlane-.5)*2.;
  float r=length(p);
  vec2 fromImpact=p-hit;
  float d=length(fromImpact);
  float angle=atan(fromImpact.y,fromImpact.x);
  float movement=tick*.125;
  vec2 flow=p+vec2(sin(p.y*6.2-movement),cos(p.x*5.6+movement))*vec2(.080,.100);
  flow-=fromImpact/(d+.13)*exp(-d*2.2)*force*.13;
  float eddy=fbm(flow*4.1+vec2(movement*.22,-movement*.14));
  float rimProfile = r + (eddy-.53)*.23;
  float ring=smoothstep(.67,.94,rimProfile);
  float marble=fbm((flow+vec2(sin(angle*2.8+d*7.)*.12,-sin(angle*2.+d*6.3)*.14))*7.7);
  float smokeFoam=smoothstep(.47,.69,marble+(eddy-.49)*.22);
  float bloom=exp(-d*3.8)*(.012+force*.23)*smoothstep(.29,.74,eddy);
  float crema=clamp((ring*.77+smokeFoam*(.15+.17*force))*smoothstep(.05,.70,fill)+bloom,0.,.85);
  float fine=fbm(flow*45.4);
  float fizz=tinyBubbles(flow*71.,crema)+tinyBubbles(flow*111.+.8,crema)*.45;
  vec3 espresso=mix(vec3(.015,.0049,.0017),vec3(.112,.028,.0075),eddy*.78+fine*.1);
  vec3 amber=mix(vec3(.22,.059,.017),vec3(.50,.191,.052),.35+marble*.45+fine*.16);
  vec3 surface=mix(espresso,amber,crema*.91);
  float wall=1.-smoothstep(.015,.049,1.-r);
  surface=mix(surface,vec3(.065,.024,.009),wall*.6);
  float phase=d*37.7-tick*15.8+sin(angle*4.+d*8.)*.23;
  float amplitude=exp(-d*3.5)*energy*(1.-wall*.7);
  float ripple=cos(phase)*amplitude;
  vec3 eye=normalize(cameraPosition-worldPosition);
  vec3 N=normalize(vec3((fromImpact.x/(d+.02))*ripple*.16+p.x*wall*.18,1.,fromImpact.y/(d+.02)*ripple*.13-p.y*wall*.19));
  vec3 reflected=reflect(-eye,N);
  float ribbon=pow(max(0.,dot(reflected,normalize(vec3(-.44,.72,-.26)))),32.);
  float broad=pow(max(0.,dot(reflected,normalize(vec3(.31,.88,-.23)))),8.);
  float fresnel=.055+.49*pow(1.-clamp(dot(N,eye),0.,1.),4.);
  surface+=(vec3(.78,.61,.42)*ribbon*.68+vec3(.25,.18,.10)*broad*.41)*(fresnel+.13)*(.85-.29*crema);
  surface+=vec3(.37,.21,.086)*fizz*.28 + vec3(.073,.03,.009)*max(0.,ripple)*.52;
  surface+=vec3(.16,.073,.024)*exp(-d*23.)*force;
  gl_FragColor=vec4(surface,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export const steamFragment = `
varying vec2 uvPlane;
uniform float tick;
uniform float density;
${noise}
void main() {
  vec2 p=uvPlane;
  float y=p.y;
  float rise=tick*.29;
  float warp=fbm(vec2(p.x*4.6+y*.5,y*6.1-rise));
  float drift=(fbm(vec2(y*4.9-rise,3.14))-.5)*y*.75+sin(y*6.1-rise*1.76)*y*.10;
  float driftTwo=drift*.68 + cos(y*8.6+rise*1.21)*(.034+y*.083);
  float edge=exp(-pow((p.x-.46-drift)/(.034+y*.139),2.));
  float thread=exp(-pow((p.x-.57-driftTwo)/(.029+y*.095),2.));
  float shape=smoothstep(.07,.28,y)*(1.-smoothstep(.57,1.,y));
  float chop=smoothstep(.27,.714,warp);
  float alpha=(edge*.19+thread*.105)*chop*shape*density;
  alpha*=smoothstep(0.,.15,p.x)*(1.-smoothstep(.85,1.,p.x));
  gl_FragColor=vec4(.82,.76,.66,alpha);
}
`;

export const shadowFragment = `
varying vec2 uvPlane;
uniform float occlusion;
void main() {
  vec2 p=(uvPlane-.5)*2.;
  vec2 core=(p+vec2(.01,-.06))*vec2(1.22,1.34);
  vec2 penumbra=(p+vec2(.17,-.11))*vec2(.94,1.17);
  float narrow=exp(-dot(core,core)*5.9);
  float soft=exp(-dot(penumbra,penumbra)*3.3);
  float edge=1.-smoothstep(.75,1.,length(p));
  gl_FragColor=vec4(.022,.009,.005,min(.91,edge*(narrow*.66+soft*.17)*occlusion));
}
`;
