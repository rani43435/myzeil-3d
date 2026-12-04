import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {clone as skClone} from 'three/addons/utils/SkeletonUtils.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// ================= data =================
const H=5.5,SH=4.6,EYE=1.68;
const LV=[-1,0,1,2,3,4,5];
const LC={'-1':'#5fbf72','0':'#f0c64a','1':'#9c88f0','2':'#72c0e6','3':'#e2766c','4':'#b4e04a','5':'#e8eef6'};
const LNAME={'-1':'Market Place','0':'Ground floor','1':'Level 1','2':'Sport & Leisure','3':'Media World','4':'FOODTOPIA','5':'Fitness First · Astor'};
const MY='https://www.myzeil.de/en/shops/all/';
const URLS={"Abercrombie & Fitch":"https://www.abercrombie.com","Pandora":"https://www.pandora.net","Swarovski":"https://www.swarovski.com","Levi's":"https://www.levi.com","Hollister":"https://www.hollisterco.com","GUESS":"https://www.guess.eu","GUESS Accessories":"https://www.guess.eu","Lush":"https://www.lush.com","The Body Shop":"https://www.thebodyshop.com","LEGO Store":"https://www.lego.com","Dyson":"https://www.dyson.de","Elbenwald":"https://www.elbenwald.de","JD Sports":"https://www.jdsports.de","Intimissimi":"https://www.intimissimi.com","ECCO":"https://www.ecco.com","Mr. Spex":"https://www.misterspex.de","dm-drogerie markt":"https://www.dm.de","REWE":"https://www.rewe.de","NANU-NANA":"https://www.nanu-nana.de","MediaMarkt":"https://www.mediamarkt.de","Telekom Shop":"https://www.telekom.de","O2 Shop":"https://www.o2online.de","DJI / Solectric":"https://www.dji.com","Gant":"https://www.gant.de","Superdry":"https://www.superdry.de","Replay":"https://www.replayjeans.com","The North Face":"https://www.thenorthface.de","Odlo":"https://www.odlo.com","Wellensteyn":"https://www.wellensteyn.com","Foot Locker":"https://www.footlocker.de","Eintracht Frankfurt Fanshop":"https://www.eintracht.de","Fitness First":"https://www.fitnessfirst.de","L'Osteria":"https://losteria.net","Starbucks":"https://www.starbucks.de","Subway":"https://www.subway.com","dean & david":"https://deananddavid.com","Burgermeister":"https://burgermeister.de","Astor Film Lounge":"https://www.astor-filmlounge.de","Bijou Brigitte":"https://www.bijou-brigitte.com","Coffee Fellows / Dulce":"https://www.coffee-fellows.com","Lorey":"https://www.lorey.de","Picture People":"https://www.picturepeople.de","WATERDROP":"https://www.waterdrop.com","Chipotle":"https://www.chipotle.com","Dunkin' Donuts":"https://www.dunkindonuts.com","Lakrids by Bülow":"https://lakridsbybulow.com","Ronnefeldt Tee":"https://www.ronnefeldt.com","Build-A-Bear":"https://www.buildabear.com","JW Marriott Frankfurt":"https://www.marriott.com"};
const CATS={Fashion:"Abercrombie & Fitch,ANSONS,JD Sports,Gant,GUESS,Foot Korner,Hollister,Hut Styler,Intimissimi,Kult,Levi's,Odlo,Replay,Superdry,The North Face,Wellensteyn,ZEILO",
 Accessories:"Amor,Bijou Brigitte,GUESS Accessories,Orovivo,Pandora,Swarovski",
 Food:"ALEX,Brasserie,Burgermeister,Cigköftem,Foods – Döner Style,Fruitbar,Chipotle,Coffee Fellows / Dulce,Comebuy,Cream & Sorbet,dean & david,Dunkin' Donuts,eatDOORI,Heidi und Paul,Immergrün,L'Osteria,IZU,Melt Cookies,Papa Napoli,Sakura Sushi,Starbucks,Starbucks Kiosk,Subway,Tucano Coffee,URA-HARA Ramen",
 Beauty:"BioTechUSA,CN Clinics,Cocoon Lounge,dm-drogerie markt,L.A. Nails,Lush,Parfümerie Albrecht,SAKAN Parfüm,The Body Shop",
 Groceries:"GoAsia,Lakrids by Bülow,REWE,Ronnefeldt Tee,WATERDROP",
 Sport:"Eintracht Frankfurt Fanshop,Fitness First,FEFLOGX,Johnson Fitness & Wellness,Niu Niu,ECCO,Foot Locker",
 Tech:"DJI / Solectric,Dreame,Dyson,MediaMarkt,O2 Shop,Telekom Shop",
 Toys:"Build-A-Bear,Elbenwald,LEGO Store,NANU-NANA,Lorey",
 Fun:"Astor Film Lounge,Melody – Partybox,Nori Kids Center,SOCCERBEAT",
 Services:"Concierge & Vouchers,Destination Travel Trade,Handy Reparatur 2Go,JW Marriott Frankfurt,Massage chairs,Mr. Akhtar's Uhrenservice,Mr. Spex,MyZeil Ticketshop,Picture People"};
const CAT={};for(const[c,l]of Object.entries(CATS))for(const n of l.split(','))CAT[n]=c;
// brand colours for the illuminated fascia lettering (colours only — no logos)
const BRAND={"LEGO Store":['#d01012','#ffd500'],"MediaMarkt":['#df0000','#ffffff'],"REWE":['#cc071e','#ffffff'],"dm-drogerie markt":['#ffffff','#1f3a8a'],"Lush":['#000000','#ffffff'],"Telekom Shop":['#e20074','#ffffff'],"O2 Shop":['#0019a5','#ffffff'],"Foot Locker":['#111111','#ffffff'],"Starbucks":['#00704a','#ffffff'],"Subway":['#008c15','#ffc600'],"Burgermeister":['#111111','#f4c400'],"Eintracht Frankfurt Fanshop":['#000000','#e1000f'],"Dunkin' Donuts":['#ff671f','#da1884'],"L'Osteria":['#1a1a1a','#e30613'],"Chipotle":['#441500','#ffffff'],"Swarovski":['#111111','#ffffff'],"Pandora":['#f6f0ea','#111111'],"The Body Shop":['#004236','#ffffff'],"JD Sports":['#000000','#ffd400'],"Fitness First":['#c8102e','#ffffff'],"NANU-NANA":['#e4007c','#ffffff'],"Mr. Spex":['#ffffff','#00a3e0'],"Hollister":['#1d2d44','#ffffff'],"dean & david":['#ffffff','#3c8d2f'],"Astor Film Lounge":['#0d0d0d','#c9a96e']};
const HOURS={center:'Mon–Thu 10–20 · Fri–Sat 10–21',food:'Mon–Thu 10–20:30 · Fri–Sat 10–21 · Sun 12–20',rewe:'Mon–Fri 7–24 · Sat 7–23:30',gym:'Mon–Fri 6–23 · Sat–Sun 8–22'};
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const hash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)};
const rng=seed=>{let s=seed%2147483647||1;return()=>(s=s*16807%2147483647)/2147483647};

// ================= DOM =================
const $=id=>document.getElementById(id);
const cv=$('mallc'),hud=$('mHud'),card=$('mCard'),status=$('mStatus');const prog=(v,t)=>{const b=document.getElementById('mBar');if(b)b.style.width=v+'%';const l=document.getElementById('mLoadTxt');if(l&&t)l.textContent=t};prog(12,'Loading the centre map…');
const touch=matchMedia('(pointer:coarse)').matches;
let R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:!touch,powerPreference:'high-performance'})}catch(e){$('mEnter').outerHTML='<p>3D needs WebGL — scroll down for the building and map.</p>';throw e}
R.setPixelRatio(Math.min(devicePixelRatio,touch?1.25:1.6));R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.0;R.outputColorSpace=THREE.SRGBColorSpace;
const D=await fetch('data/mall.json').then(r=>{if(!r.ok)throw new Error('mall.json');return r.json()});
status&&(status.textContent='Placing 100 shops…');prog(35,'Placing 100 shops and 21 escalators…');
await new Promise(r=>setTimeout(r,30));

// ================= scene =================
const sc=new THREE.Scene();
const pm=new THREE.PMREMGenerator(R);sc.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
sc.fog=new THREE.Fog(0x2a2622,70,230);
const cam=new THREE.PerspectiveCamera(70,1,.08,400);
const hemi=new THREE.HemisphereLight(0xfff1df,0x3d342d,1.05);sc.add(hemi);
const sun=new THREE.DirectionalLight(0xfff1dc,1.2);sun.position.set(-80,22,35);sc.add(sun);

// ================= textures =================
const ANI=R.capabilities.getMaxAnisotropy();
function tex(w,h,fn,rx=1,ry=rx){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANI;t.repeat.set(rx,ry);return t}
// black polished stone with the big white circles (as in the photos of MyZeil's floors)
const floorTex=tex(1024,1024,(x,w,h)=>{x.fillStyle='#141416';x.fillRect(0,0,w,h);
 const r=rng(11);for(let i=0;i<14000;i++){x.fillStyle=`rgba(255,255,255,${r()*.035})`;x.fillRect(r()*w,r()*h,2,2)}
 for(let i=0;i<5;i++){const cx=r()*w,cy=r()*h,rr=26+r()*95,col=r()<.2?'#4a4a4c':'#a9a9a6';for(const dx of[-w,0,w])for(const dy of[-h,0,h]){x.beginPath();x.arc(cx+dx,cy+dy,rr,0,7);x.fillStyle=col;x.fill()}}
 x.strokeStyle='rgba(255,255,255,.05)';x.lineWidth=1.2;const st=w/8;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*st,0);x.lineTo(i*st,h);x.stroke();x.beginPath();x.moveTo(0,i*st);x.lineTo(w,i*st);x.stroke()}},1/14);
const ceilTex=tex(512,512,(x,w,h)=>{x.fillStyle='#2f2823';x.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const cx=64+i*128+(j%2)*32,cy=64+j*128;const g=x.createRadialGradient(cx,cy,1,cx,cy,13);g.addColorStop(0,'#fffaf0');g.addColorStop(.6,'#ffe9c8');g.addColorStop(1,'rgba(255,235,200,0)');x.fillStyle=g;x.fillRect(cx-14,cy-14,28,28)}},1/9);
const stepTex=tex(64,64,(x,w,h)=>{x.fillStyle='#2a2b2f';x.fillRect(0,0,w,h);x.fillStyle='#5a5c62';for(let i=0;i<w;i+=8)x.fillRect(0,i,w,2);x.fillStyle='#e5c200';x.fillRect(0,0,4,h);x.fillRect(w-4,0,4,h)});
const grilleTex=tex(64,64,(x,w,h)=>{x.fillStyle='rgba(150,150,155,.92)';x.fillRect(0,0,w,h);x.fillStyle='rgba(40,40,45,.95)';for(let i=0;i<h;i+=8)x.fillRect(0,i,w,3);x.fillStyle='rgba(0,0,0,.5)';for(let i=0;i<w;i+=16)x.fillRect(i,0,2,h)},1,1);
const paveTex=tex(512,512,(x,w,h)=>{x.fillStyle='#7d7a75';x.fillRect(0,0,w,h);const r=rng(3);for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=`hsl(30,4%,${38+r()*14}%)`;x.fillRect(i*64+2,j*64+2,60,60)}},1/8);

// ================= materials =================
const M={
 floor:new THREE.MeshPhysicalMaterial({map:floorTex,roughness:.12,metalness:0,clearcoat:.8,clearcoatRoughness:.14,envMapIntensity:.14}),
 ceil:new THREE.MeshStandardMaterial({map:ceilTex,emissiveMap:ceilTex,emissive:0xffffff,emissiveIntensity:.6,roughness:.85,side:THREE.DoubleSide}),
 edge:new THREE.MeshStandardMaterial({color:0xece6dc,roughness:.5}),
 band:new THREE.MeshStandardMaterial({color:0xfff0d6,emissive:0xffd49a,emissiveIntensity:1.25,roughness:.4,side:THREE.DoubleSide}),
 glass:new THREE.MeshStandardMaterial({color:0xdff3ff,transparent:true,opacity:.12,roughness:.02,metalness:.9,side:THREE.DoubleSide,depthWrite:false}),
 rail:new THREE.MeshStandardMaterial({color:0xf1f1ef,roughness:.3,metalness:.5}),
 dark:new THREE.MeshStandardMaterial({color:0x1b1a1f,roughness:.5,metalness:.3}),
 cream:new THREE.MeshStandardMaterial({color:0xefe9df,roughness:.6}),
 shopFloor:new THREE.MeshStandardMaterial({color:0x9d958b,roughness:.35,envMapIntensity:.5}),
 wall:new THREE.MeshStandardMaterial({color:0x3b3632,roughness:.8}),
 shopWall:new THREE.MeshStandardMaterial({color:0xe9e3da,roughness:.75}),
 steel:new THREE.MeshStandardMaterial({color:0xb9bdc3,roughness:.3,metalness:.9,envMapIntensity:.6}),
 comb:new THREE.MeshStandardMaterial({color:0x6d7077,roughness:.45,metalness:.7,envMapIntensity:.4}),
 step:new THREE.MeshStandardMaterial({map:stepTex,roughness:.5,metalness:.6}),
 hand:new THREE.MeshStandardMaterial({color:0x111114,roughness:.35}),
 white:new THREE.MeshStandardMaterial({color:0xf4f2ee,roughness:.35,metalness:.15}),
 teal:new THREE.MeshStandardMaterial({color:0x14a3a8,roughness:.35,metalness:.2}),
 red:new THREE.MeshStandardMaterial({color:0xb5121b,emissive:0x6a0006,emissiveIntensity:.6,roughness:.5}),
 roofGlass:new THREE.MeshStandardMaterial({color:0xcfe9ff,transparent:true,opacity:.2,roughness:.03,metalness:.7,side:THREE.DoubleSide,depthWrite:false}),
 vc:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.65,metalness:.05}),
 vcGloss:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.15,metalness:.6}),
 screen:new THREE.MeshStandardMaterial({vertexColors:true,emissive:0xffffff,emissiveIntensity:.0,roughness:.3}),
 leaf:new THREE.MeshStandardMaterial({color:0x2f6b35,roughness:.8}),
 pave:new THREE.MeshStandardMaterial({map:paveTex,roughness:.85}),
 hoard:new THREE.MeshStandardMaterial({map:tex(512,256,(x,w,h)=>{x.fillStyle='#f3f0ea';x.fillRect(0,0,w,h);x.fillStyle='#16151a';x.font='700 54px Figtree';x.fillText('MyZeil',30,110);x.font='400 34px Figtree';x.fillStyle='#6b6670';x.fillText('Coming soon · Neueröffnung',30,170)},1/4,1/4.6),roughness:.7,side:THREE.DoubleSide}),
 grille:new THREE.MeshStandardMaterial({map:grilleTex,transparent:true,roughness:.5,metalness:.6,side:THREE.DoubleSide}),
};
M.screen.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance=diffuseColor.rgb*1.4;')};
const shopLights={};const shopLight=k=>shopLights[k]||(shopLights[k]=new THREE.MeshStandardMaterial({color:0xffffff,emissive:new THREE.Color(LC[k]).lerp(new THREE.Color('#fff4e2'),.85),emissiveIntensity:.42,side:THREE.DoubleSide}));

// ================= geometry helpers =================
const buckets=new Map();const add=(m,g)=>{if(!buckets.has(m))buckets.set(m,[]);buckets.get(m).push(g)};
const tmpC=new THREE.Color();
function addC(g,col,m=M.vc){tmpC.set(col);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=tmpC.r;a[i*3+1]=tmpC.g;a[i*3+2]=tmpC.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));add(m,g)}
const toShape=(o,h=[])=>{const s=new THREE.Shape(o.map(([x,z])=>new THREE.Vector2(x,-z)));for(const hh of h)s.holes.push(new THREE.Path(hh.map(([x,z])=>new THREE.Vector2(x,-z))));return s};
function flat(o,h,y,down){const g=new THREE.ShapeGeometry(toShape(o,h));g.rotateX(-Math.PI/2);if(down){g.scale(1,-1,1);g.index&&g.index.array.reverse()}g.translate(0,y,0);return g}
function quad(a,b,y0,y1){const g=new THREE.BufferGeometry();const p=[a[0],y0,a[1],b[0],y0,b[1],b[0],y1,b[1],a[0],y1,a[1]];const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;const nx=dz/L,nz=-dx/L;
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute([nx,0,nz,nx,0,nz,nx,0,nz,nx,0,nz],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,L,0,L,y1-y0,0,y1-y0],2));g.setIndex([0,1,2,0,2,3]);return g}
const OCC={};
// soft-edged boxes: real furniture never has knife-sharp corners
const RB={};let RBN=0;function rbox(w,h,d,r,sg){const m=Math.min(w,h,d);if(r===undefined){if(m<.38)return new THREE.BoxGeometry(w,h,d);r=Math.min(.06,m*.25)}if(m<.03||r<.008)return new THREE.BoxGeometry(w,h,d);RBN++;return new RoundedBoxGeometry(w,h,d,sg??1,r)}
function boxAt(w,h,d,x,y,z,ry=0,r){const g=rbox(w,h,d,r);g.rotateY(ry);g.translate(x,y,z);return g}
function boxSharp(w,h,d,x,y,z,ry=0){const g=new THREE.BoxGeometry(w,h,d);g.rotateY(ry);g.translate(x,y,z);return g}
// moulded shell chair facing angle a (seat centre cx,cz, back offset outward)
function chairAt(cx,cz,y,a,col,leg='#1e1e1e'){const seat=new RoundedBoxGeometry(.46,.06,.44,2,.028);
 const back=new RoundedBoxGeometry(.46,.46,.05,2,.022);const p=back.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i);p.setZ(i,p.getZ(i)-X*X*.9)}back.computeVertexNormals();back.rotateX(-.16);back.translate(0,.27,.22);
 seat.translate(0,0,0);const g=mergeGeometries([seat,back]);g.rotateY(-a+Math.PI/2);g.translate(cx,y+.46,cz);addC(g,col);
 for(const[ox,oz]of[[-.17,-.15],[.17,-.15],[-.17,.15],[.17,.15]]){const c=Math.cos(-a+Math.PI/2),s=Math.sin(-a+Math.PI/2);const lx=ox*c+oz*s,lz=-ox*s+oz*c;const l=new THREE.CylinderGeometry(.016,.011,.45,8);l.translate(cx+lx*1.06,y+.22,cz+lz*1.06);addC(l,leg)}}

function cylAt(r0,r1,h,x,y,z,seg=16){const g=new THREE.CylinderGeometry(r0,r1,h,seg);g.translate(x,y,z);return g}
function seg(a,b,y,w,h,m){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.05)return;add(m,boxAt(L,h,w,(a[0]+b[0])/2,y,(a[1]+b[1])/2,-Math.atan2(dz,dx)))}
function inPoly(x,z,ring){let c=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const[xi,zi]=ring[i],[xj,zj]=ring[j];if(((zi>z)!=(zj>z))&&(x<(xj-xi)*(z-zi)/(zj-zi)+xi))c=!c}return c}
const inArea=(x,z,polys)=>polys.some(p=>inPoly(x,z,p.o)&&!p.h.some(h=>inPoly(x,z,h)));
const centroid=o=>{let x=0,z=0;for(const p of o){x+=p[0];z+=p[1]}return[x/o.length,z/o.length]};
const area=o=>{let a=0;for(let i=0,j=o.length-1;i<o.length;j=i++)a+=o[j][0]*o[i][1]-o[i][0]*o[j][1];return Math.abs(a/2)};

// ================= raster grids (fast collision + pathfinding) =================
const GR=.25;let BB={x0:1e9,x1:-1e9,z0:1e9,z1:-1e9};
for(const k of LV)for(const s of D[k].slab)for(const[x,z]of s.o){BB.x0=Math.min(BB.x0,x);BB.x1=Math.max(BB.x1,x);BB.z0=Math.min(BB.z0,z);BB.z1=Math.max(BB.z1,z)}
BB.x0-=4;BB.z0-=4;BB.x1+=4;BB.z1+=4;const GW=Math.ceil((BB.x1-BB.x0)/GR),GH=Math.ceil((BB.z1-BB.z0)/GR);
function raster(polys){const c=document.createElement('canvas');c.width=GW;c.height=GH;const x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();
 for(const p of polys){for(const ring of[p.o,...p.h]){ring.forEach(([a,b],i)=>{const X=(a-BB.x0)/GR,Z=(b-BB.z0)/GR;i?x.lineTo(X,Z):x.moveTo(X,Z)});x.closePath()}}x.fill('evenodd');
 const d=x.getImageData(0,0,GW,GH).data,g=new Uint8Array(GW*GH);for(let i=0;i<g.length;i++)g[i]=d[i*4]>127?1:0;return g}
const gi=(x,z)=>{const i=Math.floor((x-BB.x0)/GR),j=Math.floor((z-BB.z0)/GR);return(i<0||j<0||i>=GW||j>=GH)?-1:j*GW+i};
const onGrid=(g,x,z)=>{const i=gi(x,z);return i>=0&&g[i]===1};

// ================= signs =================
const nrm=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');
const CATN={};for(const[n,c]of Object.entries(CAT))CATN[nrm(n)]=c;
const CATKW=[[/lego|elbenwald|nanu|buildabear|lorey/,'Toys'],[/rewe|goasia|lakrids|ronnefeldt|waterdrop|niuniu/,'Groceries'],[/dm|lush|bodyshop|parfum|parfüm|albrecht|nails|clinics|biotech|cocoon/,'Beauty'],[/telekom|o2|dji|dyson|dreame|mediamarkt|iqos|handy/,'Tech'],[/pandora|swarovski|bijou|amor|orovivo|guessacc|misterspex|mrspex/,'Accessories'],
 [/astor|soccerbeat|melody|nori|instaroom|stage/,'Fun'],[/fitness|eintracht|footlocker|jdsports|northface|odlo|feflogx|johnson|ecco|footkorner/,'Sport'],[/marriot|ticket|akhtar|picturepeople|information/,'Services'],
 [/coffee|starbucks|tucano|dunkin|subway|burger|chipotle|alex|brasserie|heidi|osteria|napoli|pommes|sakura|ramen|izu|doori|dean|cream|fruit|comebuy|immerg|foods|cigk|basque/,'Food']];
function catOf(n){const k=nrm(n);if(CATN[k])return CATN[k];for(const[re,c]of CATKW)if(re.test(k))return c;return 'Fashion'}
// fascia styles: brand colours and a fitting typeface (no logos)
const STY=[[/lego/,'#d01012','#ffd500','Archivo Black'],[/mediamarkt/,'#df0000','#ffffff','Archivo Black'],[/rewe/,'#cc071e','#ffffff','Montserrat'],[/^dm/,'#ffffff','#1f3a8a','Montserrat'],[/lush/,'#000000','#ffffff','Pacifico'],[/telekom/,'#e20074','#ffffff','Montserrat'],[/^o2/,'#0019a5','#ffffff','Montserrat'],[/footlocker/,'#111111','#ffffff','Oswald'],[/starbucks/,'#00704a','#ffffff','Montserrat'],[/subway/,'#008c15','#ffc600','Archivo Black'],[/burgermeister/,'#111111','#f4c400','Bebas Neue'],[/eintracht/,'#000000','#e1000f','Oswald'],[/dunkin/,'#ff671f','#ffffff','Archivo Black'],[/osteria/,'#1a1a1a','#e30613','DM Serif Display'],[/chipotle/,'#441500','#ffffff','Bebas Neue'],[/swarovski/,'#111111','#ffffff','Cinzel'],[/pandora/,'#f6f0ea','#111111','Cinzel'],[/bodyshop/,'#004236','#ffffff','Josefin Sans'],[/jdsports/,'#000000','#ffd400','Archivo Black'],[/fitnessfirst/,'#c8102e','#ffffff','Oswald'],[/nanunana/,'#e4007c','#ffffff','Lobster'],[/misterspex/,'#ffffff','#00a3e0','Poppins'],[/hollister/,'#1d2d44','#ffffff','DM Serif Display'],[/abercrombie/,'#111111','#ffffff','DM Serif Display'],[/dean/,'#ffffff','#3c8d2f','Poppins'],[/astor/,'#0d0d0d','#c9a96e','Cinzel'],[/levis/,'#c41230','#ffffff','Archivo Black'],[/guess/,'#000000','#ffffff','Playfair Display'],[/thenorthface/,'#000000','#ffffff','Archivo Black'],[/superdry/,'#111111','#f15a24','Oswald'],[/gant/,'#ffffff','#0b2341','Playfair Display'],[/replay/,'#000000','#ffffff','Bebas Neue'],[/intimissimi/,'#ffffff','#111111','Playfair Display'],[/swarov/,'#111','#fff','Cinzel'],[/dyson/,'#ffffff','#111111','Montserrat'],[/dji/,'#111111','#ffffff','Montserrat'],[/ecco/,'#ffffff','#111111','Josefin Sans'],[/bijou/,'#ffffff','#b8975a','Playfair Display'],[/elbenwald/,'#1b3a2a','#e9d8a6','Cinzel'],[/heidi/,'#f4efe6','#2c5e3f','Lobster'],[/papanapoli/,'#0f4d2a','#ffffff','Lobster'],[/pommes/,'#ffd400','#111111','Bebas Neue'],[/uraha|ramen/,'#111111','#ffffff','Bebas Neue'],[/izu/,'#7a0d0d','#ffffff','Bebas Neue'],[/sakura/,'#f7d6e0','#8c1d40','Josefin Sans'],[/alex/,'#ffffff','#1a1a1a','Playfair Display'],[/brasserie/,'#1d2b26','#d8c08a','DM Serif Display'],[/coffeefellows/,'#5b2c1a','#ffffff','Montserrat'],[/tucano/,'#0d5c4b','#ffffff','Montserrat'],[/fruitbar/,'#ff8a00','#ffffff','Pacifico'],[/goasia/,'#d6001c','#ffffff','Montserrat'],[/waterdrop/,'#ffffff','#0d2c54','Poppins'],[/lakrids/,'#111111','#ffffff','Josefin Sans'],[/ronnefeldt/,'#1c1c1c','#c8a45d','Playfair Display'],[/zeilo/,'#ffffff','#111111','Oswald'],[/wellensteyn/,'#111111','#c9c9c9','Oswald'],[/odlo/,'#ffffff','#e2001a','Archivo Black'],[/footkorner/,'#111111','#ffffff','Bebas Neue'],[/orovivo/,'#ffffff','#a8885a','Cinzel'],[/amor/,'#ffffff','#111111','Playfair Display'],[/biotech/,'#111111','#e30613','Oswald'],[/soccerbeat/,'#0b0b0b','#2bd94a','Bebas Neue'],[/parfum|albrecht/,'#ffffff','#111111','Playfair Display']];
const FONTS=['Montserrat','Oswald','Poppins','Josefin Sans','Bebas Neue','Playfair Display','DM Serif Display'];
function styleOf(name){const k=nrm(name);for(const[re,bg,fg,f]of STY)if(re.test(k))return{bg,fg,f};const h=hash(name);const dark=h%3!==0;return{bg:dark?'#141317':'#f4f1ec',fg:dark?'#ffffff':'#151515',f:FONTS[h%FONTS.length]}}
const fontReady=Promise.all(['Montserrat','Oswald','Poppins','Josefin Sans','Bebas Neue','Playfair Display','DM Serif Display','Archivo Black','Pacifico','Lobster','Cinzel'].map(f=>document.fonts.load(`600 64px "${f}"`).catch(()=>{})));
await Promise.race([fontReady,new Promise(r=>setTimeout(r,4000))]);
function signTex(name,w,h,short){const st=styleOf(name);const W=2048,Hh=Math.max(96,Math.round(W*h/w));const c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d');
 x.fillStyle=st.bg;x.fillRect(0,0,W,Hh);const T0=(short||name).replace(/ Store$| Shop$|,.*$/,'').replace(/ - Indian Street Kitchen/,'');const serif=/Playfair|Serif|Cinzel|Lobster|Pacifico/.test(st.f);const T=serif?T0:T0.toUpperCase();
 let s=Math.round(Hh*.62);const fs=()=>`${/Bebas|Archivo|Pacifico|Lobster/.test(st.f)?400:600} ${s}px "${st.f}", Helvetica, sans-serif`;x.font=fs();x.letterSpacing=/Montserrat|Josefin|Cinzel/.test(st.f)?`${Math.round(s*.12)}px`:'0px';
 while(x.measureText(T).width>W*.9&&s>20){s-=4;x.font=fs()}
 x.textAlign='center';x.textBaseline='middle';const lum=new THREE.Color(st.bg).getHSL({}).l;if(lum<.35){x.shadowColor=st.fg;x.shadowBlur=s*.25}x.fillStyle=st.fg;x.fillText(T,W/2,Hh*.53);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANI;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return{t,bg:st.bg}}
function textTex(lines,w=512,h=256,bg='#0d0c10',fg='#fff'){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.textBaseline='top';
 lines.forEach((l,i)=>{x.font=l.f||'600 34px Figtree, sans-serif';x.fillStyle=l.c||fg;x.fillText(l.t,l.x??24,l.y??(24+i*48))});const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}

// ================= build floors =================
const floors={},shops=[],grilles={};
const PAL={Fashion:['#1c1c22','#e8e2d6','#3f5a73','#7a2f35','#c8b28a','#2d4a3a','#ffffff','#a3a7ad'],Sport:['#111','#e6e6e6','#c8102e','#1f4fa0','#f2c200','#2b2b2b'],Food:['#7a4b2a','#d9b48a','#3b2a20'],Beauty:['#f3d9e2','#ffffff','#c9a0b4','#2d2d2d','#7fb7a4'],Tech:['#1b1b1e','#f2f2f2','#9aa0a6'],Toys:['#e53935','#fdd835','#1e88e5','#43a047','#fb8c00'],Groceries:['#c62828','#f9a825','#2e7d32','#1565c0','#ffffff','#6d4c41'],Accessories:['#d8c7a8','#ffffff','#c0c0c0','#1b1b1b'],Fun:['#2a1d3a','#e0c36d','#8e1b1b'],Services:['#2f3a45','#e5e1da']};
function interior(u,o,y,front,k){const cat=catOf(u.name||''),r=rng(hash(u.name||u.n)+3),pal=PAL[cat]||PAL.Services;const pc=()=>pal[Math.floor(r()*pal.length)];
 const[cx,cz]=centroid(o);const A=area(o);if(A<4)return;
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of o){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
 const ok=(x,z,m=.9)=>inPoly(x,z,o)&&inPoly(x+m,z,o)&&inPoly(x-m,z,o)&&inPoly(x,z+m,o)&&inPoly(x,z-m,o);
 // orientation: face the shop front
 const fa=front?Math.atan2(front.b[1]-front.a[1],front.b[0]-front.a[0]):0,ang=-fa;
 const grid=(step,fn)=>{for(let x=x0+step/2;x<x1;x+=step)for(let z=z0+step/2;z<z1;z+=step)fn(x,z)};
 const N=Math.min(70,Math.floor(A/3));let n=0;
 if(cat==='Fashion'||cat==='Sport'){grid(2.6,(x,z)=>{if(n>N||!ok(x,z,1.1))return;n++;const t=r();
   if(t<.55){// clothes rail with garments
    add(M.steel,boxAt(1.8,.04,.04,x,y+1.45,z,ang));add(M.steel,cylAt(.02,.02,1.45,x-.85*Math.cos(fa),y+.72,z-.85*Math.sin(fa),6));add(M.steel,cylAt(.02,.02,1.45,x+.85*Math.cos(fa),y+.72,z+.85*Math.sin(fa),6));
    for(let i=0;i<9;i++){const d=-.8+i*.2;addC(boxAt(.05,.85+r()*.2,.42,x+d*Math.cos(fa),y+1.02,z+d*Math.sin(fa),ang),pc())}}
   else if(t<.85){addC(boxAt(1.6,.8,.9,x,y+.4,z,ang),'#e9e2d7');for(let i=0;i<4;i++)addC(boxAt(.32,.08+r()*.18,.36,x+(-.55+i*.37)*Math.cos(fa),y+.86,z+(-.55+i*.37)*Math.sin(fa),ang),pc())}
   else{// mannequin
    addC(cylAt(.17,.13,.75,x,y+1.15,z,10),'#f2f2f0');addC(new THREE.SphereGeometry(.11,10,8).translate(x,y+1.65,z),'#f2f2f0');addC(cylAt(.03,.03,.75,x,y+.4,z,6),'#d9d9d9');addC(boxAt(.42,.62,.26,x,y+1.15,z,ang),pc())}})}
 else if(cat==='Food'){grid(2.2,(x,z)=>{if(n>N*.5||!ok(x,z,1))return;n++;addC(cylAt(.4,.4,.035,x,y+.74,z,40),'#d9cfc2');addC(new THREE.TorusGeometry(.4,.018,6,40).rotateX(Math.PI/2).translate(x,y+.74,z),'#d9cfc2');addC(cylAt(.035,.05,.72,x,y+.36,z,14),'#2b2b2b');addC(cylAt(.22,.25,.02,x,y+.01,z,28),'#2b2b2b');
   const cc=pc();for(let i=0;i<4;i++){const a=i*Math.PI/2+.4,cx=x+Math.cos(a)*.72,cz=z+Math.sin(a)*.72;chairAt(cx,cz,y,a,cc)}})}
 else if(cat==='Tech'){grid(3.2,(x,z)=>{if(n>N||!ok(x,z,1.3))return;n++;addC(boxAt(2.4,.85,1.1,x,y+.43,z,ang),'#f2f2f2');for(let i=0;i<4;i++){const d=-.9+i*.6;addC(boxAt(.42,.02,.3,x+d*Math.cos(fa),y+.87,z+d*Math.sin(fa),ang),'#111');addC(boxAt(.36,.02,.24,x+d*Math.cos(fa),y+.885,z+d*Math.sin(fa),ang),['#3a6fd8','#d84a3a','#4ad87a','#d8b33a'][i],M.screen)}})}
 else if(cat==='Groceries'||/^dm|nanu/i.test(u.name||'')){grid(2.4,(x,z)=>{if(n>N*1.3||!ok(x,z,.9))return;n++;add(M.white,boxAt(3.2,1.8,.9,x,y+.9,z,ang+Math.PI/2));
   for(let l=0;l<4;l++)for(let s2=-1;s2<=1;s2+=2)addC(boxAt(3,.22,.18,x+s2*.36*Math.sin(-ang),y+.35+l*.42,z+s2*.36*Math.cos(-ang),ang+Math.PI/2),pc())})}
 else if(cat==='Accessories'||cat==='Beauty'){grid(2.6,(x,z)=>{if(n>N||!ok(x,z,1))return;n++;add(M.white,boxAt(1.4,.95,.6,x,y+.48,z,ang));add(M.glass,boxAt(1.4,.3,.6,x,y+1.1,z,ang));for(let i=0;i<5;i++)addC(boxAt(.1,.06+r()*.12,.1,x+(-.5+i*.25)*Math.cos(fa),y+.99,z+(-.5+i*.25)*Math.sin(fa),ang),pc(),M.screen)})}
 else if(cat==='Toys'){grid(2.6,(x,z)=>{if(n>N||!ok(x,z,1))return;n++;addC(boxAt(1.3,.7,1.3,x,y+.35,z,ang),pc());for(let i=0;i<6;i++)addC(boxAt(.25,.25+r()*.3,.25,x+(r()-.5)*.9,y+.85,z+(r()-.5)*.9,r()*3),pc())})}
 else if(cat==='Fun'){grid(3,(x,z)=>{if(n>N*.4||!ok(x,z,1))return;n++;addC(boxAt(1.8,.45,.8,x,y+.23,z,ang),'#5b1d24');addC(boxAt(1.8,.6,.2,x-.4*Math.sin(-ang),y+.6,z-.4*Math.cos(-ang),ang),'#5b1d24')})}
 else{grid(3,(x,z)=>{if(n>N*.3||!ok(x,z,1))return;n++;addC(boxAt(1.6,1,.7,x,y+.5,z,ang),'#e9e3d9');addC(boxAt(.5,.45,.5,x+.6*Math.sin(-ang),y+.23,z+.6*Math.cos(-ang),ang),'#2b2b2b')})}
}
for(const k of LV){
 const F=D[String(k)],y=k*H;const fl={k,y,F,corr:F.corr,walk:F.walk,slab:F.slab,voids:F.voids,units:F.units};floors[k]=fl;
 fl.gWalk=raster(F.walk);fl.gCorr=raster(F.corr);
 for(const s of F.slab){add(M.floor,flat(s.o,s.h,y,false));add(M.ceil,flat(s.o,s.h,y-.55,true));
  const ex=new THREE.ExtrudeGeometry(toShape(s.o,s.h),{depth:.55,bevelEnabled:false,curveSegments:2});ex.rotateX(-Math.PI/2);ex.translate(0,y-.55,0);
  const gr=ex.groups.find(g=>g.materialIndex===1);if(gr){const side=new THREE.BufferGeometry();for(const a of['position','normal','uv']){const at=ex.attributes[a];side.setAttribute(a,new THREE.Float32BufferAttribute(at.array.slice(gr.start*at.itemSize,(gr.start+gr.count)*at.itemSize),at.itemSize))}add(M.edge,side)}}
 const onEnt=(p,q)=>k===0&&F.ents.some(([ea,eb])=>{const mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,vx=eb[0]-ea[0],vz=eb[1]-ea[1],t=Math.max(0,Math.min(1,((mx-ea[0])*vx+(mz-ea[1])*vz)/(vx*vx+vz*vz)));return Math.hypot(ea[0]+vx*t-mx,ea[1]+vz*t-mz)<.6});
 for(const s of F.slab)for(let i=0;i<s.o.length;i++){const a=s.o[i],b=s.o[(i+1)%s.o.length];if(onEnt(a,b))add(M.glass,quad(b,a,y+5,y+H-.55));else add(M.wall,quad(b,a,y,y+H-.55))}
 // voids: glowing bands; level 4 gets the white slatted balustrade seen in the photos, the others glass + steel rail
 if(k>=0)for(const v of[...F.voids,...F.slot.map(s=>s.o)]){for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length];add(M.band,quad(a,b,y-1.4,y+.05));seg(a,b,y-1.42,.4,.06,M.band);
   if(k===4){seg(a,b,y+1.08,.08,.06,M.rail);const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const n=Math.max(1,Math.round(L/.14));for(let j=0;j<n;j++){const t=(j+.5)/n;add(M.rail,boxAt(.025,1.05,.06,a[0]+(b[0]-a[0])*t,y+.55,a[1]+(b[1]-a[1])*t,-Math.atan2(b[1]-a[1],b[0]-a[0])))}}
   else{seg(a,b,y+1.05,.07,.07,M.rail);add(M.glass,quad(a,b,y+.05,y+1.02))}}}
 // shops
 const uMat=shopLight(k);const gList=[];grilles[k]=gList;
 for(const u of F.units){if(!u.p.length)continue;const p=u.p[0],o=p.o;
  add(M.shopFloor,flat(o,p.h,y+.012,false));add(uMat,flat(o,p.h,y+SH-.15,true));
  const fronts=u.f.map(([a,b])=>({a,b,L:Math.hypot(b[0]-a[0],b[1]-a[1])}));
  const isF=(a,b)=>fronts.some(f=>(Math.hypot(f.a[0]-a[0],f.a[1]-a[1])<.08&&Math.hypot(f.b[0]-b[0],f.b[1]-b[1])<.08)||(Math.hypot(f.a[0]-b[0],f.a[1]-b[1])<.08&&Math.hypot(f.b[0]-a[0],f.b[1]-a[1])<.08));
  const wcat=catOf(u.name||''),wr=rng(hash(u.n||'q')),wpal=PAL[wcat]||PAL.Services,big=area(o)>8;
  for(let i=0;i<o.length;i++){const a=o[i],b=o[(i+1)%o.length];if(!isF(a,b)){add(M.shopWall,quad(a,b,y,y+SH));add(M.shopWall,quad(b,a,y,y+SH));
   // wall fixtures: lit shelving with merchandise, like real shop walls
   const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(big&&L>1.8&&L<45&&u.name){const nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;const sg=inPoly(mx+nx*.8,mz+nz*.8,o)?1:-1;const ang=-Math.atan2(b[1]-a[1],b[0]-a[0]);const w=Math.min(L-.6,30);
    const ox=nx*sg,oz=nz*sg;addC(boxAt(w,2.5,.06,mx+ox*.05,y+1.45,mz+oz*.05,ang),wcat==='Tech'?'#f4f4f4':wcat==='Food'?'#3b2a20':'#2a2a2e');
    add(M.band,boxAt(w,.04,.04,mx+ox*.42,y+2.72,mz+oz*.42,ang));
    const n=Math.max(1,Math.floor(w/.45));for(let lv=0;lv<4;lv++){addC(boxAt(w,.03,.42,mx+ox*.24,y+.45+lv*.6,mz+oz*.24,ang),'#d9d4cc');
     for(let j=0;j<n;j++){if(wr()<.18)continue;const t=-w/2+(j+.5)*w/n;const px=mx+ox*.26+Math.cos(-ang)*t,pz=mz+oz*.26+Math.sin(-ang)*t;
      const hh=wcat==='Fashion'||wcat==='Sport'?.22+wr()*.12:.12+wr()*.3;addC(boxAt(.36,hh,.3,px,y+.47+lv*.6+hh/2,pz,ang),wpal[Math.floor(wr()*wpal.length)])}}
    if(wcat==='Tech'||wcat==='Fun')addC(boxAt(Math.min(w,2.4),1.3,.05,mx+ox*.1,y+3.4,mz+oz*.1,ang),['#2d6cdf','#d84a3a','#3ab07a'][Math.floor(wr()*3)],M.screen)}}}
  // window display: mannequins / product podiums right behind the glass
  if(u.name&&u.f.length&&['Fashion','Sport','Accessories','Beauty'].includes(wcat)){const fr0=u.f.reduce((m,q)=>Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1])>Math.hypot(m[1][0]-m[0][0],m[1][1]-m[0][1])?q:m);const[a,b]=fr0;const L=Math.hypot(b[0]-a[0],b[1]-a[1]);
   if(L>3){const nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L;const sg=inPoly((a[0]+b[0])/2+nx*.9,(a[1]+b[1])/2+nz*.9,o)?1:-1;const ang=-Math.atan2(b[1]-a[1],b[0]-a[0])+(sg>0?Math.PI:0);
    for(const t of[.18,.82]){const px=a[0]+(b[0]-a[0])*t+nx*sg*.9,pz=a[1]+(b[1]-a[1])*t+nz*sg*.9;addC(cylAt(.42,.42,.12,px,y+.06,pz,20),'#f2efea');
     if(wcat==='Fashion'||wcat==='Sport'){addC(cylAt(.15,.12,.62,px,y+1.2,pz,12),'#f3f2ef');addC(new THREE.SphereGeometry(.1,12,10).translate(px,y+1.67,pz),'#f3f2ef');addC(boxAt(.4,.55,.24,px,y+1.2,pz,ang),wpal[Math.floor(wr()*wpal.length)]);addC(boxAt(.3,.55,.18,px,y+.65,pz,ang),wpal[Math.floor(wr()*wpal.length)]);addC(cylAt(.025,.025,.5,px,y+.3,pz,6),'#cfcfcf')}
     else{addC(boxAt(.5,.9,.5,px,y+.57,pz,ang),'#f2efea');addC(boxAt(.18,.2,.18,px,y+1.12,pz,ang),wpal[Math.floor(wr()*wpal.length)],M.screen)}}}}
  const door=u.door;const onDoor=(px,pz)=>door&&Math.hypot(px-(door[0][0]+door[1][0])/2,pz-(door[0][1]+door[1][1])/2)<Math.hypot(door[1][0]-door[0][0],door[1][1]-door[0][1])/2+.05;
  for(const f of fronts){const{a,b,L}=f;const n=Math.max(1,Math.round(L/.5));
   // glass split into 0.5 m strips so the door opening stays open
   let run=null;for(let j=0;j<n;j++){const t0=j/n,t1=(j+1)/n,pa=[a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0],pb=[a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1];
    const open=onDoor((pa[0]+pb[0])/2,(pa[1]+pb[1])/2);if(!open){add(M.glass,quad(pa,pb,y,y+3.6))}}
   seg(a,b,y+4.1,.3,.95,M.dark);add(M.cream,quad(a,b,y+4.6,y+H-.55));add(M.cream,quad(b,a,y+4.6,y+H-.55));
   const nm=Math.max(1,Math.round(L/2.8));for(let j=0;j<=nm;j++){const t=j/nm;add(M.steel,boxAt(.05,3.6,.08,a[0]+(b[0]-a[0])*t,y+1.8,a[1]+(b[1]-a[1])*t,-Math.atan2(b[1]-a[1],b[0]-a[0])))}
   const gq=quad(a,b,y,y+3.62);gList.push(gq)}
  if(door){// door frame + entrance mat
   const[da,db]=door;seg(da,db,y+3.55,.14,.1,M.steel);for(const q of[da,db])add(M.steel,boxAt(.09,3.6,.12,q[0],y+1.8,q[1],-Math.atan2(db[1]-da[1],db[0]-da[0])));
   const mx=(da[0]+db[0])/2,mz=(da[1]+db[1])/2,L=Math.hypot(db[0]-da[0],db[1]-da[1]);addC(boxSharp(L,.012,1.6,mx,y+.008,mz,-Math.atan2(db[1]-da[1],db[0]-da[0])),'#1c1c1c')}
  const fr=fronts.length?fronts.reduce((m,q)=>q.L>m.L?q:m):null;
  if(!u.name){for(const f of fronts)add(M.hoard,quad(f.a,f.b,y,y+4.6)),add(M.hoard,quad(f.b,f.a,y,y+4.6))}else interior(u,o,y,fr,k);
  if(u.name&&fr){const ang=-Math.atan2(fr.b[1]-fr.a[1],fr.b[0]-fr.a[0]);const w=Math.max(1.2,fr.L-.35),hh=Math.min(.82,w*.3);
   if(w>1){const st=signTex(u.name,w,hh);const s=new THREE.Mesh(new THREE.PlaneGeometry(w,hh),new THREE.MeshBasicMaterial({map:st.t,toneMapped:false}));
    const mx=(fr.a[0]+fr.b[0])/2,mz=(fr.a[1]+fr.b[1])/2,nx=(fr.b[1]-fr.a[1])/fr.L,nz=-(fr.b[0]-fr.a[0])/fr.L;const sgn=onGrid(fl.gCorr,mx+nx*1.4,mz+nz*1.4)?1:-1;
    s.position.set(mx+nx*sgn*.17,y+4.12,mz+nz*sgn*.17);s.rotation.y=ang+(sgn>0?Math.PI:0);sc.add(s);
    // blade sign at right angles to the front
    const short=u.name.split(/[ &,]/)[0].slice(0,10);const bt=signTex(u.name,.95,.6,short);const bm=new THREE.MeshBasicMaterial({map:bt.t,toneMapped:false});
    const bl=new THREE.Group();for(const sd of[0,1]){const f=new THREE.Mesh(new THREE.PlaneGeometry(.95,.6),bm);f.rotation.y=sd*Math.PI;f.position.z=sd?-.021:.021;bl.add(f)}bl.add(new THREE.Mesh(new THREE.BoxGeometry(.97,.62,.035),M.dark));
    bl.position.set(fr.b[0]+nx*sgn*.75,y+3.25,fr.b[1]+nz*sgn*.75);bl.rotation.y=ang+Math.PI/2;sc.add(bl);add(M.steel,boxAt(.03,.5,.03,fr.b[0]+nx*sgn*.75,y+3.8,fr.b[1]+nz*sgn*.75));
    const dc=door?[(door[0][0]+door[1][0])/2,(door[0][1]+door[1][1])/2]:[mx,mz];
    shops.push({k,name:u.name,num:u.n,cat:catOf(u.name),x:dc[0]+nx*sgn*1.3,z:dc[1]+nz*sgn*1.3,ix:dc[0]-nx*sgn*2,iz:dc[1]-nz*sgn*2,url:u.url||URLS[u.name]||MY,real:!!(u.url||URLS[u.name]),mesh:s})}}}
 // shutters for closing time
 const gg=gList.length?mergeGeometries(gList.map(g=>g.toNonIndexed()),false):null;if(gg){const m=new THREE.Mesh(gg,M.grille);m.visible=false;sc.add(m);fl.shutter=m}
}
// ================= escalators =================
const stepMats=[],escs=[];
function escalator(a,b,w,red){const g=new THREE.Group();const dx=b[0]-a[0],dz=b[2]-a[2],run=Math.hypot(dx,dz),rise=b[1]-a[1],L=Math.hypot(run,rise),ang=Math.atan2(rise,run);
 g.position.set(a[0],a[1],a[2]);g.rotation.y=Math.atan2(dx,dz);const inc=new THREE.Group();inc.rotation.x=-ang;g.add(inc);
 const sm=M.step.clone();sm.map=stepTex.clone();sm.map.needsUpdate=true;sm.map.repeat.set(1,L/.4);stepMats.push(sm);
 const steps=new THREE.Mesh(new THREE.PlaneGeometry(w,L+1.2),sm);steps.rotation.x=-Math.PI/2;steps.position.set(0,.03,L/2);inc.add(steps);
 const truss=new THREE.Mesh(new RoundedBoxGeometry(w+.5,1.0,L+2.4,3,.3),M.white);truss.position.set(0,-.52,L/2);inc.add(truss);
 if(red){const st=new THREE.Mesh(new THREE.BoxGeometry(w+.52,.05,L+2.3),M.red);st.position.set(0,-1.0,L/2);inc.add(st)}
 for(const s of[-1,1]){const sk=new THREE.Mesh(new RoundedBoxGeometry(.18,.32,L+2.2,2,.06),M.steel);sk.position.set(s*(w/2+.09),.12,L/2);inc.add(sk);
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(L+1.8,.88),M.glass);gl.rotation.y=Math.PI/2;gl.position.set(s*(w/2+.12),.72,L/2);inc.add(gl);
  const hr=new THREE.Mesh(new RoundedBoxGeometry(.09,.07,L+2,2,.03),M.hand);hr.position.set(s*(w/2+.12),1.18,L/2);inc.add(hr)}
 for(const e of[0,1]){const pl=new THREE.Mesh(new THREE.BoxGeometry(w+.5,.06,1.6),M.comb);pl.position.set(0,e?rise+.03:.03,e?run+.8:-.8);g.add(pl)}
 sc.add(g);return{a:new THREE.Vector3(...a),b:new THREE.Vector3(...b),run,rise}}
for(const E of D._esc){const e=escalator(E.a,E.b,E.express?1.15:1.05,!!E.express);e.lo=E.lo;e.top=E.top;e.down=!!E.down;e.express=!!E.express;escs.push(e)}
// wayfinding pylons at each escalator foot
for(const e of escs){if(e.down)continue;const d=new THREE.Vector3().subVectors(e.b,e.a).setY(0).normalize();const px=e.a.x-d.x*2.6+d.z*1.6,pz=e.a.z-d.z*2.6-d.x*1.6;
 const top=e.top??e.lo+1;const t=textTex([{t:e.express?'EXPRESSWAY':`LEVEL ${top}`,f:'700 44px Figtree'},{t:e.express?'Direct to FOODTOPIA, Fitness First':LNAME[top],f:'400 28px Figtree',y:84,c:'#c9c3d4'},{t:'↑',f:'700 64px Figtree',y:140,c:LC[top]}],512,256);
 const m=new THREE.Mesh(new THREE.BoxGeometry(.9,.45,.12),new THREE.MeshBasicMaterial({color:0x0d0c10}));const face=new THREE.Mesh(new THREE.PlaneGeometry(.88,.44),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));
 const g=new THREE.Group();g.add(m);face.position.z=.062;g.add(face);const f2=face.clone();f2.rotation.y=Math.PI;f2.position.z=-.062;g.add(f2);g.position.set(px,e.a.y+2.0,pz);g.rotation.y=Math.atan2(d.x,d.z)+Math.PI;sc.add(g);
 add(M.steel,cylAt(.03,.03,1.8,px,e.a.y+.9,pz,8))}

// ================= glass roof + the vortex funnel through the atrium =================
{const FN=D._funnel;const[vx,vz]=FN.v4;const rTop=Math.min(FN.rt*.95,12),rw=FN.rw;
 const steelIM=(ep)=>{const n=ep.length/6;const im=new THREE.InstancedMesh(new THREE.BoxGeometry(.06,.1,1),M.white,n);const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),va=new THREE.Vector3(),vb=new THREE.Vector3(),zz=new THREE.Vector3(0,0,1),sv=new THREE.Vector3();
  for(let i=0;i<n;i++){va.fromArray(ep,i*6);vb.fromArray(ep,i*6+3);const L=va.distanceTo(vb);if(L<.01)continue;q.setFromUnitVectors(zz,vb.clone().sub(va).normalize());m4.compose(va.clone().add(vb).multiplyScalar(.5),q,sv.set(1,1,L));im.setMatrixAt(i,m4)}sc.add(im)};
 // roof: a gently waving triangulated grid over the top levels, open where the funnel starts
 let xmin=1e9,xmax=-1e9,zmin=1e9,zmax=-1e9;for(const k of[4,5])for(const s of floors[k].slab)for(const[x,z]of s.o){xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);zmin=Math.min(zmin,z);zmax=Math.max(zmax,z)}
 const top=6*H+.8,N=34,M2=34,pos=[],tri=[];const hgt=(x,z)=>top+Math.sin(x*.07)*.7+Math.cos(z*.05)*.5-2.2*Math.exp(-((x-vx)**2+(z-vz)**2)/((rTop*1.6)**2));
 for(let j=0;j<=M2;j++)for(let i=0;i<=N;i++){const x=xmin+(xmax-xmin)*i/N+(j%2?.5:0)*(xmax-xmin)/N,z=zmin+(zmax-zmin)*j/M2;pos.push(x,hgt(x,z),z)}
 for(let j=0;j<M2;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;const cx=(pos[a*3]+pos[d*3])/2,cz=(pos[a*3+2]+pos[d*3+2])/2;if(Math.hypot(cx-vx,cz-vz)<rTop-.3)continue;if(j%2)tri.push(a,c,d,a,d,b);else tri.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(tri);g.computeVertexNormals();sc.add(new THREE.Mesh(g,M.roofGlass));steelIM(new THREE.EdgesGeometry(g,0).attributes.position.array);
 // the funnel: an hourglass of triangulated glass from the roof down through levels 4 and 3 into the level 2 atrium
 const yTop=hgt(vx+rTop,vz)-.2,yW=3*H+.5,yB=2*H+1.2,SEG=30,ROWS=22,fp=[],ft=[];
 for(let j=0;j<=ROWS;j++){const y=yB+(yTop-yB)*j/ROWS;let r,cx,cz;
  if(y>=yW){const t=(y-yW)/(yTop-yW);r=rw+(rTop-rw)*Math.pow(t,2.1);cx=FN.x+(vx-FN.x)*t;cz=FN.z+(vz-FN.z)*t}else{const t=(yW-y)/(yW-yB);r=rw+1.6*t*t;cx=FN.x;cz=FN.z}
  for(let i=0;i<SEG;i++){const a=(i+(j%2)*.5)/SEG*Math.PI*2;fp.push(cx+Math.cos(a)*r,y,cz+Math.sin(a)*r)}}
 for(let j=0;j<ROWS;j++)for(let i=0;i<SEG;i++){const a=j*SEG+i,b=j*SEG+(i+1)%SEG,c=(j+1)*SEG+i,d=(j+1)*SEG+(i+1)%SEG;if(j%2)ft.push(a,c,d,a,d,b);else ft.push(a,c,b,b,c,d)}
 const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));fg.setIndex(ft);fg.computeVertexNormals();
 const fm=M.roofGlass.clone();fm.opacity=.26;fm.color.set(0xd8efff);sc.add(new THREE.Mesh(fg,fm));steelIM(new THREE.EdgesGeometry(fg,0).attributes.position.array);
 const ring=new THREE.TorusGeometry(rw+1.6,.12,8,48);ring.rotateX(Math.PI/2);ring.translate(FN.x,yB,FN.z);add(M.white,ring)}

// ================= entrances (Zeil + Eschenheimer Straße) =================
const doors=[];
for(const[a,b]of D['0'].ents){const y=0,L=Math.hypot(b[0]-a[0],b[1]-a[1]),ang=-Math.atan2(b[1]-a[1],b[0]-a[0]);const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
 let nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L;{const[gx,gz]=centroid(floors[0].slab[0].o);if(nx*(mx-gx)+nz*(mz-gz)<0){nx=-nx;nz=-nz}}// n points outside
 // glass portal with two pairs of sliding doors
 add(M.glass,quad(a,b,y+3.2,y+5));seg(a,b,y+3.2,.25,.2,M.steel);const nd=Math.max(1,Math.floor(L/5));
 for(let i=0;i<nd;i++){const t=(i+.5)/nd;const cx=a[0]+(b[0]-a[0])*t,cz=a[1]+(b[1]-a[1])*t;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
  for(const s of[-1,1]){const leaf=new THREE.Mesh(new THREE.BoxGeometry(1.2,3.1,.05),M.glass.clone());leaf.material.opacity=.22;leaf.rotation.y=ang;const base=new THREE.Vector3(cx+ux*s*.6,y+1.55,cz+uz*s*.6);leaf.position.copy(base);sc.add(leaf);doors.push({leaf,base,ux:ux*s,uz:uz*s,cx,cz})}}
 // outside: Zeil paving, daylight and the curved canopy
 const out=new THREE.Mesh(new THREE.PlaneGeometry(L+40,26),M.pave);out.rotation.x=-Math.PI/2;out.rotation.z=ang;out.position.set(mx+nx*13,y-.02,mz+nz*13);sc.add(out);
 const sky=new THREE.Mesh(new THREE.PlaneGeometry(L+60,30),new THREE.MeshBasicMaterial({color:0xdfe9f2,toneMapped:false,fog:false}));sky.position.set(mx+nx*26,y+12,mz+nz*26);sky.rotation.y=ang+(nx*Math.sin(ang)>0?0:Math.PI);sky.lookAt(mx,y+12,mz);sc.add(sky);(window.__outs??=[]).push(sky);
 const can=new THREE.Mesh(new THREE.CylinderGeometry(L/2+2,L/2+2,.5,40,1,false,0,Math.PI),M.white);can.rotation.y=ang+Math.PI/2+(Math.atan2(nz,nx)>0?0:Math.PI);can.position.set(mx,y+5.1,mz);can.scale.set(1,1,.35);sc.add(can);
 for(let i=0;i<4;i++){const tx=mx+nx*(8+i%2*6)+(i-1.5)*6*Math.cos(-ang),tz=mz+nz*(8+i%2*6)+(i-1.5)*6*Math.sin(-ang);add(M.dark,cylAt(.12,.16,4,tx,y+2,tz,8));const c=new THREE.SphereGeometry(1.8,10,8);c.scale(1,.8,1);c.translate(tx,y+4.6,tz);add(M.leaf,c)}}

// ================= occupancy: nothing may stand inside anything else =================
function hit(k,x,z,r){for(const o of(OCC[k]||[]))if(Math.hypot(o.x-x,o.z-z)<o.r+r)return true;return false}
function claim(k,x,z,r,force){if(!force){if(hit(k,x,z,r))return false;const fl=floors[k];if(!onGrid(fl.gCorr,x,z))return false;for(let i=0;i<10;i++){const a=i/10*Math.PI*2;if(!onGrid(fl.gCorr,x+Math.cos(a)*r,z+Math.sin(a)*r))return false}
 for(const e of escs){const lo=e.lo*H,hi=(e.top??e.lo+1)*H;if(fl.y<lo-.1||fl.y>hi+.1)continue;const vx=e.b.x-e.a.x,vz=e.b.z-e.a.z,t=Math.max(0,Math.min(1,((x-e.a.x)*vx+(z-e.a.z)*vz)/(vx*vx+vz*vz||1)));if(Math.hypot(e.a.x+vx*t-x,e.a.z+vz*t-z)<r+2.2)return false}}
 (OCC[k]??=[]).push({x,z,r});return true}
const ICONS=[];for(const k of LV)for(const o of D[k].icons||[])ICONS.push({...o,k});
const ICR={lift:1.9,info:2.3,atm:.7,voucher:.7,screen:.8,massage:1.5};
for(const o of ICONS)if(ICR[o.t])claim(o.k,o.p[0],o.p[1],ICR[o.t],true);
// the December tree takes the best atrium spot first
let XTREE=null;if(new Date().getMonth()===11){const f0=floors[0];const escD=(x,z)=>Math.min(...escs.filter(e=>e.a.y<1).map(e=>{const vx=e.b.x-e.a.x,vz=e.b.z-e.a.z,t=Math.max(0,Math.min(1,((x-e.a.x)*vx+(z-e.a.z)*vz)/(vx*vx+vz*vz)));return Math.hypot(e.a.x+vx*t-x,e.a.z+vz*t-z)}));
 for(const[x,z,d]of f0.F.plaza){if(escD(x,z)<6.5||hit(0,x,z,3.8))continue;const under=floors[1].voids.some(v=>inPoly(x,z,v));const sc2=d+(under?6:0);if(!XTREE||sc2>XTREE[3])XTREE=[x,z,d,sc2]}
 if(XTREE)claim(0,XTREE[0],XTREE[1],4.2,true)}
// ================= plazas: Foodtopia seating, planters, benches, columns =================
const seats=[];
for(const k of LV){const fl=floors[k],r=rng(77+k*13);const nearEsc=(x,z)=>escs.some(e=>{const ax=e.a.x,az=e.a.z,bx=e.b.x,bz=e.b.z,vx=bx-ax,vz=bz-az;const t=Math.max(0,Math.min(1,((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz)));return Math.hypot(ax+vx*t-x,az+vz*t-z)<4.5&&Math.abs(fl.y-(e.a.y+(e.b.y-e.a.y)*t))<4});
 for(const[x,z,d]of fl.F.plaza){if(nearEsc(x,z))continue;const y=fl.y;
  if(k===4&&d>3.4){if(!claim(k,x,z,1.45))continue;// food court: table + 4 chairs
   addC(cylAt(.45,.45,.035,x,y+.74,z,44),'#efe9df');addC(new THREE.TorusGeometry(.45,.018,6,44).rotateX(Math.PI/2).translate(x,y+.74,z),'#efe9df');addC(cylAt(.04,.06,.72,x,y+.36,z,16),'#2a2a2a');addC(cylAt(.28,.32,.025,x,y+.012,z,32),'#2a2a2a');
   for(let i=0;i<4;i++){const a=i*Math.PI/2+r()*.3,cx=x+Math.cos(a)*.78,cz=z+Math.sin(a)*.78;chairAt(cx,cz,y,a,'#b98b5e','#2a2a2a');
    seats.push({k,x:cx,z:cz,a:a+Math.PI,y})}}
  else if(d>3.6&&r()<.55){// white columns with the teal foot (photos of the top level) or big planters elsewhere
   const col=k>=3&&r()<.6;if(!claim(k,x,z,col?.5:1.15))continue;
   if(col){add(M.white,cylAt(.32,.32,H-.55,x,y+(H-.55)/2+.0,z,40));add(M.teal,cylAt(.34,.34,1.5,x,y+.75,z,40))}
   else{addC(cylAt(.75,.6,.9,x,y+.45,z,36),'#2b2a2f');addC(new THREE.TorusGeometry(.75,.035,8,36).rotateX(Math.PI/2).translate(x,y+.9,z),'#2b2a2f');for(let i=0;i<5;i++){const s=new THREE.IcosahedronGeometry(.45+r()*.35,2);s.translate(x+(r()-.5)*.8,y+1.3+r()*1.4,z+(r()-.5)*.8);add(M.leaf,s)}addC(cylAt(.05,.08,1.4,x,y+1.4,z,6),'#4a3426')}}
  else if(r()<.35&&claim(k,x,z,1.25)){const a=r()*Math.PI;addC(boxAt(2,.16,.56,x,y+.4,z,a,.07),'#d8d2c8');addC(boxAt(1.7,.32,.4,x,y+.16,z,a,.04),'#3a3836');for(let i=0;i<2;i++)seats.push({k,x:x+Math.cos(-a)*(i?.5:-.5),z:z+Math.sin(-a)*(i?.5:-.5),a:-a+Math.PI/2,y,bench:1})}}}

// ================= December: Christmas tree in the atrium, hanging stars in the voids =================
const XMAS=new Date().getMonth()===11;const twinkle=[];
if(XMAS){const f0=floors[0],r=rng(2412);let best=null;const escD=(x,z)=>Math.min(...escs.filter(e=>e.a.y<1).map(e=>{const vx=e.b.x-e.a.x,vz=e.b.z-e.a.z,t=Math.max(0,Math.min(1,((x-e.a.x)*vx+(z-e.a.z)*vz)/(vx*vx+vz*vz)));return Math.hypot(e.a.x+vx*t-x,e.a.z+vz*t-z)}));
 best=XTREE;
 if(best){const[x,z]=best;const TH=10.5;const tg=new THREE.Group();tg.position.set(x,0,z);
  for(let i=0;i<6;i++){const rr=2.6-i*.4,h=2.6;const c=new THREE.Mesh(new THREE.ConeGeometry(rr,h,22),new THREE.MeshStandardMaterial({color:0x173f26,roughness:.85}));c.position.y=1.2+i*1.5;tg.add(c)}
  add(M.dark,cylAt(.25,.3,1.4,x,.7,z,10));
  const bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(.06,6,4),new THREE.MeshBasicMaterial({color:0xffd58a,toneMapped:false}),420);const m4=new THREE.Matrix4();
  for(let i=0;i<420;i++){const t=r(),hh=1+t*8.6,rad=(2.75-t*2.6)*(.92+r()*.1),a=r()*6.28;m4.makeTranslation(Math.cos(a)*rad,hh,Math.sin(a)*rad);bulbs.setMatrixAt(i,m4)}tg.add(bulbs);twinkle.push(bulbs);
  for(let i=0;i<70;i++){const t=r(),hh=1+t*8.4,rad=(2.7-t*2.55),a=r()*6.28;const b2=new THREE.SphereGeometry(.13,10,8).translate(x+Math.cos(a)*rad,hh,z+Math.sin(a)*rad);addC(b2,['#b5121b','#d4af37','#e8e8e8'][i%3],M.vcGloss)}
  const star=new THREE.Mesh(new THREE.OctahedronGeometry(.45),new THREE.MeshBasicMaterial({color:0xffe08a,toneMapped:false}));star.position.y=TH;tg.add(star);sc.add(tg);
  for(let i=0;i<14;i++){const a=r()*6.28,rr=2+r()*1.4;const w=.4+r()*.5;addC(boxAt(w,.3+r()*.4,w,x+Math.cos(a)*rr,.25,z+Math.sin(a)*rr,r()*3),['#b5121b','#f2efe8','#1f4fa0','#d4af37','#2e7d32'][i%5])}
  const fence=new THREE.TorusGeometry(3.9,.05,6,48);fence.rotateX(Math.PI/2);fence.translate(x,.8,z);add(M.steel,fence)}
 // hanging stars on cables inside every void
 const starG=new THREE.OctahedronGeometry(.32);const stars=new THREE.InstancedMesh(starG,new THREE.MeshBasicMaterial({color:0xfff1c9,toneMapped:false}),400);let ns=0;const m4=new THREE.Matrix4(),rq=new THREE.Quaternion();
 for(const k of[1,2,3,4]){for(const v of floors[k].voids){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of v){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  const n=Math.min(10,Math.floor(area(v)/14));for(let i=0;i<n*4&&ns<400;i++){const x=x0+r()*(x1-x0),z=z0+r()*(z1-z0);if(!inPoly(x,z,v))continue;const drop=1.5+r()*4.5,y=k*H-.55-drop;
   add(M.hand,cylAt(.006,.006,drop,x,y+drop/2,z,3));rq.setFromEuler(new THREE.Euler(0,r()*3,0));m4.compose(new THREE.Vector3(x,y,z),rq,new THREE.Vector3(1,1.3,.35));stars.setMatrixAt(ns++,m4);if(ns%4===0)i+=2}}}
 stars.count=ns;sc.add(stars)}

// ================= services from the official centre map: lifts, toilets, info, ATMs, wayfinding screens =================
const lifts=[];
{const ic=[];for(const k of LV)for(const o of D[k].icons||[])ic.push({...o,k});
 const pylon=(x,z,k,rot)=>{const t=textTex([{t:'MyZeil',f:'700 64px Figtree'},{t:`Level ${k} · ${LNAME[k]}`,f:'500 32px Figtree',y:110,c:LC[k]},{t:'Find a shop · touch here',f:'400 28px Figtree',y:165,c:'#c9c3d4'},{t:'You are here ●',f:'600 30px Figtree',y:620,c:'#58d68d'}],512,700,'#0f1016');
  const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.BoxGeometry(.95,2.05,.16),M.dark));for(const sd of[1,-1]){const f=new THREE.Mesh(new THREE.PlaneGeometry(.82,1.3),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));f.position.set(0,.3,sd*.082);f.rotation.y=sd>0?0:Math.PI;g.add(f)}
  g.position.set(x,floors[k].y+1.03,z);g.rotation.y=rot;sc.add(g)};
 const hangSign=(x,z,k,lines,col)=>{const t=textTex(lines,512,200,'#1b1a20');const g=new THREE.Group();for(const sd of[0,1]){const f=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.55),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));f.rotation.y=sd*Math.PI;f.position.z=sd?-.03:.03;g.add(f)}
  g.add(new THREE.Mesh(new THREE.BoxGeometry(1.42,.57,.05),M.dark));const y=floors[k].y+3.4;g.position.set(x,y,z);g.rotation.y=hash(x+''+z)%3;sc.add(g);add(M.steel,cylAt(.012,.012,H-.55-3.7,x,y+(H-.55-3.4)/2+.3,z,4))};
 for(const o of ic){const[x,z]=o.p,k=o.k,y=floors[k].y;const okp=onGrid(floors[k].gCorr,x,z);
  if(o.t==='screen'&&okp)pylon(x,z,k,hash(x+'s')%6/2);
  else if(o.t==='wc')hangSign(x,z,k,[{t:'WC  ♿',f:'700 72px Figtree',y:30},{t:'Restrooms · Toiletten',f:'400 32px Figtree',y:130,c:'#c9c3d4'}]);
  else if(o.t==='info'&&okp){const g=new THREE.TorusGeometry(1.6,.45,10,40,Math.PI*1.3);g.rotateX(Math.PI/2);g.scale(1,1,1);g.translate(x,y+.55,z);add(M.white,g);addC(cylAt(1.65,1.65,.06,x,y+1.08,z,40),'#e9e2d6');hangSign(x,z,k,[{t:'i  Information',f:'700 56px Figtree',y:50},{t:'Customer service · Gift cards',f:'400 30px Figtree',y:130,c:'#c9c3d4'}])}
  else if((o.t==='atm'||o.t==='voucher')&&okp){addC(boxAt(.75,1.75,.6,x,y+.88,z,0),o.t==='atm'?'#2b2f3a':'#c8a45d');addC(boxAt(.5,.32,.02,x,y+1.35,z+.31,0),'#5aa0ff',M.screen)}
  else if(o.t==='massage'&&okp){for(const d of[-.7,.7]){addC(boxAt(.75,.55,.9,x+d,y+.3,z,0),'#2a2a2e');addC(boxAt(.75,.9,.25,x+d,y+.9,z-.4,0),'#2a2a2e')}}
  else if(o.t==='stairs')hangSign(x,z,k,[{t:'↗ Stairs',f:'700 60px Figtree',y:40}])}
 // glass lifts: stack the lift icons that line up across floors
 const L=ic.filter(o=>o.t==='lift'),used=new Set();
 for(const a of L){if(used.has(a))continue;const grp=L.filter(b=>!used.has(b)&&Math.hypot(b.p[0]-a.p[0],b.p[1]-a.p[1])<5);if(grp.length<2)continue;grp.forEach(b=>used.add(b));
  const x=grp.reduce((s,b)=>s+b.p[0],0)/grp.length,z=grp.reduce((s,b)=>s+b.p[1],0)/grp.length;const k0=Math.min(...grp.map(b=>b.k)),k1=Math.max(...grp.map(b=>b.k));const y0=k0*H,y1=k1*H+3.2;
  for(const[dx,dz]of[[-1.15,-1.15],[1.15,-1.15],[-1.15,1.15],[1.15,1.15]])add(M.steel,boxAt(.1,y1-y0,.1,x+dx,(y0+y1)/2,z+dz));
  for(const[a2,b2]of[[[-1.15,-1.15],[1.15,-1.15]],[[1.15,-1.15],[1.15,1.15]],[[1.15,1.15],[-1.15,1.15]],[[-1.15,1.15],[-1.15,-1.15]]])add(M.glass,quad([x+a2[0],z+a2[1]],[x+b2[0],z+b2[1]],y0,y1));
  for(let kk=k0;kk<=k1;kk++)seg([x-1.2,z-1.2],[x+1.2,z-1.2],kk*H+2.4,.12,.1,M.steel);
  const cab=new THREE.Group();const cb=new THREE.Mesh(new THREE.BoxGeometry(2,2.5,2),M.glass);cab.add(cb);const fl2=new THREE.Mesh(new THREE.BoxGeometry(2.02,.12,2.02),M.steel);fl2.position.y=-1.25;cab.add(fl2);const tp=new THREE.Mesh(new THREE.BoxGeometry(2.02,.12,2.02),M.steel);tp.position.y=1.25;cab.add(tp);
  const lt=new THREE.Mesh(new THREE.BoxGeometry(1.6,.03,1.6),new THREE.MeshBasicMaterial({color:0xfff3dc}));lt.position.y=1.18;cab.add(lt);cab.position.set(x,y0+1.3,z);sc.add(cab);lifts.push({cab,y0:y0+1.3,k0,k1,x,z,ph:hash(x+'l')%10})}}

const outsides=[];


// merge static geometry per material
for(const[m,gs]of buckets){const keep=m.vertexColors?['position','normal','uv','color']:['position','normal','uv'];
 const ok=gs.map(g=>{const n=g.index?g.toNonIndexed():g;for(const a of keep)if(!n.attributes[a]){const c=n.attributes.position.count,s=a==='uv'?2:3;n.setAttribute(a,new THREE.Float32BufferAttribute(new Float32Array(c*s).fill(a==='color'?1:0),s))}for(const a of Object.keys(n.attributes))if(!keep.includes(a))n.deleteAttribute(a);return n});
 for(let i=0;i<ok.length;i+=4000){const mg=mergeGeometries(ok.slice(i,i+4000),false);if(mg)sc.add(new THREE.Mesh(mg,m))}}
buckets.clear();

// ================= time, opening hours and crowd =================
const berlin=()=>{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());const g=t=>p.find(q=>q.type===t)?.value;
 return{day:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday')),h:+g('hour')+(+g('minute'))/60}};
let sim=null;const now=()=>sim||berlin();
function openFloor(k,{day,h}){if(k===-1)return day>=1&&day<=5?h>=7&&h<24:day===6?h>=7&&h<23.5:false;
 if(k===4)return day===0?h>=12&&h<20:day<=4&&day>=1?h>=10&&h<20.5:h>=10&&h<21;
 return day>=1&&day<=4?h>=10&&h<20:day>=5?h>=10&&h<21:false}
const CURVE=[0,0,0,0,0,0,0,.05,.1,.15,.3,.4,.58,.62,.55,.6,.72,.85,.9,.78,.5,.3,.15,.05];
function busy(k,t){if(!openFloor(k,t))return 0;const i=Math.floor(t.h),f=t.h-i;let v=CURVE[i]*(1-f)+CURVE[Math.min(23,i+1)]*f;v*=[1.05,.8,.85,.9,.95,1.15,1.45][t.day];v*=1.2;// December: Christmas shopping
 if(k===4)v*=t.h>11.5&&t.h<14.5?1.35:t.h>17.5&&t.h<20?1.25:.9;if(k===-1&&(t.h<10||t.h>20))v=.25;return Math.min(1,Math.max(.08,v))}
const crowdWord=v=>v===0?'Closed':v<.25?'Quiet':v<.5?'Moderate':v<.75?'Busy':'Very busy';
function nextOpen(t){for(let d=0;d<8;d++){const day=(t.day+d)%7;for(let h=d?0:Math.ceil(t.h*4)/4;h<24;h+=.25)if(openFloor(0,{day,h})||openFloor(4,{day,h})||openFloor(-1,{day,h}))return{day,h}}return null}
const fmtH=h=>`${String(Math.floor(h)).padStart(2,'0')}:${String(Math.round((h%1)*60)).padStart(2,'0')}`;
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

// ================= the Blender model replaces the procedural building =================
// Everything built above stays as data (walk grids, escalators, shop hit-boxes); only the Blender model is drawn.
for(const o of sc.children)if(!o.isLight)o.visible=false;
const GL=new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/'));
{
const texL=new THREE.TextureLoader();
const tx=(u,rep,srgb=true)=>{const t=texL.load(u);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const floorMat=new THREE.MeshPhysicalMaterial({map:tx('models/MZ_floor_tile.jpg',1/16),color:0x626266,roughness:.13,metalness:0,clearcoat:.6,clearcoatRoughness:.1,envMapIntensity:.28});
const ceilMat=new THREE.MeshStandardMaterial({color:0x17120e,roughness:.85,emissive:0xffffff,emissiveMap:tx('models/MZ_ceiling_lights.jpg',1/9),emissiveIntensity:2.6});
const glassMat=new THREE.MeshPhysicalMaterial({color:0xe3f0f6,roughness:.03,metalness:0,transparent:true,opacity:.1,depthWrite:false,envMapIntensity:1.3,side:THREE.DoubleSide});
const gl=GL;
prog(40,'Loading the Blender model…');
const gltf=await new Promise((res,rej)=>gl.load('models/myzeil.glb?v=17',res,e=>{if(e.total)prog(40+50*e.loaded/e.total,'Loading the mall… '+Math.round(e.loaded/e.total*100)+'%')},rej));
const fix=m=>{const n=m.name||'';
 if(n.startsWith('MZ_FloorBlack'))return floorMat;
 if(n.startsWith('MZ_Ceiling'))return ceilMat;
 if(n.startsWith('MZ_Glass'))return glassMat;
 if(/needles|Monstera/i.test(n)){m.transparent=false;m.alphaTest=.45;m.depthWrite=true;m.side=THREE.DoubleSide}
 if(n==='MZI_Ceil'){m.envMapIntensity=.2;m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifdef USE_COLOR\n totalEmissiveRadiance += vColor.rgb * 0.5;\n#endif')};m.customProgramCacheKey=()=>'mzceil';return m}
 if(n.startsWith('MZI_')){m.envMapIntensity=n==='MZI_Metal'?.9:.35;if(m.clearcoat)m.clearcoat=.35;if(n==='MZI_Light'||n==='MZI_Screen'||n==='MZI_Glow')m.toneMapped=true;return m}
 if(m.envMapIntensity!==undefined)m.envMapIntensity=.7;return m};
gltf.scene.traverse(o=>{if(!o.isMesh)return;o.material=Array.isArray(o.material)?o.material.map(fix):fix(o.material)});
gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(o=>{o.matrixAutoUpdate=false});
sc.add(gltf.scene);
window.__INT={};gltf.scene.traverse(o=>{const m=/^L(-?\d)_.*Interior2/.exec(o.name);if(m&&o.parent===gltf.scene)(__INT[m[1]]=__INT[m[1]]||[]).push(o)});
// a floor under every shop unit, just below the Blender floor, so no shop is ever left without one
const shopFloor=new THREE.MeshStandardMaterial({color:0xcfc6b8,roughness:.55,envMapIntensity:.5});
for(const k of LV){const gs=[];for(const u of floors[k].units)for(const p of u.p||[])if(p.o&&p.o.length>2)gs.push(flat(p.o,p.h||[],floors[k].y-.006,false).toNonIndexed());
 if(gs.length){const g=mergeGeometries(gs,false);if(g){g.computeVertexNormals();const m=new THREE.Mesh(g,shopFloor);sc.add(m)}}}
}

// ================= people (instanced) =================
const MAXP=460;const parts={};
const mkI=(geo,mat)=>{const m=new THREE.InstancedMesh(geo,mat,MAXP);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=0;m.frustumCulled=false;sc.add(m);return m};
const pMat=new THREE.MeshStandardMaterial({roughness:.8}),sMat=new THREE.MeshStandardMaterial({roughness:.5});
const piv=(g,y)=>g.translate(0,y,0);
parts.torso=mkI(new THREE.CapsuleGeometry(.155,.34,4,12).scale(1,1,.62),pMat);
parts.hips=mkI(new THREE.CapsuleGeometry(.14,.1,4,10).scale(1,1,.7),pMat);
parts.coat=mkI(new THREE.CylinderGeometry(.19,.25,.62,14,1,true).scale(1,1,.72),new THREE.MeshStandardMaterial({roughness:.85,side:THREE.DoubleSide}));
parts.neck=mkI(new THREE.CylinderGeometry(.045,.05,.1,8),sMat);
parts.head=mkI(new THREE.SphereGeometry(.105,16,12).scale(1,1.15,1.05),sMat);
parts.hair=mkI(new THREE.SphereGeometry(.113,14,10,0,Math.PI*2,0,Math.PI*.52).scale(1,1.1,1.08),pMat);
parts.hairL=mkI(piv(new RoundedBoxGeometry(.2,.3,.07,2,.03),-.13),pMat);
parts.legL=mkI(piv(new THREE.CapsuleGeometry(.068,.72,4,8),-.43),pMat);parts.legR=mkI(piv(new THREE.CapsuleGeometry(.068,.72,4,8),-.43),pMat);
parts.shoeL=mkI(piv(new RoundedBoxGeometry(.1,.07,.25,2,.03),-.86).translate(0,0,.05),sMat);parts.shoeR=mkI(piv(new RoundedBoxGeometry(.1,.07,.25,2,.03),-.86).translate(0,0,.05),sMat);
parts.armL=mkI(piv(new THREE.CapsuleGeometry(.046,.5,3,8),-.29),pMat);parts.armR=mkI(piv(new THREE.CapsuleGeometry(.046,.5,3,8),-.29),pMat);
parts.handL=mkI(piv(new THREE.SphereGeometry(.045,8,6),-.6),sMat);parts.handR=mkI(piv(new THREE.SphereGeometry(.045,8,6),-.6),sMat);
parts.bag=mkI(piv(new RoundedBoxGeometry(.3,.34,.11,2,.035),-.82),new THREE.MeshStandardMaterial({roughness:.7}));
parts.phone=mkI(new RoundedBoxGeometry(.07,.14,.012,1,.005),new THREE.MeshStandardMaterial({color:0x111111,emissive:0x8fb8ff,emissiveIntensity:.6}));
const SKIN=['#f1c9a5','#e0ac85','#b47a52','#7c4e33','#f6d8bf','#c68c63','#5c3a26'],HAIR=['#1d1612','#3b2618','#6b4a2b','#b89060','#2a2a2a','#8a8a8a','#d6b27a'],TOP=['#1f2430','#e9e4dc','#5d2a36','#141418','#3c5a4a','#c7a26a','#384f7a','#8a8f99','#a33b3b','#d8cfc4','#2e3d58','#6b6f3a','#b5651d','#f2f0ec'],PANT=['#1c2233','#2b2b30','#3a4a66','#5a5148','#141416','#c9c0b0','#43506b'],COAT=['#1a1a1d','#2b2f3a','#5a4636','#8a7560','#3d4b3a','#6f2a2a','#c9bfae','#22314a'],SHOE=['#f2f2f2','#121212','#5a3c27','#e6e1d8','#2a2a2a'];
const BAGC=['#f0e6d6','#1b1b1b','#c8102e','#b98b5e','#ffffff','#00704a','#e20074'];
const agents=[];
function walkPick(fl,r){for(let i=0;i<80;i++){const x=BB.x0+r()*(BB.x1-BB.x0),z=BB.z0+r()*(BB.z1-BB.z0);if(onGrid(fl.gCorr,x,z)&&!hit(fl.k,x,z,.4))return[x,z]}return null}
const pickC=(r,a)=>a[Math.floor(r()*a.length)];
function spawnCrowd(){agents.length=0;const t=now(),r=rng(Math.floor(Date.now()/6e4));const total={};const winter=true;
 for(const k of LV){const b=busy(k,t);let n=Math.round(b*(k===0||k===4?115:k===-1?55:k===3?30:62));if(!openFloor(k,t))n=1;total[k]=n;
  const fl=floors[k];const freeSeats=seats.filter(s=>s.k===k);
  for(let i=0;i<n&&agents.length<MAXP-1;i++){const p=walkPick(fl,r);if(!p)break;
   const a={fl,x:p[0],z:p[1],t:walkPick(fl,r)||p,v:1.0+r()*.45,ph:r()*6,wait:r()*2,s:.9+r()*.17,yaw:r()*6.28,mode:'walk',
    skin:pickC(r,SKIN),hair:pickC(r,HAIR),top:pickC(r,TOP),pant:pickC(r,PANT),coat:winter&&r()<.55?pickC(r,COAT):null,shoe:pickC(r,SHOE),long:r()<.4,bag:r()<.35?pickC(r,BAGC):null,phone:false};
   if(!openFloor(k,t)){Object.assign(a,{top:'#1d222b',pant:'#1d222b',coat:null,bag:null,v:.6})}
   if(false&&freeSeats.length){const s=freeSeats.splice(Math.floor(r()*freeSeats.length),1)[0];Object.assign(a,{mode:'sit',x:s.x,z:s.z,yaw:s.a,sy:s.y,phone:r()<.3})}
   else if(r()<.18){Object.assign(a,{mode:'stand',wait:1e9,phone:r()<.5})}
   agents.push(a);
   // children walking next to a parent
   if(a.mode==='walk'&&openFloor(k,t)&&r()<.1&&agents.length<MAXP-1){agents.push({...a,lead:a,s:.58+r()*.08,ph:r()*6,long:r()<.5,coat:a.coat?pickC(r,COAT):null,top:pickC(r,TOP),bag:null,off:r()<.5?.55:-.55,hair:pickC(r,HAIR)})}}}
 for(const m of Object.values(parts))m.count=agents.length;
 const c=new THREE.Color();const set=(p,i,v)=>parts[p].setColorAt(i,c.set(v));
 agents.forEach((a,i)=>{set('torso',i,a.top);set('armL',i,a.coat||a.top);set('armR',i,a.coat||a.top);set('coat',i,a.coat||'#000');set('hips',i,a.pant);set('legL',i,a.pant);set('legR',i,a.pant);
  for(const p of['head','neck','handL','handR'])set(p,i,a.skin);set('hair',i,a.hair);set('hairL',i,a.hair);set('shoeL',i,a.shoe);set('shoeR',i,a.shoe);set('bag',i,a.bag||'#000');set('phone',i,'#111')});
 for(const m of Object.values(parts))if(m.instanceColor)m.instanceColor.needsUpdate=true;
 for(const k of LV){const o=openFloor(k,t);if(floors[k].shutter)floors[k].shutter.visible=!o;shopLight(k).emissiveIntensity=o?.42:.06}
 M.ceil.emissiveIntensity=Object.values(total).some(v=>v>1)?.6:.25;M.band.emissiveIntensity=openFloor(0,t)||openFloor(4,t)?1.25:.6;
 skyFor(t);updateLive(total)}
const dm=new THREE.Object3D(),pm4=new THREE.Matrix4(),lm=new THREE.Matrix4(),q2=new THREE.Quaternion(),e3=new THREE.Euler(),v3=new THREE.Vector3(),s3=new THREE.Vector3(1,1,1);
function setPart(m,i,base,x,y,z,rx=0,sx=1,sy=1,sz=1,rz=0){e3.set(rx,0,rz);q2.setFromEuler(e3);lm.compose(v3.set(x,y,z),q2,s3.set(sx,sy,sz));pm4.multiplyMatrices(base,lm);m.setMatrixAt(i,pm4)}
const Z=0.00001;const ZM=new THREE.Matrix4().makeScale(Z,Z,Z);
function pushOut(a){const L=OCC[a.fl.k];if(L)for(const o of L){const dx=a.x-o.x,dz=a.z-o.z,d=Math.hypot(dx,dz),m=o.r+.32;if(d<m&&d>1e-4){a.x=o.x+dx/d*m;a.z=o.z+dz/d*m}}}
function separate(){const by=new Map();for(const a of agents){if(a.mode!=='walk'||a.lead)continue;const key=a.fl.k+':'+Math.floor(a.x/2)+':'+Math.floor(a.z/2);(by.get(key)||by.set(key,[]).get(key)).push(a)}
 for(const a of agents){if(a.mode!=='walk'||a.lead)continue;const gx=Math.floor(a.x/2),gz=Math.floor(a.z/2);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const c=by.get(a.fl.k+':'+(gx+i)+':'+(gz+j));if(c)for(const b of c){if(b===a)continue;const dx=a.x-b.x,dz=a.z-b.z,d=Math.hypot(dx,dz);if(d<.55&&d>1e-4){const p=(.55-d)/2;a.x+=dx/d*p;a.z+=dz/d*p}}}}}
function updatePeople(dt,T){separate();agents.forEach((a,i)=>{const fl=a.fl;let sw=0;
 if(a.lead){const L=a.lead;const tx=L.x+Math.cos(L.yaw)*a.off,tz=L.z-Math.sin(L.yaw)*a.off;const dx=tx-a.x,dz=tz-a.z,d=Math.hypot(dx,dz);if(d>.05){const sp=Math.min(d,(L.v+.6)*dt*(d>1?1.6:1));a.x+=dx/d*sp;a.z+=dz/d*sp;sw=Math.sin(T*7.5+a.ph)*(d>.08?1:0)}a.yaw=L.yaw}
 else if(a.mode==='walk'){if(a.wait>0)a.wait-=dt;else{const dx=a.t[0]-a.x,dz=a.t[1]-a.z,d=Math.hypot(dx,dz);if(d<.6){a.t=walkPick(fl,Math.random)||a.t;a.wait=Math.random()<.3?Math.random()*4:0}else{const nx=a.x+dx/d*a.v*dt,nz=a.z+dz/d*a.v*dt;if(!onGrid(fl.gCorr,nx,nz))a.t=walkPick(fl,Math.random)||a.t;else{a.x=nx;a.z=nz;pushOut(a);const ty=Math.atan2(dx,dz);let dy=ty-a.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));a.yaw+=dy*Math.min(1,dt*6);sw=Math.sin(T*a.v*5.6+a.ph)}}}}
 const sit=a.mode==='sit';if(a._sk){for(const m of Object.values(parts))m.setMatrixAt(i,ZM);return}dm.position.set(a.x,(a.sy??fl.y)+(sw?Math.abs(sw)*.025:0),a.z);dm.rotation.set(0,a.yaw,0);dm.scale.setScalar(a.s);dm.updateMatrix();const B=dm.matrix;
 const hy=sit?.47:.9,br=Math.sin(T*1.7+a.ph)*.006;
 setPart(parts.hips,i,B,0,hy+.02,0);setPart(parts.torso,i,B,0,hy+.36+br,sit?-.02:0,sit?-.05:.03);setPart(parts.neck,i,B,0,hy+.66,0);
 const head=hy+.79;setPart(parts.head,i,B,0,head,a.phone?.03:0,a.phone?.35:0);setPart(parts.hair,i,B,0,head+.03,-.005,a.phone?.35:0);
 if(a.long)setPart(parts.hairL,i,B,0,head+.04,-.07);else setPart(parts.hairL,i,B,0,0,0,0,Z,Z,Z);
 if(a.coat)setPart(parts.coat,i,B,0,sit?hy+.2:hy+.02,sit?.1:0,sit?-1.2:0);else setPart(parts.coat,i,B,0,0,0,0,Z,Z,Z);
 const lr=sit?-1.45:sw*.48;setPart(parts.legL,i,B,-.085,hy,0,lr);setPart(parts.legR,i,B,.085,hy,0,sit?-1.45:-sw*.48);setPart(parts.shoeL,i,B,-.085,hy,0,lr);setPart(parts.shoeR,i,B,.085,hy,0,sit?-1.45:-sw*.48);
 const sy=hy+.54;let al=-sw*.38,ar=sw*.38;if(sit){al=-.5;ar=-.55}if(a.phone){ar=-1.15;al=sit?-.6:-1.05}
 setPart(parts.armL,i,B,-.2,sy,0,al,1,1,1,-.06);setPart(parts.armR,i,B,.2,sy,0,ar,1,1,1,.06);setPart(parts.handL,i,B,-.2,sy,0,al,1,1,1,-.06);setPart(parts.handR,i,B,.2,sy,0,ar,1,1,1,.06);
 if(a.phone){v3.set(0,-.6,0).applyAxisAngle(new THREE.Vector3(1,0,0),ar);setPart(parts.phone,i,B,.12,sy+v3.y+.03,v3.z+.02,-.9)}else setPart(parts.phone,i,B,0,0,0,0,Z,Z,Z);
 if(a.bag&&!a.phone)setPart(parts.bag,i,B,.25,sy,0,ar*.6);else setPart(parts.bag,i,B,0,0,0,0,Z,Z,Z)});
 for(const m of Object.values(parts))m.instanceMatrix.needsUpdate=true}
// ================= Blender people: the shoppers around you are the real, walking models =================
const POOLN=touch?24:70,pool=[];let walkClip=null;
GL.load('models/walker.glb',g=>{walkClip=g.animations[0];
 for(let i=0;i<POOLN;i++){const o=skClone(g.scene);const mats=[];
  o.traverse(n=>{if(n.isMesh){n.frustumCulled=false;n.material=n.material.clone();if(/suit/i.test(n.material.name+n.name))mats.push(n.material)}});
  const mx=new THREE.AnimationMixer(o);const act=mx.clipAction(walkClip);act.play();o.visible=false;sc.add(o);pool.push({o,mx,act,mats,a:null})}});
function updatePool(dt){if(!pool.length)return;const c=cam.position;
 const near=agents.filter(a=>a.fl.k===cur&&a.mode!=='sit').map(a=>[a,(a.x-c.x)**2+(a.z-c.z)**2]).sort((p,q)=>p[1]-q[1]).slice(0,pool.length).map(p=>p[0]);
 const want=new Set(near);
 for(const p of pool)if(p.a&&!want.has(p.a)){p.a._sk=null;p.a=null;p.o.visible=false}
 for(const a of near)if(!a._sk){const p=pool.find(q=>!q.a);if(!p)break;p.a=a;a._sk=p;p.o.visible=true;for(const m of p.mats)m.color.set(a.coat||a.top).lerp(new THREE.Color('#ffffff'),.1);p.act.time=Math.random()*walkClip.duration}
 for(const p of pool){if(!p.a)continue;const a=p.a;p.o.position.set(a.x,a.sy??a.fl.y,a.z);p.o.rotation.y=a.yaw;p.o.scale.setScalar(a.s);
  const moving=a.lead||(a.mode==='walk'&&a.wait<=0);if(moving)p.mx.update(dt*a.v/1.15)}}
// daylight through the glass roof follows the clock
const skyC=document.createElement('canvas');skyC.width=4;skyC.height=256;const skyT=new THREE.CanvasTexture(skyC);skyT.colorSpace=THREE.SRGBColorSpace;sc.background=skyT;
function skyFor(t){const h=t.h,day=h>8&&h<16.2?1:h>7&&h<=8?h-7:h>=16.2&&h<17.2?17.2-h:0;const x=skyC.getContext('2d'),g=x.createLinearGradient(0,0,0,256);
 const top=new THREE.Color('#0b1020').lerp(new THREE.Color('#5f8fc9'),day),mid=new THREE.Color('#1b2236').lerp(new THREE.Color('#bcd5ee'),day),low=new THREE.Color('#3a2e2a').lerp(new THREE.Color('#e8e0d4'),day);
 g.addColorStop(0,'#'+top.getHexString());g.addColorStop(.55,'#'+mid.getHexString());g.addColorStop(1,'#'+low.getHexString());x.fillStyle=g;x.fillRect(0,0,4,256);skyT.needsUpdate=true;
 sun.intensity=.1+day*.5;hemi.intensity=.5+day*.3;for(const o of window.__outs||[])o.material.color.copy(low).lerp(new THREE.Color('#dfe9f2'),day)}

// ================= HUD / website UI =================
const fb=$('mFloors');fb.innerHTML=[...LV].map(k=>`<button data-k="${k}" style="--c:${LC[k]}" aria-label="Go to level ${k}, ${esc(LNAME[k])}">${k}</button>`).join('');
const mini=$('mMini'),mx=mini.getContext('2d');
let cur=0,yaw=0,pitch=0,running=false,vis=false,ride=null,auto=null,mmB=null,target=null;
function drawMiniBase(){const fl=floors[cur];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const s of fl.slab)for(const[x,z]of s.o){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}const W=mini.width,Hh=mini.height,s=Math.min((W-16)/(x1-x0),(Hh-30)/(z1-z0));mmB={x0,z0,s,ox:(W-(x1-x0)*s)/2,oz:(Hh-10-(z1-z0)*s)/2}}
const mm=(x,z)=>[mmB.ox+(x-mmB.x0)*mmB.s,mmB.oz+(z-mmB.z0)*mmB.s];
function poly(o){mx.beginPath();o.forEach((p,i)=>{const[a,b]=mm(p[0],p[1]);i?mx.lineTo(a,b):mx.moveTo(a,b)});mx.closePath()}
function drawMini(){if(mini.width<20&&mini.clientWidth){mini.width=mini.clientWidth*2;mini.height=mini.clientHeight*2;drawMiniBase()}if(!mmB||mini.width<20)return;const fl=floors[cur];
 mx.clearRect(0,0,mini.width,mini.height);mx.fillStyle='rgba(12,11,16,.78)';mx.fillRect(0,0,mini.width,mini.height);mx.fillStyle='#4a4650';for(const s of fl.slab){poly(s.o);mx.fill()}
 for(const u of fl.units)for(const p of u.p){poly(p.o);mx.fillStyle=target&&target.k===cur&&target.num===u.n?'#ffffff':LC[cur];mx.globalAlpha=target&&target.num===u.n?1:.7;mx.fill()}mx.globalAlpha=1;
 mx.fillStyle='#0c0b10';for(const v of fl.voids){poly(v);mx.fill()}
 mx.strokeStyle='#ffe6b0';mx.lineWidth=2;for(const e of escs){if(e.lo!==cur&&(e.top??e.lo+1)!==cur)continue;const[a,b]=mm(e.a.x,e.a.z),[c,d]=mm(e.b.x,e.b.z);mx.beginPath();mx.moveTo(a,b);mx.lineTo(c,d);mx.stroke()}
 mx.fillStyle='rgba(255,255,255,.55)';for(const a of agents){if(a.fl!==fl)continue;const[p,q]=mm(a.x,a.z);mx.fillRect(p-1.5,q-1.5,3,3)}
 if(auto&&auto.path){mx.strokeStyle='#58d68d';mx.lineWidth=3;mx.beginPath();auto.path.filter(p=>p.k===cur).forEach((p,i)=>{const[a,b]=mm(p.x,p.z);i?mx.lineTo(a,b):mx.moveTo(a,b)});mx.stroke()}
 const[px,pz]=mm(cam.position.x,cam.position.z);mx.save();mx.translate(px,pz);mx.rotate(-yaw);mx.fillStyle='#fff';mx.beginPath();mx.moveTo(0,-9);mx.lineTo(6,7);mx.lineTo(0,3.5);mx.lineTo(-6,7);mx.closePath();mx.fill();mx.restore();
 mx.fillStyle='#fff';mx.font='600 20px Figtree';mx.fillText(`${cur} · ${LNAME[cur]}`,14,mini.height-12)}
function setFloor(k,spawn){cur=k;fb.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.k===k));drawMiniBase();
 if(spawn){const e=escs.find(e=>!e.express&&!e.down&&e.lo+1===k)||escs.find(e=>e.lo===k&&!e.down);let p;
  if(e&&(e.top??e.lo+1)===k){const d=new THREE.Vector3().subVectors(e.b,e.a).setY(0).normalize();p=[e.b.x+d.x*3,e.b.z+d.z*3];yaw=Math.atan2(-d.x,-d.z)}
  else if(e){const d=new THREE.Vector3().subVectors(e.b,e.a).setY(0).normalize();p=[e.a.x-d.x*4,e.a.z-d.z*4];yaw=Math.atan2(-d.x,-d.z)}
  const sp=bestSpawn(floors[k],p);p=sp.p;yaw=sp.yaw;cam.position.set(p[0],floors[k].y+EYE,p[1]);pitch=0}}
// open, central spot on the mall street, facing the longest view
function clearAt(g,x,z){let r=0;for(let R=1;R<=9;R+=1){for(let i=0;i<16;i++){const a=i/16*Math.PI*2;if(!onGrid(g,x+Math.cos(a)*R,z+Math.sin(a)*R))return r}r=R}return r}
const _rc=new THREE.Raycaster(),_o=new THREE.Vector3(),_d=new THREE.Vector3();
function segD(px,pz,a,b){const vx=b.x-a.x,vz=b.z-a.z,t=Math.max(0,Math.min(1,((px-a.x)*vx+(pz-a.z)*vz)/(vx*vx+vz*vz||1)));return Math.hypot(a.x+vx*t-px,a.z+vz*t-pz)}
function spotFree(fl,x,z){if(hit(fl.k,x,z,2.2))return false;for(const e of escs){const lo=e.lo*H,hi=(e.top??e.lo+1)*H;if(fl.y>=lo-.1&&fl.y<=hi+.1&&segD(x,z,e.a,e.b)<4.5)return false}
 _rc.far=2.6;for(const h of[.5,1.4,2.4])for(let i=0;i<12;i++){const a=i/12*Math.PI*2;_o.set(x,fl.y+h,z);_d.set(Math.cos(a),0,Math.sin(a));_rc.set(_o,_d);_rc.far=2.6;if(_rc.intersectObjects(sc.children,true).some(h=>h.object.visible&&!h.object.userData.noBlock&&h.object.type!=='Sprite'))return false}
 _rc.far=6;_o.set(x,fl.y+.3,z);_d.set(0,1,0);_rc.set(_o,_d);if(_rc.intersectObjects(sc.children,true).some(h=>h.distance<3.5&&h.object.visible))return false;return true}
function bestSpawn(fl,near){if(!fl._spots){fl._spots=[];for(let x=BB.x0;x<=BB.x1;x+=1.5)for(let z=BB.z0;z<=BB.z1;z+=1.5){if(!onGrid(fl.gCorr,x,z))continue;const c=clearAt(fl.gCorr,x,z);if(c>=2)fl._spots.push([x,z,c])}}
 const ranked=fl._spots.map(([x,z,c])=>[x,z,Math.min(c,6)*3-(near?Math.hypot(x-near[0],z-near[1]):0)*.15]).sort((a,b)=>b[2]-a[2]);
 let best=null;for(const[x,z]of ranked.slice(0,60)){if(spotFree(fl,x,z)){best=[x,z];break}}
 if(!best)best=(near&&onGrid(fl.gWalk,near[0],near[1]))?near:walkPick(fl,Math.random);
 let yw=0,far=-1;for(let i=0;i<24;i++){const a=i/24*Math.PI*2,dx=-Math.sin(a),dz=-Math.cos(a);let L=0;while(L<60&&onGrid(fl.gCorr,best[0]+dx*L,best[1]+dz*L))L+=.5;if(L>far){far=L;yw=a}}
 return{p:best,yaw:yw}}
fb.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||ride)return;const k=+b.dataset.k;if(k===cur)return;auto=null;cv.style.transition='opacity .3s';cv.style.opacity=0;setTimeout(()=>{setFloor(k,true);cv.style.opacity=1},300)});

// directory
let chip='All';const chips=['All',...Object.keys(CATS)];$('mChips').innerHTML=chips.map(c=>`<button data-c="${c}" class="${c==='All'?'on':''}">${c}</button>`).join('');
$('mChips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;chip=b.dataset.c;$('mChips').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));renderDir()});
$('mQ').addEventListener('input',renderDir);
function renderDir(){const q=$('mQ').value.trim().toLowerCase();const list=shops.filter(s=>(chip==='All'||s.cat===chip)&&(!q||s.name.toLowerCase().includes(q)||s.cat.toLowerCase().includes(q)));
 const by={};list.forEach(s=>(by[s.k]??=[]).push(s));$('mList').innerHTML=LV.filter(k=>by[k]).map(k=>`<h5>Level ${k} · ${esc(LNAME[k])}</h5>`+by[k].sort((a,b)=>a.name.localeCompare(b.name)).map(s=>`<button data-i="${shops.indexOf(s)}" style="--c:${LC[k]}"><i></i><span>${esc(s.name)}</span><em>${esc(s.cat)}</em></button>`).join('')).join('')||'<p style="color:#94a0b4;padding:8px">No match.</p>'}
$('mList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const s=shops[+b.dataset.i];showCard(s,true);if(innerWidth<900)$('mDir').classList.add('closed')});
$('mDirT').addEventListener('click',()=>{const d=$('mDir');d.classList.toggle('closed');$('mDirT').setAttribute('aria-expanded',!d.classList.contains('closed'))});
if(innerWidth<900)$('mDir').classList.add('closed');

let shown=null;
function hoursOf(s){return s.k===4||s.cat==='Food'?HOURS.food:s.k===-1&&s.name==='REWE'?HOURS.rewe:s.name==='Fitness First'?HOURS.gym:HOURS.center}
function showCard(s,pin){if(shown===s&&!pin)return;shown=s;s.pin=pin;target=s;const t=now();const o=openFloor(s.k,t);
 card.innerHTML=`<span class="dot" style="background:${LC[s.k]}"></span><div><b>${esc(s.name)}</b><small>${esc(s.cat)} · Level ${s.k} · Unit ${esc(s.num||'–')}</small><small>${o?'Open now':'Closed now'} · ${esc(hoursOf(s))}</small></div><div class="acts"><button class="btn ghost" id="mGo">Take me there</button><a class="btn" href="${esc(s.url)}" target="_blank" rel="noopener">${s.real?'Website':'Directory'} ↗</a></div>`;
 card.classList.add('on');$('mGo').onclick=()=>navigate(s)}
function hideCard(){card.classList.remove('on');shown=null}

// live bar + time machine
function updateLive(total){const t=now();const anyOpen=LV.some(k=>openFloor(k,t));const avg=LV.reduce((a,k)=>a+busy(k,t),0)/LV.length;
 const dot=$('mTimeBtn').querySelector('.m-dot');dot.className='m-dot'+(sim?' sim':anyOpen?'':' off');
 let txt=`${sim?'Simulated':'Live'} · ${DAYS[t.day].slice(0,3)} ${fmtH(t.h)} · `;
 if(anyOpen){txt+=crowdWord(avg);const open=LV.filter(k=>openFloor(k,t));if(open.length<6)txt+=` · open: ${open.map(k=>k===4?'FOODTOPIA':k===-1?'REWE':'L'+k).join(', ')}`}
 else{const n=nextOpen(t);txt+=`Closed${n?` · opens ${n.day===t.day?'':DAYS[n.day].slice(0,3)+' '}${fmtH(n.h)}`:''}`}
 $('mLiveTxt').textContent=txt;$('mDay').value=String(t.day);$('mHour').value=String(Math.max(6,Math.min(23.75,Math.round(t.h*4)/4)));$('mHourOut').textContent=fmtH(+$('mHour').value)}
$('mTimeBtn').addEventListener('click',()=>{const p=$('mPop');p.hidden=!p.hidden;$('mTimeBtn').setAttribute('aria-expanded',!p.hidden)});
const applySim=()=>{sim={day:+$('mDay').value,h:+$('mHour').value};$('mHourOut').textContent=fmtH(sim.h);spawnCrowd()};
$('mDay').addEventListener('change',applySim);$('mHour').addEventListener('input',()=>{$('mHourOut').textContent=fmtH(+$('mHour').value)});$('mHour').addEventListener('change',applySim);
$('mPop').querySelector('.m-pre').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const[d,h]=b.dataset.p.split(',').map(Number);$('mDay').value=d;$('mHour').value=h;applySim()});
$('mLiveBack').addEventListener('click',()=>{sim=null;spawnCrowd();$('mPop').hidden=true});
setInterval(()=>{if(!sim)spawnCrowd()},10*60*1000);

// ================= navigation (A* on the walk grid, escalators between floors) =================
function astar(g,sx,sz,tx,tz){const C=2;const W2=Math.ceil(GW/C),H2=Math.ceil(GH/C);const free=(i,j)=>{if(i<0||j<0||i>=W2||j>=H2)return false;return g[(j*C)*GW+i*C]===1};
 const si=Math.floor((sx-BB.x0)/GR/C),sj=Math.floor((sz-BB.z0)/GR/C),ti=Math.floor((tx-BB.x0)/GR/C),tj=Math.floor((tz-BB.z0)/GR/C);
 const N=W2*H2,gS=new Float32Array(N).fill(1e9),par=new Int32Array(N).fill(-1),closed=new Uint8Array(N);const open=[[0,si,sj]];gS[sj*W2+si]=0;let it=0;
 while(open.length&&it++<200000){let bi=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[bi][0])bi=i;const[,ci,cj]=open.splice(bi,1)[0];const c=cj*W2+ci;if(closed[c])continue;closed[c]=1;
  if(Math.abs(ci-ti)<=1&&Math.abs(cj-tj)<=1){const path=[];let p=c;while(p>=0){path.push([BB.x0+((p%W2)*C+1)*GR,BB.z0+(Math.floor(p/W2)*C+1)*GR]);p=par[p]}return path.reverse()}
  for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){if(!di&&!dj)continue;const ni=ci+di,nj=cj+dj;if(!free(ni,nj))continue;const n=nj*W2+ni;const ng=gS[c]+(di&&dj?1.414:1);if(ng<gS[n]){gS[n]=ng;par[n]=c;open.push([ng+Math.hypot(ni-ti,nj-tj),ni,nj])}}}
 return null}
function navigate(s){hideCard();const legs=[];let k=cur,px=cam.position.x,pz=cam.position.z;let guard=0;
 while(k!==s.k&&guard++<8){const upw=s.k>k;let e=null,best=1e9;for(const x of escs){const top=x.top??x.lo+1;let from,to,nk;if(upw&&!x.down&&x.lo===k){from=x.a;to=x.b;nk=top}else if(!upw&&(x.down||x.express)&&top===k){from=x.b;to=x.a;nk=x.lo}else continue;
   if(x.express&&Math.abs(nk-s.k)>Math.abs((upw?k+1:k-1)-s.k)+0)continue;const d=Math.hypot(from.x-px,from.z-pz);if(d<best){best=d;e={from,to,nk}}}
  if(!e)break;const dir=new THREE.Vector3().subVectors(e.to,e.from).setY(0).normalize();const p=astar(floors[k].gWalk,px,pz,e.from.x-dir.x*1.2,e.from.z-dir.z*1.2);
  legs.push(...(p||[]).map(([x,z])=>({k,x,z})));legs.push({k,x:e.from.x,z:e.from.z,ride:{from:e.from.clone(),to:e.to.clone(),k:e.nk}});k=e.nk;px=e.to.x+dir.x*2.2;pz=e.to.z+dir.z*2.2;legs.push({k,x:px,z:pz})}
 const p=astar(floors[k].gWalk,px,pz,s.ix,s.iz)||astar(floors[k].gWalk,px,pz,s.x,s.z);legs.push(...(p||[]).map(([x,z])=>({k,x,z})));
 auto={path:legs,i:0,shop:s};target=s;running=true;$('mIntro').classList.add('off');hud.hidden=false}

// ================= input =================
const keys={};addEventListener('keydown',e=>{if(running&&vis&&!/INPUT|SELECT/.test(document.activeElement?.tagName||'')){keys[e.code]=true;if(['ArrowUp','ArrowDown','Space'].includes(e.code))e.preventDefault();if(/Key[WASD]|Arrow/.test(e.code))auto=null}});addEventListener('keyup',e=>keys[e.code]=false);
let drag=null,moved=0;
cv.addEventListener('pointerdown',e=>{$('mPop').hidden=true;if(!running)return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};moved=0;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;moved+=Math.abs(dx)+Math.abs(dy);yaw-=dx*.0042;pitch=Math.max(-1,Math.min(1,pitch-dy*.0032));drag.x=e.clientX;drag.y=e.clientY});
cv.addEventListener('pointerup',e=>{if(drag&&moved<8)clickAt(e);drag=null});
const st=$('mStick'),knob=st.firstElementChild;let sid=null,mv={x:0,y:0};
st.addEventListener('pointerdown',e=>{sid=e.pointerId;st.setPointerCapture(sid);e.stopPropagation();auto=null});
st.addEventListener('pointermove',e=>{if(e.pointerId!==sid)return;const r=st.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}mv={x,y};knob.style.transform=`translate(${x*28}px,${y*28}px)`});
const endS=()=>{sid=null;mv={x:0,y:0};knob.style.transform=''};st.addEventListener('pointerup',endS);st.addEventListener('pointercancel',endS);
const ray=new THREE.Raycaster(),v2=new THREE.Vector2();
function clickAt(e){const r=cv.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(v2,cam);const h=ray.intersectObjects(shops.filter(s=>s.k===cur).map(s=>s.mesh))[0];if(h)showCard(shops.find(s=>s.mesh===h.object),true)}
$('mEnter').addEventListener('click',()=>{running=true;$('mIntro').classList.add('off');hud.hidden=false;renderDir()});
new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(cv);

// ambient sound: a synthesised crowd murmur that follows how busy the mall is
let AC=null,gain=null;
$('mSound').addEventListener('click',async()=>{try{if(!AC){AC=new AudioContext();const n=AC.sampleRate*4,buf=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const d=buf.getChannelData(c);let b0=0,b1=0,b2=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;b0=.997*b0+w*.029;b1=.985*b1+w*.032;b2=.95*b2+w*.048;d[i]=(b0+b1+b2)*.35*(.6+.4*Math.sin(i/AC.sampleRate*(1.3+c*.4))**2)}}
  const src=AC.createBufferSource();src.buffer=buf;src.loop=true;const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=520;bp.Q.value=.7;gain=AC.createGain();gain.gain.value=0;src.connect(bp).connect(gain).connect(AC.destination);src.start()}
 if(AC.state==='suspended')await AC.resume();const on=$('mSound').getAttribute('aria-pressed')!=='true';$('mSound').setAttribute('aria-pressed',on);$('mSound').textContent=on?'Sound on':'Sound off';gain.gain.setTargetAtTime(on?.15+LV.reduce((a,k)=>a+busy(k,now()),0)/LV.length*.9:0,AC.currentTime,.4)}catch(e){}});

// ================= start =================
const X=D._esc.find(e=>e.express);{const dx=X.b[0]-X.a[0],dz=X.b[2]-X.a[2],L=Math.hypot(dx,dz);let p=[X.a[0]-dx/L*8+1.6,X.a[2]-dz/L*8];if(!onGrid(floors[0].gWalk,p[0],p[1]))p=[X.a[0]-dx/L*3,X.a[2]-dz/L*3];if(!onGrid(floors[0].gWalk,p[0],p[1]))p=walkPick(floors[0],Math.random);cam.position.set(p[0],EYE,p[1]);yaw=Math.atan2(-dx,-dz)}
setFloor(0,false);spawnCrowd();renderDir();
const comp=new EffectComposer(R);comp.addPass(new RenderPass(sc,cam));let ao=null;if(!touch){ao=new GTAOPass(sc,cam,innerWidth,innerHeight);ao.output=GTAOPass.OUTPUT.Default;ao.blendIntensity=.85;ao.updateGtaoMaterial({radius:.6,distanceExponent:1.4,thickness:1.2,scale:1,samples:12});ao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,rings:2,samples:12});comp.addPass(ao)}const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.2,.3,.98);comp.addPass(bloom);comp.addPass(new OutputPass());
const clock=new THREE.Clock(),fwd=new THREE.Vector3(),rt=new THREE.Vector3();let T=0,lastMini=0;
status&&status.remove();prog(100,'Opening the doors…');setTimeout(()=>document.getElementById('mLoader')?.classList.add('done'),450);
window.__mz={cam,shops,sc,R,hemi,sun,setFloor:(k)=>setFloor(k,false),get yaw(){return yaw},set yaw(v){yaw=v},set pitch(v){pitch=v}};
let _intK=null;function cullInteriors(){if(_intK===cur)return;_intK=cur;for(const[k,l]of Object.entries(window.__INT||{})){const v=Math.abs(+k-cur)<=1;for(const o of l)o.visible=v}}
function loop(){cullInteriors();requestAnimationFrame(loop);if(!vis)return;
 const w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.floor(w*R.getPixelRatio())){R.setSize(w,h,false);comp.setSize(w,h);bloom.resolution.set(w/2,h/2);cam.aspect=w/h;cam.fov=w<h?80:70;cam.updateProjectionMatrix()}
 const dt=Math.min(clock.getDelta(),.05);T+=dt;for(const s of stepMats)s.map.offset.y-=dt*.9;
 if(!running&&!ride)yaw+=Math.sin(T*.15)*.0009;
 if(ride){ride.t+=dt/ride.d;const t=Math.min(1,ride.t);const p=new THREE.Vector3().lerpVectors(ride.from,ride.to,t);cam.position.set(p.x,p.y+EYE+.2,p.z);
  if(t>=1){const d=new THREE.Vector3().subVectors(ride.to,ride.from).setY(0).normalize();setFloor(ride.k,false);cam.position.x+=d.x*2.2;cam.position.z+=d.z*2.2;cam.position.y=floors[ride.k].y+EYE;ride=null;if(auto)auto.i++}}
 else if(auto){const p=auto.path[auto.i];if(!p){if(auto.shop)showCard(auto.shop,true);auto=null}
  else if(p.ride){const d=Math.hypot(p.x-cam.position.x,p.z-cam.position.z);if(d<.4){ride={from:p.ride.from,to:p.ride.to,k:p.ride.k,t:0,d:Math.abs(p.ride.to.y-p.ride.from.y)>10?9:4.2}}else{const s=Math.min(d,2.4*dt);cam.position.x+=(p.x-cam.position.x)/d*s;cam.position.z+=(p.z-cam.position.z)/d*s}
   const ty=Math.atan2(-(p.ride.to.x-p.ride.from.x),-(p.ride.to.z-p.ride.from.z));let dy=ty-yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));yaw+=dy*Math.min(1,dt*3)}
  else{const d=Math.hypot(p.x-cam.position.x,p.z-cam.position.z);if(d<.35)auto.i++;else{const s=Math.min(d,2.6*dt);cam.position.x+=(p.x-cam.position.x)/d*s;cam.position.z+=(p.z-cam.position.z)/d*s;
   const la=auto.path[Math.min(auto.path.length-1,auto.i+4)];const ty=Math.atan2(-(la.x-cam.position.x),-(la.z-cam.position.z));let dy=ty-yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));if(Math.hypot(la.x-cam.position.x,la.z-cam.position.z)>.5)yaw+=dy*Math.min(1,dt*3.5);pitch*=.95}
   cam.position.y=floors[cur].y+EYE+Math.sin(T*8.5)*.02}}
 else if(running){const ix=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+mv.x,iz=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-mv.y;
  const sp=(keys.ShiftLeft||keys.ShiftRight?6:3.2)*dt;fwd.set(-Math.sin(yaw),0,-Math.cos(yaw));rt.set(Math.cos(yaw),0,-Math.sin(yaw));
  const g=floors[cur].gWalk,nx=cam.position.x+fwd.x*iz*sp+rt.x*ix*sp,nz=cam.position.z+fwd.z*iz*sp+rt.z*ix*sp;
  if(onGrid(g,nx,nz)){cam.position.x=nx;cam.position.z=nz}else if(onGrid(g,nx,cam.position.z))cam.position.x=nx;else if(onGrid(g,cam.position.x,nz))cam.position.z=nz;
  const moving=Math.abs(ix)+Math.abs(iz)>.1;cam.position.y=floors[cur].y+EYE+(moving?Math.sin(T*8.5)*.022:0);
  if(moving)for(const e of escs){const top=e.top??e.lo+1;let from,to,k;if(!e.down&&e.lo===cur){from=e.a;to=e.b;k=top}else if((e.down||e.express)&&top===cur){from=e.b;to=e.a;k=e.lo}else continue;
   const d=Math.hypot(cam.position.x-from.x,cam.position.z-from.z);const dir=new THREE.Vector3().subVectors(to,from).setY(0).normalize();if(d<1.6&&(fwd.x*dir.x+fwd.z*dir.z)*Math.sign(iz||1)>.35){ride={from:from.clone(),to:to.clone(),k,t:0,d:e.express?9:4.2};hideCard();break}}
  let best=null,bd=3.2;for(const s of shops){if(s.k!==cur)continue;const d=Math.min(Math.hypot(s.x-cam.position.x,s.z-cam.position.z),Math.hypot(s.ix-cam.position.x,s.iz-cam.position.z));if(d<bd){bd=d;best=s}}
  if(best)showCard(best,false);else if(shown&&!shown.pin)hideCard()}
 cam.rotation.set(pitch,yaw,0,'YXZ');
 for(const d of doors){const near=Math.hypot(cam.position.x-d.cx,cam.position.z-d.cz)<6&&cur===0||agents.some(a=>a.fl.k===0&&Math.abs(a.x-d.cx)<4&&Math.abs(a.z-d.cz)<4);d.o=(d.o||0)+((near?1:0)-(d.o||0))*Math.min(1,dt*4);d.leaf.position.set(d.base.x+d.ux*d.o*1.15,d.base.y,d.base.z+d.uz*d.o*1.15)}
 updatePeople(dt,T);updatePool(dt);for(const l of lifts){const n=l.k1-l.k0,c=(T*.07+l.ph*.1)%(2*n),p=c<n?c:2*n-c,f=Math.floor(p),t=Math.min(1,(p-f)*1.6);const e=t<1?t*t*(3-2*t):1;l.cab.position.y=l.y0+(f+e)*H}for(const b of twinkle)b.material.color.setHSL(.1,.9,.6+Math.sin(T*3)*.12);
 if(T-lastMini>.08){drawMini();lastMini=T}
 comp.render()}

loop();
