# Standing glass prism, slit of sun, spectrally traced floor light.
import bpy, sys, math, numpy as np, json, os, time
a=json.loads(sys.argv[sys.argv.index('--')+1])
P=dict(mode='day',w=960,h=600,spp=64,phi=[0.0],out='/tmp/x',S=1.7,H=2.5,elev=21,az=205,slit=0.42,n0=1.475,n1=1.645,
       cam=[-1.6,-7.6,6.6],look=[-1.75,-0.55,0.35],lens=46,N=700,tex=1800,span=20.0,gain=1.0,u0=0.0,fmt='PNG',far=22.0,start=0,blur=2.3,thr=0.0,depth='8',cache='',only='',idx=None,keep=[],azs=None,key=150,edge=1.0)
P.update(a)
S,H=P['S'],P['H']; R=S/math.sqrt(3)
# ---------- spectrum -> linear sRGB
lam=np.linspace(400,690,40)
def g(x,m,s1,s2): s=np.where(x<m,s1,s2); return np.exp(-.5*((x-m)/s)**2)
X=1.056*g(lam,599.8,37.9,31)+.362*g(lam,442,16,26.7)-.065*g(lam,501.1,20.4,26.2)
Y=.821*g(lam,568.8,46.9,40.5)+.286*g(lam,530.9,16.3,31.1)
Z=1.217*g(lam,437,11.8,36)+.681*g(lam,459,26,13.8)
M=np.array([[3.2406,-1.5372,-.4986],[-.9689,1.8758,.0415],[.0557,-.2040,1.0570]])
rgb=(M@np.stack([X,Y,Z])).T

_hex=[(400,'8a5cf6'),(430,'7a5cf8'),(462,'4a7dff'),(488,'35b6f2'),(512,'33cfa0'),(536,'5fd86c'),(560,'c9de4a'),(580,'ffd23f'),(600,'ff9d2e'),(622,'ff6a35'),(650,'f8412f'),(690,'e8352c')]
def _lin(h): v=np.array([int(h[i:i+2],16)/255 for i in(0,2,4)]); return np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)
_L=np.array([_lin(h) for _,h in _hex]); _x=[a for a,_ in _hex]
rgb=np.stack([np.interp(lam,_x,_L[:,k]) for k in range(3)],1)
rgb/=rgb.sum(0,keepdims=True)   # white-balanced: all wavelengths together = white
nidx=P['n0']+(P['n1']-P['n0'])*((1/lam**2-1/690**2)/(1/400**2-1/690**2))
rng=np.random.default_rng(7)
def cpath(i): return f"{P['cache']}{i:02d}.npy"
def tri(phi):
    ang=np.radians(phi)+np.radians([90,210,330]); return np.stack([R*np.cos(ang),R*np.sin(ang)],1)
def trace(phi):
    V=tri(phi); c=np.roll(V,-1,0)-V; nrm=np.stack([c[:,1],-c[:,0]],1); nrm/=np.linalg.norm(nrm,axis=1)[:,None]; off=(nrm*V).sum(1)
    T=P['tex']; sp=P['span']; img=np.zeros((T*T,3))
    el=math.radians(P['elev']); az=math.radians(P['az'])
    N=P['N']; nu,nz=N,int(N*2.6)
    for li,l in enumerate(lam):
        u=((np.arange(nu)[:,None]+rng.random((nu,nz)))/nu-.5)*P['slit']+P['u0']; z=((np.arange(nz)[None]+rng.random((nu,nz)))/nz)
        # soft slit edges + sun disc
        A=az+rng.normal(0,.0035,u.shape); E=el+rng.normal(0,.004,u.shape)
        D=np.stack([np.cos(A)*np.cos(E),np.sin(A)*np.cos(E),-np.sin(E)],-1).reshape(-1,3)
        far=P["far"]; top=H+far*math.tan(el)
        o=np.stack([-math.cos(az)*far-math.sin(az)*u,-math.sin(az)*far+math.cos(az)*u,z*top],-1).reshape(-1,3)
        w=np.full(len(o),1.0)
        n=nidx[li]
        def splat(p,d,w):
            t=p[:,2]/-d[:,2]; ok=(t>=0)&(d[:,2]<-1e-4); q=p[ok]+d[ok]*t[ok,None]; ww=w[ok]
            x=(q[:,0]/sp+.5)*T; y=(q[:,1]/sp+.5)*T; m=(x>1)&(x<T-2)&(y>1)&(y<T-2); x,y,ww=x[m],y[m],ww[m]
            ix=x.astype(int); iy=y.astype(int); fx,fy=x-ix,y-iy
            acc=np.zeros(T*T)
            for dx,dy,f in((0,0,(1-fx)*(1-fy)),(1,0,fx*(1-fy)),(0,1,(1-fx)*fy),(1,1,fx*fy)):
                acc+=np.bincount((iy+dy)*T+ix+dx,ww*f,T*T)
            img[:]+=acc[:,None]*rgb[li]
        def hit(p,d,inside):
            dn=d[:,:2]@nrm.T; po=p[:,:2]@nrm.T
            with np.errstate(divide='ignore',invalid='ignore'): t=(off-po)/dn
            if inside:
                t=np.where(dn>1e-9,t,np.inf); k=t.argmin(1); return t[np.arange(len(t)),k],k
            ten=np.where(dn<0,t,-np.inf); tex=np.where(dn>0,t,np.inf); outside_par=((np.abs(dn)<=1e-9)&(po>off)).any(1)
            k=ten.argmax(1); te=ten.max(1); tx=tex.min(1); te=np.where((te<tx)&(te>1e-6)&~outside_par,te,np.inf); return te,k
        t,k=hit(o,D,False); zz=o[:,2]+D[:,2]*np.where(np.isfinite(t),t,0); hitm=np.isfinite(t)&(zz<H)&(zz>0)
        splat(o[~hitm],D[~hitm],w[~hitm])
        p=o[hitm]+D[hitm]*t[hitm,None]; d=D[hitm]; w=w[hitm]; nn=np.concatenate([nrm[k[hitm]],np.zeros((hitm.sum(),1))],1)
        def fres(ci,n1,n2):
            s2=(n1/n2)**2*(1-ci**2); tir=s2>=1; ct=np.sqrt(np.clip(1-s2,0,1))
            rs=((n1*ci-n2*ct)/(n1*ci+n2*ct))**2; rp=((n1*ct-n2*ci)/(n1*ct+n2*ci))**2; return np.where(tir,1,(rs+rp)/2),ct
        ci=-(d*nn).sum(1); F,ct=fres(ci,1,n)
        splat(p+nn*1e-5,d+2*ci[:,None]*nn,w*F)
        d=d/n+(ci/n-ct)[:,None]*nn; w=w*(1-F)
        for b in range(4):
            t,k=hit(p-0*nn,d,True) if b==0 else hit(p,d,True)
            q=p+d*t[:,None]; ok=q[:,2]>0; q,d2,w2,k2=q[ok],d[ok],w[ok],k[ok]
            nn=np.concatenate([nrm[k2],np.zeros((len(k2),1))],1); ci=(d2*nn).sum(1); F,ct=fres(ci,n,1)
            dout=d2*n+(ct-n*ci)[:,None]*nn; m=F<1
            splat(q[m]+nn[m]*1e-5,dout[m],(w2*(1-F))[m])
            d=d2-2*ci[:,None]*nn; w=w2*F; p=q-nn*1e-6
            if w.max(initial=0)<.02: break
    area=(P['slit']*top*math.cos(el))/(nu*nz); px=(sp/T)**2
    img=img*area/px/math.sin(el)/ (1) 
    return img.reshape(T,T,3)
def blur(im,s):
    r=int(3*s)+1; k=np.exp(-.5*(np.arange(-r,r+1)/s)**2); k/=k.sum()
    for ax in(0,1): im=np.apply_along_axis(lambda v:np.convolve(v,k,'same'),ax,im) if im.shape[0]<400 else fftblur(im,k,ax)
    return im
def fftblur(im,k,ax):
    n=im.shape[ax]; K=np.fft.rfft(np.roll(np.pad(k,(0,n-len(k))),-(len(k)//2))); sh=[1]*im.ndim; sh[ax]=-1
    return np.fft.irfft(np.fft.rfft(im,axis=ax)*K.reshape(sh),n,axis=ax)
def light(i):   # traced, blurred floor light for frame i (cached; day and night share it)
    global rng
    f=cpath(i) if P['cache'] else ''
    if f and P['only']!='trace':
        while not os.path.exists(f): time.sleep(1)
    if f and os.path.exists(f): return np.load(f)
    rng=np.random.default_rng(7); P['az']=P['azs'][i]; I=np.clip(blur(trace(P['phi'][i]),P['blur']),0,None).astype(np.float32)
    if f: np.save(f+'.part.npy',I); os.replace(f+'.part.npy',f)
    return I
IDX=P['idx'] if P['idx'] is not None else list(range(len(P['phi'])))
if P['only']=='trace':
    import glob
    for i in IDX:
        while len(glob.glob(P['cache'].rsplit('/',1)[0]+'/*.npy'))>=52: time.sleep(3)
        if all(os.path.exists(f"{m}-{'wide' if 'wide-' in P['cache'] else 'tall'}/{i:02d}.png") for m in('day','night')) and i not in P['keep']: continue
        t0=time.time(); light(i); print('TRACE',i,round(time.time()-t0,1),flush=True)
    os._exit(0)
# ---------- scene
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices()
for d in pr.devices: d.use=d.type=='METAL'
sc.cycles.device='GPU'; sc.cycles.samples=P['spp']; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=P['thr'] or sc.cycles.adaptive_threshold; print('THR',sc.cycles.adaptive_threshold,flush=True); sc.cycles.denoiser='OPENIMAGEDENOISE'; sc.cycles.denoising_use_gpu=True
sc.cycles.max_bounces=16; sc.cycles.transmission_bounces=16; sc.cycles.caustics_refractive=False; sc.cycles.caustics_reflective=False
sc.render.resolution_x=P['w']; sc.render.resolution_y=P['h']; sc.view_settings.view_transform='Standard'
sc.render.image_settings.file_format=P['fmt']; sc.render.image_settings.color_depth=P['depth'] if P['fmt']=='PNG' else '8'; sc.render.use_persistent_data=True
if P['fmt']=='WEBP': sc.render.image_settings.quality=90
day=P['mode']=='day'
def mat(name): m=bpy.data.materials.new(name); m.use_nodes=True; m.node_tree.nodes.clear(); return m,m.node_tree.nodes,m.node_tree.links
T=P['tex']
ti=bpy.data.images.new('alb',T,T,float_buffer=True,alpha=False); ti.colorspace_settings.name='Non-Color'
te=bpy.data.images.new('emi',T,T,float_buffer=True,alpha=False); te.colorspace_settings.name='Non-Color'
m,n,l=mat('floor'); o=n.new('ShaderNodeOutputMaterial'); add=n.new('ShaderNodeAddShader'); df=n.new('ShaderNodeBsdfDiffuse'); em=n.new('ShaderNodeEmission')
geo=n.new('ShaderNodeNewGeometry'); mp=n.new('ShaderNodeVectorMath'); mp.operation='MULTIPLY_ADD'; mp.inputs[1].default_value=(1/P['span'],)*3; mp.inputs[2].default_value=(.5,.5,0)
l.new(geo.outputs['Position'],mp.inputs[0])
for im,sock in((ti,df.inputs['Color']),(te,em.inputs['Color'])):
    x=n.new('ShaderNodeTexImage'); x.image=im; x.extension='EXTEND'; x.interpolation='Cubic'; l.new(mp.outputs[0],x.inputs[0]); l.new(x.outputs[0],sock)
l.new(df.outputs[0],add.inputs[0]); l.new(em.outputs[0],add.inputs[1]); l.new(add.outputs[0],o.inputs[0])
bpy.ops.mesh.primitive_plane_add(size=80); bpy.context.object.data.materials.append(m)
# glass with a 3-channel dispersion
g_,n,l=mat('glass'); o=n.new('ShaderNodeOutputMaterial'); prev=None
for col,ior in(((1,0,0,1),1.50),((0,1,0,1),1.535),((0,0,1,1),1.575)):
    b=n.new('ShaderNodeBsdfGlass'); b.inputs['Color'].default_value=col; b.inputs['IOR'].default_value=ior; b.inputs['Roughness'].default_value=0.0
    if prev is None: prev=b.outputs[0]
    else: s=n.new('ShaderNodeAddShader'); l.new(prev,s.inputs[0]); l.new(b.outputs[0],s.inputs[1]); prev=s.outputs[0]
l.new(prev,o.inputs[0])
va=n.new('ShaderNodeVolumeAbsorption'); va.inputs['Color'].default_value=(.86,.95,.97,1); va.inputs['Density'].default_value=.10; l.new(va.outputs[0],o.inputs['Volume'])
V=tri(0); vs=[(x,y,0.004) for x,y in V]+[(x,y,H) for x,y in V]
me=bpy.data.meshes.new('p'); me.from_pydata(vs,[],[(2,1,0),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)]); me.update()
pr_=bpy.data.objects.new('prism',me); sc.collection.objects.link(pr_); me.materials.append(g_)
bv=pr_.modifiers.new('b','BEVEL'); bv.width=.022; bv.segments=3
pr_.visible_shadow=False if False else True
def area(loc,rot_to,size,power,col=(1,1,1),sy=None):
    d=bpy.data.lights.new('a','AREA'); d.energy=power; d.size=size; d.color=col
    if sy: d.shape='RECTANGLE'; d.size_y=sy
    ob=bpy.data.objects.new('a',d); ob.location=loc; sc.collection.objects.link(ob)
    from mathutils import Vector
    ob.rotation_euler=(Vector(rot_to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return ob
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; nt.nodes.clear(); wo=nt.nodes.new('ShaderNodeOutputWorld')
bg=nt.nodes.new('ShaderNodeBackground'); tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); wv=nt.nodes.new('ShaderNodeTexWave'); rp=nt.nodes.new('ShaderNodeValToRGB')
nt.links.new(tc.outputs['Generated'],wv.inputs['Vector']); wv.wave_type='BANDS'; wv.bands_direction='X'; wv.inputs['Scale'].default_value=1.1; wv.inputs['Distortion'].default_value=1.5; wv.inputs['Detail'].default_value=0
rp.color_ramp.elements[0].position=.30; rp.color_ramp.elements[1].position=.62
if day: rp.color_ramp.elements[0].color=(.16,.19,.24,1); rp.color_ramp.elements[1].color=(1.12,1.12,1.12,1)
else: rp.color_ramp.elements[0].color=(.0,.0,.0,1); rp.color_ramp.elements[1].color=(.055,.06,.075,1)
nt.links.new(wv.outputs['Fac'],rp.inputs[0]); 
lp=nt.nodes.new('ShaderNodeLightPath'); mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'
flat=(.86,.875,.90,1) if day else (.006,.007,.010,1)
mx.inputs[6].default_value=flat; nt.links.new(rp.outputs[0],mx.inputs[7]); gl=nt.nodes.new('ShaderNodeMath'); gl.operation='MAXIMUM'; nt.links.new(lp.outputs['Is Glossy Ray'],gl.inputs[0]); nt.links.new(lp.outputs['Is Transmission Ray'],gl.inputs[1])
nt.links.new(gl.outputs[0],mx.inputs[0]); nt.links.new(mx.outputs[2],bg.inputs[0]); nt.links.new(bg.outputs[0],wo.inputs[0])
if day:
    area((3.5,6,8),(-1,0,0),4.5,P['key'],(1,.985,.96))
else:
    area((4,5,6),(0,0,1),.5,22,(.8,.88,1),4); area((-5,3,4),(0,0,1),.3,10,(.9,.92,1),4)
cam=bpy.data.cameras.new('c'); cam.lens=P['lens']; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
from mathutils import Vector
co.location=P['cam']; co.rotation_euler=(Vector(P['look'])-Vector(P['cam'])).to_track_quat('-Z','Y').to_euler()
for i in IDX:
    phi=P['phi'][i]; dst=f"{P['out']}{i:02d}.png" if not P['out'].endswith('.png') else P['out']
    if os.path.exists(dst): continue
    t0=time.time(); I=light(i)*P['gain']; t1=time.time()
    mxv=I.max(-1,keepdims=True); mn=I.min(-1,keepdims=True)
    if day:
        base=np.array([.872,.884,.902]); k=np.clip(mxv*1.25,0,1)**.8
        hue=I/np.maximum(mxv,1e-4); hue=hue**1.0
        alb=base*((1-k)+k*(hue*.97+.0)); emi=.42*np.clip(I,0,1.1)*np.array([1,.985,.95])
        chroma=(mxv-mn)/np.maximum(mxv,1e-4); emi=emi*(1+ .15*chroma)
    else:
        alb=np.full_like(I,.055); emi=1.0*np.clip(I,0,3)
    for im,ar in((ti,alb),(te,emi)):
        buf=np.ones((T,T,4),np.float32); buf[...,:3]=ar; im.pixels.foreach_set(buf.ravel()); im.update(); im.update_tag()
    pr_.rotation_euler=(0,0,math.radians(phi))
    sc.render.filepath=dst[:-4]+'.part.png'; bpy.ops.render.render(write_still=True); os.replace(dst[:-4]+'.part.png',dst); print('FRAME',i,round(t1-t0,1),round(time.time()-t1,1),flush=True)
