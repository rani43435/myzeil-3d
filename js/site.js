import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
{
const LV=[
 {k:-1,name:'Market Place',c:'#4f8f5b',d:'REWE, dm, street food and the Nori Kids Center.'},
 {k:0,name:'Ground floor',c:'#e9c548',d:'Fashion, accessories, LEGO, Dyson and the Expressway escalator.'},
 {k:1,name:'Level 1',c:'#8f7be0',d:'Gant, Superdry, Replay, Lorey and Parfümerie Albrecht.'},
 {k:2,name:'Sport & Leisure',c:'#6fb2d6',d:'The North Face, Eintracht Frankfurt Fanshop, Foot Locker.'},
 {k:3,name:'Media World',c:'#d06b62',d:'A whole floor of MediaMarkt.'},
 {k:4,name:'FOODTOPIA',c:'#a6d23c',d:'15+ restaurants, Astor Film Lounge and the way up to the gym.'},
 {k:5,name:'Fit & Fun 5 + 6',c:'#f2f2f2',d:'Fitness First across two floors, reached via level 4.'}];
const S=`Amor|0|Accessories;Bijou Brigitte|0|Accessories;GUESS Accessories|0|Accessories;Orovivo|0|Accessories;Pandora|0|Accessories;Swarovski|0|Accessories;Abercrombie & Fitch|0,1|Fashion;ANSONS|0,1,2|Fashion;JD Sports|0,1,2|Fashion;Gant|1|Fashion;GUESS|0|Fashion;Foot Korner|0|Fashion;Hollister|0|Fashion;Hut Styler (coming soon)|1|Fashion;Intimissimi|0|Fashion;Kult|2|Fashion;Levi's|0|Fashion;Odlo|2|Fashion;Replay|1|Fashion;Superdry|1|Fashion;The North Face|2|Fashion;Wellensteyn|2|Fashion;ZEILO|1|Fashion;ALEX|4|Food & drink;Brasserie|4|Food & drink;Burgermeister|4|Food & drink;Cigköftem|-1|Food & drink;Foods – Döner Style|-1|Food & drink;Fruitbar|0|Food & drink;Chipotle|4|Food & drink;Coffee Fellows / Dulce|0|Food & drink;Comebuy|-1|Food & drink;Cream & Sorbet|4|Food & drink;dean & david|4|Food & drink;Dunkin' Donuts|-1|Food & drink;eatDOORI|4|Food & drink;Heidi und Paul|4|Food & drink;Immergrün|-1|Food & drink;L'Osteria|4|Food & drink;IZU|4|Food & drink;Melt Cookies (coming soon)|0|Food & drink;Papa Napoli|4|Food & drink;Pommes Freunde|4|Food & drink;Sakura Sushi|4|Food & drink;Starbucks|4|Food & drink;Starbucks Kiosk|0|Food & drink;Subway|-1|Food & drink;Tucano Coffee|0|Food & drink;URA-HARA Ramen|4|Food & drink;Astor Film Lounge|4|Entertainment;Melody – Partybox|2|Entertainment;Nori Kids Center|-1|Entertainment;SOCCERBEAT|2|Entertainment;Lorey|1|Home;NANU-NANA|-1|Home;BioTechUSA|2|Health & beauty;CN Clinics|2|Health & beauty;Cocoon Lounge|1|Health & beauty;dm-drogerie markt|-1|Health & beauty;L.A. Nails|2|Health & beauty;Lush|0|Health & beauty;Parfümerie Albrecht|1|Health & beauty;SAKAN Parfüm|0|Health & beauty;The Body Shop|0|Health & beauty;GoAsia|-1|Groceries;Lakrids by Bülow|0|Groceries;REWE|-1|Groceries;Ronnefeldt Tee|0|Groceries;WATERDROP|0|Groceries;Eintracht Frankfurt Fanshop|2|Sport;Fitness First|5|Sport;FEFLOGX|2|Sport;Johnson Fitness & Wellness|2|Sport;Niu Niu|-1|Sport;ECCO|0|Shoes;Foot Locker|2|Shoes;Concierge & voucher machine|0|Services;Destination Travel Trade (coming soon)|2|Services;Handy Reparatur 2Go|-1|Services;JW Marriott Frankfurt|0|Services;Massage chairs|1|Services;Mr. Akhtar's Uhrenservice|2|Services;Mr. Spex|0|Services;MyZeil Ticketshop|2|Services;Picture People|1|Services;Build-A-Bear|0|Toys;Elbenwald|0|Toys;LEGO Store|0|Toys;DJI / Solectric|0|Tech;Dreame|0|Tech;Dyson|0|Tech;MediaMarkt|3,4|Tech;O2 Shop|0|Tech;Telekom Shop|0,1|Tech`
 .split(';').map((r,i)=>{const[n,f,c]=r.split('|');return{id:i,n,f:f.split(',').map(Number),c}});
const lvOf=k=>LV.find(l=>l.k===k);
const esc=s=>s.replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const lab=k=>k===5?'5–6':String(k);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

// levels story
document.getElementById('lvlist').innerHTML=LV.map(l=>`<div class="lv" style="--c:${l.c}"><span class="n">${lab(l.k)}</span><h3>${esc(l.name)}</h3><p>${esc(l.d)} <span style="opacity:.7">${S.filter(s=>s.f.includes(l.k)).length} places.</span></p></div>`).join('');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.2});
document.querySelectorAll('.lv').forEach(el=>io.observe(el));

// shared footprint (schematic, after the centre plan)
const OUT=[[-22,9],[20,9],[22,2],[16,-10],[2,-13],[-10,-11],[-22,-4]];
function slabShape(){const s=new THREE.Shape();OUT.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
 const h=new THREE.Path();h.absellipse(1,-1,6.5,4.2,0,Math.PI*2,true);s.holes.push(h);return s}
function slab(color,emis=.08){const g=new THREE.ExtrudeGeometry(slabShape(),{depth:.6,bevelEnabled:true,bevelSize:.15,bevelThickness:.1,bevelSegments:2});g.rotateX(-Math.PI/2);
 return new THREE.Mesh(g,new THREE.MeshStandardMaterial({color,roughness:.55,metalness:.1,emissive:color,emissiveIntensity:emis}))}
function lights(scene){scene.add(new THREE.HemisphereLight(0xbfd8ff,0x0a0f1a,1.1));const d=new THREE.DirectionalLight(0xffffff,1.6);d.position.set(20,40,25);scene.add(d);const p=new THREE.PointLight(0x9fd0ff,60,80);p.position.set(1,10,-1);scene.add(p)}
function renderer(cv){const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=THREE.ACESFilmicToneMapping;r.outputColorSpace=THREE.SRGBColorSpace;return r}
function fit(r,cam,cv){const w=cv.clientWidth,h=cv.clientHeight;if(r.domElement.width!==Math.floor(w*r.getPixelRatio())||r.domElement.height!==Math.floor(h*r.getPixelRatio())){r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}}

// ---------- HERO: the vortex ----------
const hc=document.getElementById('heroc');
let heroOK=true,hr;try{hr=renderer(hc)}catch(e){heroOK=false}
if(heroOK){
 const sc=new THREE.Scene();sc.fog=new THREE.Fog(0x070b12,60,140);
 const cam=new THREE.PerspectiveCamera(38,1,.1,400);cam.position.set(50,34,66);
 lights(sc);
 const bld=new THREE.Group();sc.add(bld);
 const slabs=LV.map((l,i)=>{const m=slab(new THREE.Color(l.c).multiplyScalar(.55),.25);m.userData.base=i*3.2;m.position.y=m.userData.base;bld.add(m);return m});
 // vortex roof: grid that pours down into the facade
 const RW=56,RD=34,SX=56,SY=34,g=new THREE.PlaneGeometry(RW,RD,SX,SY);g.rotateX(-Math.PI/2);
 const pos=g.attributes.position;
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);const dx=x-2,dz=(z-6)*1.25;const r2=dx*dx+dz*dz;
  const funnel=-26*Math.exp(-r2/70);const sag=Math.max(0,z-4)*-.55;pos.setY(i,24+funnel+sag+Math.sin(x*.12)*.6)}
 g.computeVertexNormals();
 const glassMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:{value:0}},
  vertexShader:`varying vec3 vN;varying vec3 vV;varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform float t;varying vec3 vN;varying vec3 vV;varying vec3 vP;void main(){float f=pow(1.-abs(dot(vN,vV)),2.2);float s=.5+.5*sin(vP.x*.35+vP.y*.2-t*1.2);vec3 c=mix(vec3(.25,.45,.7),vec3(.75,.9,1.),f);gl_FragColor=vec4(c,.10+f*.55+s*.05);}`});
 bld.add(new THREE.Mesh(g,glassMat));
 const wire=new THREE.LineSegments(new THREE.WireframeGeometry(g),new THREE.LineBasicMaterial({color:0xbfe6ff,transparent:true,opacity:.22}));bld.add(wire);
 // facade plane with the vortex opening
 const fg=new THREE.PlaneGeometry(RW,24,SX,24);const fp=fg.attributes.position;
 for(let i=0;i<fp.count;i++){const x=fp.getX(i),y=fp.getY(i)+12;const r=Math.hypot(x-2,(y-10)*1.4);const pull=Math.max(0,1-r/11);fp.setXYZ(i,x,y,RD/2-pull*pull*16)}
 fg.computeVertexNormals();
 bld.add(new THREE.Mesh(fg,glassMat));
 bld.add(new THREE.LineSegments(new THREE.WireframeGeometry(fg),new THREE.LineBasicMaterial({color:0xbfe6ff,transparent:true,opacity:.14})));
 // ground + street glow
 const gr=new THREE.Mesh(new THREE.CircleGeometry(90,64),new THREE.MeshStandardMaterial({color:0x0a101c,roughness:.9}));gr.rotation.x=-Math.PI/2;gr.position.y=-.4;sc.add(gr);
 const street=new THREE.Mesh(new THREE.PlaneGeometry(120,6),new THREE.MeshBasicMaterial({color:0x1d3352}));street.rotation.x=-Math.PI/2;street.position.set(0,-.35,RD/2+6);sc.add(street);
 // escalator beam
 const esc3=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,26,8),new THREE.MeshBasicMaterial({color:0xfff2b0}));esc3.position.set(1,9,-1);esc3.rotation.z=.75;bld.add(esc3);
 bld.position.set(0,-2,0);
 const ctl=new OrbitControls(cam,hc);ctl.enableZoom=false;ctl.enablePan=false;ctl.enableDamping=true;ctl.autoRotate=!reduce;ctl.autoRotateSpeed=.45;ctl.target.set(0,9,0);ctl.maxPolarAngle=1.45;
 let vis=true;new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(hc);
 const clock=new THREE.Clock();
 (function loop(){requestAnimationFrame(loop);if(!vis)return;fit(hr,cam,hc);
  const t=clock.getElapsedTime();glassMat.uniforms.t.value=t;
  const open=Math.min(1,scrollY/(innerHeight*.8));
  slabs.forEach((m,i)=>{m.position.y+=(m.userData.base*(1+open*.9)-m.position.y)*.08});
  ctl.update();hr.render(sc,cam)})();
}

// ---------- EXPLORE MAP ----------
const mc=document.getElementById('mapc'),tip=document.getElementById('tip');
let mr;try{mr=renderer(mc)}catch(e){document.getElementById('map').insertAdjacentHTML('beforeend','<p style="position:absolute;inset:auto 16px 16px;color:#94a0b4">3D needs WebGL — use the list to browse levels.</p>')}
const ms=new THREE.Scene(),mcam=new THREE.PerspectiveCamera(40,1,.1,500);mcam.position.set(38,50,52);lights(ms);
const floors=new THREE.Group();ms.add(floors);
const GAP=7,units=[],flo={};
function perim(){const pts=OUT.map(p=>new THREE.Vector2(...p));const segs=[];let L=0;
 for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];const l=a.distanceTo(b);segs.push({a,b,l,s:L});L+=l}return{segs,L}}
const PER=perim();
function at(u){let d=u*PER.L;const s=PER.segs.find(s=>d>=s.s&&d<s.s+s.l)||PER.segs.at(-1);const t=(d-s.s)/s.l;
 const p=s.a.clone().lerp(s.b,t);const ang=Math.atan2(s.b.y-s.a.y,s.b.x-s.a.x);const inward=new THREE.Vector2(-(s.b.y-s.a.y),s.b.x-s.a.x).normalize();
 const toC=new THREE.Vector2(0,0).sub(p);if(inward.dot(toC)<0)inward.negate();p.add(inward.multiplyScalar(3));return{p,ang}}
LV.forEach((l,i)=>{const g=new THREE.Group();g.userData={k:l.k,base:i*GAP};g.position.y=i*GAP;floors.add(g);flo[l.k]=g;
 const s=slab(new THREE.Color(l.c).multiplyScalar(.35),.12);g.add(s);
 const edge=new THREE.LineSegments(new THREE.EdgesGeometry(s.geometry,30),new THREE.LineBasicMaterial({color:l.c,transparent:true,opacity:.6}));g.add(edge);
 const here=S.filter(x=>x.f.includes(l.k));const n=here.length;
 here.forEach((shop,j)=>{const{p,ang}=at((j+.5)/n);const w=Math.max(1.6,Math.min(9,PER.L/n*.82));
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,1.4,3.4),new THREE.MeshStandardMaterial({color:l.c,roughness:.4,emissive:l.c,emissiveIntensity:.05}));
  m.position.set(p.x,1.45,-p.y);m.rotation.y=ang;m.userData={shop,k:l.k};g.add(m);units.push(m)})});
floors.position.y=-18;
let mctl;if(mr){mctl=new OrbitControls(mcam,mc);mctl.enableDamping=true;mctl.target.set(0,4,0);mctl.maxPolarAngle=1.4;mctl.minDistance=25;mctl.maxDistance=140}
let cur=null,sel=null,camGoal=null,tgtGoal=null;

const fbar=document.getElementById('fbar');
fbar.innerHTML=[...LV].reverse().map(l=>`<button style="--c:${l.c}" data-k="${l.k}" aria-label="${esc(l.name)}">${lab(l.k)}</button>`).join('');
fbar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=+b.dataset.k;showFloor(cur===k?null:k)});

function showFloor(k,keepSel){cur=k;if(!keepSel)sel=null;
 fbar.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.k===k));
 const ft=document.getElementById('ftitle');
 if(k===null){ft.innerHTML='<h3>All levels</h3><p>Tap a level on the left, or pick a shop.</p>';const z=mc.clientWidth<mc.clientHeight?1.8:1;camGoal=new THREE.Vector3(38*z,50*z,52*z);tgtGoal=new THREE.Vector3(0,4,0)}
 else{const l=lvOf(k);ft.innerHTML=`<h3 style="color:${l.c}">${lab(k)} · ${esc(l.name)}</h3><p>${esc(l.d)}</p>`;const y=floors.position.y+LV.indexOf(l)*GAP+GAP*.6;const z=mc.clientWidth<mc.clientHeight?1.9:1;camGoal=new THREE.Vector3(34*z,y+44*z,46*z);tgtGoal=new THREE.Vector3(0,y,0)}
 renderList()}
function renderList(){const q=document.getElementById('q').value.trim().toLowerCase();
 const rows=[];S.forEach(s=>s.f.forEach(k=>{if((cur===null||k===cur)&&(!q||s.n.toLowerCase().includes(q)||s.c.toLowerCase().includes(q)))rows.push({s,k})}));
 if(q&&cur===null){const seen=new Set();for(let i=rows.length-1;i>=0;i--){if(seen.has(rows[i].s.id))rows.splice(i,1);else seen.add(rows[i].s.id)}}
 rows.sort((a,b)=>a.k-b.k||a.s.n.localeCompare(b.s.n));
 document.getElementById('list').innerHTML=rows.length?rows.map(({s,k})=>`<button data-id="${s.id}" data-k="${k}" class="${sel&&sel.shop.id===s.id&&sel.k===k?'on':''}" style="--c:${lvOf(k).c}"><i></i><span>${esc(s.n)}</span><em>${esc(s.c)} · ${lab(k)}</em></button>`).join(''):'<p class="note">No match. Try a brand or a category like “sushi”, “tech” or “shoes”.</p>'}
document.getElementById('list').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;pick(+b.dataset.id,+b.dataset.k)});
document.getElementById('q').addEventListener('input',renderList);
function pick(id,k){const u=units.find(m=>m.userData.shop.id===id&&m.userData.k===k);if(cur!==k)showFloor(k,true);sel=u?u.userData:null;sel&&(sel.mesh=u);renderList();
 if(u&&innerWidth<=900)document.getElementById('map').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})}

// click units
const ray=new THREE.Raycaster(),pt=new THREE.Vector2();let down=null;
mc.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
mc.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;const r=mc.getBoundingClientRect();
 pt.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pt,mcam);
 const hit=ray.intersectObjects(units.filter(u=>u.parent.visible&&u.material.opacity!==0))[0];if(hit)pick(hit.object.userData.shop.id,hit.object.userData.k)});

let mvis=false;new IntersectionObserver(e=>mvis=e[0].isIntersecting).observe(mc);
const v=new THREE.Vector3(),clk=new THREE.Clock();
function mloop(){requestAnimationFrame(mloop);if(!mr||!mvis)return;fit(mr,mcam,mc);const t=clk.getElapsedTime();
 floors.children.forEach((g,i)=>{const k=g.userData.k;let y=g.userData.base,op=1;
  if(cur!==null){const ci=LV.findIndex(l=>l.k===cur);if(k===cur)y+=0;else if(i>ci){y+=14;op=.08}else op=.25}
  g.position.y+=(y-g.position.y)*.09;g.traverse(o=>{if(o.material){o.material.transparent=true;o.material.opacity+=(op-o.material.opacity)*.1}})});
 units.forEach(u=>{const on=sel&&sel.mesh===u;const ty=on?3.6:1.45;u.position.y+=(ty-u.position.y)*.15;u.material.emissiveIntensity=on?.9+.3*Math.sin(t*4):(.05)});
 if(camGoal){mcam.position.lerp(camGoal,.06);mctl.target.lerp(tgtGoal,.08);if(mcam.position.distanceTo(camGoal)<.3)camGoal=null}
 mctl.update();mr.render(ms,mcam);
 if(sel&&sel.mesh){sel.mesh.getWorldPosition(v);v.y+=1;v.project(mcam);const r=mc.getBoundingClientRect();
  tip.style.left=Math.min(r.width-90,Math.max(90,(v.x+1)/2*r.width))+'px';tip.style.top=((1-v.y)/2*r.height)+'px';tip.innerHTML=`${esc(sel.shop.n)}<small>${esc(sel.shop.c)} · Level ${lab(sel.k)}</small>`;tip.style.opacity=1}else tip.style.opacity=0}
mctl&&mctl.addEventListener('start',()=>{camGoal=null});
showFloor(null);mloop();
}
