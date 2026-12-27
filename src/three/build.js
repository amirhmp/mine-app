import * as THREE from 'three';
import { S } from '../data/stations';
import { STORY } from '../data/story';

const Q=[[-37,-33],[-12,-47],[-13,-27],[7,-24],[2,-38],[31,0],[0,34],[-26,-27],[18,-12],[32,18],[14,35],[-8,8],[42,40],[-45,22],[-30,2],[47,-22],[19,-38],[45,14],[45,-5],[-30,29],[-40,42],[-50,-45],[-49,2],[35,-39]];
const PIT=[-32,-29],clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=v=>v*v*(3-2*v);
const curve=new THREE.CatmullRomCurve3([[-37,-28],[-29,-20],[-19,-20],[-8,-22],[3,-24],[14,-19],[23,-8],[24,6],[24,18],[16,26],[5,29],[-6,31],[-18,34]].map(a=>new THREE.Vector3(a[0],0,a[1])),false,'centripetal');
const RP=curve.getSpacedPoints(160);
function height(x,z){const k=clamp((20-Math.hypot(x-PIT[0],z-PIT[1]))/13),road=RP.some(p=>(p.x-x)**2+(p.z-z)**2<7);return -6*(road?k:Math.ceil(k*4-.05)/4)}
const MS={};const mat=(c,e)=>MS[c+(e||'')]||(MS[c+(e||'')]=new THREE.MeshStandardMaterial({color:c,roughness:.7,metalness:.15,flatShading:true,emissive:e?c:0}));
function add(par,geo,c,x=0,y=0,z=0,e){const m=new THREE.Mesh(geo,mat(c,e));m.position.set(x,y,z);m.castShadow=m.receiveShadow=!e;par.add(m);return m}
const box=(p,w,h,d,c,x,y,z,e)=>add(p,new THREE.BoxGeometry(w,h,d),c,x,y,z,e),cyl=(p,a,b,h,c,x,y,z,n=16)=>add(p,new THREE.CylinderGeometry(a,b,h,n),c,x,y,z);
const grp=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
const YE='#f2a81d',DK='#26262a',GL='#9fd4ee',CR='#d9ccb0',RD='#b8462f',ORE='#5a3320';
function truck(p){const g=grp(p),wheels=[];box(g,1.5,.35,4,DK,0,.9,0);
box(g,2,1,.9,YE,0,1.6,1.5);box(g,1,.8,.9,YE,-.45,2.4,1.4);box(g,.85,.45,.05,GL,-.45,2.5,1.88);
const bed=grp(g,0,1.25,-.7);box(bed,2.2,.2,2.8,YE,0,0,0);[-1.1,1.1].forEach(x=>box(bed,.18,1,2.8,YE,x,.55,0));box(bed,2.2,1,.18,YE,0,.55,-1.4);box(bed,2.3,1.3,.18,YE,0,.7,1.35);box(bed,2,.15,.8,YE,0,1.4,1.7);
const load=grp(bed,0,.2,0);for(let i=0;i<14;i++)add(load,new THREE.DodecahedronGeometry(.45),ORE,(i%4)*.45-.7,.25+(i%3)*.18,(i%5)*.45-.9).rotation.set(i,i*2,0);
[[-1,1.4],[1,1.4],[-1,-.6],[1,-.6],[-1,-1.6],[1,-1.6]].forEach(([x,z])=>{const w=grp(g,x,.65,z),t=cyl(w,.65,.65,.55,DK,0,0,0);t.rotation.z=Math.PI/2;box(w,.6,.5,.15,'#c9c9c9');wheels.push(w)});
return {g,wheels,load}}
function excavator(p){const g=grp(p);[-1.1,1.1].forEach(x=>box(g,.7,.7,3.6,DK,x,.4,0));const top=grp(g,0,.8,0);box(top,2.4,1.1,2.6,YE,0,.6,-.3);box(top,.9,1.1,1,GL,-.65,1.6,.4);box(top,1,.15,1.1,YE,-.65,2.2,.4);box(top,2.4,1,.6,DK,0,.6,-1.8);
const boom=grp(top,.4,.8,.8);box(boom,.4,.5,3.6,YE,0,0,1.8);const stick=grp(boom,0,0,3.6);box(stick,.3,2.6,.35,YE,0,-1.3,0);const bk=grp(stick,0,-2.6,0);box(bk,1,.6,.8,DK,0,-.1,-.2);const dirt=box(bk,.8,.4,.6,ORE,0,.3,-.2);return {g,top,boom,stick,bk,dirt}}
function puffs(sc,n,color,size){const a=Array.from({length:n},()=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(size,1),new THREE.MeshBasicMaterial({color,transparent:true,opacity:0,depthWrite:false}));sc.add(m);return {m,l:1,v:new THREE.Vector3()}});let i=0;
return {emit(pos,v){const q=a[i++%n];q.m.position.copy(pos);q.v.set(...v);q.l=0},step(dt,grow=1.5,o=.5,g=0){a.forEach(q=>{q.l+=dt*.5;q.v.y-=g*dt;q.m.position.addScaledVector(q.v,dt);q.m.scale.setScalar(.5+q.l*grow);q.m.material.opacity=Math.max(0,o*(1-q.l))})}}}
const kind_of=i=>STORY[i][0];
export function build(el,labels,st,onPass){
const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;el.prepend(R.domElement);
const sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,1,400);
const hemi=new THREE.HemisphereLight('#dceaff','#6b4526',.75),sun=new THREE.DirectionalLight('#ffe2b5',1.1);sun.position.set(30,50,10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-85,right:85,top:85,bottom:-85,far:200});sun.shadow.bias=-.001;sc.add(hemi,sun);
const tg=new THREE.PlaneGeometry(112,112,224,224);tg.rotateX(-Math.PI/2);const pa=tg.attributes.position,col=[],c=new THREE.Color();
for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i),h=height(x,z),n=Math.sin(x*12.9+z*78.2)*43758%1;pa.setY(i,h+n*.08);c.set(h<-.1?['#8a4f2b','#9c5c30','#ad6a37','#bd7b43'][clamp(Math.floor((h+6)/1.5),0,3)]:'#c99a5b').offsetHSL(0,0,n*.035);col.push(c.r,c.g,c.b)}
tg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));tg.computeVertexNormals();const ground=new THREE.Mesh(tg,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1}));ground.receiveShadow=true;sc.add(ground);
box(sc,112,3,112,'#6e4327',0,-8,0);
const at=(p,i)=>grp(p,Q[i][0],height(...Q[i]),Q[i][1]);
const rv=[],ri=[];RP.forEach((p,i)=>{const t=curve.getTangentAt(i/160),n=[-t.z*1.7,t.x*1.7];[1,-1].forEach(s=>{const x=p.x+n[0]*s,z=p.z+n[1]*s;rv.push(x,height(p.x,p.z)+.14,z)});if(i<160){const a=i*2;ri.push(a,a+2,a+1,a+1,a+2,a+3)}});
const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(rv,3));rg.setIndex(ri);rg.computeVertexNormals();const road=new THREE.Mesh(rg,new THREE.MeshStandardMaterial({color:'#6d5a47',roughness:1,side:THREE.DoubleSide}));road.receiveShadow=true;sc.add(road);
const d=at(sc,0);[-.9,.9].forEach(x=>box(d,.5,.6,3,DK,x,.3,0));box(d,1.8,1,2.4,YE,0,1.1,0);box(d,.3,6,.3,YE,0,3.8,1.4);const bit=cyl(d,.14,.14,4.5,'#aaa',0,2.4,1.8,6);
const s1=at(sc,1);cyl(s1,.06,.06,2,DK,0,1,0);box(s1,.6,.4,.4,RD,0,2.1,0);const drone=grp(s1,0,7,3);box(drone,.8,.3,.8,YE);const rot=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>{box(drone,.1,.1,1,DK,x*.4,0,z*.4).rotation.y=x*z*.78;return box(drone,1.1,.04,.12,'#eee',x*.75,.2,z*.75)});
const ex=excavator(at(sc,2)),parked=truck(at(sc,2));parked.g.position.set(-4.8,0,.5);
const w=at(sc,3);box(w,3.6,.2,6,'#8b9096',-3.6,.15,0);box(w,2,2,2.6,CR,.4,1,0);box(w,2.4,.3,3,RD,.4,2.15,0);box(w,.05,.7,1.6,GL,-.62,1.2,0);
const fu=at(sc,4);[-2,1].forEach(z=>{cyl(fu,1.3,1.3,3,CR,2,1.5,z*1.3);cyl(fu,1.35,1.35,.3,RD,2,2.4,z*1.3)});box(fu,.6,1.4,.5,RD,-.8,.7,0);
const pl=at(sc,5);pl.position.z-=3.5;box(pl,8,3.5,5,YE,0,1.75,0);box(pl,4,1.8,4,'#8d9298',-1,4.4,0);box(pl,4,2.6,4,CR,6,1.3,.5);for(let i=0;i<6;i++)box(pl,.8,.8,.05,GL,-3+i*1.2,2.2,2.52,true);[-1.2,1.2].forEach(z=>{for(let i=0;i<5;i++)cyl(pl,.55-i*.04,.59-i*.04,1.3,i%2?'#eee':RD,-5,.65+i*1.3,z)});
const sa=at(sc,6);sa.position.z+=4;box(sa,7,3,4,CR,0,1.5,0);box(sa,7.4,.4,4.4,RD,0,3.2,0);for(let i=0;i<4;i++)box(sa,1.2,1,1.2,'#7d93a6',5,.5,i*1.4-2.5);
const V=(x,y,z)=>new THREE.Vector3(x,y,z),rocks=[];[[V(20,1.2,-11),V(29,4,-3),ORE],[V(33,3,0),V(33,3,16),ORE],[V(29,3,21),V(17,2,33),'#3b3f46']].forEach(([a,b,c])=>{const d=b.clone().sub(a),m=box(sc,1.3,.2,d.length(),DK);m.position.copy(a).addScaledVector(d,.5);m.lookAt(b);[.1,.5,.9].forEach(f=>{const p=a.clone().addScaledVector(d,f);box(sc,.3,p.y,.3,'#c47c10',p.x,p.y/2,p.z)});for(let i=0;i<12;i++)rocks.push({m:add(sc,new THREE.DodecahedronGeometry(.35),c),a,d,u:i/12})});
const pile=(p,c,x,z,r=3,hh=2.6)=>add(p,new THREE.ConeGeometry(r,hh,9),c,x,hh/2,z);
const house=(i,roof,w=5,d=3.6)=>{const g=at(sc,i);box(g,w,2.4,d,CR,0,1.2,0);box(g,w+.4,.35,d+.4,roof,0,2.55,0);for(let k=0;k<3;k++)box(g,.7,.8,.05,GL,(k-1)*w/3.4,1.3,d/2+.03,true);return g};
const bl=at(sc,7);for(let k=0;k<9;k++)cyl(bl,.15,.15,1,RD,(k%3)*1.3-1.3,.5,(k/3|0)*1.3-1.3,6);
const rom=at(sc,8);pile(rom,ORE,0,0,3.6,3.2);pile(rom,'#6d4028',3,3,2.4,2);
const mg=house(9,'#3f6f8f',6,4);[-1.5,1.5].forEach(x=>{cyl(mg,1,1,2.4,'#b9bec4',x,3.7,0).rotation.x=Math.PI/2});
const cs=at(sc,10);[-3,0,3].forEach((x,k)=>pile(cs,'#3b3f46',x,0,2,2.2+k*.3));
pile(at(sc,11),'#8d7a66',0,0,5,3.6);pile(at(sc,11),'#7b6a59',-5,3,3.5,2.4);
const dam=at(sc,12);cyl(dam,8,9,.8,'#8d7a66',0,.4,0,32);const water=cyl(dam,7,7,.1,'#3f86a8',0,.86,0,32);
house(13,'#3f6f8f',6);
const l1=house(14,'#7a4fa0');cyl(l1,.2,.7,1.4,'#6fe0c0',1.5,3.4,0);
const co=at(sc,15);[-2.5,2.5].forEach(x=>truck(co).g.position.set(x,0,0));
const ws=at(sc,16);box(ws,7,.3,5,'#8d9298',0,4,0);[-3.3,3.3].forEach(x=>[-2.3,2.3].forEach(z=>box(ws,.3,4,.3,DK,x,2,z)));truck(ws);
const l2=house(17,'#7a4fa0');cyl(l2,.2,.7,1.4,'#ffd34d',1.5,3.4,0);
house(18,'#3f8f5f');house(19,'#3f6f8f');
const cr=house(20,RD,4,4);box(cr,2.6,1.4,2.6,GL,0,3.4,0,true);box(cr,3,.3,3,RD,0,4.2,0);
const geo=at(sc,21);box(geo,1.6,1,1.6,YE,0,.5,0);cyl(geo,.1,.1,3,'#ccc',0,2.5,0);const radar=grp(geo,0,4,0);box(radar,2,1.2,.2,'#eee');
const ex2=at(sc,22);box(ex2,4,1.8,3,'#7a7f70',0,.9,0);box(ex2,1,1.2,.1,RD,0,.6,1.55);for(let k=-4;k<=4;k+=2){[-3,3].forEach(z=>box(ex2,.15,1,.15,RD,k,.5,z));[-4,4].forEach(x=>box(ex2,.15,1,.15,RD,x,.5,k*.75))}
const pw=house(23,'#8d9298',6);for(let k=0;k<8;k++)box(pw,.8,.6,.8,k%2?'#8a5a3a':'#777',4+(k%2),.3+(k>5?.6:0),(k/2|0)*.9-1.5).rotation.y=k;
const pipe=new THREE.QuadraticBezierCurve3(V(34,2,20),V(46,5,26),V(42,1.5,40));add(sc,new THREE.TubeGeometry(pipe,30,.35,8),'#777');const flow=[0,1,2,3].map(()=>add(sc,new THREE.SphereGeometry(.5),'#4aa8d8'));
const hub=grp(sc,4,0,10);box(hub,4,3,3,'#1c3f45',0,1.5,0);cyl(hub,.1,.2,6,'#ccc',0,6,0);const beacon=add(hub,new THREE.SphereGeometry(.5),'#27f5e6',0,9,0,true);
const ground_route=(i,off)=>{const c=[[Q[i][0]+off,Q[i][1]+2],[Q[i][0]+off,10+off],[4+off,10+off]],pts=[];for(let k=0;k<2;k++){const [a,b]=[c[k],c[k+1]],n=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.5));for(let j=0;j<n;j++){const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;pts.push(new THREE.Vector3(x,height(x,z)+.45,z))}}pts.push(new THREE.Vector3(4+off,.45,10+off));return new THREE.CatmullRomCurve3(pts)};
const net=grp(sc),line=(i,color,off,arrow)=>{const g=grp(net),cu=ground_route(i,off),basic=new THREE.MeshBasicMaterial({color});g.add(new THREE.Mesh(new THREE.TubeGeometry(cu,90,.22,5),basic));const dots=[0,1,2,3].map(()=>{const m=new THREE.Mesh(arrow?new THREE.ConeGeometry(.7,1.6,8):new THREE.BoxGeometry(.8,.8,.8),basic);g.add(m);return m});return {g,cu,dots,arrow}};
const links=Q.map((q,i)=>({d:line(i,'#27f5e6',-.5,false),f:line(i,'#ff9d2e',.7,true),ring:(()=>{const r=add(net,new THREE.TorusGeometry(3.6,.18,8,48),'#ff3b2f',q[0],height(...q)+.4,q[1],true);r.rotation.x=Math.PI/2;return r})()}));
const tip=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);let shown=-1,since=0;
const fleet=[0,.2,.4,.6,.8].map(u=>({u,...truck(sc)}));
const curve2=new THREE.CatmullRomCurve3([[-33,-24],[-24,-14],[-17,-2],[-10,6]].map(a=>new THREE.Vector3(a[0],0,a[1]))),waste=[0,.5].map(u=>({u,...truck(sc)}));
const dust=puffs(sc,90,'#d8b485',.5),smoke=puffs(sc,50,'#e8e4dc',.7),spill=puffs(sc,50,ORE,.25),leak=puffs(sc,70,'#ff3b2f',.35);
const su=Q.map(q=>{let best=0,m=1e9;RP.forEach((p,i)=>{const d=(p.x-q[0])**2+(p.z-q[1])**2;if(d<m){m=d;best=i/160}});return best});
let user=1,az=Math.PI/4,zoom=1,drag=null,W=1,H=1,last=performance.now(),T=0,n=0,raf,passed=-1,acc=0;const look=new THREE.Vector3(),v=new THREE.Vector3();
const cv2=R.domElement;cv2.style.touchAction='pan-y';cv2.onpointerdown=e=>{drag=e.clientX;cv2.setPointerCapture(e.pointerId)};cv2.onpointerup=cv2.onpointercancel=()=>drag=null;cv2.onpointermove=e=>{if(drag!==null){az-=(e.clientX-drag)*.006;drag=e.clientX}};
cv2.addEventListener('wheel',e=>{e.preventDefault();user=clamp(user*(e.deltaY<0?1.12:.89),.7,3)},{passive:false});
const ro=new ResizeObserver(()=>{W=el.clientWidth;H=el.clientHeight;R.setSize(W,H)});ro.observe(el);
function frame(now){raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;n++;const {step,focus}=st.current;
fleet.forEach((t,k)=>{const near=Math.min(...su.map(s=>Math.abs(s-t.u))),sp=2+7*ease(clamp(near/.06)),du=sp*dt/curve.getLength();t.u=(t.u+du)%1;const p=curve.getPointAt(t.u),q=curve.getPointAt(Math.min(1,t.u+.015));
t.g.position.set(p.x,height(p.x,p.z)+.15,p.z);if(t.u<.98)t.g.lookAt(q.x,height(q.x,q.z)+.15,q.z);t.wheels.forEach(w=>w.rotation.x+=sp*dt/.65);t.load.visible=t.u<su[8];const s=ease(clamp(Math.min(t.u,1-t.u)/.03));t.g.scale.setScalar(s);
if(n%5===k&&sp>4)dust.emit(v.copy(p).setY(height(p.x,p.z)+.5),[Math.random()-.5,.8,Math.random()-.5]);
if(!k){const c=su.map(s=>t.u>=s-.02?1:0).join('');if(c!==passed){passed=c;onPass(c)}}});
waste.forEach(t=>{t.u=(t.u+dt*.06)%1;const p=curve2.getPointAt(t.u),q=curve2.getPointAt(Math.min(1,t.u+.02));t.g.position.set(p.x,height(p.x,p.z)+.15,p.z);if(t.u<.97)t.g.lookAt(q.x,height(q.x,q.z)+.15,q.z);t.g.scale.setScalar(clamp(Math.min(t.u,1-t.u)/.04));t.wheels.forEach(w=>w.rotation.x+=dt*4)});
const u=(T/7)%1,key=(a)=>{const x=u*(a.length-1),i=Math.floor(x);return a[i]+(a[i+1]-a[i])*ease(x-i)};
ex.top.rotation.y=key([.5,.5,.5,-1.57,-1.57,.5]);ex.boom.rotation.x=key([.05,.35,-.5,-.55,-.4,.05]);ex.stick.rotation.x=key([-.5,.5,.3,.1,-.7,-.5]);ex.bk.rotation.x=key([-.4,.8,.8,.8,-.9,-.4]);ex.dirt.visible=u>.22&&u<.73;
if(u>.7&&u<.82){ex.bk.getWorldPosition(v);spill.emit(v,[Math.random()-.5,0,Math.random()-.5])}parked.load.scale.setScalar(.2+.8*u);
bit.position.y=2.4+Math.sin(T*3)*.7;bit.rotation.y+=dt*15;if(n%8===0)dust.emit(v.set(Q[0][0],-5.6,Q[0][1]+1.8),[Math.random()-.5,1,Math.random()-.5]);
drone.position.set(Math.sin(T*.5)*5,7+Math.sin(T*2)*.25,3+Math.cos(T*.5)*3);drone.rotation.z=Math.sin(T*.5)*.12;rot.forEach(r=>r.rotation.y+=dt*40);
rocks.forEach(r=>r.m.position.copy(r.a).addScaledVector(r.d,(T*.07+r.u)%1).y+=.4);radar.rotation.y=Math.sin(T*.6)*1.4;flow.forEach((m,i)=>m.position.copy(pipe.getPoint((T*.2+i/4)%1)).y+=.4);if(T%9<.25)for(let i=0;i<4;i++)dust.emit(v.set(Q[7][0],-5,Q[7][1]),[Math.random()*8-4,Math.random()*7,Math.random()*8-4]);
if(n%7===0)[-1.2,1.2].forEach(z=>smoke.emit(v.set(pl.position.x-5,7,pl.position.z+z),[1,2.2,.4]));
if(kind_of(step)==='leak'&&n%4===0){const i=n/4%S.length|0;if(S[i][3])leak.emit(v.set(Q[i][0]+Math.random()*3-1.5,height(...Q[i])+5,Q[i][1]),[0,1,0])}
dust.step(dt,2,.45);smoke.step(dt*.6,3,.55);spill.step(dt,0,1,9);leak.step(dt,.4,1,5);
if(step!==shown){shown=step;since=T}const [kind,,,units,src,to]=STORY[step],age=T-since,on=kind==='case'||kind==='data'||kind==='fb';
beacon.scale.setScalar(1+Math.sin(T*5)*.25);beacon.material=mat(kind==='case'&&age>2?'#ff3b2f':'#27f5e6',true);
links.forEach((l,i)=>{const d=kind==='data'||src.some(a=>a[0]===i),f=(kind==='fb'&&to.some(a=>a[0]===i))||(kind==='case'&&age>4&&to.some(a=>a[0]===i));
l.d.g.visible=d;l.f.g.visible=f;l.ring.visible=kind==='case'&&age>2&&to.some(a=>a[0]===i);l.ring.scale.setScalar(1+Math.sin(T*5)*.12);
[[l.d,d,false],[l.f,f,true]].forEach(([p,vis,back])=>{if(vis)p.dots.forEach((m,j)=>{const u=(T*.22+j/4)%1,w=back?1-u:u;m.position.copy(p.cu.getPointAt(w));if(back){tip.copy(p.cu.getTangentAt(w)).negate();m.quaternion.setFromUnitVectors(UP,tip)}})})});
acc+=((on?1:0)-acc)*dt*2;sun.intensity=1.1-.8*acc;hemi.intensity=.75-.35*acc;
let f=focus===null?null:Q[focus],z=4.2;if(focus===null&&units.length){const P=units.map(i=>Q[i]).concat(kind==='case'?[[4,10]]:[]),xs=P.map(a=>a[0]),zs=P.map(a=>a[1]);f=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2];z=clamp(75/(Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...zs)-Math.min(...zs))+12),1,3.5)}const k=1-Math.exp(-dt*3);look.lerp(v.set(f?f[0]:0,f?height(...f):0,f?f[1]:0),k);zoom+=((f?z:1)-zoom)*k;
const half=Math.max(52,80*H/W)/(zoom*user);cam.left=-half*W/H;cam.right=half*W/H;cam.top=half;cam.bottom=-half;cam.updateProjectionMatrix();cam.position.set(look.x+Math.sin(az)*120,look.y+98,look.z+Math.cos(az)*120);cam.lookAt(look);
R.render(sc,cam);labels.current.forEach((l,i)=>{if(!l)return;v.set(Q[i][0],height(...Q[i])+6,Q[i][1]).project(cam);const hide=focus===null&&units.length&&!units.includes(i);l.style.display=hide?'none':'';l.style.transform=`translate(-50%,-100%) translate(${(v.x+1)*W/2}px,${(1-v.y)*H/2}px)`})}
raf=requestAnimationFrame(frame);return()=>{cancelAnimationFrame(raf);ro.disconnect();R.dispose();cv2.remove()}}
