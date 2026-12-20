// One full-screen fragment shader: a single soft, glowing, mirrored "signal" form — a stem with a pair of curling,
// bulb-tipped arms. It is always the same object; scrolling only moves its control points (see engine.js), so every
// section change is a continuous flow rather than a switch between different shapes.
// Everything (background colour included) is drawn here, so the colour and the shape can never drift apart.
export const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`

export const FRAG = `precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uIntro;
uniform vec2 uCenter;
uniform float uScale;
uniform float uAmt;
uniform vec2 uMouse;
uniform vec2 uP[9];
uniform float uRad[9];
uniform vec3 uStem;
uniform vec3 uBg;
uniform vec3 uCore;
uniform vec3 uGlow;

float capsule(vec2 p, vec2 a, vec2 b, float ra, float rb){
  vec2 pa=p-a, ba=b-a;
  float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-5),0.,1.);
  return length(pa-ba*h)-mix(ra,rb,h)*1.2;
}
float smin(float a, float b, float k){
  float h=max(k-abs(a-b),0.)/k;
  return min(a,b)-h*h*k*.25;
}

void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec2 p=(uv-.5)*vec2(uRes.x/uRes.y,1.);
  p-=uCenter;
  p-=uMouse*.025;
  p/=max(uScale*(.6+.4*uIntro),.001);
  float t=uTime*.5;
  // a slow ripple through the whole form
  p+=.006*vec2(sin(p.y*11.+t*1.7),sin(p.x*9.-t*1.3));
  p.x=abs(p.x);

  // stem
  float d=capsule(p,vec2(0.,uStem.x),vec2(0.,uStem.y),uStem.z,uStem.z*1.35);
  // arm: a chain of round cones, smoothly merged
  for(int i=0;i<8;i++){
    d=smin(d,capsule(p,uP[i],uP[i+1],uRad[i],uRad[i+1]),.1);
  }

  float body=smoothstep(.1,-.07,d);
  float inside=clamp(-d/.12,0.,1.);
  float halo=exp(-max(d,0.)*6.);
  float wide=exp(-max(d,0.)*2.4);

  vec3 col=uBg;
  col=mix(col,uGlow,wide*.22*uAmt);
  col=mix(col,uGlow,halo*.5*uAmt);
  vec3 lit=mix(uGlow,uCore,pow(inside,.75));
  col=mix(col,lit,body*uAmt);
  col=mix(uBg,col,uIntro);
  float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  col+=(g-.5)*(9./255.);
  gl_FragColor=vec4(col,1.);
}`
