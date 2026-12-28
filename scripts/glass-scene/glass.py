"""One service object in glass, lit by the photon map from photons.cpp.
Settings come as one JSON argument; render.sh lists the ones published."""
import bpy,sys,json,math,os,subprocess,numpy as np,time
HERE=os.path.dirname(os.path.abspath(__file__)); WORK=os.environ.get('GLASS_WORK','/tmp/glass'); sys.path.insert(0,HERE); from shapes import SH,mesh
from mathutils import Vector
P=dict(shape='content',mode='day',yaw=[-28],w=640,h=480,spp=48,out=WORK+'/t',sun=62,elev=34,rays=1500000,tex=1600,span=13.0,cam=[-.2,-8.8,5.0],look=[-.62,0,.95],lens=62,blur=2.0,floor=[.880,.897,.916],n0=1.48,n1=1.70,pt=2.6,trans=0)
P.update(json.loads(sys.argv[-1]))
# absorption per unit length (r,g,b)
AB=dict(website=(2.9,1.05,.02),content=(.02,.62,2.6),ads=(5.2,.12,2.6),aeo=(.62,1.9,.03))[P['shape']]
os.makedirs(WORK+'/cache',exist_ok=True); mc=f"{WORK}/cache/{P['shape']}.npz"
if os.path.exists(mc): z=np.load(mc); v,t,nn=z['v'],z['t'],z['n']
else: v,t,nn=mesh(SH[P['shape']]); np.savez(mc,v=v,t=t,n=nn)
C=(-1.2,-1.2)
def photons(yaw):
    c,s=math.cos(math.radians(yaw)),math.sin(math.radians(yaw)); M=np.array([[c,-s,0],[s,c,0],[0,0,1]],np.float32)
    key=f"{WORK}/cache/{P['shape']}-{yaw:.2f}-{P['sun']}-{P['elev']}-{P['rays']}-{P['tex']}.npy"
    if os.path.exists(key): return np.load(key).astype(np.float32)
    V=v@M.T; N=nn@M.T; b=np.concatenate([V[t].reshape(-1,9),N[t].reshape(-1,9)],1).astype(np.float32)
    pid=os.getpid(); mb=f'{WORK}/cache/m{pid}.bin'; ob=f'{WORK}/cache/o{pid}.bin'
    with open(mb,'wb') as f: np.array([len(b)],np.int32).tofile(f); b.tofile(f)
    # the sun travels toward the viewer's left: azimuth is its travel direction
    subprocess.run([str(x) for x in [WORK+'/photons',mb,ob,P['tex'],P['span'],C[0],C[1],180+P['sun'],P['elev'],P['n0'],P['n1'],P['rays'],*[a*P['pt'] for a in AB],.012]],check=True)
    I=np.fromfile(ob,np.float32).reshape(P['tex'],P['tex'],4); os.remove(mb); os.remove(ob)
    from scipy.ndimage import gaussian_filter
    I=np.stack([gaussian_filter(I[...,k],P['blur']) for k in range(4)],-1); I=I.astype(np.float16); np.save(key,I); return I.astype(np.float32)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; cy=sc.cycles
cy.device='CPU'; cy.samples=P['spp']; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.02; cy.max_bounces=14; cy.transmission_bounces=14; cy.caustics_refractive=False; cy.caustics_reflective=False
sc.render.threads_mode='FIXED'; sc.render.threads=P.get('threads',4)
sc.render.resolution_x=P['w']; sc.render.resolution_y=P['h']; sc.view_settings.view_transform='Standard'; sc.render.image_settings.file_format='PNG'; sc.render.use_persistent_data=True
day=P['mode']=='day'; T=P['tex']
def mat(n): m=bpy.data.materials.new(n); m.use_nodes=True; m.node_tree.nodes.clear(); return m,m.node_tree.nodes,m.node_tree.links
em=bpy.data.images.new('e',T,T,float_buffer=True,alpha=False); em.colorspace_settings.name='Non-Color'
m,n,l=mat('floor'); o=n.new('ShaderNodeOutputMaterial'); e=n.new('ShaderNodeEmission'); g=n.new('ShaderNodeNewGeometry'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/P['span'],1/P['span'],1); mp.inputs['Location'].default_value=(.5-C[0]/P['span'],.5-C[1]/P['span'],0)
x=n.new('ShaderNodeTexImage'); x.image=em; x.extension='EXTEND'; x.interpolation='Cubic'; l.new(g.outputs['Position'],mp.inputs[0]); l.new(mp.outputs[0],x.inputs[0]); l.new(x.outputs[0],e.inputs[0]); l.new(e.outputs[0],o.inputs[0])
bpy.ops.mesh.primitive_plane_add(size=120); bpy.context.object.data.materials.append(m)
G,n,l=mat('glass'); o=n.new('ShaderNodeOutputMaterial'); prev=None
for col,ior in(((1,0,0,1),1.490),((0,1,0,1),1.510),((0,0,1,1),1.532)):
    b=n.new('ShaderNodeBsdfGlass'); b.inputs['Color'].default_value=col; b.inputs['IOR'].default_value=ior; b.inputs['Roughness'].default_value=0
    if prev is None: prev=b.outputs[0]
    else: s=n.new('ShaderNodeAddShader'); l.new(prev,s.inputs[0]); l.new(b.outputs[0],s.inputs[1]); prev=s.outputs[0]
l.new(prev,o.inputs[0]); va=n.new('ShaderNodeVolumeAbsorption'); d=max(AB); va.inputs['Color'].default_value=(*[1-a/d for a in AB],1); va.inputs['Density'].default_value=d*(1 if day else .55); l.new(va.outputs[0],o.inputs['Volume'])
me=bpy.data.meshes.new('g'); me.from_pydata(v.tolist(),[],t.tolist()); me.materials.append(G); me.normals_split_custom_set_from_vertices(nn.tolist()); me.update(); ob=bpy.data.objects.new('g',me); sc.collection.objects.link(ob)
for p in me.polygons: p.use_smooth=True
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; nt.nodes.clear(); L=nt.links; N=nt.nodes.new
wo=N('ShaderNodeOutputWorld'); bg=N('ShaderNodeBackground'); tc=N('ShaderNodeTexCoord'); wv=N('ShaderNodeTexWave'); rp=N('ShaderNodeValToRGB'); wv.bands_direction='X'; wv.inputs['Scale'].default_value=1.15; wv.inputs['Distortion'].default_value=1.2; wv.inputs['Detail'].default_value=0; L.new(tc.outputs['Generated'],wv.inputs['Vector'])
rp.color_ramp.elements[0].position=.3; rp.color_ramp.elements[1].position=.62
c0,c1=((.22,.25,.31,1),(1.25,1.25,1.25,1)) if day else ((0,0,0,1),(.30,.32,.38,1)); rp.color_ramp.elements[0].color=c0; rp.color_ramp.elements[1].color=c1; L.new(wv.outputs['Fac'],rp.inputs[0]); L.new(rp.outputs[0],bg.inputs[0]); L.new(bg.outputs[0],wo.inputs[0])
def area(loc,to,sx,sy,pw,col=(1,1,1)):
    d=bpy.data.lights.new('a','AREA'); d.shape='RECTANGLE'; d.size=sx; d.size_y=sy; d.energy=pw; d.color=col; q=bpy.data.objects.new('a',d); q.location=loc; q.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(q)
area((3.6,4.5,5.5),(0,0,1),1.2,5,700 if day else 620); area((-5,-2,4.5),(0,0,1),.5,4,220 if day else 130,(.9,.95,1))
cam=bpy.data.cameras.new('c'); cam.lens=P['lens']; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; co.location=P['cam']; co.rotation_euler=(Vector(P['look'])-Vector(P['cam'])).to_track_quat('-Z','Y').to_euler()
# contact occlusion under the glass, so it sits
yy,xx=np.mgrid[0:T,0:T]; 
fl=np.array(P['floor'])
for i,yaw in enumerate(P['yaw']):
    dst=f"{P['out']}{i:02d}.png" if len(P['yaw'])>1 else P['out']+'.png'
    if os.path.exists(dst) and P.get('resume'): continue
    t0=time.time(); I=photons(yaw); t1=time.time(); c=I[...,:3]; sh=np.clip(I[...,3:],0,1)
    if day:
        lit=(1-sh)+np.clip(c,0,2.2)          # 1 in open sun
        E=fl*(.44+.56*np.clip((1-sh)+1.22*np.clip(c,0,2.2),0,1.3))+np.clip(c-.9,0,2)*.12
    else: E=np.array([.0045,.0052,.0075])+.85*np.clip(c,0,3)
    buf=np.ones((T,T,4),np.float32); buf[...,:3]=E; em.pixels.foreach_set(buf.ravel()); em.update(); em.update_tag()
    ob.rotation_euler=(0,0,math.radians(yaw)); sc.render.filepath=dst; bpy.ops.render.render(write_still=True); print('FRAME',P['shape'],P['mode'],i,round(t1-t0,1),round(time.time()-t1,1),flush=True)
