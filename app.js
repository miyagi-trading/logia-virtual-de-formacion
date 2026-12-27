{
const $=s=>document.querySelector(s), T=THREE, V=(x,y,z)=>new T.Vector3(x,y,z);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const toast=$('#toast'), body=$('#body'), stage=$('#stage'), cv=$('#cv');
let saved={}; try{saved=JSON.parse(localStorage.getItem('logia-v1'))||{}}catch(e){}
const save=()=>{try{localStorage.setItem('logia-v1',JSON.stringify(saved))}catch(e){}};
let toastT; const say=(t,bad)=>{toast.textContent=t;toast.className=bad?'bad':'';clearTimeout(toastT);if(t)toastT=setTimeout(()=>toast.textContent='',5000)};

// ---------- escena ----------
let R; try{R=new T.WebGLRenderer({canvas:cv,antialias:true})}catch(e){toast.textContent='Este navegador no puede mostrar gráficos 3D (WebGL).';throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2)); R.shadowMap.enabled=true; R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(); S.background=new T.Color('#18205c');
const cam=new T.PerspectiveCamera(38,1,.1,200);
S.add(new T.HemisphereLight('#fff4e6','#7a4a40',1.9));
const sun=new T.DirectionalLight('#fff0d8',2.1); sun.position.set(-8,18,9); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-19,right:19,top:16,bottom:-16}); sun.shadow.bias=-.0006; sun.shadow.normalBias=.03; S.add(sun);
const mats={}, mat=c=>mats[c]??=new T.MeshLambertMaterial({color:c});
const add=(g,geo,c,x=0,y=0,z=0)=>{const m=new T.Mesh(geo,typeof c=='string'?mat(c):c);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m};
const box=(g,w,h,d,c,x,y,z)=>add(g,new T.BoxGeometry(w,h,d),c,x,y,z);
const cyl=(g,a,b,h,c,x,y,z,n=16)=>add(g,new T.CylinderGeometry(a,b,h,n),c,x,y,z);
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshLambertMaterial({map:t})};
const floorY=x=>x>8?.6:x>7.7?.4:x>7.4?.2:0;

const wood=tex(1024,512,(g,w,h)=>{const n=16;for(let i=0;i<n;i++){g.fillStyle=['#b9824f','#c08a57','#b07a48','#c69360'][i*7%4];g.fillRect(0,i*h/n,w,h/n);g.fillStyle='#8a5a3055';g.fillRect(0,i*h/n,w,1.5);g.fillRect((i*389)%w,i*h/n,2,h/n)}});
const floor=box(S,26,.3,14,wood,0,-.15,0);
const hall=box(S,7,.3,9,'#70606c',-16.5,-.16,0);
[['#6d1424',7.4,.2],['#7d182a',7.7,.4],['#b52c42',8,.6]].forEach(([c,x,h])=>box(S,13-x,h,14,c,(13+x)/2,h/2,0));
// muros: se ocultan los que quedan entre la cámara y la sala
const walls={N:new T.Group,S:new T.Group,E:new T.Group,W:new T.Group}; Object.values(walls).forEach(w=>S.add(w));
box(walls.N,26,6,.2,'#a83a4c',0,3,-7.1); box(walls.S,26,6,.2,'#a83a4c',0,3,7.1); box(walls.E,.2,6,14.4,'#2c44a8',13.1,3,0);
box(walls.W,.2,6,5.9,'#a83a4c',-13.1,3,-4.25); box(walls.W,.2,6,5.9,'#a83a4c',-13.1,3,4.25); box(walls.W,.2,2.4,2.6,'#a83a4c',-13.1,4.8,0);
const door=new T.Group; door.position.set(-13,0,-1.3); S.add(door); box(door,.12,3.5,2.6,'#5b3420',0,1.75,1.3); add(door,new T.SphereGeometry(.09),'#e0b040',.12,1.7,2.3);
// cadena con nudos
const cord=(g,a,b)=>{const pts=[];for(let i=0;i<=40;i++){const t=i/40;pts.push(V(a[0]+(b[0]-a[0])*t,5.2-.28*Math.abs(Math.sin(t*Math.PI*4)),a[1]+(b[1]-a[1])*t))}add(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),120,.045,6),'#f0d9a8').castShadow=false;for(let i=0;i<=4;i++){const p=pts[i*10];add(g,new T.TorusGeometry(.13,.05,6,14),'#f0d9a8',p.x,p.y,p.z)}};
cord(walls.N,[-12.9,-6.9],[12.9,-6.9]); cord(walls.S,[-12.9,6.9],[12.9,6.9]); cord(walls.E,[12.9,-6.8],[12.9,6.8]);
// Oriente: Luna, Delta, Sol
const glow=c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide});
{const g=new T.Group;g.position.set(12.9,4,0);g.rotation.y=-Math.PI/2;walls.E.add(g);
 const s=new T.Shape();s.moveTo(-.85,-.65);s.lineTo(.85,-.65);s.lineTo(0,.85);s.closePath();add(g,new T.ShapeGeometry(s),glow('#ffca45')).castShadow=false;
 add(g,new T.CircleGeometry(.24,24),glow('#fff'),0,-.12,.02).scale.y=.6; add(g,new T.CircleGeometry(.1,20),glow('#2c44a8'),0,-.12,.03);
 for(let i=0;i<24;i++){const a=i/24*Math.PI*2,m=add(g,new T.PlaneGeometry(.04,.5),glow('#ffe29a'),Math.sin(a)*1.45,Math.cos(a)*1.45,0);m.rotation.z=-a;m.castShadow=false}
 // x local positivo = Sur
 add(g,new T.CircleGeometry(.55,32),glow('#ffd84f'),4.7,.2,0);
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2,m=add(g,new T.PlaneGeometry(.09,.3),glow('#ffd84f'),4.7+Math.sin(a)*.8,.2+Math.cos(a)*.8,0);m.rotation.z=-a}
 const mo=new T.Shape();mo.absarc(0,0,.6,.6,Math.PI*2-.6,false);mo.absarc(.32,0,.38,Math.PI*2-1.1,1.1,true);add(g,new T.ShapeGeometry(mo,24),glow('#f4f5ff'),-4.7,.2,0);}
// estandarte de la logia
{const t=tex(384,576,(g,w,h)=>{g.fillStyle='#64182d';g.fillRect(0,0,w,h);g.strokeStyle='#f0c860';g.lineWidth=10;g.strokeRect(16,16,w-32,h-32);g.fillStyle='#ffe3a0';g.textAlign='center';
  g.font='bold 62px Marcellus,Georgia,serif';ESTANDARTE.forEach((l,i)=>g.fillText(l,w/2,448+i*74,w-60));
  const im=new Image;im.onload=()=>{g.drawImage(im,32,46,320,320);t.map.needsUpdate=true};im.src=LOGO});
 const x=12.3,z=2.55;cyl(S,.22,.28,.12,'#5b3420',x,.66,z);cyl(S,.04,.04,3.3,'#e0b040',x,2.25,z,8);cyl(S,.03,.03,1.6,'#e0b040',x-.06,3.75,z,8).rotation.x=Math.PI/2;add(S,new T.SphereGeometry(.09,12,10),'#f0bb3a',x,3.95,z);
 const m=add(S,new T.PlaneGeometry(1.4,2.1),t,x-.1,2.68,z);m.rotation.y=-Math.PI/2;t.side=T.DoubleSide}
// bandera argentina, a la derecha del trono
{const t=tex(384,256,(g,w,h)=>{['#74acdf','#fff','#74acdf'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,i*h/3,w,h/3+1)});g.fillStyle=g.strokeStyle='#f6b40e';g.lineWidth=4;g.beginPath();g.arc(w/2,h/2,17,0,7);g.fill();for(let i=0;i<16;i++){const a=i*Math.PI/8;g.beginPath();g.moveTo(w/2+Math.cos(a)*20,h/2+Math.sin(a)*20);g.lineTo(w/2+Math.cos(a)*34,h/2+Math.sin(a)*34);g.stroke()}});
 const x=12.3,z=-2.9;cyl(S,.22,.28,.12,'#5b3420',x,.66,z);cyl(S,.035,.035,3.5,'#e0b040',x,2.35,z,8);add(S,new T.SphereGeometry(.09,12,10),'#f0bb3a',x,4.1,z);t.side=T.DoubleSide;const m=add(S,new T.PlaneGeometry(1.5,1),t,x,3.45,z+.78);m.rotation.y=-Math.PI/2}
// pavimento, cuadro de logia y tres pilares
const pav=tex(704,480,(g,w,h)=>{const s=32;for(let y=0;y<h/s;y++)for(let x=0;x<w/s;x++){g.fillStyle=(x+y)%2?'#151217':'#f8f5ef';g.fillRect(x*s,y*s,s,s)}
 g.fillStyle='#5a1022';g.fillRect(96,96,w-192,h-192);g.strokeStyle='#e6b84c';g.lineWidth=5;g.strokeRect(108,108,w-216,h-216);
 g.translate(w/2,h/2);g.rotate(Math.PI/2);g.fillStyle='#f0d9a8';[-85,65].forEach(x=>{g.fillRect(x,-40,20,130);g.fillRect(x-7,-52,34,12);g.fillRect(x-7,90,34,12)});
 g.fillStyle='#d9a93c';for(let i=0;i<3;i++)g.fillRect(-45+i*10,80-i*14,90-i*20,12);g.beginPath();g.moveTo(-34,-20);g.lineTo(34,-20);g.lineTo(0,-78);g.fill();
 g.beginPath();g.arc(-70,-100,16,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(70,-100,16,0,7);g.fill();g.fillStyle='#5a1022';g.beginPath();g.arc(77,-104,13,0,7);g.fill()});
box(S,4.4,.04,3,pav,0,.02,0).castShadow=false;
[[-2.6,-1.9],[-2.6,1.9],[2.6,1.9]].forEach(([x,z])=>{cyl(S,.3,.34,.14,'#f3ece0',x,.07,z);cyl(S,.13,.16,1.5,'#fbf7ee',x,.85,z);cyl(S,.26,.16,.16,'#f3ece0',x,1.66,z);cyl(S,.05,.05,.3,'#fffbe9',x,1.88,z,8);add(S,new T.ConeGeometry(.06,.18,8),glow('#ffb52e'),x,2.12,z)});
// ara
box(S,.8,1,1.2,'#8f1f33',6.55,.5,0);box(S,.95,.08,1.35,'#e0b040',6.55,1.04,0);box(S,.5,.06,.36,'#fff',6.55,1.11,-.19).rotation.x=.12;box(S,.5,.06,.36,'#fff',6.55,1.11,.19).rotation.x=-.12;
// columnas J y B
[[-10.6,-2.4,'B'],[-10.6,2.4,'J']].forEach(([x,z,l])=>{cyl(S,.55,.6,.25,'#8a5a1c',x,.12,z,24);cyl(S,.36,.42,3.2,'#c98a2e',x,1.8,z,24);cyl(S,.6,.38,.4,'#e0a83f',x,3.6,z,24);add(S,new T.SphereGeometry(.42,20,14),'#e8b64e',x,4.15,z);
 const t=tex(64,64,g=>{g.fillStyle='#c98a2e';g.fillRect(0,0,64,64);g.fillStyle='#3a1c06';g.font='54px Georgia';g.textAlign='center';g.fillText(l,32,51)});const m=add(S,new T.PlaneGeometry(.45,.45),t,x+.43,2.2,z);m.rotation.y=Math.PI/2});
// bancas
[[-6.45],[6.45]].forEach(([z])=>[[-3.2,4],[2.35,2.9]].forEach(([x,w])=>{box(S,w,.12,.55,'#7b4a28',x,.55,z);box(S,w,.7,.1,'#6a3e20',x,.95,z+Math.sign(z)*.28);[-1,1].forEach(k=>box(S,.12,.5,.5,'#5b3420',x+k*(w/2-.2),.27,z))}));
// guía de circulación
const guide=new T.Group;S.add(guide);
{const gm=glow('#ffe08a');for(let s=0;s<32;s+=1){const [x,z,dx,dz]=ringAt(s+.5);const sh=new T.Shape();sh.moveTo(-.16,-.2);sh.lineTo(0,-.05);sh.lineTo(.16,-.2);sh.lineTo(0,.24);sh.closePath();const m=new T.Mesh(new T.ShapeGeometry(sh),gm);m.rotation.set(-Math.PI/2,0,0);const p=new T.Group;p.add(m);p.position.set(x,.03,z);p.rotation.y=Math.atan2(-dx,-dz);guide.add(p)}}
const ringMark=new T.Mesh(new T.TorusGeometry(.55,.07,8,32),glow('#ffd668'));ringMark.rotation.x=Math.PI/2;ringMark.visible=false;S.add(ringMark);
const linkG=new T.Group;S.add(linkG);

// ---------- recorrido: rectángulo en sentido Occidente > Norte > Oriente > Sur ----------
function ringAt(s){s=((s%32)+32)%32;if(s<3)return[-5,-s,0,-1];if(s<13)return[-5+s-3,-3,1,0];if(s<19)return[5,-3+s-13,0,1];if(s<29)return[5-(s-19),3,-1,0];return[-5,3-(s-29),0,-1]}
function ringOf([x,z]){let b=0,bd=1e9;for(let s=0;s<32;s+=.1){const[a,c]=ringAt(s),d=(a-x)**2+(c-z)**2;if(d<bd-1e-6){bd=d;b=s}}return b}
function route(a,b){
 if(a[0]>6.5&&b[0]>6.5)return[b];
 const out=[];if(a[0]<-12.5){if(b[0]<-12.5)return[b];out.push([-13.6,0]);a=[-11,0];out.push(a)}
 if(b[0]<-12.5)return[...out,...route(a,[-11,0]),[-13.6,0],b];
 if(a[0]<-5.6&&b[0]<-5.6&&(b[1]<=a[1]+.3||(Math.abs(b[1])<1.6&&b[0]<-8)))return a[1]<-3&&b[1]>-2?[...out,[-6.3,-1.3],b]:[...out,b];
 // rodear el ara al entrar o salir del centro de Oriente
 if(b[0]>6.5&&Math.abs(b[1])<1.7&&!(b[0]==7.9))return[...out,...route(a,[7.9,-1.7]),b];
 if(a[0]>6.5&&Math.abs(a[1])<1.7){out.push([7.9,1.7]);a=[7.9,1.7]}
 const s0=ringOf(a);let s1=ringOf(b);if(s1<s0-.05)s1+=32;
 out.push(ringAt(s0).slice(0,2));
 for(const c of[3,13,19,29,35,45,51,61])if(c>s0+.05&&c<s1-.05)out.push(ringAt(c).slice(0,2));
 out.push(ringAt(s1).slice(0,2));out.push(b);return out}

// ---------- personas ----------
const people={}, facing=p=>p[0]>7.6?[-1,0]:p[0]<-7.6?[1,0]:[0,p[1]<0?1:-1];
const skins=['#e8b994','#c98f67','#8d5a3b','#f0c9a8','#a9714b'],hairs=['#2a1b14','#d9d5d0','#5a3a22','#141216','#8b8580'];
let k=0;
const mandil=(gr,of)=>tex(96,96,g=>{g.fillStyle='#fff';g.fillRect(0,0,96,96);if(gr==3){g.strokeStyle='#c01f38';g.lineWidth=12;g.strokeRect(4,4,88,88);g.fillStyle='#c01f38';g.beginPath();g.moveTo(0,0);g.lineTo(96,0);g.lineTo(48,46);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(18,8);g.lineTo(78,8);g.lineTo(48,34);g.fill()}else if(gr==2){g.strokeStyle='#9a9aa4';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(48,46);g.lineTo(96,0);g.stroke()}});
const mand={1:mandil(1),2:mandil(2),3:mandil(3)};
function person(o,you){
 const g=new T.Group,q=k++,suit=you?'#1c6a5c':'#262b45',skin=skins[q%5],hair=hairs[(q*3)%5],gr=o.g||3;
 const leg=x=>{const l=new T.Group;l.position.set(x,.82,0);cyl(l,.1,.085,.78,you?'#174f46':'#1d2138',0,-.39,0,10);box(l,.15,.09,.3,'#0e0d12',0,-.77,.05);g.add(l);return l};
 const arm=x=>{const l=new T.Group;l.position.set(x,1.42,0);cyl(l,.075,.06,.56,suit,0,-.28,0,8);add(l,new T.SphereGeometry(.075,10,8),'#fff',0,-.6,0);l.rotation.z=Math.sign(x)*.1;g.add(l);return l};
 const P={o,g,L:leg(-.12),R:leg(.12),AL:arm(-.31),AR:arm(.31),path:[],wait:0,walk:0};
 const t=cyl(g,.27,.21,.74,suit,0,1.16,0,14);t.scale.z=.68;
 box(g,.13,.3,.02,'#fff',0,1.36,.175).rotation.x=-.07;box(g,.045,.27,.02,'#14121a',0,1.35,.19).rotation.x=-.07;
 cyl(g,.07,.08,.12,skin,0,1.57,0,8);add(g,new T.SphereGeometry(.16,16,12),skin,0,1.74,0).scale.y=1.15;
 const hr=add(g,new T.SphereGeometry(.172,16,10,0,7,0,1.65),hair,0,1.77,-.02);hr.rotation.x=-.3;
 const ap=box(g,.42,.42,.02,mand[gr],0,.92,.2);ap.rotation.x=-.06;
 if(gr==1){const s=new T.Shape();s.moveTo(-.21,0);s.lineTo(.21,0);s.lineTo(0,.2);const m=add(g,new T.ShapeGeometry(s),new T.MeshLambertMaterial({color:'#fff',side:T.DoubleSide}),0,1.13,.205)}
 if(OFICIOS.includes(o)){[-1,1].forEach(s=>{const b=box(g,.075,.5,.02,'#c01f38',s*.1,1.31,.2);b.rotation.z=s*.32;b.rotation.x=-.05});add(g,new T.OctahedronGeometry(.065),'#f0bb3a',0,1.05,.225)}
 if(o.staff)cyl(P.AR,.02,.02,1.9,'#4a2a14',0,-.4,.08,6);
 if(o.sword){box(P.AR,.03,.95,.05,'#dfe3ea',0,-.1,.1);box(P.AR,.2,.04,.06,'#e0b040',0,-.55,.1)}
 P.bag=new T.Group;P.bag.position.set(0,1.12,.42);add(P.bag,new T.SphereGeometry(.17,12,10),'#c01f38');cyl(P.bag,.1,.13,.12,'#e0b040',0,.17,0,12);P.bag.visible=false;g.add(P.bag);
 const h=new T.Mesh(new T.CircleGeometry(.55,28),new T.MeshBasicMaterial({color:'#ffd668',transparent:true,opacity:.75}));h.rotation.x=-Math.PI/2;h.position.y=.03;h.visible=false;g.add(h);P.halo=h;
 const hit=new T.Mesh(new T.CylinderGeometry(.45,.45,2,8),new T.MeshBasicMaterial({visible:false}));hit.position.y=1;hit.userData.id=o.id;g.add(hit);P.hit=hit;
 S.add(g);people[o.id]=P;return P}
function furniture(P){const o=P.o;if(!o.desk)return;const g=P.desk=new T.Group,b=o.big;
 if(b){box(g,2.6,1,.75,'#a5233a',0,.5,.95);box(g,2.8,.1,.95,'#e8bd55',0,1.05,.95);box(g,1,2.7,.14,'#a5233a',0,1.35,-.62);box(g,1.1,.5,.6,'#c03a4f',0,.25,-.4);
  cyl(g,.05,.05,.35,'#fff',-1,1.28,.95,8);cyl(g,.05,.05,.35,'#fff',1,1.28,.95,8);box(g,.3,.1,.12,'#5b3420',.45,1.16,1)}
 else{const v=/V$/.test(o.id);box(g,1.35,.85,.55,v?'#a5233a':'#7b4a28',0,.42,.9);box(g,1.5,.08,.7,v?'#e8bd55':'#94602f',0,.89,.9);box(g,.65,.1,.5,'#6a3e20',0,.45,-.38);box(g,.65,1.2,.08,'#6a3e20',0,.6,-.6);box(g,.32,.03,.24,'#fff',.2,.95,.9)}
 S.add(g)}
const at=o=>saved.pos?.[o.id]||o.p;
const home=id=>at(people[id].o);
const front=id=>{const o=people[id].o,p=at(o),f=facing(p),d=o.big?2.25:o.desk?1.9:1.2;return[p[0]+f[0]*d,p[1]+f[1]*d]};
function placeDesk(P){if(!P.desk)return;const p=at(P.o),f=facing(p);P.desk.position.set(p[0],floorY(p[0]),p[1]);P.desk.rotation.y=Math.atan2(f[0],f[1])}
[...OFICIOS,...COLUMNAS].forEach(o=>{const P=person(o);furniture(P);placeDesk(P)});
const cand=person({id:'CA',n:'Candidato',g:1,p:[.1,-5.7]});cand.g.visible=false;
const venda=add(cand.g,new T.CylinderGeometry(.178,.178,.07,20),'#fff',0,1.78,0);
const mandCA=cand.g.children.filter(m=>m.material===mand[1]||m.geometry?.type=='ShapeGeometry');
const you=person({id:'YO',n:'Tú',g:3},1);you.g.visible=false;
const pos=P=>[P.g.position.x,P.g.position.z];
const put=(P,p,f)=>{P.g.position.set(p[0],floorY(p[0]),p[1]);if(f)P.g.rotation.y=Math.atan2(f[0],f[1]);P.path=[];P.wait=0;P.end=null};
// rodear el escritorio propio al salir o volver
function aside(id,ref){const o=people[id].o;if(!o.desk)return[];const p=home(id),f=facing(p),s=o.big?1.8:1.15,d=o.big?2.25:1.9;
 const c=[1,-1].map(k=>[p[0]-f[1]*s*k,p[1]+f[0]*s*k]).filter(q=>Math.abs(q[1])<6.7).sort((a,b)=>Math.hypot(a[0]-ref[0],a[1]-ref[1])-Math.hypot(b[0]-ref[0],b[1]-ref[1]))[0];
 return[[c[0]+f[0]*d,c[1]+f[1]*d],c]}
const near=(a,b,d=.25)=>Math.hypot(a[0]-b[0],a[1]-b[1])<d;
const outAt=i=>[-14.4-(i%6)*.9,-2.6+Math.floor(i/6)*1.6+(i%2)*.2];
// fila en pasos perdidos: serpentina con separación constante; el puesto 0 está junto a la puerta
const COLA=Array.from({length:24},(_,i)=>{const f=Math.floor(i/6),c=i%6;return[-14.2-(f%2?5-c:c)*1.1,f*1.1]});
const exits=Object.fromEntries([...OFICIOS,...COLUMNAS].map((o,i)=>[o.id,outAt(i)]));exits.CA=[-14.6,.9];
const entreColumnas=p=>p[0]<-8&&p[0]>-10.5&&Math.abs(p[1])<1.7;
function plan(id,from,tos){let cur=from;const path=[];
 tos.forEach(to=>{const isHome=to=='home';let b=isHome?home(id):to=='out'?exits[id]:typeof to=='string'?(to==id?home(id):front(to)):to;
  if(near(cur,home(id))&&!near(b,cur)){const a=aside(id,b).reverse();a.forEach(q=>path.push({p:q}));if(a.length)cur=a[1]}
  if(isHome){const via=aside(id,cur);const goal=via[0]||b;route(cur,goal).forEach(q=>path.push({p:q}));via.slice(1).forEach(q=>path.push({p:q}));path.push({p:b});}
  else route(cur,b).forEach(q=>path.push({p:q}));
  const l=path[path.length-1];if(l){l.stop=.8;if(isHome)l.face=facing(b);else if(typeof to=='string'&&to!='out'){const f=facing(home(to));l.face=[-f[0],-f[1]]}
   else if(entreColumnas(b))l.face=[1,0];else if(Array.isArray(to)&&Math.abs(to[1])==4.4)l.face=[0,Math.sign(to[1])]}
  cur=b});return path}

// ---------- reproducción ----------
let cer=saved.cer!==false;
let speed=1,playing=false,les=null,step=0,idle=0,sel=null,tab='ce',moving=null;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function reset(outs=[],cola){for(const id in people){if(id=='YO'||id=='CA')continue;const P=people[id],i=outs.indexOf(id);if(i>=0)put(P,cola?COLA[i]:outAt(i),cola&&i?[COLA[i-1][0]-COLA[i][0],COLA[i-1][1]-COLA[i][1]]:[1,0]);else put(P,home(id),facing(home(id)));P.halo.visible=false;P.bag.visible=false}
 linkG.clear();guide.visible=false;ringMark.visible=false;you.g.visible=cand.g.visible=false;cand.halo.visible=false;cand.path=[];calla()}
function link(ids,suma){if(!suma)linkG.clear();if(!ids)return;const p=ids.map(i=>people[i].g.position);
 for(let i=0;i<p.length-1;i++){const a=p[i].clone().setY(p[i].y+2),b=p[i+1].clone().setY(p[i+1].y+2),m=a.clone().lerp(b,.5);m.y+=1+a.distanceTo(b)*.12;
  const c=new T.QuadraticBezierCurve3(a,m,b);const t=new T.Mesh(new T.TubeGeometry(c,40,.045,6),glow('#ffd668'));const s=new T.Mesh(new T.SphereGeometry(.16,12,10),glow('#fff'));s.userData={c,i,n:p.length-1};linkG.add(t,s)}}
const trayecto=m=>{const from=pos(people[m.who]);if(!m.flow)return plan(m.who,from,m.to);
 const i=les.out.indexOf(m.who);return[...COLA.slice(0,i).reverse().map(p=>({p})),...plan(m.who,COLA[0],m.to).map(q=>({...q,stop:0}))]};
let grupo=-1;
function anuncia(){const g=les.steps[step].grupos;if(!g)return;let k=0;g.forEach(([,ids],i)=>{if(ids.some(id=>people[id].g.position.x>-13.4))k=i});if(k==grupo)return;grupo=k;
 g.forEach(([,ids],i)=>ids.forEach(id=>people[id].halo.visible=i==k));const e=$('#live');if(e)e.textContent='Entra: '+g[k][0]}
function goStep(n){step=n;idle=0;grupo=-1;reset(les.out,les.fila);for(const i in les.ini)put(people[i],...les.ini[i]);guide.visible=!!les.ring;
 for(let i=0;i<n;i++)les.steps[i].m.forEach(m=>{const P=people[m.who],pa=trayecto(m),l=pa[pa.length-1];if(l)put(P,l.p,m.face||l.face)});
 const st=les.steps[n];st.m.forEach(m=>{const P=people[m.who];P.path=trayecto(m);P.wait=m.wait||0;P.end=m.face});
 (st.hl||st.m.map(m=>m.who)).forEach(i=>people[i].halo.visible=true);if(st.bag)people[st.bag].bag.visible=true;link(st.link);
 if(st.dice){const l=st.dice.map(frase),f=()=>habla(l,x=>{if(!st.link)apunta(x);people[x.v].halo.visible=true});if(st.tras)espera=f;else f()}render()}
function openLes(id){const l=RECORRIDOS.find(l=>l.id==id);les=l.pasos?{...l,steps:l.pasos(cer)}:l;sel=null;playing=!calm;view('iso');if(les.fila){cen.x=-3.6;dist*=1.12}goStep(0)}
function walk(P,dt){
 if(P.wait>0){P.wait-=dt;P.walk*=.8}
 else if(P.path.length){const n=P.path[0],[x,z]=pos(P),dx=n.p[0]-x,dz=n.p[1]-z,d=Math.hypot(dx,dz),v=2.3*dt;
  if(d>.02)turn(P,[dx,dz],dt);
  if(d<=v){P.g.position.set(n.p[0],floorY(n.p[0]),n.p[1]);P.path.shift();if(n.face)P.look=n.face;if(n.stop&&P.path.length)P.wait=n.stop;if(!P.path.length&&P.end)P.look=P.end}
  else{P.g.position.x+=dx/d*v;P.g.position.z+=dz/d*v;P.g.position.y+=(floorY(P.g.position.x)-P.g.position.y)*Math.min(1,dt*10);P.look=null}
  P.walk=Math.min(1,P.walk+dt*5);P.ph=(P.ph||0)+dt*7.5}
 else P.walk*=.8;
 if(P.look&&(P.wait>0||!P.path.length))turn(P,P.look,dt);
 const s=Math.sin(P.ph||0)*.55*P.walk;P.L.rotation.x=s;P.R.rotation.x=-s;
 if(P.bag.visible){P.AL.rotation.x=P.AR.rotation.x=-.85}else{P.AL.rotation.x=-s*.7;P.AR.rotation.x=P.o.staff||P.o.sword?0:s*.7}}
function turn(P,f,dt){const a=Math.atan2(f[0],f[1]);let d=a-P.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));P.g.rotation.y+=d*Math.min(1,dt*9)}

// ---------- ritual ----------
let rit=null,rcap=null,ri=0,rmov=[],rest=[],rol='',visto=false;
try{rit=JSON.parse(localStorage.getItem('logia-ritual-v1'))}catch(e){}
const foto=()=>Object.fromEntries(Object.keys(people).filter(i=>i!='YO').map(i=>{const g=people[i].g;return[i,[g.position.x,g.position.z,g.rotation.y]]}));
const repone=f=>{for(const i in f){const P=people[i];P.g.position.set(f[i][0],floorY(f[i][0]),f[i][1]);P.g.rotation.y=f[i][2];P.path=[];P.wait=0;P.look=P.end=null}};
const senda=m=>{const P=people[m.who],u=P.path[P.path.length-1],p=plan(m.who,u?u.p:pos(P),m.to);return m.flow?p.map(q=>({...q,stop:0})):p};
// movimientos de una línea; al empezar sección, cada oficial vuelve a su lugar
function movs(n){const m=[...rmov[n]];if(rmov[n].casa)for(const i in people)if(i!='YO'&&i!='CA'&&!((i=='EX'||i=='MC')&&pos(cand)[0]>-10&&pos(cand)[0]<-8)&&!near(pos(people[i]),home(i))&&!m.some(x=>x.who==i))m.unshift({who:i,to:['home']});return m}
function abreCap(c,n=0){rcap=rit[c];rmov=movimientos(rcap.items,cer);reset();rest=[];put(cand,exits.CA,[1,0]);let est={ver:false,venda:true,mandil:false,saco:null},f=foto();
 rcap.items.forEach((it,k)=>{const ini={f,...est},mm=movs(k);if(rmov[k].casa)est={...est,saco:null};
  mm.forEach(m=>{const P=people[m.who],p=senda(m),l=p[p.length-1];if(l)put(P,l.p,m.face||l.face||facing(l.p));if(m.who=='CA')est={...est,ver:true};if(m.saco)est={...est,saco:m.who}});
  if(rmov[k].venda===0)est={...est,venda:false};if(rmov[k].mandil)est={...est,mandil:true};if(mm.length)f=foto();rest.push({ini,fin:est})});
 irA(n)}
function irA(n){ri=n;idle=0;visto=false;const it=rcap.items[n],{ini,fin}=rest[n];reset();repone(ini.f);
 cand.g.visible=fin.ver;venda.visible=fin.venda;mandCA.forEach(m=>m.visible=fin.mandil);if(fin.saco)people[fin.saco].bag.visible=true;
 const mm=movs(n);mm.forEach(m=>{const P=people[m.who];P.path.push(...senda(m));P.wait=Math.max(P.wait,m.wait||0);P.end=m.face});
 if(it.v){const a=it.v=='TODOS'?Object.keys(people).filter(i=>i!='YO'&&i!='CA'):[it.v];a.forEach(i=>people[i].halo.visible=true);
  if(it.v!='TODOS'&&it.t){const d=destinatario(it).filter(i=>i!=it.v);d.forEach(i=>people[i].halo.visible=true);linkG.clear();d.forEach(i=>link([it.v,i],1))}}
 else mm.forEach(m=>people[m.who].halo.visible=true);
 globoRitual();
 render()}
const globoRitual=()=>{const it=rcap.items[ri];habla([it.a?{t:it.a.replace(/^\((.*)\)$/,'$1')}:{v:it.v,t:tapa(it)&&!visto?'Te toca a ti…':((it.g?'¡Toc! '.repeat(it.g):'')+conSin(it.t||'')).trim()}])};
const quien=v=>v=='TODOS'?'Todos':people[v].o.n, golpe=g=>g?'<span aria-label="'+g+(g>1?' golpes':' golpe')+' de mallete">'+'● '.repeat(g)+'</span>':'';
const tapa=it=>rol&&it.v==rol&&it.t;
function verRitual(){
 if(!rit)return`<h2>Diálogos del ritual</h2><p>Abre el PDF de tu Ritual del Aprendiz. El templo irá mostrando quién habla, a quién se dirige y qué movimientos hace.</p>
  <label class="file" style="color:var(--on)">Abrir mi PDF del ritual<input type="file" id="pdf" accept="application/pdf,.pdf"></label>
  <p class="mut">El archivo se lee en este dispositivo y no se envía a ningún sitio. El texto no está publicado en esta página: cada hermano usa su propio ejemplar.</p>`;
 const it=rcap.items[ri],n=rcap.items.length;let sec=null,op='';
 rit.forEach((c,ci)=>{sec=null;op+=`<optgroup label="${esc(c.n)}">`+c.items.map((x,k)=>x.sec==sec?'':(sec=x.sec,`<option value="${ci}-${k}" ${c==rcap&&x.sec==it.sec?'selected':''}>${esc(x.sec)}</option>`)).join('')+'</optgroup>'});
 return`<label>Parte del ritual<select id="parte">${op}</select></label>
 <div class="now">${it.v?`<strong>${esc(quien(it.v))} ${golpe(it.g)}</strong>${tapa(it)&&!visto?'<p>Te toca a ti. Di tu parte y compruébala.</p><button data-a="ver" class="p">Mostrar el texto</button>':`<p class="txt">${esc(it.t||(it.g>1?`Da ${it.g} golpes de mallete.`:'Da un golpe de mallete.'))}</p>`}`:`<p class="txt ac">${esc(it.a)}</p>`}</div>
 <div class="row g"><button data-a="rprev" ${ri?'':'disabled'}>Anterior</button><button class="p" data-a="rplay">${playing?'Pausa':'Reproducir'}</button><button data-a="rnext" ${ri<n-1?'':'disabled'}>Siguiente</button></div>
 ${rcap.items.some(x=>x.sec==it.sec&&/con o sin ceremonia/.test(x.t||x.a))?botonesCer():''}
 <label>Estudiar mi parte<select id="rol"><option value="">Mostrar todos los textos</option>${OFICIOS.filter(o=>rcap.items.some(i=>i.v==o.id)).map(o=>`<option value="${o.id}" ${rol==o.id?'selected':''}>${esc(o.n)}: ocultar lo que dice</option>`).join('')}</select></label>
 <button data-a="speed" style="align-self:start">Velocidad ${speed}×</button>
 <ol class="guion">${rcap.items.map((x,k)=>x.sec!=it.sec?'':`<li><button data-ri="${k}" class="${k==ri?'on':''}">${x.v?`<b>${esc(quien(x.v))} ${golpe(x.g)}</b>${tapa(x)?'…':esc(x.t)}`:`<span class="ac mut">${esc(x.a)}</span>`}</button></li>`).join('')}</ol>
 <button data-a="quitar">Quitar el ritual de este dispositivo</button>`}
async function abrePDF(f){if(!f)return;try{const r=await leePDF(f,(n,t)=>toast.textContent=`Leyendo página ${n} de ${t}…`);
  if(!r.length)return say('No encontré diálogos en ese PDF. Usa la versión digital del Ritual del Aprendiz.',1);
  rit=r;let ok=1;try{localStorage.setItem('logia-ritual-v1',JSON.stringify(r))}catch(e){ok=0}
  if(tab=='ri')abreCap(0);else if(les)goStep(0);say(ok?'Ritual cargado. Queda guardado solo en este dispositivo.':'Ritual cargado. Este navegador no permite guardarlo: tendrás que abrirlo cada vez.')}
 catch(e){say(e.message=='red'?'No se pudo cargar el lector de PDF. Revisa la conexión e inténtalo de nuevo.':'No se pudo leer ese archivo. Comprueba que sea el PDF del ritual.',1)}}

// ---------- globos de diálogo ----------
const gl=$('#globo'),[glN,glT,glI]=gl.children;let cola=[],ci=0,ct=0,dur=0,espera=null;
const trozos=t=>{const max=stage.clientWidth<500?105:170,out=[];let a='';
 for(const f of t.replace(/\n/g,' ').replace(/([.;:?!…]) (?=[A-ZÁÉÍÓÚ¿¡“])/g,'$1\n').split('\n')){
  if(a&&(a+' '+f).length>max){out.push(a);a=''}
  for(const w of f.split(' ')){if(a&&(a+' '+w).length>max){out.push(a+' …');a=''}a+=(a?' ':'')+w}}
 if(a)out.push(a);return out};
function habla(l,alCambiar){cola=l.flatMap(x=>trozos(x.t).map((t,i)=>({v:x.v,t,x,ini:!i})));cola.alCambiar=alCambiar;ci=-1;sigueGlobo()}
function sigueGlobo(){ci++;ct=0;const c=cola[ci];gl.hidden=!c;if(!c)return;
 gl.className=c.v?'':'nar';glN.textContent=c.v?quien(c.v):'';
 glT.replaceChildren(...c.t.split(' ').flatMap(w=>{const s=document.createElement('span');s.textContent=w;return[s,' ']}));dur=1.3+c.t.length*.058;
 if(c.ini)cola.alCambiar?.(c.x)}
const calla=()=>{cola=[];ci=0;espera=null;gl.hidden=true};
const hablando=()=>!!espera||ci<cola.length-1||(cola.length>0&&ct<dur);
function animaGlobo(dt){if(espera&&!busy()){const l=espera;espera=null;l()}
 const c=cola[ci];if(!c)return;ct+=dt*Math.sqrt(speed);
 const n=calm?1e3:Math.ceil(ct/(dur*.55)*glT.children.length);for(let i=0;i<glT.children.length;i++)if(i<n)glT.children[i].className='v';
 if(ct>=dur&&ci<cola.length-1)return sigueGlobo();
 const w=stage.clientWidth,h=stage.clientHeight,bw=gl.offsetWidth,bh=gl.offsetHeight,P=people[c.v];
 if(!P){gl.style.transform=`translate(${(w-bw)/2}px,10px)`;glI.style.display='none';return}
 const q=P.g.position.clone(),pie=q.clone().project(cam),cab=q.setY(q.y+2.6).project(cam),x=(cab.x+1)/2*w,yc=(1-cab.y)/2*h-8,yp=(1-pie.y)/2*h+6;
 const bx=Math.max(10,Math.min(w-bw-10,x-bw/2)),arriba=yc-bh-14>8,by=arriba?yc-bh-14:Math.min(yp+14,h-bh-64),dentro=x>14&&x<w-14&&(arriba?yc<h:by>yp);
 gl.style.transform=`translate(${bx}px,${Math.max(8,Math.min(by,h-bh-60))}px)`;
 glI.style.display=dentro?'':'none';glI.style.left=Math.max(24,Math.min(bw-24,x-bx))+'px';glI.style.top=(arriba?bh:0)+'px'}
const conSin=t=>t.replace(/\(con o sin ceremonia\)/,cer?'con ceremonia':'sin ceremonia');
const botonesCer=()=>`<div class="row g" role="group" aria-label="Forma de circular">${[[1,'Con ceremonia'],[0,'Sin ceremonia']].map(([v,n])=>`<button data-cer="${v}" aria-pressed="${!!v==cer}">${n}</button>`).join('')}</div>`;
// frase exacta del PDF del hermano, si lo abrió; si no, el resumen de esta página
function frase([v,t,parte,re]){const i=re&&rit?.[0].items.find(i=>i.sec==parte&&i.v==v&&re.test(i.t));return{v,t:conSin(i?i.t:t)}}
function apunta(x){if(!x.v||x.v=='TODOS')return;linkG.clear();destinatario(x).forEach(i=>{if(people[i])link([x.v,i],1)})}

// ---------- práctica ----------
let mis=null,cp=0,faults=0,safe=[-9,0],ang=null,best=0;
const target=()=>mis.c[cp]=='W'?[-9,0]:front(mis.c[cp]);
function startMis(i){mis=MISIONES[i];cp=0;faults=0;reset();put(you,[-9,0],[1,0]);you.look=null;you.g.visible=true;you.halo.visible=true;guide.visible=$('#guia')?$('#guia').ariaPressed=='true':false;safe=[-9,0];ang=null;mark();say('Toca el piso para caminar hasta el aro dorado.');render()}
function mark(){const p=target();ringMark.position.set(p[0],floorY(p[0])+.08,p[1]);ringMark.visible=true}
function fault(t){faults++;put(you,safe);ang=null;say(t,1);render()}
function practice(){const[x,z]=pos(you);
 if(Math.abs(x)<2.2&&Math.abs(z)<1.5)return fault('Pisaste el pavimento mosaico. Rodéalo.');
 if(Math.abs(x-6.55)<.55&&Math.abs(z)<.75)return fault('Ahí está el ara. Pasa por delante, del lado de Occidente.');
 if(x>6.6||x<-8)ang=null;
 else{const a=Math.atan2(z,x);if(ang==null){ang=a;best=0}else{let d=a-ang;d=Math.atan2(Math.sin(d),Math.cos(d));best=Math.min(0,best+d);if(d>0)best=Math.min(0,best);ang=a;if(best<-.5)return fault('Sentido contrario. Se circula de Occidente a Norte, Oriente y Sur.')}}
 if(near([x,z],target(),.65)){safe=target();ang=null;you.path=[];if(mis.c[cp]=='W')you.look=[1,0];cp++;
  if(cp>=mis.c.length){ringMark.visible=false;say(faults?`Llegaste. Correcciones: ${faults}.`:'Recorrido correcto, sin ninguna falta.')}
  else{mark();say(mis.c[cp]=='W'?'Bien. Ahora vuelve entre columnas.':'Bien. Sigue hasta '+people[mis.c[cp]].o.n+'.')}render()}}

// ---------- panel ----------
const nm=c=>c=='W'?'Entre columnas':people[c].o.n;
function render(){
 document.querySelectorAll('nav button').forEach(b=>b.ariaPressed=b.dataset.tab==tab);
 const y=body.scrollTop;let h='';
 if(tab=='of'){const P=sel&&people[sel];
  if(P){const o=P.o,of=OFICIOS.includes(o),txt=saved.txt?.[o.id]??(of?o.f:GRADO[o.g]).join('\n');
   h=`<button data-a="back" style="align-self:start">Ver todos</button><div class="now"><h2>${esc(o.n)}</h2><p class="mut">${of?(saved.pos?.[o.id]?'Lugar adaptado por ti':esc(o.lugar)):'Columna del '+(o.p[1]<0?'Norte':'Sur')}</p></div>
   <ul style="margin:0;padding-left:20px;display:grid;gap:6px">${txt.split('\n').filter(l=>l.trim()).map(l=>`<li>${esc(l)}</li>`).join('')}</ul>
   <div class="row"><button class="p" data-a="pov">Ver desde su lugar</button>${of?`<button data-a="move">${moving?'Toca el piso…':'Cambiar de lugar'}</button>`:''}</div>
   ${of?`<details><summary>Editar sus funciones</summary><p class="mut" style="margin:8px 0">Una por línea. Se guarda en este dispositivo.</p><textarea id="fun">${esc(txt)}</textarea><button data-a="undo" style="margin-top:8px">Restaurar lugar y texto</button></details>`:''}`}
  else h=`<p>Toca a una persona en el templo o elígela aquí.</p><div class="list">${OFICIOS.map(o=>`<button data-of="${o.id}"><b>${o.id}</b><span>${esc(o.n)}<small>${saved.pos?.[o.id]?'Lugar adaptado por ti':esc(o.lugar)}</small></span></button>`).join('')}</div>
   <div class="list">${[['A1','Aprendices'],['C1','Compañeros'],['M1','Maestros']].map(([i,n])=>`<button data-of="${i}"><b>${n[0]}</b><span>${n}<small>En las columnas</small></span></button>`).join('')}</div>
   <p class="mut">Disposición para el Rito Escocés Antiguo y Aceptado. Si algo difiere en tu ritual, puedes cambiarlo en cada oficio.</p>`}
 if(tab=='ce'){
  if(les){const s=les.steps[step];h=`<div class="now"><h2>${esc(les.n)}</h2><strong>${esc(s.t)}</strong><p>${esc(s.d)}</p>${s.grupos?`<strong id="live">${grupo<0?'':'Entra: '+esc(s.grupos[grupo][0])}</strong>`:''}</div>
   <div class="row g"><button data-a="prev" ${step?'':'disabled'}>Anterior</button><button class="p" data-a="play">${playing?'Pausa':'Reproducir'}</button><button data-a="next" ${step<les.steps.length-1?'':'disabled'}>Siguiente</button></div>
   <div class="row"><button data-a="speed">Velocidad ${speed}×</button><button data-a="all">Otros recorridos</button></div>
   ${les.pasos?botonesCer():''}
   ${les.steps.some(q=>q.dice?.some(x=>x[3]))?(rit?'<p class="mut">Los globos muestran las palabras exactas de tu PDF.</p>':'<div class="now"><p>Los globos muestran un resumen. Abre tu PDF y dirán las palabras exactas del ritual.</p><label class="file" style="color:var(--on)">Abrir mi PDF del ritual<input type="file" id="pdf" accept="application/pdf,.pdf"></label></div>'):''}
   <ol>${les.steps.map((q,i)=>`<li><button data-step="${i}" class="${i==step?'on':''}">${esc(q.t)}</button></li>`).join('')}</ol>`}
  else h=`<div class="list">${RECORRIDOS.map(l=>`<button data-les="${l.id}"><span>${esc(l.n)}<small>${esc(l.s)}</small></span></button>`).join('')}</div><p class="mut">Los signos, palabras y marchas de cada grado no se muestran: se enseñan con el ritual del taller.</p>`}
 if(tab=='ri')h=verRitual();
 if(tab=='pr'){h=mis?`<div class="now"><h2>${esc(mis.n)}</h2><p>${esc(mis.d)}</p><p><strong>${cp<mis.c.length?'Próximo punto: '+esc(nm(mis.c[cp])):'Recorrido terminado'}</strong></p><p class="mut">Correcciones: ${faults}</p></div><div class="row"><button id="guia" data-a="guide" aria-pressed="${guide.visible}">${guide.visible?'Ocultar guía':'Mostrar guía'}</button><button data-a="again">Empezar de nuevo</button></div>`:'';
  h+=`<p>Toca el piso para caminar. No pises el pavimento y respeta el sentido Occidente, Norte, Oriente, Sur.</p><div class="list">${MISIONES.map((m,i)=>`<button data-mis="${i}"><span>${esc(m.n)}<small>${esc(m.d)}</small></span></button>`).join('')}</div>`}
 body.innerHTML=h;body.scrollTop=y}
function pick(id){if(id=='YO'||id=='CA')return;if(want)view('iso');if(tab!='of'){tab='of';les=null;mis=null;rcap=null;reset()}sel=id;moving=null;for(const i in people)people[i].halo.visible=i==id;body.scrollTop=0;render()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.tab){tab=d.tab;sel=les=mis=moving=rcap=null;playing=false;say('');reset();view('iso');body.scrollTop=0;if(tab=='pr')startMis(0);else if(tab=='ri'&&rit)abreCap(0);else render()}
 if(d.ri){body.scrollTop=0;irA(+d.ri)}
 if(d.of)pick(d.of);if(d.les){body.scrollTop=0;openLes(d.les)}if(d.step){body.scrollTop=0;goStep(+d.step)};if(d.mis){body.scrollTop=0;startMis(+d.mis)}if(d.cam)view(d.cam);
 const a=d.a;
 if(d.cer){cer=d.cer=='1';saved.cer=cer;save();if(les){const l=les,n=Math.min(step,2);les={...l,steps:l.pasos(cer)};goStep(n)}else if(rcap)abreCap(rit.indexOf(rcap),ri)}
 if(a=='back'){sel=moving=null;reset();view('iso');render()}
 if(a=='pov'){const p=home(sel),f=facing(p);want={pov:1,p:V(p[0]+f[0]*.2,floorY(p[0])+1.95,p[1]+f[1]*.2)};yaw=Math.atan2(f[0],f[1]);pitch=-.12;say('Arrastra para mirar alrededor.')}
 if(a=='move'){moving=sel;view('top');say('Toca el piso donde se sienta '+people[sel].o.n+'.');render()}
 if(a=='undo'){delete saved.pos?.[sel];delete saved.txt?.[sel];save();placeDesk(people[sel]);const s=sel;reset();pick(s)}
 if(a=='play'){if(!playing&&step==les.steps.length-1&&!busy()){playing=true;goStep(0)}else{playing=!playing;render()}}
 if(a=='rprev'||a=='rnext'){body.scrollTop=0;irA(ri+(a=='rnext'?1:-1))}if(a=='rplay'){playing=!playing;render()}if(a=='ver'){visto=true;globoRitual();render()}
 if(a=='quitar'){try{localStorage.removeItem('logia-ritual-v1')}catch(e){}rit=rcap=null;playing=false;reset();body.scrollTop=0;render();say('Ritual quitado de este dispositivo.')}
 if(a=='prev')goStep(step-1);if(a=='next')goStep(step+1);
 if(a=='speed'){speed={1:2,2:4,4:1}[speed];render()}
 if(a=='all'){les=null;playing=false;reset();body.scrollTop=0;render()}
 if(a=='guide'){guide.visible=!guide.visible;render()}if(a=='again')startMis(MISIONES.indexOf(mis))});
body.addEventListener('change',e=>{const id=e.target.id,v=e.target.value;
 if(id=='pdf')abrePDF(e.target.files[0]);if(id=='rol'){rol=v;visto=false;globoRitual();render()}if(id=='parte'){const[c,k]=v.split('-').map(Number);playing=false;if(rit[c]!=rcap)abreCap(c,k);else irA(k)}
 if(e.target.id=='fun'){(saved.txt??={})[sel]=e.target.value;save();render()}});
const busy=()=>Object.values(people).some(P=>P.path.length||P.wait>0);

// ---------- cámara ----------
let yaw=0,pitch=0,az=2.42,el=.62,dist=30,want=null;const cen=V(0,.4,0);
// az: ángulo de la cámara alrededor de la sala
function view(v){want=null;cen.set(v=='top'?0:-1.2,.4,0);if(v=='iso'){az=2.42;el=.62}if(v=='top'){az=Math.PI;el=1.5}if(v=='door'){az=Math.PI;el=.34}fit(v)}
function fit(v){const a=cam.aspect;dist=v=='top'?Math.max(44,27/a):v=='door'?Math.max(24,20/a+9):Math.max(36,37/a+4)}
function size(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
const ro=new ResizeObserver(size);ro.observe(stage);size();view('iso');
const pts=new Map;let moved=0,pinch=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size==1)moved=0;pinch=0});
cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
 if(pts.size==2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)dist=Math.min(75,Math.max(7,dist*pinch/d));pinch=d;moved=99}
 else if(want){yaw+=dx*.005;pitch=Math.max(-1,Math.min(.8,pitch+dy*.004))}
 else{az+=dx*.006;el=Math.max(.12,Math.min(1.5,el+dy*.005))}});
const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);pinch=0;if(e.type=='pointerup'&&moved<9)tap(e)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();dist=Math.min(75,Math.max(7,dist*Math.exp(e.deltaY*.001)))},{passive:false});
const ray=new T.Raycaster;
function tap(e){const r=cv.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);
 const walkTo=mis&&cp<mis.c.length;
 if(walkTo||moving){let q=ray.ray.intersectPlane(new T.Plane(V(0,1,0),-.6),V(0,0,0));if(!q||q.x<8)q=ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),V(0,0,0));
  if(!q||Math.abs(q.x)>13||Math.abs(q.z)>7)return;const p=[Math.max(-12.4,Math.min(12,q.x)),Math.max(-6,Math.min(6,q.z))];
  if(moving){(saved.pos??={})[moving]=p.map(n=>+n.toFixed(2));save();placeDesk(people[moving]);const s=moving;moving=null;reset();pick(s);say('Lugar guardado. Los recorridos ya lo usan.')}
  else{safe=pos(you);you.path=[{p}];ang=null}return}
 const h=ray.intersectObjects(Object.values(people).filter(P=>P.g.visible).map(P=>P.hit))[0];if(h&&!mis&&!les&&!rcap)pick(h.object.userData.id)}

// ---------- rótulos ----------
const labs=$('#labels');const L=[];
[['Oriente',V(12.8,6.5,0)],['Occidente',V(-13,2.2,-5)],['Columna del Norte',V(0,3.4,-6.9)],['Columna del Sur',V(-5,2.6,6.9)]].forEach(([t,p])=>{const e=document.createElement('span');e.textContent=t;labs.append(e);L.push({e,p:()=>p})});
[...OFICIOS,you.o,cand.o].forEach(o=>{const q=o.id=='YO'||o.id=='CA',e=document.createElement(q?'span':'button');e.textContent=o.id=='YO'?'Tú':q?o.n:o.id;if(!q){e.dataset.of=o.id;e.setAttribute('aria-label',o.n)}labs.append(e);const P=people[o.id];L.push({e,P,p:()=>P.g.position.clone().setY(P.g.position.y+2.3)})});
const cp3=V(0,0,0),lk=V(0,0,0);let last=performance.now(),first=1,time=0;
function frame(now){requestAnimationFrame(frame);const reloj=Math.min(.5,(now-last)/1000),real=Math.min(.05,reloj);last=now;time+=real;
 if(les){if(playing){let dt=real*speed;while(dt>0){const q=Math.min(dt,.05);for(const i in people)walk(people[i],q);dt-=q}
   anuncia();
   if(!busy()&&!hablando()){idle+=real;const need=les.steps[step].dice?.8:2.2+les.steps[step].d.length*.035/Math.sqrt(speed);if(idle>need){if(step<les.steps.length-1)goStep(step+1);else{playing=false;render()}}}}}
 else if(rcap){let dt=real*speed;while(dt>0){const q=Math.min(dt,.05);for(const i in people)walk(people[i],q);dt-=q}
   if(playing&&!busy()&&!hablando()){idle+=real;const it=rcap.items[ri];if(!(tapa(it)&&!visto)&&idle>.5){if(ri<rcap.items.length-1){body.scrollTop=0;irA(ri+1)}else{playing=false;render()}}}}
 else if(mis){walk(you,real*1.3);if(cp<mis.c.length)practice()}
 door.rotation.y+=((Object.values(people).some(P=>P.g.position.x<-11.9&&P.g.position.x>-15.5&&Math.abs(P.g.position.z)<1.2&&(P.path.length||P.walk>.1))?1.45:0)-door.rotation.y)*.12;
 linkG.children.forEach(s=>{const u=s.userData;if(u.c){const t=(time*.55)%u.n-u.i;s.visible=t>=0&&t<1;if(s.visible)s.position.copy(u.c.getPoint(t))}});
 ringMark.scale.setScalar(calm?1:1+.12*Math.sin(time*4));
 const e=first||calm?1:Math.min(1,real*6);
 if(want){cp3.copy(want.p);cam.position.lerp(cp3,e);lk.set(cam.position.x+Math.sin(yaw)*Math.cos(pitch),cam.position.y+Math.sin(pitch),cam.position.z+Math.cos(yaw)*Math.cos(pitch))}
 else{cp3.set(cen.x+Math.cos(az)*Math.cos(el)*dist,cen.y+Math.sin(el)*dist,cen.z+Math.sin(az)*Math.cos(el)*dist);cam.position.lerp(cp3,e);lk.lerp(cen,want?1:e)}
 cam.lookAt(lk);cam.fov=want?62:38;cam.updateProjectionMatrix();cam.updateMatrixWorld();animaGlobo(reloj);if(want&&sel)people[sel].g.visible=false;else for(const i in people)if(i!='YO'&&i!='CA')people[i].g.visible=true;
 const c=cam.position;walls.N.visible=c.z>-7;walls.S.visible=c.z<7;walls.E.visible=c.x<13;walls.W.visible=door.visible=c.x>-13;
 R.render(S,cam);
 const w=stage.clientWidth,h=stage.clientHeight;
 L.forEach(l=>{const p=l.p().clone().project(cam),vis=p.z<1&&Math.abs(p.x)<1.05&&Math.abs(p.y)<1.05&&(!l.P||l.P.g.visible);l.e.style.display=vis?'':'none';if(vis){l.e.style.transform=`translate(${(p.x+1)/2*w}px,${(1-p.y)/2*h}px) translate(-50%,-50%)`;if(l.P&&l.e.localName=='button')l.e.className=l.P.halo.visible?'on':''}});
 first=0}
toast.textContent='';reset();openLes('cir');requestAnimationFrame(frame);
}
