import json,re
from svgelements import SVG,Path,Shape,Group,Move,Close
from shapely.geometry import Polygon,Point
from shapely.ops import unary_union
def subpolys(shape,step=2.0):
    p=Path(shape);polys=[];cur=[]
    for sub in p.as_subpaths():
        sp=Path(sub);L=sp.length(error=1e-2)
        if L<1:continue
        n=max(8,int(L/step));pts=[sp.point(i/n) for i in range(n)]
        pts=[(q.x,q.y) for q in pts]
        if len(pts)>=3:polys.append(Polygon(pts).buffer(0))
    return polys
TYPES={'UG':{'10002':'lift','10003':'atm','10004':'park','10005':'screen','10006':'esc','10010':'wc'},
'EG':{'10000':'lift','10001':'esc','10002':'esc','10003':'esc','10004':'esc','10005':'esc','10006':'esc','10010':'screen','10011':'screen','10012':'info','10013':'voucher'},
'1OG':{'10000':'lift','10001':'esc','10002':'esc','10003':'esc','10004':'esc','10005':'screen','10006':'screen','10007':'massage'},
'2OG':{'10000':'nursing','10001':'wc','10002':'lift','10003':'atm','10004':'esc','10005':'esc','10006':'esc','10007':'esc','10010':'screen','10011':'screen','10012':'wc'},
'3OG':{'10000':'esc','10001':'esc','10002':'screen','10003':'lift','10004':'atm','10005':'esc'},
'4OG':{'10001':'esc','10002':'esc','10003':'esc','10005':'lift','10006':'lift','10007':'lift','10009':'screen','10012':'stairs','10013':'stairs','10014':'stairs','10015':'stairs','10016':'atm','10017':'wc','10018':'aed','10019':'wc','10020':'esc'},
'5OG':{'10000':'lift','10001':'lift','10002':'lift','10003':'esc','10004':'cm'}}
icons=json.load(open('/tmp/mz/svg/icons.json'))
out={}
for f in ['UG','EG','1OG','2OG','3OG','4OG','5OG']:
    svg=SVG.parse(f'/tmp/mz/svg/{f}.svg');floor=[];shops=[]
    def walk(e,grp=None):
        if isinstance(e,Group):
            i=e.values.get('id');g=i.lower() if i and i.lower() in('floor','shops') else grp
            for c in e: walk(c,g)
        elif isinstance(e,Shape):
            fill=e.values.get('fill');
            if grp=='floor' and fill not in(None,'none'): floor.append((fill,e))
            if grp=='shops': shops.append((e.values.get('id'),e))
    walk(svg)
    # floor: largest filled path, subpaths -> shell + holes
    fl=[]
    for fill,e in floor:
        ps=subpolys(e)
        if not ps:continue
        shell=max(ps,key=lambda q:q.area)
        holes=[q for q in ps if q is not shell and shell.contains(q.representative_point()) and q.area>40]
        fl.append((fill,shell,holes,[q for q in ps if q is not shell and q.area<=40]))
    fl.sort(key=lambda t:-t[1].area)
    S=[]
    for sid,e in shops:
        ps=subpolys(e,1.5)
        if ps:S.append((sid,unary_union(ps)))
    out[f]={'floor':fl,'shops':S,'icons':[(TYPES[f].get(o['id'].split('-')[1],'?'),o['x'],o['y']) for o in icons[f]]}
    print(f,'floor parts',[(x[0],round(x[1].area),len(x[2]),[round(h.area) for h in x[2]]) for x in fl[:4]],'shops',len(S))
import pickle;pickle.dump(out,open('/tmp/mz/parsed.pkl','wb'))
