import json,pickle,math,re,numpy as np
from shapely.geometry import Polygon,Point,LineString,MultiPolygon
from shapely.ops import unary_union,linemerge
from shapely import affinity
D=pickle.load(open('/tmp/mz/parsed.pkl','rb'));T=pickle.load(open('/tmp/mz/T.pkl','rb'))
PJ=json.load(open('/tmp/mz/plan.json'));SL=json.load(open('/tmp/mz/shoplinks.json'))
S=0.3;H=5.5
FL={'UG':-1,'EG':0,'1OG':1,'2OG':2,'3OG':3,'4OG':4,'5OG':5}
shell0={f:[x for x in v['floor'] if x[0]=='#dedde0'][0] for f,v in D.items()}
ref=shell0['EG'][1].centroid
def tfg(f,g):
    sx,sy,tx,ty=T[f];c=shell0[f][1].centroid
    g=affinity.scale(g,sx,sy,origin=(c.x,c.y));g=affinity.translate(g,ref.x-c.x+tx,ref.y-c.y+ty)
    return affinity.affine_transform(g,[S,0,0,S,-500*S,-300*S])
def tfp(f,x,y):
    sx,sy,tx,ty=T[f];c=shell0[f][1].centroid
    X=(x-c.x)*sx+ref.x+tx;Y=(y-c.y)*sy+ref.y+ty;return ((X-500)*S,(Y-300)*S)
titles={}
for L in PJ['levels']:
    for l in L['locations']:titles[l['id']]=re.sub(r',\s*(B|GF|1st|2nd|3rd|4th|5th)$','',l['title']).strip()
norm=lambda s:re.sub(r'[^a-z0-9]','',s.lower().replace('´',"'").replace('mister','mr'))
urls={}
for r in SL:
    n=norm(r['name']);u=(r['web'] or r['social'] or [None])[0]
    if u and n: urls[n]=u
EXTRA={'ansons':'https://www.ansons.de/','alex':'https://www.alex-gastro.de/','jwmarriothotel':'https://www.marriott.com/en-us/hotels/frajw-jw-marriott-hotel-frankfurt/overview/'}
def url_for(name):
    n=norm(name)
    if n in EXTRA:return EXTRA[n]
    for k,u in urls.items():
        if k and (k==n or k.startswith(n) or n.startswith(k) or (len(n)>4 and n in k)): return u
    return None
def ex(g,simp=.08):
    gs=g.geoms if hasattr(g,'geoms') else [g];o=[]
    for q in gs:
        if q.is_empty or q.geom_type!='Polygon' or q.area<.3:continue
        q=q.simplify(simp)
        o.append({'o':[[round(x,2),round(y,2)] for x,y in q.exterior.coords][:-1],'h':[[[round(x,2),round(y,2)] for x,y in i.coords][:-1] for i in q.interiors]})
    return o
OUT={};G={}
for f,k in FL.items():
    fill,shell,holes,_=shell0[f]
    slab=tfg(f,shell).buffer(0);voids=unary_union([tfg(f,h).buffer(0) for h in holes]) if holes else Polygon()
    shops=[];icons=[]
    for sid,g in D[f]['shops']:
        gg=tfg(f,g).buffer(0).intersection(slab)
        if gg.area<2:continue
        if gg.geom_type!='Polygon':gg=max(gg.geoms,key=lambda q:q.area) if hasattr(gg,'geoms') else gg
        shops.append({'id':sid,'g':gg,'name':titles.get(sid,'')})
    for t,x,y in D[f]['icons']:icons.append({'t':t,'p':[round(v,2) for v in tfp(f,x,y)]})
    G[k]={'slab':slab,'voids':voids,'shops':shops,'icons':icons}
# level 5 must stay open above FOODTOPIA's atrium so the glass roof and funnel are visible
big4=max(G[4]['voids'].geoms,key=lambda q:q.area) if hasattr(G[4]['voids'],'geoms') else G[4]['voids']
G[5]['slab']=G[5]['slab'].difference(big4.buffer(7))
G[5]['shops']=[s for s in G[5]['shops'] if s['g'].difference(big4.buffer(7)).area>4]
for s in G[5]['shops']:
    s['g']=s['g'].difference(big4.buffer(7))
    if s['g'].geom_type!='Polygon':s['g']=max(s['g'].geoms,key=lambda q:q.area)
for k in G:
    g=G[k];units=unary_union([s['g'] for s in g['shops']]) if g['shops'] else Polygon()
    g['corr']=g['slab'].difference(g['voids']).difference(units).buffer(0)
# ---------------- escalators ----------------
run=H/math.tan(math.radians(30))
esc=[];slots={k:[] for k in G}
def segdist(a,b,c,d):return LineString([a,b]).distance(LineString([c,d]))
def place(lo,up,targets,nmax):
    lc=G[lo]['corr'].buffer(-.5);uc=G[up]['corr'].buffer(-.5);uv=G[up]['voids']
    cands=[]
    vs=list(uv.geoms) if hasattr(uv,'geoms') else ([uv] if not uv.is_empty else [])
    for v in vs:
        c=v.centroid;R=math.sqrt(v.area)/2+4
        for ox in np.arange(-R,R+.1,1.0):
          for oz in np.arange(-R,R+.1,1.0):
            for ang in np.arange(0,2*math.pi,math.pi/18):
                ax,az=math.cos(ang),math.sin(ang);px,pz=-az*1.55,ax*1.55
                mx,mz=c.x+ox,c.y+oz;A=(mx-ax*run/2,mz-az*run/2);B=(mx+ax*run/2,mz+az*run/2)
                ok=True
                for q in(0,1):
                    if not lc.contains(Point(A[0]-ax*1.8+q*px,A[1]-az*1.8+q*pz)) or not uc.contains(Point(B[0]+ax*1.8+q*px,B[1]+az*1.8+q*pz)):ok=False;break
                if not ok:continue
                # upper 60% of the run must be over the void (headroom), lower part over the lower floor's corridor/void
                sc=0
                for t in np.linspace(.35,.95,8):
                    for q in(0,1):
                        p=Point(A[0]+(B[0]-A[0])*t+q*px,A[1]+(B[1]-A[1])*t+q*pz);sc+= 1 if v.buffer(.3).contains(p) else -4
                for t in np.linspace(0,.5,5):
                    for q in(0,1):
                        p=Point(A[0]+(B[0]-A[0])*t+q*px,A[1]+(B[1]-A[1])*t+q*pz);sc+= .5 if (G[lo]['corr'].contains(p) or G[lo]['voids'].contains(p)) else -3
                if targets:sc+=4*max(0,1-min(Point(mx,mz).distance(Point(*t))for t in targets)/12)
                cands.append((sc,A,B,(px,pz)))
    cands.sort(key=lambda c:-c[0]);chosen=[]
    for c in cands:
        if c[0]<6 or len(chosen)>=nmax:break
        A,B,(px,pz)=c[1],c[2],c[3]
        mids=[(A,B),((A[0]+px,A[1]+pz),(B[0]+px,B[1]+pz))]
        clash=any(segdist(m[0],m[1],e['a2'],e['b2'])<3.2 for e in esc+chosen if abs(e['lo']-lo)<=1 for m in mids)
        if clash:continue
        chosen.append({'lo':lo,'a2':A,'b2':B,'p':(px,pz),'sc':c[0]})
    return chosen
iconE={k:[tuple(i['p']) for i in G[k]['icons'] if i['t']=='esc'] for k in G}
# the Expressway first (ground floor south → FOODTOPIA), straight through the central voids
best=None;L=44;rise=4*H
c0=G[0]['corr'].buffer(-1.2);c4=G[4]['corr'].buffer(-1.2)
x0,y0,x1,y1=G[0]['corr'].bounds
for sx in np.arange(x0,x1,1.0):
  for sz in np.arange((y0+y1)/2,y1,1.0):
    if not c0.contains(Point(sx,sz)):continue
    for ang in np.arange(-math.pi,math.pi,math.pi/48):
        dx,dz=math.sin(ang),-math.cos(ang);en=Point(sx+dx*(L+2),sz+dz*(L+2))
        if not c4.contains(en):continue
        sc=0
        for t in np.linspace(0,1,44):
            p=Point(sx+dx*L*t,sz+dz*L*t);y=rise*t
            for k in(1,2,3,4):
                if -2.8<k*H-y<.3: sc+= 2 if G[k]['voids'].buffer(-.4).contains(p) else (-1 if G[k]['corr'].contains(p) else -6)
        if best is None or sc>best[0]:best=(sc,sx,sz,ang)
sc,sx,sz,ang=best;dx,dz=math.sin(ang),-math.cos(ang)
EXP={'a':[round(sx,2),0,round(sz,2)],'b':[round(sx+dx*L,2),rise,round(sz+dz*L,2)],'score':sc}
print('expressway',EXP)
for k in(1,2,3,4):
    t0=max(0,(k*H-2.8)/rise);t1=min(1,(k*H+.05)/rise)
    seg=LineString([(sx+dx*L*t0,sz+dz*L*t0),(sx+dx*L*t1,sz+dz*L*t1)]).buffer(1.6,cap_style=2)
    slots[k].append(seg)
esc.append({'lo':0,'top':4,'express':1,'a2':(EXP['a'][0],EXP['a'][2]),'b2':(EXP['b'][0],EXP['b'][2]),'p':(0,0)})
for lo in(-1,0,1,2,3,4):
    up=lo+1;tg=iconE.get(up,[])+iconE.get(lo,[])
    ch=place(lo,up,tg,2 if lo in(0,1,2,3) else 1)
    if not ch and lo in(-1,4):
        # no void above: cut a slot into the upper slab (as the real mall does for the basement and the gym)
        lc=G[lo]['corr'].buffer(-.6);uc=G[up]['corr'].buffer(-.6);bb=None
        x0,y0,x1,y1=G[lo]['corr'].bounds
        for mx in np.arange(x0,x1,1.5):
          for mz in np.arange(y0,y1,1.5):
            for a in np.arange(0,2*math.pi,math.pi/12):
                ax,az=math.cos(a),math.sin(a);px,pz=-az*1.55,ax*1.55;A=(mx-ax*run/2,mz-az*run/2);B=(mx+ax*run/2,mz+az*run/2)
                if not all(lc.contains(Point(A[0]-ax*1.8+q*px,A[1]-az*1.8+q*pz)) and uc.contains(Point(B[0]+ax*1.8+q*px,B[1]+az*1.8+q*pz)) for q in(0,1)):continue
                body=LineString([A,B]).buffer(2,cap_style=2);s2=body.intersection(G[lo]['corr']).area+body.intersection(G[up]['corr']).area
                if tg:s2+=20*max(0,1-min(Point(mx,mz).distance(Point(*t)) for t in tg)/15)
                if any(segdist(A,B,e['a2'],e['b2'])<3.5 for e in esc if abs(e['lo']-lo)<=1):continue
                if bb is None or s2>bb[0]:bb=(s2,A,B,(px,pz))
        if bb:
            _,A,B,(px,pz)=bb;ch=[{'lo':lo,'a2':A,'b2':B,'p':(px,pz)}]
            t0=(H-2.8)/H;ax,az=(B[0]-A[0])/run,(B[1]-A[1])/run
            slots[up].append(LineString([(A[0]+(B[0]-A[0])*t0+px/2,A[1]+(B[1]-A[1])*t0+pz/2),(B[0]+px/2,B[1]+pz/2)]).buffer(1.9,cap_style=2))
    print('pair',lo,up,[round(c.get('sc',0),1) for c in ch])
    esc+=ch
for k in G:
    if slots[k]:
        sl=unary_union(slots[k]);G[k]['slab']=G[k]['slab'].difference(sl);G[k]['corr']=G[k]['corr'].difference(sl.buffer(.35));G[k]['slot']=sl
# ---------------- units: fronts, doors, walk, entrances, plazas ----------------
for k,g in G.items():
    corr=g['corr'];units=[];walk=[corr.buffer(-.3)]
    for s in g['shops']:
        poly=s['g'].simplify(.05);poly=Polygon(poly.exterior.coords).buffer(0) if poly.geom_type=='Polygon' else poly;fr=[]
        cs=list(poly.exterior.coords)
        for i in range(len(cs)-1):
            a,b=np.array(cs[i]),np.array(cs[i+1]);Lg=np.linalg.norm(b-a)
            if Lg<.4:continue
            m=(a+b)/2;n=np.array([-(b-a)[1],(b-a)[0]])/Lg
            for sg in(1,-1):
                q=m+n*sg*1.5
                if corr.buffer(.2).contains(Point(*q)) and not poly.contains(Point(*q)):fr.append([[round(a[0],2),round(a[1],2)],[round(b[0],2),round(b[1],2)]]);break
        door=None
        if fr:
            ml=linemerge([LineString(e) for e in fr]);ls=list(ml.geoms) if hasattr(ml,'geoms') else [ml];ln=max(ls,key=lambda q:q.length)
            if ln.length>2.4:
                w=min(2.6,ln.length*.45);m=ln.length/2;da=ln.interpolate(m-w/2).coords[0];db=ln.interpolate(m+w/2).coords[0]
                door=[[round(da[0],2),round(da[1],2)],[round(db[0],2),round(db[1],2)]];walk.append(LineString([da,db]).buffer(.8,cap_style=2))
        inner=poly.buffer(-.35)
        if not inner.is_empty:walk.append(inner)
        nm=s['name'];url=url_for(nm) if nm else None
        if nm and not url and 'Stage' not in nm:url='https://www.google.com/maps/search/?api=1&query='+re.sub(r'\s+','+',nm)+'+MyZeil+Frankfurt'
        units.append({'n':s['id'],'name':nm,'url':url,'p':ex(poly,0),'f':fr,'door':door})
    W=unary_union(walk).buffer(0)
    ents=[]
    if k==0:
        outer=g['slab'].exterior if g['slab'].geom_type=='Polygon' else max(g['slab'].geoms,key=lambda q:q.area).exterior
        ol=LineString(outer.coords);n=int(ol.length/.5);run_=[]
        for i in range(n+1):
            p=ol.interpolate(i*.5)
            if corr.distance(p)<1.0:run_.append((p.x,p.y))
            else:
                if len(run_)>8:ents.append([[round(run_[0][0],2),round(run_[0][1],2)],[round(run_[-1][0],2),round(run_[-1][1],2)]])
                run_=[]
        if len(run_)>8:ents.append([[round(run_[0][0],2),round(run_[0][1],2)],[round(run_[-1][0],2),round(run_[-1][1],2)]])
    core=corr.buffer(-3.0);pts=[]
    if not core.is_empty:
        x0,y0,x1,y1=core.bounds
        for x in np.arange(x0,x1,5.0):
            for y in np.arange(y0,y1,5.0):
                if core.contains(Point(x,y)):pts.append([round(float(x),2),round(float(y),2),round(float(corr.boundary.distance(Point(x,y))),1)])
    OUT[str(k)]={'slab':ex(g['slab']),'corr':ex(corr),'walk':ex(W),'voids':[v['o'] for v in ex(g['voids'])] if not g['voids'].is_empty else [],
        'slot':ex(g['slot']) if 'slot' in g else [],'units':units,'ents':ents,'plaza':pts,'icons':g['icons']}
    print(k,'units',len(units),'named',sum(1 for u in units if u['name']),'url',sum(1 for u in units if u['url']),'voids',len(OUT[str(k)]['voids']),'ents',len(ents),'plaza',len(pts))
E=[]
for e in esc:
    A,B=e['a2'],e['b2'];top=e.get('top',e['lo']+1)
    if e.get('express'):E.append({'a':[A[0],0,A[1]],'b':[B[0],4*H,B[1]],'lo':0,'top':4,'express':1});continue
    px,pz=e['p'];E.append({'a':[round(A[0],2),e['lo']*H,round(A[1],2)],'b':[round(B[0],2),top*H,round(B[1],2)],'lo':e['lo'],'top':top})
    E.append({'a':[round(A[0]+px,2),e['lo']*H,round(A[1]+pz,2)],'b':[round(B[0]+px,2),top*H,round(B[1]+pz,2)],'lo':e['lo'],'top':top,'down':1})
OUT['_esc']=E
def bigv(k):
    v=G[k]['voids'];return max(v.geoms,key=lambda q:q.area) if hasattr(v,'geoms') else v
stack=bigv(4).intersection(bigv(3)).intersection(bigv(2))
if stack.is_empty: stack=bigv(4).intersection(bigv(3))
ex_line=LineString([(EXP['a'][0],EXP['a'][2]),(EXP['b'][0],EXP['b'][2])])
bestf=None
x0,y0,x1,y1=stack.bounds
for x in np.arange(x0,x1,.5):
    for y in np.arange(y0,y1,.5):
        p=Point(x,y)
        if not stack.contains(p):continue
        r=min(stack.exterior.distance(p),ex_line.distance(p)-1.2)
        if bestf is None or r>bestf[0]:bestf=(r,x,y)
v4=bigv(4)
OUT['_funnel']={'x':round(bestf[1],2),'z':round(bestf[2],2),'rw':round(max(1.2,bestf[0]-.4),2),'rt':round(math.sqrt(v4.area/math.pi),2),'v4':[round(v4.centroid.x,2),round(v4.centroid.y,2)]}
print('funnel',OUT['_funnel'])
print('escalators',len(E))
print('no url:',[u['name'] for k in OUT if not k.startswith('_') for u in OUT[k]['units'] if u['name'] and not u['url']])
json.dump(OUT,open('/home/claude/myzeil/mall.json','w'),separators=(',',':'),ensure_ascii=False)
