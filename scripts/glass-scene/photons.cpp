// Spectral photon tracer: parallel sun through a closed glass mesh onto the floor z=0.
// usage: photons mesh.bin out.f32 tex span cx cy az el n0 n1 raysPerLam absR absG absB sunBlur cut
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <cmath>
#include <algorithm>
#include <random>
#include <thread>
#include <cstring>
using namespace std; typedef float F;
struct V{F x,y,z;}; inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};} inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};} inline V operator*(V a,F s){return{a.x*s,a.y*s,a.z*s};}
inline F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};} inline V norm(V a){return a*(1/sqrtf(dot(a,a)));}
struct T{V a,e1,e2,n0,n1,n2,c;}; struct N{V lo,hi;int l,r,s,n;};
vector<T> t; vector<N> nd;
int build(int s,int n){N k;k.lo={1e9,1e9,1e9};k.hi={-1e9,-1e9,-1e9};
 for(int i=s;i<s+n;i++)for(V p:{t[i].a,t[i].a+t[i].e1,t[i].a+t[i].e2}){k.lo={min(k.lo.x,p.x),min(k.lo.y,p.y),min(k.lo.z,p.z)};k.hi={max(k.hi.x,p.x),max(k.hi.y,p.y),max(k.hi.z,p.z)};}
 k.s=s;k.n=n;k.l=k.r=-1;int id=nd.size();nd.push_back(k);
 if(n>4){V d=k.hi-k.lo;int ax=d.x>d.y?(d.x>d.z?0:2):(d.y>d.z?1:2);auto g=[&](const T&q){return ax==0?q.c.x:ax==1?q.c.y:q.c.z;};
 nth_element(t.begin()+s,t.begin()+s+n/2,t.begin()+s+n,[&](const T&a,const T&b){return g(a)<g(b);});int l=build(s,n/2),r=build(s+n/2,n-n/2);nd[id].l=l;nd[id].r=r;}
 return id;}
bool box(const N&k,V o,V i,F best){F a=(k.lo.x-o.x)*i.x,b=(k.hi.x-o.x)*i.x,mn=min(a,b),mx=max(a,b);a=(k.lo.y-o.y)*i.y;b=(k.hi.y-o.y)*i.y;mn=max(mn,min(a,b));mx=min(mx,max(a,b));a=(k.lo.z-o.z)*i.z;b=(k.hi.z-o.z)*i.z;mn=max(mn,min(a,b));mx=min(mx,max(a,b));return mx>=max(mn,0.f)&&mn<best;}
int hit(V o,V d,F&best,F&U,F&W){V i={1/d.x,1/d.y,1/d.z};int st[64],sp=0,h=-1;st[sp++]=0;best=1e9;
 while(sp){const N&k=nd[st[--sp]];if(!box(k,o,i,best))continue;if(k.l<0){for(int q=k.s;q<k.s+k.n;q++){V p=cross(d,t[q].e2);F de=dot(t[q].e1,p);if(fabsf(de)<1e-12)continue;F iv=1/de;V s=o-t[q].a;F u=dot(s,p)*iv;if(u<0||u>1)continue;V r=cross(s,t[q].e1);F v=dot(d,r)*iv;if(v<0||u+v>1)continue;F tt=dot(t[q].e2,r)*iv;if(tt>1e-4f&&tt<best){best=tt;h=q;U=u;W=v;}}}else{st[sp++]=k.l;st[sp++]=k.r;}}
 return h;}
int main(int c,char**v){FILE*f=fopen(v[1],"rb");int n;fread(&n,4,1,f);vector<F>b(n*18);fread(b.data(),4,n*18,f);fclose(f);
 int TX=atoi(v[3]);F span=atof(v[4]),cx=atof(v[5]),cy=atof(v[6]),az=atof(v[7])*M_PI/180,el=atof(v[8])*M_PI/180,n0=atof(v[9]),n1=atof(v[10]);long R=atol(v[11]);F ab[3]={(F)atof(v[12]),(F)atof(v[13]),(F)atof(v[14])};F sb=atof(v[15]);
 for(int i=0;i<n;i++){F*q=&b[i*18];T k;k.a={q[0],q[1],q[2]};k.e1=V{q[3],q[4],q[5]}-k.a;k.e2=V{q[6],q[7],q[8]}-k.a;k.n0={q[9],q[10],q[11]};k.n1={q[12],q[13],q[14]};k.n2={q[15],q[16],q[17]};k.c=k.a+(k.e1+k.e2)*(1/3.f);t.push_back(k);}
 build(0,n);
 V D={cosf(az)*cosf(el),sinf(az)*cosf(el),-sinf(el)};V S=norm(cross(D,{0,0,1})),UP=cross(S,D);
 V ctr=(nd[0].lo+nd[0].hi)*.5f;F rad=sqrtf(dot(nd[0].hi-nd[0].lo,nd[0].hi-nd[0].lo))*.5f*1.02f;
 const int L=36;F lam[L],rgb[L][3],tot[3]={0,0,0};
 F hx[12]={400,430,462,488,512,536,560,580,600,622,650,690};unsigned hc[12]={0x8a5cf6,0x7a5cf8,0x4a7dff,0x35b6f2,0x33cfa0,0x5fd86c,0xc9de4a,0xffd23f,0xff9d2e,0xff6a35,0xf8412f,0xe8352c};
 for(int i=0;i<L;i++){lam[i]=400+290.f*i/(L-1);int k=0;while(k<10&&hx[k+1]<lam[i])k++;F w=(lam[i]-hx[k])/(hx[k+1]-hx[k]);for(int j=0;j<3;j++){auto g=[&](unsigned h){F s=((h>>(16-8*j))&255)/255.f;return s<=.04045f?s/12.92f:powf((s+.055f)/1.055f,2.4f);};rgb[i][j]=g(hc[k])*(1-w)+g(hc[k+1])*w;tot[j]+=rgb[i][j];}}
 for(int i=0;i<L;i++)for(int j=0;j<3;j++)rgb[i][j]/=tot[j];
 int NT=4;vector<vector<F>> im(NT,vector<F>(TX*TX*4,0.f));vector<thread> th;
 F cell=(2*rad)*(2*rad)/R, px=(span/TX)*(span/TX); F W0=cell/px/sinf(el);
 for(int q=0;q<NT;q++)th.emplace_back([&,q]{mt19937 g(77+q);uniform_real_distribution<F>u(0,1);normal_distribution<F>nr(0,1);auto&I=im[q];
  auto splat=[&](V p,V d,F w,int li,bool blocked){if(d.z>-1e-4)return;F tt=-p.z/d.z;V h=p+d*tt;F x=((h.x-cx)/span+.5f)*TX-.5f,y=((h.y-cy)/span+.5f)*TX-.5f;if(x<1||y<1||x>TX-2||y>TX-2)return;int ix=x,iy=y;F fx=x-ix,fy=y-iy;for(int a=0;a<2;a++)for(int e=0;e<2;e++){F ww=w*(a?fx:1-fx)*(e?fy:1-fy);F*o=&I[((iy+e)*TX+ix+a)*4];if(blocked)o[3]+=ww/L;else for(int j=0;j<3;j++)o[j]+=ww*rgb[li][j];}};
  for(long r=0;r<R*L/NT;r++){int li=r%L;F l=lam[li];F idx=n0+(n1-n0)*((1/(l*l)-1/(690.f*690.f))/(1/(400.f*400.f)-1/(690.f*690.f)));
   // band absorption, smooth between the three primaries
   F tb=min(1.f,max(0.f,(l-470)/60)),tr=min(1.f,max(0.f,(l-560)/50));F A=ab[2]*(1-tb)+ab[1]*tb*(1-tr)+ab[0]*tr;
   V o=ctr-D*(rad*3)+S*((u(g)*2-1)*rad)+UP*((u(g)*2-1)*rad);V d=norm(D+S*(nr(g)*sb)+UP*(nr(g)*sb));F w=W0;bool in=false,first=true;
   for(int b=0;b<14;b++){F tt,U,W;int h=hit(o,d,tt,U,W);if(h<0){if(!in&&!first)splat(o,d,w,li,false);break;}
    if(!in&&d.z<0&&-o.z/d.z<tt){if(!first)splat(o,d,w,li,false);break;}
    if(first){splat(o,d,W0,li,true);first=false;}
    V p=o+d*tt;V N0=norm(t[h].n0*(1-U-W)+t[h].n1*U+t[h].n2*W);V gn=norm(cross(t[h].e1,t[h].e2));if(dot(gn,N0)<0)gn=gn*-1;
    if(in)w*=expf(-A*tt);bool ent=dot(d,gn)<0;V nn=ent?N0:N0*-1.f;F ci=-dot(d,nn);if(ci<=0){nn=ent?gn:gn*-1.f;ci=-dot(d,nn);}
    F a=ent?1:idx,z=ent?idx:1,e=a/z,s2=e*e*(1-ci*ci),Fr=1,ct=0;if(s2<1){ct=sqrtf(1-s2);F rs=(a*ci-z*ct)/(a*ci+z*ct),rp=(a*ct-z*ci)/(a*ct+z*ci);Fr=(rs*rs+rp*rp)/2;}
    if(u(g)<Fr){d=norm(d+nn*(2*ci));}else{d=norm(d*e+nn*(e*ci-ct));in=ent;}
    o=p+d*2e-4f; if(o.z<=0&&d.z<0&&!in){break;} if(w<W0*.004)break;}
  }});
 for(auto&x:th)x.join();for(int q=1;q<NT;q++)for(size_t i=0;i<im[0].size();i++)im[0][i]+=im[q][i];
 f=fopen(v[2],"wb");fwrite(im[0].data(),4,im[0].size(),f);fclose(f);}
