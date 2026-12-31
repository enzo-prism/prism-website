// A full-screen triangle. All lengths in the scene are relative to the glass.
export const vertex = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

export const fragment = `#version 300 es
precision highp float;
out vec4 color;
uniform vec2 size;
uniform vec2 aim;
uniform float night;
uniform float tall;

mat2 turn(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c,s,-s,c);
}

float bell(float x) { return exp2(-x*x); }
vec3 spectrum(float t) {
  return vec3(
    bell((t-.85)*4.) + .36*bell((t-.06)*10.),
    bell((t-.53)*4.6) + .32*bell((t-.33)*8.),
    1.15*bell((t-.235)*4.5)
  );
}

// The prism is the intersection of five half spaces. The next nine planes
// cut polished bevels along the joins, including both triangular rims.
const vec3 right = vec3(.8660254,.5,0.);
const vec3 left = vec3(-.8660254,.5,0.);
const vec3 base = vec3(0.,-1.,0.);
const vec3 cap = vec3(0.,0.,1.);
const float h = .57;
const float b = .024;
const vec4 faces[14] = vec4[](
  vec4(right,.5),vec4(left,.5),vec4(base,.5),vec4(cap,h),vec4(-cap,h),
  vec4(-right,1.-b*1.5),vec4(-left,1.-b*1.5),vec4(-base,1.-b*1.5),
  vec4(right+cap,.5+h-b)*.7071068,vec4(left+cap,.5+h-b)*.7071068,
  vec4(base+cap,.5+h-b)*.7071068,vec4(right-cap,.5+h-b)*.7071068,
  vec4(left-cap,.5+h-b)*.7071068,vec4(base-cap,.5+h-b)*.7071068
);

float hit(vec3 p, vec3 d, bool inside, out vec3 normal) {
  float lo = -100., hi = 100.;
  vec3 a = cap, z = -cap;
  for (int i=0; i<14; ++i) {
    vec4 f = faces[i];
    float v = dot(d,f.xyz);
    float t = (f.w-dot(p,f.xyz))/(abs(v)<.00001 ? .00001 : v);
    if (v < 0. && t > lo) { lo=t; a=f.xyz; }
    if (v >= 0. && t < hi) { hi=t; z=f.xyz; }
  }
  normal = inside ? -z : a;
  return hi < lo ? -1. : inside ? hi : lo;
}

// Long overhead strip lights, black flags and a white cyclorama. Sampling
// at the exit point as well as by direction keeps reflections in perspective.
vec3 studio(vec3 p, vec3 d) {
  vec3 r = normalize(d + .39*p);
  float x = r.x + .42*r.y;
  float y = r.y - .24*r.x;
  vec3 light = mix(vec3(.84,.88,.94),vec3(.025,.04,.075),night);
  light *= .4 + .68*smoothstep(-.8,.6,y);
  light *= .13+.87*smoothstep(.005,.04,abs(y+.17)-.1);
  light *= .14+.86*smoothstep(.0,.016,abs(x-.58)-.085);
  light += vec3(.91,.96,1.)*(.62*bell((x+.64)*5.)+1.5*bell((x+.59)*100.));
  light += vec3(1.,.99,.965)*(1.7*bell((y-.57)*19.)+.54*bell((y-.46)*5.));
  light += vec3(.64,.8,1.)*(1.4*bell((y+.62)*38.)+.38*bell((y+.61)*7.));
  light += vec3(1.)*(1.4*bell((x-.72)*60.)+.49*bell((x-.81)*12.));
  return light;
}

vec3 through(vec3 p, vec3 d, vec3 n, mat3 world, float ior) {
  d = refract(d,n,1./ior);
  vec3 sum = vec3(0.);
  float energy = 1.;
  for(int i=0;i<5;++i) {
    float t = hit(p,d,true,n);
    p += d*t;
    vec3 next = refract(d,n,ior);
    if(dot(next,next)>.5) {
      float f = .05+.95*pow(max(0.,1.-abs(dot(next,n))),5.);
      sum += energy*(1.-f)*studio(world*p,world*next);
      energy *= f;
      if(energy<.09) break;
    }
    d = reflect(d,n);
    energy *= .96;
  }
  return sum;
}

vec3 scene(vec2 q) {
  mat3 world = mat3(1.);
  for(int i=0;i<3;++i){
    vec3 v=world[i];
    v.xz=turn(.54+aim.x*.44)*v.xz;
    v.yz=turn(.33+aim.y*.24)*v.yz;
    v.xy=turn(-.18+.17*aim.x)*v.xy;
    world[i]=v;
  }
  mat3 local = transpose(world);
  vec3 day = mix(vec3(.862,.884,.919),vec3(.94,.953,.97),smoothstep(-1.7,1.4,q.y+.16*q.x));
  vec3 dark = vec3(.018,.023,.034) + vec3(.042,.06,.09)*bell(length(q-vec2(.4,.18)));
  vec3 col = mix(day,dark,night);
  float floorY = q.y+1.13;
  col *= 1.-.26*bell(floorY*8.)*bell((q.x+.04)*1.6)-.13*bell(floorY*2.5)*bell(q.x*.86);

  // The dispersed fan and its caustic on the floor.
  vec2 origin = (world*vec3(-.59,-.29,.2)).xy;
  vec2 delta = q-origin;
  float run = max(.0,-delta.x);
  float slope = mix(.52,.79,tall)+.105*aim.x+.04*aim.y;
  float spread = .14+.29*run;
  float u = .5-(delta.y+run*slope)/spread;
  float strength = smoothstep(-.18,.1,-delta.x)*exp(-.17*run);
  float mask = smoothstep(-.05,.23,u)*(1.-smoothstep(.78,1.1,u));
  float lines = .72+.29*bell((u-.25)*23.)+.23*bell((u-.7)*32.)+.12*bell((u-.89)*80.)+.09*bell((u-.41)*96.)+.12*bell((u-.43)*133.);
  vec3 band = spectrum(u)*lines;
  col = mix(col,band,strength*mask*mix(.86,1.,night));
  col += strength*(.2*band+.24*spectrum(u*.56+.22)*bell((u-.5)*1.6));
  col += .2*bell(length(delta)*3.);
  col += strength*(.18*bell((u-.21)*145.)+.32*bell((u-.72)*180.)+.12*bell((u-.54)*88.));
  col += vec3(.21,.33,.54)*strength*bell((u+.07)*16.)*.4;
  // Incident beam.
  float slopeIn = .39-aim.x*.16;
  float ray = delta.y-slopeIn*delta.x;
  col -= vec3(.066,.046,.023)*bell((ray+.29)*3.)*(1.-night);
  col += smoothstep(.0,.65,q.x)*(.19*bell(ray*4.)+.36*bell(ray*16.)+.44*bell(ray*88.))*mix(.39,1.,night);

  vec3 eye = vec3(0.,0.,6.);
  vec3 d = normalize(vec3(q,-6.));
  vec3 p = local*eye, n;
  d = local*d;
  float t = hit(p,d,false,n);
  if(t>0.) {
    p += d*t;
    vec3 reflection = studio(world*p,world*reflect(d,n));
    vec3 refracted = vec3(through(p,d,n,world,1.494).r,
                          through(p,d,n,world,1.515).g,
                          through(p,d,n,world,1.543).b);
    float f = .12+.88*pow(max(0.,1.-abs(dot(d,n))),3.);
    col = mix(refracted,reflection,f);
    col *= mix(.72,.7,night);
    // Roll off broad highlights before adding the polished rim.
    col = min(col,vec3(.68))+.29*(1.-exp(-max(vec3(0.),col-.68)*3.));
    col += vec3(.04,.06,.09)*bell((p.x-.28)*4.);
    float edge = 1.;
    for(int i=0;i<14;++i){
      vec4 plane=faces[i];
      if(dot(n,plane.xyz)<.999) edge=min(edge,plane.w-dot(p,plane.xyz));
    }
    col += vec3(.81,.91,1.)*(.63*bell(edge*240.)+.14*bell(edge*49.));
    float beam = .5-(ray+.05)/max(.08,.26-.14*delta.x);
    col += spectrum(beam)*(.56+.28*bell((q.x+.41)*4.))*(1.-smoothstep(.1,.71,q.x));
    col += .10*bell(ray*11.);
    col += vec3(1.)*.56*bell(ray*38.)*smoothstep(-.6,.34,q.x);
  }
  // A star at the front bevel, aligned to the facet as the glass turns.
  vec3 corner = world*vec3(.823,-.475,h);
  vec2 flare = turn(.22)*(q-corner.xy*6./(6.-corner.z));
  float shine = .48+.52*bell((aim.x-.19)*5.);
  col += shine*(.75*bell(length(flare)*30.)+.19*bell(length(flare)*6.)
    +.56*bell(flare.y*390.)*bell(flare.x*5.)+.51*bell(flare.x*370.)*bell(flare.y*8.));
  return col;
}
void main(){
  vec2 center=mix(vec2(.757,.52),vec2(.5,.416),tall);
  float unit=mix(min(size.x*.18,size.y*.325),size.x*.315,tall);
  vec2 q=(gl_FragCoord.xy-size*center)/unit;
  vec3 c=scene(q);
  color=vec4(c,1.);
}`
