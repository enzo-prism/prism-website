import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
ln=lambda *a:np.sqrt(sum(q*q for q in a))
def rbox(x,y,z,b,r):
    q=[np.abs(c)-h+r for c,h in zip((x,y,z),b)]
    return ln(*[np.maximum(c,0) for c in q])+np.minimum(np.maximum(q[0],np.maximum(q[1],q[2])),0)-r
def rect2(x,z,hx,hz,r):
    a,b=np.abs(x)-hx+r,np.abs(z)-hz+r
    return ln(np.maximum(a,0),np.maximum(b,0))+np.minimum(np.maximum(a,b),0)-r
def extrude(d2,y,h,r):   # rounded-edge extrusion
    a,b=d2+r,np.abs(y)-h+r
    return np.minimum(np.maximum(a,b),0)+ln(np.maximum(a,0),np.maximum(b,0))-r
def seg(x,y,z,a,b,r):
    a,b=np.array(a,float),np.array(b,float);ba=b-a;p=(x-a[0],y-a[1],z-a[2]);h=np.clip(sum(p[i]*ba[i] for i in range(3))/(ba@ba),0,1)
    return ln(*[p[i]-ba[i]*h for i in range(3)])-r
def su(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*k/4
def ss(a,b,k): return -su(-a,b,k)       # a minus b
def tri2(x,z,s,r):  # rounded triangle pointing +x
    d=-1e9
    for a in(180,60,-60):
        c,q=np.cos(np.radians(a)),np.sin(np.radians(a)); d=np.maximum(d,x*c+z*q-s)
    # exact outside distance for the corners
    P=[(2*s*np.cos(np.radians(t)),2*s*np.sin(np.radians(t))) for t in(0,120,240)]
    e=1e9
    for i in range(3):
        (ax,az),(bx,bz)=P[i],P[(i+1)%3];dx,dz=bx-ax,bz-az;h=np.clip(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);e=np.minimum(e,ln(x-ax-h*dx,z-az-h*dz))
    return np.where(d>0,e,-e)-r
def website(x,y,z):
    d=extrude(rect2(x,z,1.32,.95,.2),y,.2,.075)
    d=ss(d,seg(x,y,z,(-1.4,-.2,.52),(1.4,-.2,.52),.035),.03)
    for i in range(3): d=ss(d,ln(x+1.05-i*.2,y+.215,z-.735)-.07,.02)
    d=su(d,seg(x,y,z,(-.95,-.2,.2),(.35,-.2,.2),.1),.05)
    d=su(d,seg(x,y,z,(-.95,-.2,-.12),(-.05,-.2,-.12),.055),.04)
    d=su(d,seg(x,y,z,(-.88,-.2,-.55),(-.42,-.2,-.55),.15),.05)
    d=su(d,extrude(rect2(x-.78,z+.3,.32,.38,.09),y+.2,.07,.04),.04)
    return d
def content(x,y,z): return extrude(tri2(x,z,.52,.2),y,.36,.12)
def ads(x,y,z):
    c,s=np.cos(np.radians(14)),np.sin(np.radians(14)); u,w=x*c+z*s,-x*s+z*c; r=ln(y,w)
    # horn: a thick flared shell of revolution around u
    t=np.clip((u+.55)/1.65,0,1); R=.2+.78*t**1.55
    horn=np.maximum(np.abs(r-R+.07)-.085*(1-.25*t),np.maximum(-.6-u,u-1.1))*.72
    rim=ln(u-1.1,r-.93)-.1
    plug=extrude(r-.3,u+.72,.34,.1)
    d=su(su(horn,rim,.08),plug,.1)
    d=su(d,ln(u+.35,r*.9)-.22,.12)
    d=su(d,seg(x,y,z,(-.62,0,-.3),(-.42,0,-1.02),.15),.12)
    return d
def aeo(x,y,z):
    d=extrude(rect2(x,z-.12,1.15,.78,.42),y,.3,.16)
    h=np.clip((-.1-z)/1.0,0,1); cx=-.52-.42*h; d=su(d,np.maximum(ln((x-cx)*.92,y)-(.36-.30*h),np.maximum(z+.1,-1.1-z))*.85,.22)
    for i in(-1,0,1): d=np.maximum(d,-(ln(x-i*.52,y,z-.12)-.17))
    return d
def mesh(fn,n=230):
    b=(1.6,1.25,1.3); g=[np.linspace(-q,q,int(n*q/b[0])) for q in b]; X=np.meshgrid(*g,indexing='ij'); f=fn(*[a.astype(np.float32) for a in X])
    v,t,_,_=marching_cubes(f,0); sp=np.array([a[1]-a[0] for a in g]); G=np.gradient(f,*sp)
    nn=np.stack([map_coordinates(q,v.T,order=1) for q in G],1); nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9
    v=v*sp-np.array(b); T=v[t]; fnm=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); 
    if (fnm*nn[t].mean(1)).sum()<0: t=t[:,::-1]
    v[:,2]-=v[:,2].min()-.012
    return v.astype(np.float32),t.copy(),nn.astype(np.float32)
SH=dict(website=website,content=content,ads=ads,aeo=aeo)
