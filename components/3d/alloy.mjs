// Designed for an orthographic camera. The reflection rig is analytic:
// no environment texture, network request or per-frame readback.
export const vertexShader = /* glsl */ `
uniform float uTime;
uniform float uWarp;
varying vec3 vNormal;
varying vec3 vPos;
void main() {
  vec3 p = position;
  float wave = sin(p.y * 6.0 + uTime) * cos(p.x * 4.0 - uTime * .6);
  p += normal * wave * uWarp * (.015 + .012 * p.z);
  vNormal = normalize(normalMatrix * normal);
  vPos = (modelViewMatrix * vec4(p,1.)).xyz;
  gl_Position = projectionMatrix * vec4(vPos,1.);
}`;

export const fragmentShader = /* glsl */ `
varying vec3 vNormal;
varying vec3 vPos;
uniform float uTime;
uniform float uWarp;
uniform vec3 uTint;
float ramp(float a, float b, float x) { return smoothstep(a,b,x); }
float stripe(float x, float size, float soft) {
  return 1. - ramp(size, size + soft, abs(x));
}
void main() {
  vec3 n = normalize(vNormal);
  n = normalize(n + .034 * uWarp * cos(9.*vPos.yxz + 4.*vPos.zxy + uTime*.42));
  vec3 r = reflect(vec3(0.,0.,-1.), n);
  float edge = pow(max(0.,1.-abs(n.z)), 3.);
  float h = r.y + .22*sin(r.x*3. + r.z*1.65 + .65) - .2*r.z;
  float w = r.x + .18*cos(4.*r.z+h*2.);
  float l = .044 + .19 * ramp(-.39, .5, h);
  l += .65 * ramp(.15, .92, h) + .22 * stripe(h-.48,.13,.33);
  l *= 1. - .86 * ramp(.2,.28,w) * (1.-ramp(.34,.6,w));
  l += .56 * stripe(h-.34,.015,.034) + .66*stripe(h-.7,.05,.055);
  l *= .26 + .74 * ramp(-.75,.16,r.z);
  l += .76 * stripe(w+.8,.014,.11) * ramp(-.46,.35,h);
  l += .48 * stripe(h+.17,.025,.26) * ramp(-.1,.55,r.x);
  l += .47 * stripe(h+.61,.04,.2) * (1. - ramp(-.57, .07, w));
  vec3 c = vec3(.95,.97,1.) * l;
  float hot = stripe(h+.69+.31*r.x,.145,.285);
  hot *= .25 + .75 * ramp(-.8,.32,w+.29*r.z);
  c += uTint * (hot*1.1 + .42*stripe(h+.43,.005,.05)*ramp(-.4,.2,r.x));
  c += vec3(1.,.76,.43)*.76*stripe(h+.63+.31*r.x,.01,.05)*hot;
  c += .53*stripe(w-.9,.016,.055) * ramp(-.7,.12,r.z);
  c *= .62 + .38*ramp(-5.25,-4.65,vPos.z);
  c = mix(c, mix(uTint,vec3(.98),ramp(-.3,.4,vPos.y)), edge*.85);
  float grain = fract(sin(dot(mod(gl_FragCoord.xy, 128.), vec2(12.9898,78.233))) * 43758.5453);
  gl_FragColor = vec4(c + (grain-.5)*.029,1.);
}`;
