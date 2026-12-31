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
uniform float split;
uniform float pulse;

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
const float h = .069;
const float b = .014;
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
  vec3 r = normalize(d + .58*p);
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
  float spreadOut = clamp(.6+split,0.,1.);
  float gap = .141+.163*spreadOut;
  float twist = -.015 - spreadOut*(.175+.085*aim.y);
  float spin = .60+aim.x*.36+.17*split;
  float pitch = .39+aim.y*.285;
  mat3 world=mat3(1.);
  for(int i=0;i<3;++i){
    vec3 v=world[i];
    v.xz=turn(spin)*v.xz;
    v.yz=turn(pitch)*v.yz;
    v.xy=turn(.035+.19*aim.x)*v.xy;
    world[i]=v;
  }
  mat3 local = transpose(world);
  vec3 day = mix(vec3(.838,.867,.91),vec3(.965,.973,.987),smoothstep(-1.9,1.15,q.y+.26*q.x));
  vec3 dark = vec3(.013,.016,.027) + vec3(.065,.074,.122)*bell(length(q-vec2(.26,.12))*.98);
  vec3 col = mix(day,dark,night);
  float floorY = q.y+1.225;
  col *= 1.-.24*bell(floorY*9.)*bell((q.x+.04)*1.52)-.12*bell(floorY*3.8)*bell(q.x*.9);
  // Out-of-focus spectral reflections under each plate. As the stack
  // expands the narrow, foreshortened highlights separate on the floor.
  for(int i=-3;i<=3;i++){
    float j=float(i);
    vec3 edge=vec3(.842,-.486,j*gap);
    edge.xy=turn(twist*j)*edge.xy;
    edge=world*edge;
    vec2 foot=vec2(q.x-edge.x, floorY-.13*(1.+edge.y));
    float softness=.045+.14*(edge.y+1.16);
    float fade=bell((edge.y+1.15)*1.85);
    vec3 hue=spectrum(.5+.122*j);
    col+= (.09+.2*night)*fade*hue*bell(foot.x/softness)*bell(foot.y*5.);
    col+= .16*fade*(.45+hue)*bell((foot.x-.28*foot.y)/softness)*bell(foot.y*22.);
  }
  // One incident line illuminates all seven plates. The fan opens as
  // the distance between the plates grows.
  vec2 origin = vec2(-.76+.06*aim.x,-.34+.1*aim.y);
  vec2 delta = q-origin;
  float run = max(.0,-delta.x);
  float slope = mix(.53,.66,tall)+.1*aim.x+.025*aim.y;
  float spread = .18+(.15+.4*spreadOut)*run;
  float u = .5-(delta.y+run*slope)/spread;
  float strength = smoothstep(-.34,.22,-delta.x)*exp(-.285*run);
  float mask = smoothstep(-.08,.22,u)*(1.-smoothstep(.76,1.13,u));
  float filaments = .15+.62*pow(.5+.5*cos(u*44.+.24*run),14.);
  float glint=bell((run-pulse*3.5)*6.)*pulse;
  vec3 band = spectrum(u);
  col = mix(col,band,strength*mask*(.81+.14*night));
  col += strength*(.12*band+.13*spectrum(u*.58+.2)*bell((u-.5)*1.55));
  col += (.28+glint)*bell(length(delta)*3.);
  col += strength*mask*(band+.2)*(filaments+glint);
  col += strength*mask*(.32*bell((u-.16)*145.)+.57*bell((u-.72)*180.)+.32*bell((u-.54)*88.));
  col += vec3(.21,.33,.54)*strength*bell((u+.07)*16.)*.48;
  float ray = delta.y-(.38-aim.x*.135)*delta.x;
  col -= vec3(.066,.046,.023)*bell((ray+.29)*3.)*(1.-night);
  col += smoothstep(.0,.65,q.x)*(.145*bell(ray*4.)+.24*bell(ray*18.)+.86*bell(ray*145.))*mix(.51,1.2,night);
  vec3 eye = vec3(0.,0.,7.);
  vec3 d = local*normalize(vec3(q,-7.));
  vec3 p = local*eye, n=cap;
  float t=100.,plate=0.;
  // Front to back along the local z axis. No geometry buffers, depth
  // texture or per-face draw calls. Each plate has its own bevels.
  if(abs(q.x)<1.78 && abs(q.y)<1.78){
    for(int i=3;i>=-3;--i){
      float j=float(i);
      vec3 a=p-vec3(0.,0.,j*gap),v=d;
      mat2 inv=turn(-j*twist);
      a.xy=inv*a.xy;
      v.xy=inv*v.xy;
      vec3 normal;
      float dist=hit(a,v,false,normal);
      if(dist>.0){
        n=normal;t=dist;plate=j;
        break;
      }
    }
  }
  if(t<99.) {
    mat2 inv=turn(-plate*twist);
    p.z-=plate*gap;
    p.xy=inv*p.xy;
    d.xy=inv*d.xy;
    p+=d*t;
    mat3 layer=world*mat3(vec3(inv[0].x,inv[1].x,0.),vec3(inv[0].y,inv[1].y,0.),cap);
    vec3 reflection = studio(layer*p,layer*reflect(d,n));
    vec3 refracted = vec3(through(p,d,n,layer,1.49).r,
                          through(p,d,n,layer,1.52).g,
                          through(p,d,n,layer,1.566).b);
    float f = .04+.96*pow(max(0.,1.-abs(dot(d,n))),3.);
    vec3 tint = spectrum(.5+.122*plate);
    vec3 glass=mix(refracted,reflection,f);
    // A dichroic coating reflects a different colour at each angle.
    float edge = 1.;
    for(int i=0;i<14;++i){
      vec4 plane=faces[i];
      if(dot(n,plane.xyz)<.999) edge=min(edge,plane.w-dot(p,plane.xyz));
    }
    float broad = smoothstep(.82,.99,abs(n.z));
    vec3 hue = spectrum(.5+.45*sin(plate*.89+p.x*2.7+p.y*1.4+aim.x));
    glass *= mix(vec3(.72,.76,.82),.53+.62*tint,.55);
    glass += (.044+.11*night)*hue + tint*(.061+.1*night)*(1.-broad);
    glass += (tint+.11)*(.36*bell(edge*31.)+.24*bell((p.z+.04)*360.)*(1.-broad));
    if(broad>.5){
      // Ghost image of the next face through the front window.
      vec2 back = turn(twist)*(p.xy + d.xy*(gap/abs(d.z)));
      float rim=max(max(dot(right.xy,back),dot(left.xy,back)),-back.y)-.5;
      glass=mix(glass,col,.21+.25*smoothstep(-.08,.01,rim));
      for (int k=1;k<=6;++k) {
        float j=float(k);
        if(j>plate+3.) break;
        vec2 next=turn(twist*j)*(p.xy+d.xy*(gap*j/max(abs(d.z),.08)));
        float sdf=max(max(dot(right.xy,next),dot(left.xy,next)),-next.y)-.5;
        vec3 e=spectrum(.5+.122*(plate-j));
        float a=exp(-.24*j);
        glass*=1.-.41*a*bell((sdf+.021)*37.);
        glass+=a*(.78*bell(sdf*164.)*(e+.28)+.09*bell(sdf*9.)*e);
      }
      glass+= (.29+.55*hue)*bell((rim+.02)*138.);
      glass+= .28*tint*bell((rim+.055)*21.);
    }
    float tape=p.y+.29*p.x+.18*plate-.26*aim.x;
    glass *= 1.-.72*bell((tape-.26)*8.)*(1.-broad);
    glass += (1.-broad)*vec3(.76,.91,1.)*(.52*bell((tape-.08)*16.)+.76*bell((tape+.21)*104.));
    col = glass;
    col = min(col,vec3(.74))+.27*(1.-exp(-max(vec3(0.),col-.74)*3.));
    col += vec3(.86,.93,1.)*(.50*bell(edge*450.)+.09*bell(edge*82.));
    float beam = .5-(ray+.036)/max(.048,.21-.1*delta.x);
    col += spectrum(beam)*(.44+.27*bell((q.x+.41)*4.))*(1.-smoothstep(.1,1.6,q.x));
    col += (.1+.14*tint)*bell(ray*14.);
    col += vec3(1.)*.88*bell(ray*74.);
    col += (tint+.5)*.65*bell((plate+3.-6.*pulse)*1.85)*sin(pulse*3.14159);
  }
  vec3 corner = vec3(.842,-.486,h+3.*gap);
  corner.xy=turn(twist*3.)*corner.xy;
  corner=world*corner;
  vec2 flare=turn(.25)*(q-corner.xy*7./(7.-corner.z));
  float shine=.29+.69*bell((aim.x-.16)*6.);
  col += shine*(.82*bell(length(flare)*36.)+.16*bell(length(flare)*7.)
    +.65*bell(flare.y*420.)*bell(flare.x*6.)+.51*bell(flare.x*430.)*bell(flare.y*8.));
  return col;
}
void main(){
  vec2 center=mix(vec2(.748,.524),vec2(.5,.416),tall);
  float unit=mix(min(size.x*.161,size.y*.302),size.x*.286,tall);
  vec2 q=(gl_FragCoord.xy-size*center)/unit;
  vec3 c=scene(q);
  color=vec4(c,1.);
}`
