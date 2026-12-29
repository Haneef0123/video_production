/* FULL VOXEL REEL — 11 shots over the 62.4 s edit (same audio as the 2D reel). */
window.__err = [];
addEventListener('error', e => window.__err.push(e.message));

if (THREE.ColorManagement) THREE.ColorManagement.legacyMode = false;

/* ---------- rng + canvas helpers ---------- */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function tex(c){const t=new THREE.CanvasTexture(c);t.anisotropy=8;if(THREE.sRGBEncoding!==undefined)t.encoding=THREE.sRGBEncoding;return t}
const COND='"HelveticaNeue-CondensedBold","Helvetica Neue Condensed Bold",Impact,"Arial Black",sans-serif';
function fitFont(x,text,weight,family,maxW,start){let fs=start;for(;fs>26;fs-=2){x.font=weight+' '+fs+'px '+family;if(x.measureText(text).width<=maxW)break}return fs}

function woodTexture(seed){
  const c=cv(512,512), x=c.getContext('2d'), r=mulberry32(seed);
  x.fillStyle='#8E5B37'; x.fillRect(0,0,512,512);
  for(let i=0;i<512;i+=64){x.fillStyle='rgba(60,32,16,0.45)';x.fillRect(0,i,512,4);x.fillStyle='rgba(255,215,170,0.05)';x.fillRect(0,i+4,512,2);}
  for(let i=0;i<1100;i++){
    const y=r()*512, l=r()*140+20, x0=r()*512;
    x.strokeStyle=`rgba(${r()>0.5?'120,70,38':'48,26,14'},${0.05+r()*0.08})`;
    x.lineWidth=0.6+r()*1.8; x.beginPath();
    x.moveTo(x0,y); x.bezierCurveTo(x0+l*0.3,y+r()*4,x0+l*0.7,y-r()*4,x0+l,y); x.stroke();
  }
  return tex(c);
}
function paperImage(W,H,torn,seed){
  const c=cv(W,H), x=c.getContext('2d'), r=mulberry32(seed||77);
  x.clearRect(0,0,W,H);
  const jy=torn?H*0.05:0;
  x.beginPath(); x.moveTo(4,H*0.5);
  if(torn){
    for(let i=0;i<=40;i++) x.lineTo(4+(W-8)*i/40, jy+(r()-0.5)*H*0.05);
    for(let i=0;i<=40;i++) x.lineTo(W-4-(W-8)*i/40, H-jy+(r()-0.5)*H*0.05);
  } else { x.lineTo(4,4); x.lineTo(W-4,4); x.lineTo(W-4,H-4); x.lineTo(4,H-4); }
  x.closePath(); x.fillStyle='#F2E9D6'; x.fill();
  x.save(); x.clip();
  for(let i=0;i<2400;i++){x.fillStyle=`rgba(${r()>0.5?'170,150,120':'255,255,255'},${0.03+r()*0.05})`;x.fillRect(r()*W,r()*H,1+r()*2,1+r()*2);}
  for(let i=0;i<22;i++){const gx=r()*W,gy=r()*H,gr=20+r()*60;const g=x.createRadialGradient(gx,gy,0,gx,gy,gr);g.addColorStop(0,'rgba(180,155,110,0.10)');g.addColorStop(1,'rgba(180,155,110,0)');x.fillStyle=g;x.fillRect(gx-gr,gy-gr,gr*2,gr*2);}
  x.restore();
  return c;
}
function labelTexture(text){
  const W=1400,H=240, c=paperImage(W,H,true,31), x=c.getContext('2d');
  x.fillStyle='#15100B';
  const fs=fitFont(x,text,'600',COND,W*0.82,112);
  x.font='600 '+fs+'px '+COND; x.textAlign='center'; x.textBaseline='middle';
  x.fillText(text, W/2, H/2+2);
  return tex(c);
}
function scrapTexture(word){
  const W=512,H=256, c=cv(W,H), x=c.getContext('2d'), r=mulberry32(9);
  x.beginPath();
  for(let i=0;i<=16;i++) x.lineTo(i*W/16, 6+(r()-0.5)*10);
  for(let i=0;i<=16;i++) x.lineTo(W-i*W/16, H-6+(r()-0.5)*10);
  x.closePath(); x.fillStyle='#B03F2A'; x.fill();
  x.save(); x.clip();
  for(let i=0;i<1600;i++){x.fillStyle=`rgba(${r()>0.5?'255,205,185':'70,18,8'},${0.03+r()*0.05})`;x.fillRect(r()*W,r()*H,2,2);}
  x.restore();
  x.fillStyle='#F7EFE2'; const fs=fitFont(x,word,'700',COND,W*0.80,140);
  x.font='700 '+fs+'px '+COND; x.textAlign='center'; x.textBaseline='middle';
  x.fillText(word, W/2, H/2+4);
  return tex(c);
}
function qTexture(){
  const S=256, c=cv(S,S), x=c.getContext('2d');
  x.fillStyle='#E7DCC4'; x.fillRect(0,0,S,S);
  x.strokeStyle='rgba(110,90,60,0.20)'; x.lineWidth=5; x.strokeRect(5,5,S-10,S-10);
  x.fillStyle='rgba(110,95,70,0.32)'; x.font='700 140px '+COND;
  x.textAlign='center'; x.textBaseline='middle'; x.fillText('?',S/2,S/2+6);
  return tex(c);
}
function screenTexture(){
  const W=768,H=512, c=cv(W,H), x=c.getContext('2d');
  x.fillStyle='#0F1318'; x.fillRect(0,0,W,H);
  x.fillStyle='#1A2027'; x.fillRect(0,0,W,52);
  x.fillStyle='#8CE0A8'; x.font='600 26px ui-monospace,Menlo,monospace'; x.fillText('claude',24,34);
  x.fillStyle='#E9EEF3'; x.font='700 40px '+COND; x.fillText('/yt-scr',40,124);
  x.fillStyle='#7F8B99'; x.font='500 24px ui-monospace,Menlo,monospace';
  x.fillText('building 21 hook formulas…',40,172);
  for(let i=0;i<4;i++){x.fillStyle='rgba(255,255,255,0.06)';x.fillRect(40,224+i*48,520-i*40,14);}
  x.fillStyle='#8CE0A8'; x.fillRect(40,462,16,16);
  return tex(c);
}
function repoTexture(){
  const W=768,H=512, c=cv(W,H), x=c.getContext('2d');
  x.fillStyle='#FBFAF8'; x.fillRect(0,0,W,H);
  x.fillStyle='#E7E3DC'; x.fillRect(0,0,W,54);
  x.fillStyle='#4A4640'; x.font='700 26px '+COND; x.fillText('repository', 40, 36);
  x.fillStyle='#14100C'; x.font='700 52px '+COND; x.fillText('Archify', 40, 130);
  x.fillStyle='#7A756C'; x.font='500 24px ui-monospace,Menlo,monospace'; x.fillText('tt-a1i/archify · 91.2k stars', 40, 172);
  x.fillStyle='#6E6B64'; x.font='500 26px '+COND; x.fillText('Any idea as a live diagram', 40, 226);
  x.fillStyle='#D8D3C9'; x.fillRect(40, 260, W-80, 3);
  x.fillStyle='#9C978E'; x.font='500 22px ui-monospace,Menlo,monospace'; x.fillText('README.md', 40, 300);
  for(let i=0;i<4;i++){x.fillStyle='#E9E5DE';x.fillRect(40,326+i*30,[520,470,560,430][i],12);}
  x.fillStyle='#14100C'; x.font='700 24px '+COND; x.fillText('what to check before you install', 40, 470);
  return tex(c);
}
const AV=['superpowers','mattpocock','ecc','karpathy','ponytail','agentskills',
          'graphify','agentreach','understand','last30','careerops','rea',
          'uiux','taste','archify','impeccable','pptmaster','diagramdesign',
          'anthropic','openmontage','hyperframes','humanizer','adhd','marketing'];

/* ---------- scene ---------- */
const scene = new THREE.Scene();
scene.background = new THREE.Color('#21140e');
scene.fog = new THREE.Fog('#21140e', 12, 26);

const camera = new THREE.PerspectiveCamera(30, 1080/1920, 0.1, 140);
const renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
renderer.setSize(1080,1920,false); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
if(THREE.sRGBEncoding!==undefined) renderer.outputEncoding = THREE.sRGBEncoding;
document.getElementById('c').appendChild(renderer.domElement);

function rbox(w,h,d,r,bev,col){
  const s=new THREE.Shape(), x=-w/2, y=-h/2;
  s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r);
  s.lineTo(x+w,y+h-r); s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h); s.quadraticCurveTo(x,y+h,x,y+h-r);
  s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y);
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(0.01,d-bev*2),bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:2,curveSegments:5});
  g.translate(0,0,-(d-bev*2)/2);
  const m=new THREE.Mesh(g, typeof col==='string'? new THREE.MeshStandardMaterial({color:col,roughness:0.9,metalness:0}) : col);
  m.castShadow=true; m.receiveShadow=true; return m;
}

scene.add(new THREE.HemisphereLight('#ffe3c4','#24120a',0.18));
const key=new THREE.DirectionalLight('#fff0da',0.95);
key.position.set(2.2,7.4,4.2); key.castShadow=true;
key.shadow.mapSize.set(2048,2048);
key.shadow.camera.left=-7; key.shadow.camera.right=7; key.shadow.camera.top=8; key.shadow.camera.bottom=-5;
key.shadow.camera.near=1; key.shadow.camera.far=26; key.shadow.bias=-0.0009; key.shadow.radius=4;
scene.add(key);
const ceil=new THREE.PointLight('#ffd9a8',2.2,13,2); ceil.position.set(0,3.3,-1.6); scene.add(ceil);
const rim=new THREE.DirectionalLight('#ffb070',0.32); rim.position.set(-4,3,-6); scene.add(rim);

/* room */
const wood=new THREE.MeshStandardMaterial({map:woodTexture(11),roughness:0.86,metalness:0});
const woodDark=new THREE.MeshStandardMaterial({map:woodTexture(23),roughness:0.88,color:'#c08a5c',metalness:0});
const wallMat=new THREE.MeshStandardMaterial({map:woodTexture(5),roughness:0.94,color:'#c07a4c',metalness:0});

const floor=new THREE.Mesh(new THREE.PlaneGeometry(12,18), wood);
floor.rotation.x=-Math.PI/2; floor.position.set(0,0,-1.5); floor.receiveShadow=true; scene.add(floor);
const back=new THREE.Mesh(new THREE.PlaneGeometry(12,5.2), wallMat);
back.position.set(0,2.6,-4.7); back.receiveShadow=true; scene.add(back);
const sideWall=new THREE.Mesh(new THREE.PlaneGeometry(18,5.2), wallMat);
sideWall.rotation.y=Math.PI/2; sideWall.position.set(-5.2,2.6,-1.5); sideWall.receiveShadow=true; scene.add(sideWall);
const ceiling=new THREE.Mesh(new THREE.PlaneGeometry(12,18), new THREE.MeshStandardMaterial({color:'#1d120c',roughness:1}));
ceiling.rotation.x=Math.PI/2; ceiling.position.set(0,3.95,-1.5); scene.add(ceiling);
for(let i=0;i<3;i++){
  const l=new THREE.Mesh(new THREE.PlaneGeometry(0.42,0.6), new THREE.MeshBasicMaterial({color:'#FFE6C0'}));
  l.rotation.x=Math.PI/2; l.position.set(0,3.93,-0.9-i*1.2); scene.add(l);
}

/* desk + monitor */
const desk=new THREE.Group();
const deskTop=rbox(2.4,0.1,1.05,0.05,0.025,woodDark); deskTop.position.y=0.8; desk.add(deskTop);
[[-1.05,-0.42],[1.05,-0.42],[-1.05,0.42],[1.05,0.42]].forEach(([x,z])=>{
  const leg=rbox(0.12,0.8,0.12,0.02,0.012,'#6f3f22'); leg.position.set(x,0.4,z); desk.add(leg);
});
desk.position.set(0.62,0,-2.5); scene.add(desk);

const monitor=new THREE.Group();
monitor.add(rbox(1.06,0.72,0.08,0.04,0.02,'#D9D2C4'));
const screenMesh=new THREE.Mesh(new THREE.PlaneGeometry(0.96,0.62), new THREE.MeshBasicMaterial({map:screenTexture()}));
screenMesh.position.z=0.05; monitor.add(screenMesh);
const neck=rbox(0.12,0.24,0.1,0.02,0.01,'#CFC7B8'); neck.position.y=-0.45; monitor.add(neck);
const base=rbox(0.44,0.06,0.28,0.03,0.015,'#CFC7B8'); base.position.y=-0.58; monitor.add(base);
monitor.position.set(0.52,1.4,-2.55); monitor.rotation.y=0.14; monitor.rotation.x=-0.03; scene.add(monitor);
const repoFace=new THREE.Mesh(new THREE.PlaneGeometry(0.94,0.60), new THREE.MeshBasicMaterial({map:repoTexture()}));
repoFace.position.set(0,0,0.051); repoFace.visible=false; monitor.add(repoFace);

/* wall cards: 24 avatars in 4 rows x 6 */
const cardGeo=new THREE.PlaneGeometry(0.48,0.48);
const cards=[];
AV.forEach((name,i)=>{
  const t=new THREE.TextureLoader().load('img/'+name+'.png');
  if(THREE.sRGBEncoding!==undefined) t.encoding=THREE.sRGBEncoding;
  const m=new THREE.Mesh(cardGeo, new THREE.MeshStandardMaterial({map:t,roughness:0.85,transparent:true,opacity:1}));
  const col=i%6, row=Math.floor(i/6);
  m.position.set(-1.52+col*0.54, 2.32-row*0.54, -4.66);
  m.visible=false; m.userData={row,col}; scene.add(m); cards.push(m);
});

/* counter sign */
function signCanvas(){
  const W=640,H=300,c=cv(W,H),x=c.getContext('2d');
  x.fillStyle='#0D5537'; x.fillRect(0,0,W,H);
  x.strokeStyle='#D8A63F'; x.lineWidth=13; x.strokeRect(9,9,W-18,H-18);
  x.fillStyle='#E8C877'; const f1=fitFont(x,window.__title||'PLUGINS','600',COND,W*0.82,54);
  x.font='600 '+f1+'px '+COND; x.textAlign='center';
  x.fillText(window.__title||'PLUGINS', W/2, 84);
  x.fillStyle='#FFFFFF'; x.font='700 150px '+COND;
  const v=window.__count||0;
  x.fillText((window.__fmt==='m'?(v/1e6).toFixed(1)+'M':String(v)), W/2, 238);
  return c;
}
const signTex=tex(signCanvas());
const sign=new THREE.Group();
sign.add(rbox(1.24,0.62,0.08,0.04,0.02,'#0C452C'));
const signFace=new THREE.Mesh(new THREE.PlaneGeometry(1.10,0.50), new THREE.MeshBasicMaterial({map:signTex}));
signFace.position.z=0.055; sign.add(signFace);
sign.position.set(1.58,3.06,-4.6); scene.add(sign);

/* character */
const ORANGE='#E2601F';
const char3=new THREE.Group();
const body=rbox(0.58,0.62,0.38,0.06,0.03,ORANGE); body.position.y=0.74; char3.add(body);
const head=rbox(0.66,0.54,0.52,0.08,0.035,ORANGE); head.position.y=1.34; char3.add(head);
const eyeMat=new THREE.MeshStandardMaterial({color:'#1E140D',roughness:0.7});
const eyes=[];
[-0.13,0.13].forEach(x=>{const e=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.12,0.02),eyeMat);e.position.set(x,1.38,0.265);char3.add(e);eyes.push(e)});
const limb=rbox(0.17,0.44,0.17,0.04,0.02,'#C4672A');
const armL=limb.clone(); armL.position.set(-0.39,0.80,0.02); char3.add(armL);
const armR=limb.clone(); armR.position.set(0.39,0.80,0.02); char3.add(armR);
const legL=rbox(0.19,0.36,0.21,0.04,0.02,'#B25A26'); legL.position.set(-0.15,0.18,0); char3.add(legL);
const legR=legL.clone(); legR.position.x=0.15; char3.add(legR);
char3.position.set(-0.62,0,0.1); scene.add(char3);

/* flying paper */
const paperMat=new THREE.MeshStandardMaterial({map:tex(paperImage(512,512,false,4)),roughness:0.95,side:THREE.DoubleSide});
const papers=[];
const rnd=mulberry32(5);
for(let i=0;i<6;i++){
  const p=new THREE.Mesh(new THREE.PlaneGeometry(0.46,0.34), paperMat);
  p.castShadow=true; p.visible=false;
  p.userData={start:new THREE.Vector3(-0.25+rnd()*0.6,1.05+rnd()*0.2,-2.4), t0:0, dur:0.6, spin:(rnd()-0.5)*7,
              ctrl:new THREE.Vector3((rnd()-0.5)*1.2,2.95,-1.6)};
  scene.add(p); papers.push(p);
}

/* camera-parented label */
let labelMesh=null, tapeA=null, tapeB=null;
function setLabel(text){
  if(labelMesh){ camera.remove(labelMesh); camera.remove(tapeA); camera.remove(tapeB); }
  labelMesh=new THREE.Mesh(new THREE.PlaneGeometry(0.385,0.066), new THREE.MeshBasicMaterial({map:labelTexture(text),transparent:true}));
  labelMesh.position.set(0,0.283,-1.5); labelMesh.rotation.x=-0.05; camera.add(labelMesh);
  const tm=new THREE.MeshBasicMaterial({color:'#E8DFC8',transparent:true,opacity:0.85});
  tapeA=new THREE.Mesh(new THREE.PlaneGeometry(0.055,0.03), tm); tapeA.position.set(-0.175,0.297,-1.498); tapeA.rotation.z=-0.35;
  tapeB=tapeA.clone(); tapeB.position.x=0.175; tapeB.rotation.z=0.35;
  camera.add(tapeA); camera.add(tapeB);
}

/* scraps + bubble */
const scraps=[];
['24','plugins','one row'].forEach((w,i)=>{
  const m=new THREE.Mesh(new THREE.PlaneGeometry(0.52,0.26), new THREE.MeshBasicMaterial({map:scrapTexture(w),transparent:true}));
  m.rotation.x=-Math.PI/2; m.rotation.z=(i-1)*0.22+0.06;
  m.position.set(-0.62+i*0.60+(i%2?0.04:0),0.013,2.05+i*0.07);
  m.visible=false; scene.add(m); scraps.push(m);
});
function bubbleTexture(){
  const W=900,H=300,c=cv(W,H),x=c.getContext('2d');
  x.fillStyle='#FFFFFF'; x.strokeStyle='#E2DFDA'; x.lineWidth=8;
  const r=60;
  x.beginPath(); x.moveTo(r,8); x.lineTo(W-r,8); x.quadraticCurveTo(W-8,8,W-8,r); x.lineTo(W-8,H-r-70);
  x.quadraticCurveTo(W-8,H-70,W-r,H-70); x.lineTo(150,H-70); x.lineTo(96,H-8); x.lineTo(96,H-70);
  x.lineTo(r,H-70); x.quadraticCurveTo(8,H-70,8,H-r-70); x.lineTo(8,r); x.quadraticCurveTo(8,8,r,8);
  x.closePath(); x.fill(); x.stroke();
  x.fillStyle='#14100C'; x.font='700 120px '+COND; x.textAlign='center'; x.textBaseline='middle';
  x.fillText('PLUGINS', W/2, (H-62)/2+6);
  return tex(c);
}
const bubble=new THREE.Mesh(new THREE.PlaneGeometry(0.30,0.10), new THREE.MeshBasicMaterial({map:bubbleTexture(),transparent:true}));
bubble.position.set(0.055,-0.055,-1.45); bubble.visible=false; camera.add(bubble);
scene.add(camera);

/* NOISE stamp is a DOM overlay (#stamp) — see full.html */
const stampEl=document.getElementById('stamp');

/* ---------- timeline ---------- */
const SHOTS=[
 {s:0,    e:3.25, label:'24 CLAUDE PLUGINS',          title:'FOUND',    from:0,  to:24, cam:[0,1.62,9.8], look:[0,1.30,-3.0]},
 {s:3.25, e:6.90, label:'SORTED BY JOB',              title:'ROWS',     from:0,  to:4,  cam:[0,1.58,9.4], look:[0,1.42,-3.0]},
 {s:6.90, e:9.39, label:'ROW 01 - CODE',              title:'ROW1',     from:0,  to:6,  cam:[0,1.55,8.8], look:[0,1.55,-3.0]},
 {s:9.39, e:19.32,label:'CODE LIKE A SENIOR DEV',     title:'CODE',     from:6,  to:6,  cam:[0,1.55,8.6], look:[0,1.60,-3.0]},
 {s:19.32,e:29.25,label:'RESEARCH AND UNDERSTANDING', title:'RESEARCH', from:12, to:12, cam:[0,1.55,8.6], look:[0,1.60,-3.0]},
 {s:29.25,e:37.61,label:'DESIGN AND VISUALS',         title:'DESIGN',   from:18, to:18, cam:[0,1.55,8.6], look:[0,1.60,-3.0]},
 {s:37.61,e:45.01,label:'WRITING AND VIDEO',          title:'VIDEO',    from:24, to:24, cam:[0,1.55,8.6], look:[0,1.60,-3.0]},
 {s:45.01,e:49.53,label:"DON'T INSTALL ALL 24",       title:'NOISE',    from:24, to:24, cam:[0,1.58,9.2], look:[0,1.40,-3.0]},
 {s:49.53,e:53.49,label:'PICK ONE ROW',               title:'ONE',      from:1,  to:1,  cam:[0,1.45,6.4], look:[0,1.55,-3.0]},
 {s:53.49,e:57.72,label:'OPEN THE REPO FIRST',        title:'REPO',     from:1,  to:1,  cam:[1.05,1.46,1.30], look:[0.55,1.40,-2.55]},
 {s:57.72,e:99,   label:'COMMENT PLUGINS',            title:'CTA',      from:24, to:24, cam:[0,1.60,9.2], look:[0,1.30,-3.0]},
];
const DUR=62.4;
window.DURATION=DUR;

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const P=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const eoc=x=>1-Math.pow(1-x,3);
const eob=(x,s=1.9)=>1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2);

let cur=null, lastCount=-1, lastLabel='', lastTitle='';
window.renderFrame=function(t){
  // pick shot
  let sh=SHOTS[SHOTS.length-1];
  for(const x of SHOTS){ if(t>=x.s && t<x.e){ sh=x; break; } }
  if(cur!==sh){ cur=sh; setLabel(sh.label); window.__title=sh.title; lastCount=-1; }

  const k=P(t,sh.s,Math.min(sh.e, DUR));
  camera.position.set(sh.cam[0]+0.02*Math.sin(t*0.5), sh.cam[1]-0.02*k, sh.cam[2]-0.30*k);
  camera.lookAt(sh.look[0], sh.look[1], sh.look[2]);

  // label settle
  const lp=eob(P(t,sh.s-0.05,sh.s+0.22));
  if(labelMesh){
    labelMesh.position.y=0.283+(1-lp)*0.10;
    if(tapeA){tapeA.position.y=0.297+(1-lp)*0.10; tapeB.position.y=0.297+(1-lp)*0.10;}
  }

  // character
  char3.position.y=Math.sin(t*2.6)*0.012;
  char3.rotation.y=0.05*Math.sin(t*0.9);
  const blink=(t%3.1>2.95);
  eyes.forEach(e=>e.scale.y=blink?0.12:1);
  armR.rotation.z = (t>sh.s && t<sh.s+0.6) ? -0.5*Math.sin(Math.PI*P(t,sh.s,sh.s+0.6)) : 0;

  // counter
  const count=Math.round(sh.from+eoc(P(t,sh.s+0.25,sh.s+1.5))*(sh.to-sh.from));
  if(count!==lastCount){ lastCount=count; window.__count=count; signTex.image=signCanvas(); signTex.needsUpdate=true; }

  // cards: show rows for the current chapter
  cards.forEach((c,i)=>{
    const row=Math.floor(i/6);
    let show=false;
    if(sh.title==='CODE') show=row===0;
    else if(sh.title==='RESEARCH') show=row===1;
    else if(sh.title==='DESIGN') show=row===2;
    else if(sh.title==='VIDEO') show=row===3;
    else if(sh.title==='NOISE') show=true;
    else if(sh.title==='ONE') show=row===2;
    else if(sh.title==='ROW1') show=row===0;
    c.visible=show;
    if(show) c.position.y=2.72;
    if(show){
      const idx=i%6;
      const t0=sh.s+0.10+idx*0.22;
      const u=P(t,t0,t0+0.28);
      c.scale.setScalar(u>0?0.5+0.5*eob(u):0.001);
      c.material.opacity = sh.title==='NOISE' ? (t>sh.s+1.2?0.35:1) : 1;
    }
  });

  // papers burst on the hook
  papers.forEach((p,i)=>{
    const t0=sh.s+0.35+i*0.16, u=P(t,t0,t0+0.6);
    const on = sh.title==='FOUND' && u>0 && u<1;
    p.visible=on;
    if(on){
      const a=p.userData.start, c=cards[0].position, s=eoc(u);
      p.position.set(a.x+(c.x-a.x)*s*0.9, a.y+(2.6-a.y)*s, a.z+(c.z-a.z)*s*0.9);
      p.rotation.set((1-s)*1.1, p.userData.spin*(1-s), p.userData.spin*0.35*(1-s));
    }
  });

  // stamp
  const st=P(t,sh.s+1.1,sh.s+1.35);
  if(stampEl){
    const on = sh.title==='NOISE' && st>0;
    stampEl.style.opacity = on ? String(Math.min(1,st*1.6)) : '0';
    stampEl.style.transform = 'translate(-50%,-50%) scale('+(on?(0.6+0.4*eob(st)):0.6)+') rotate(-4deg)';
  }

  // repo monitor
  const isRepo = sh.title==='REPO';
  repoFace.visible=isRepo; screenMesh.visible=!isRepo;

  // bubble + scraps
  const b=P(t,sh.s+0.35,sh.s+0.6);
  bubble.visible = sh.title==='CTA' && b>0;
  if(bubble.visible){ bubble.scale.setScalar(b>0?0.7+0.3*eob(b):0.001); bubble.position.y=-0.055+0.02*(1-b); }
  scraps.forEach((m,i)=>{
    const u=P(t,sh.s+0.9+i*0.12,sh.s+1.2+i*0.12);
    m.visible = sh.title==='CTA' && u>0;
    if(m.visible) m.scale.setScalar(0.55+0.45*eob(u));
  });

  renderer.render(scene,camera);
};

window.__cards=cards;
window.__ready=(async()=>{
  bubble.visible=true; repoFace.visible=true;
  renderer.render(scene,camera);
  bubble.visible=false; repoFace.visible=false;
  window.renderFrame(0);
})();
if(!/render=1/.test(location.search)){
  const t0=performance.now();
  (function loop(){ window.renderFrame(((performance.now()-t0)/1000)%DUR); requestAnimationFrame(loop); })();
}
