# Renders the homepage prism scene (prism.py) as lossless masters for
# scripts/encode-light-frames.mjs. Needs Blender 5.2 on the PATH and about 2 GB
# of disk; all 176 frames take 2 to 3 hours on an M5 Max.
#
# Usage, from an empty folder outside the repo (day-wide/ etc. are written there):
#   python3 <repo>/scripts/light-scene/render.py trace &  # traces the floor light once per frame
#   python3 <repo>/scripts/light-scene/render.py all      # one frame at a time; both resume where they stopped
import glob,json,os,time,subprocess,sys
PRISM=os.path.join(os.path.dirname(os.path.abspath(__file__)),'prism.py')
C=os.environ.get('LIGHT_CACHE','/tmp/prism-light-cache/'); os.makedirs(C,exist_ok=True)
def sweep(a,d,n): return [round(a+d*i/(n-1),3) for i in range(n)]
SH=dict(tex=2400,span=38,N=600,blur=2.3)
SET=dict(wide=dict(azs=sweep(238,30,48),phi=sweep(104.5,22,48),elev=14,cam=[-1.9,-10.2,8.6],look=[-2.55,0.35,0.0],lens=46,w=2880,h=1800),
         tall=dict(azs=sweep(276,24,40),phi=sweep(143,18,40),elev=15,cam=[-0.3,-13.2,11.4],look=[-0.35,1.1,0],lens=58,w=1600,h=2668))
STILL=dict(wide=(26,3840,2400),tall=(18,2000,3335))
def go(**k):
    p=subprocess.Popen(['blender','-b','--python-exit-code','1','--python',PRISM,'--',json.dumps(k)],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
    for l in p.stdout:
        if any(x in l for x in('FRAME','TRACE','Error','rror:')): print(k.get('out') or k['cache'],l.strip(),flush=True)
    if p.wait(): sys.exit(f'failed {k.get("out")}')
if sys.argv[1]=='all':
    Q=dict(spp=1024,thr=.003,depth='16')
    for s in SET:
        for m in ('day','night'): go(**dict(SH,**SET[s],**Q,cache=C+s+'-',mode=m,out=f'{m}-{s}/'))
    for s,(i,w,h) in STILL.items():
        for m in ('day','night'): go(**{**SH,**SET[s],**Q,'cache':C+s+'-','idx':[i],'mode':m,'out':os.getcwd()+f'/still-{m}-{s}.png','w':w,'h':h})
    print('DONE all'); sys.exit()
job=sys.argv[1]
for s,v in SET.items():
    base=dict(SH,**v,cache=C+s+'-')
    if job=='trace':
        n=len(v['phi']); ps=[]
        for q in range(2): ps.append(subprocess.Popen(['blender','-b','--python',PRISM,'--',json.dumps(dict(base,only='trace',keep=[STILL[s][0]],idx=list(range(q,n,2))))],stdout=subprocess.DEVNULL))
        
        while any(p.poll() is None for p in ps) or C and glob.glob(C+s+'-*.npy') and len(glob.glob(C+s+'-*.npy'))>1:
            for f in glob.glob(C+s+'-??.npy'):   # drop a cached trace once both renders exist (keep the still's frame)
                i=int(f[-6:-4])
                if i!=STILL[s][0] and all(os.path.exists(f'{m}-{s}/{i:02d}.png') for m in('day','night')): os.remove(f)
            time.sleep(4)
        print('traced',s,flush=True)
    else: go(**base,mode=job,out=f'{job}-{s}/',spp=1024,thr=.003,depth='16')
if job!='trace':
    for s,(i,w,h) in STILL.items(): go(**dict(SH,**SET[s],cache=C+s+'-',idx=[i],mode=job,out=f'still-{job}-{s}.png',spp=1024,thr=.003,depth='16') | dict(w=w,h=h))
print('DONE',job)
