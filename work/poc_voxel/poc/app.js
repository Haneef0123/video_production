window.__err = [];
addEventListener('error', e => window.__err.push(e.message));

if(THREE.ColorManagement) THREE.ColorManagement.legacyMode = false;

/* ---------- which shot of the hybrid ---------- */
const SH = window.__SHOT || 'A';
const CFG = {
  A: { label:'CLAUDE RUNS YOUR WORKFLOW', title:'PLUGINS', from:0, to:24, dur:2.22, camZ:9.6, fmt:'int' },
  B: { label:'24 BEST ON GITHUB', title:'ROWS', from:0, to:4, dur:4.32, camZ:9.2, fmt:'int' },
  C: { label:'4 ROWS, ONE PER JOB', title:'ROWS', from:4, to:4, dur:3.31, camZ:8.4, fmt:'int' },
  D: { label:'3.3 MILLION STARS BETWEEN THEM', title:'STARS', from:0, to:3300000, dur:4.14, camZ:7.6, fmt:'m' },
  E: { label:'OPEN THE REPO FIRST', title:'CHECK IT', from:1, to:1, dur:3.74, camZ:6.9, fmt:'int' },
  F: { label:'COMMENT  PLUGINS', title:'PLUGINS', from:24, to:24, dur:3.67, camZ:9.6, fmt:'int' },
}[SH];  // treat hex colours as sRGB (r149)

/* ---------- deterministic rng ---------- */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- canvas textures ---------- */
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function tex(c){const t=new THREE.CanvasTexture(c);t.anisotropy=8;if(THREE.sRGBEncoding!==undefined)t.encoding=THREE.sRGBEncoding;return t}

function woodTexture(seed){
  const c=cv(512,512), x=c.getContext('2d'), r=mulberry32(seed);
  x.fillStyle='#8E5B37'; x.fillRect(0,0,512,512);
  for(let i=0;i<512;i+=64){
    x.fillStyle='rgba(60,32,16,0.45)'; x.fillRect(0,i,512,4);
    x.fillStyle='rgba(255,215,170,0.05)'; x.fillRect(0,i+4,512,2);
  }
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
  x.closePath();
  x.fillStyle='#F2E9D6'; x.fill();
  x.save(); x.clip();
  for(let i=0;i<2400;i++){
    x.fillStyle=`rgba(${r()>0.5?'170,150,120':'255,255,255'},${0.03+r()*0.05})`;
    x.fillRect(r()*W,r()*H,1+r()*2,1+r()*2);
  }
  for(let i=0;i<22;i++){
    const gx=r()*W, gy=r()*H, gr=20+r()*60;
    const g=x.createRadialGradient(gx,gy,0,gx,gy,gr);
    g.addColorStop(0,'rgba(180,155,110,0.10)'); g.addColorStop(1,'rgba(180,155,110,0)');
    x.fillStyle=g; x.fillRect(gx-gr,gy-gr,gr*2,gr*2);
  }
  x.restore();
  return c;
}

const COND='"HelveticaNeue-CondensedBold","Helvetica Neue Condensed Bold",Impact,"Arial Black",sans-serif';

function fitFont(x, text, weight, family, maxW, start){
  let fs=start;
  for(; fs>30; fs-=2){ x.font=weight+' '+fs+'px '+family; if(x.measureText(text).width<=maxW) break; }
  return fs;
}
function labelTexture(text){
  const W=1400,H=240, c=paperImage(W,H,true,31), x=c.getContext('2d');
  x.fillStyle='#15100B';
  const fs=fitFont(x,text,'600',COND,W*0.82,112);
  x.font='600 '+fs+'px '+COND;
  x.textAlign='center'; x.textBaseline='middle';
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
  x.fillStyle='#F7EFE2';
  const fs2=fitFont(x,word,'700',COND,W*0.80,150);
  x.font='700 '+fs2+'px '+COND;
  x.textAlign='center'; x.textBaseline='middle';
  x.fillText(word, W/2, H/2+4);
  return tex(c);
}

function qTexture(){
  const S=256, c=cv(S,S), x=c.getContext('2d');
  x.fillStyle='#E7DCC4'; x.fillRect(0,0,S,S);
  x.strokeStyle='rgba(110,90,60,0.20)'; x.lineWidth=5; x.strokeRect(5,5,S-10,S-10);
  x.fillStyle='rgba(110,95,70,0.32)';
  x.font='700 140px '+COND;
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

/* ---------- scene ---------- */
const scene = new THREE.Scene();
scene.background = new THREE.Color('#21140e');
scene.fog = new THREE.Fog('#21140e', 12, 26);

const camera = new THREE.PerspectiveCamera(30, 1080/1920, 0.1, 140);
const renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
renderer.setSize(1080,1920,false);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
if(THREE.sRGBEncoding!==undefined) renderer.outputEncoding = THREE.sRGBEncoding;
document.getElementById('c').appendChild(renderer.domElement);

/* ---------- beveled box ---------- */
function rbox(w,h,d,r,bev,col){
  const s=new THREE.Shape(), x=-w/2, y=-h/2;
  s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r);
  s.lineTo(x+w,y+h-r); s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h); s.quadraticCurveTo(x,y+h,x,y+h-r);
  s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y);
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(0.01,d-bev*2), bevelEnabled:true, bevelThickness:bev, bevelSize:bev, bevelSegments:2, curveSegments:5});
  g.translate(0,0,-(d-bev*2)/2);
  const m=new THREE.Mesh(g, typeof col==='string'? new THREE.MeshStandardMaterial({color:col,roughness:0.9,metalness:0}) : col);
  m.castShadow=true; m.receiveShadow=true; return m;
}

/* ---------- lights ---------- */
scene.add(new THREE.HemisphereLight('#ffe3c4','#24120a',0.18));
const key=new THREE.DirectionalLight('#fff0da',0.95);
key.position.set(2.2,7.4,4.2); key.castShadow=true;
key.shadow.mapSize.set(2048,2048);
key.shadow.camera.left=-7; key.shadow.camera.right=7; key.shadow.camera.top=8; key.shadow.camera.bottom=-5;
key.shadow.camera.near=1; key.shadow.camera.far=26;
key.shadow.bias=-0.0009; key.shadow.radius=4;
scene.add(key);
const ceil=new THREE.PointLight('#ffd9a8',2.2,13,2); ceil.position.set(0,3.3,-1.6); scene.add(ceil);
const rim=new THREE.DirectionalLight('#ffb070',0.32); rim.position.set(-4,3,-6); scene.add(rim);

/* ---------- room ---------- */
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

/* ---------- desk + monitor ---------- */
const desk=new THREE.Group();
const deskTop=rbox(2.4,0.1,1.05,0.05,0.025,woodDark); deskTop.position.y=0.8; desk.add(deskTop);
[[-1.05,-0.42],[1.05,-0.42],[-1.05,0.42],[1.05,0.42]].forEach(([x,z])=>{
  const leg=rbox(0.12,0.8,0.12,0.02,0.012,'#6f3f22'); leg.position.set(x,0.4,z); desk.add(leg);
});
desk.position.set(0,0,-2.5); scene.add(desk);

const monitor=new THREE.Group();
monitor.add(rbox(1.06,0.72,0.08,0.04,0.02,'#D9D2C4'));
const screenMesh=new THREE.Mesh(new THREE.PlaneGeometry(0.96,0.62), new THREE.MeshBasicMaterial({map:screenTexture()}));
screenMesh.position.z=0.05; monitor.add(screenMesh);
const neck=rbox(0.12,0.24,0.1,0.02,0.01,'#CFC7B8'); neck.position.y=-0.45; monitor.add(neck);
const base=rbox(0.44,0.06,0.28,0.03,0.015,'#CFC7B8'); base.position.y=-0.58; monitor.add(base);
monitor.position.set(-0.2,1.4,-2.6); monitor.rotation.y=0.14; monitor.rotation.x=-0.03; scene.add(monitor);

/* ---------- wall grid ---------- */
const qTex=qTexture();
for(let r=0;r<3;r++) for(let c=0;c<4;c++){
  const q=new THREE.Mesh(new THREE.PlaneGeometry(0.60,0.60), new THREE.MeshStandardMaterial({map:qTex,roughness:0.95}));
  q.position.set(-1.75+c*0.68, 2.80-r*0.68, -4.66); q.receiveShadow=true; scene.add(q);
}

/* ---------- counter sign ---------- */
function signCanvas(){
  const W=640,H=300,c=cv(W,H),x=c.getContext('2d');
  x.fillStyle='#0D5537'; x.fillRect(0,0,W,H);
  x.strokeStyle='#D8A63F'; x.lineWidth=13; x.strokeRect(9,9,W-18,H-18);
  x.fillStyle='#E8C877'; const fs3=fitFont(x,CFG.title,'600',COND,W*0.82,54);
  x.font='600 '+fs3+'px '+COND; x.textAlign='center';
  x.fillText(CFG.title, W/2, 86);
  x.fillStyle='#FFFFFF'; x.font='700 150px '+COND;
  const v=window.__count||0;
  const txt = CFG.fmt==='m' ? (v/1e6).toFixed(1)+'M' : String(v);
  x.fillText(txt, W/2, 236);
  return c;
}
const signCv=signCanvas();
const signTex=tex(signCv);
const sign=new THREE.Group();
sign.add(rbox(1.54,0.78,0.08,0.05,0.02,'#0C452C'));
const signFace=new THREE.Mesh(new THREE.PlaneGeometry(1.40,0.64), new THREE.MeshBasicMaterial({map:signTex}));
signFace.position.z=0.055; sign.add(signFace);
sign.position.set(1.16,2.30,-4.6); scene.add(sign);

/* ---------- character ---------- */
const ORANGE='#E2601F';
const char3=new THREE.Group();
const body=rbox(0.58,0.62,0.38,0.06,0.03,ORANGE); body.position.y=0.74; char3.add(body);
const head=rbox(0.66,0.54,0.52,0.08,0.035,ORANGE); head.position.y=1.34; char3.add(head);
const eyeMat=new THREE.MeshStandardMaterial({color:'#1E140D',roughness:0.7});
const eyes=[];
[-0.13,0.13].forEach(x=>{
  const e=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.12,0.02),eyeMat);
  e.position.set(x,1.38,0.265); char3.add(e); eyes.push(e);
});
const limb=rbox(0.17,0.44,0.17,0.04,0.02,'#C4672A');
const armL=limb.clone(); armL.position.set(-0.39,0.80,0.02); char3.add(armL);
const armR=limb.clone(); armR.position.set(0.39,0.80,0.02); char3.add(armR);
const legL=rbox(0.19,0.36,0.21,0.04,0.02,'#B25A26'); legL.position.set(-0.15,0.18,0); char3.add(legL);
const legR=legL.clone(); legR.position.x=0.15; char3.add(legR);
char3.position.set(-0.15,0,0.1); scene.add(char3);

/* ---------- flying papers ---------- */
const paperMat=new THREE.MeshStandardMaterial({map:tex(paperImage(512,512,false,4)),roughness:0.95,side:THREE.DoubleSide});
const papers=[];
const rnd=mulberry32(5);
for(let i=0;i<6;i++){
  const p=new THREE.Mesh(new THREE.PlaneGeometry(0.46,0.34), paperMat);
  p.castShadow=true;
  const target=new THREE.Vector3(-1.75+(i%4)*0.68, 2.80-Math.floor(i/4)*0.68, -4.60);
  const start=new THREE.Vector3(-0.25+rnd()*0.6, 1.05+rnd()*0.2, -2.55);
  p.userData={start,target,t0:0.28+i*0.13,dur:0.62,spin:(rnd()-0.5)*7,ctrl:new THREE.Vector3((rnd()-0.5)*1.2,2.95,-1.6)};
  p.visible=false; scene.add(p); papers.push(p);
}

/* ---------- camera-parented label ---------- */
const label=new THREE.Mesh(new THREE.PlaneGeometry(0.385,0.066), new THREE.MeshBasicMaterial({map:labelTexture(CFG.label),transparent:true}));
label.position.set(0,0.283,-1.5); label.rotation.x=-0.05; camera.add(label);
const tapeMat=new THREE.MeshBasicMaterial({color:'#E8DFC8',transparent:true,opacity:0.85});
[-1,1].forEach(sx=>{
  const tp=new THREE.Mesh(new THREE.PlaneGeometry(0.055,0.03), tapeMat);
  tp.position.set(sx*0.175, 0.297, -1.498); tp.rotation.z=sx*0.35; camera.add(tp);
});
scene.add(camera);

/* ---------- comment bubble (CTA shot) ---------- */
function bubbleTexture(){
  const W=900,H=300,c=cv(W,H),x=c.getContext('2d');
  x.fillStyle='#FFFFFF'; x.strokeStyle='#E2DFDA'; x.lineWidth=8;
  const r=60;
  x.beginPath();
  x.moveTo(r,8); x.lineTo(W-r,8); x.quadraticCurveTo(W-8,8,W-8,r); x.lineTo(W-8,H-r-70);
  x.quadraticCurveTo(W-8,H-70,W-r,H-70); x.lineTo(150,H-70); x.lineTo(96,H-8); x.lineTo(96,H-70);
  x.lineTo(r,H-70); x.quadraticCurveTo(8,H-70,8,H-r-70); x.lineTo(8,r); x.quadraticCurveTo(8,8,r,8);
  x.closePath(); x.fill(); x.stroke();
  x.fillStyle='#14100C'; x.font='700 120px '+COND; x.textAlign='center'; x.textBaseline='middle';
  x.fillText('PLUGINS', W/2, (H-62)/2+6);
  return tex(c);
}
const bubble=new THREE.Mesh(new THREE.PlaneGeometry(0.30,0.10), new THREE.MeshBasicMaterial({map:bubbleTexture(),transparent:true}));
bubble.position.set(0.055,-0.055,-1.45); bubble.visible=false; camera.add(bubble);

/* ---------- floor scraps ---------- */
const scraps=[];
['24','plugins','one row'].forEach((w,i)=>{
  const m=new THREE.Mesh(new THREE.PlaneGeometry(0.52,0.26), new THREE.MeshBasicMaterial({map:scrapTexture(w),transparent:true}));
  m.rotation.x=-Math.PI/2; m.rotation.z=(i-1)*0.22+0.06;
  m.position.set(-0.62+i*0.60+(i%2?0.04:0), 0.013, 2.05+i*0.07);
  m.visible=false; scene.add(m); scraps.push({m,t0:1.55+i*0.10});
  if(SH!=='C') m.visible=false;
});

/* ---------- animation ---------- */
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const P=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const eoc=x=>1-Math.pow(1-x,3);
const eob=(x,s=1.9)=>1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2);

let lastCount=-1;
window.renderFrame=function(t){
  const k=eoc(P(t,0,CFG.dur));
  camera.position.set(0.03*Math.sin(t*0.5), 1.60-0.02*k, CFG.camZ-0.35*k);
  camera.lookAt(0,0.86,-2.2);

  const lp=eob(P(t,-0.2,0.25));
  label.position.y=0.283+(1-lp)*0.08;
  label.rotation.z=(1-lp)*0.04;

  char3.position.y=Math.sin(t*2.6)*0.012;
  char3.rotation.y=0.05*Math.sin(t*0.9);
  const blink=(t>1.15&&t<1.27)||(t>4.05&&t<4.17);
  eyes.forEach(e=>e.scale.y=blink?0.12:1);

  papers.forEach(p=>{
    const u=P(t,p.userData.t0,p.userData.t0+p.userData.dur);
    if(u<=0){p.visible=false;return}
    p.visible=true;
    const a=p.userData.start, b=p.userData.target, c=p.userData.ctrl, s=eoc(u);
    p.position.set(
      (1-s)*(1-s)*a.x+2*(1-s)*s*c.x+s*s*b.x,
      (1-s)*(1-s)*a.y+2*(1-s)*s*c.y+s*s*b.y,
      (1-s)*(1-s)*a.z+2*(1-s)*s*c.z+s*s*b.z);
    p.rotation.set((1-s)*1.1, p.userData.spin*(1-s), p.userData.spin*0.35*(1-s));
  });

  const count=Math.round(CFG.from+eoc(P(t,0.55,1.75))*(CFG.to-CFG.from));
  if(count!==lastCount){ lastCount=count; window.__count=count; signTex.image=signCanvas(); signTex.needsUpdate=true; }

  if(SH!=='F'){ scraps.forEach(({m})=>m.visible=false); }
  else scraps.forEach(({m,t0})=>{
    const u=P(t,t0-0.9,t0-0.62);
    m.visible=u>0;
    m.scale.setScalar(u>0?0.55+0.45*eob(u):0);
  });

  if(SH==='F'){
    const u=P(t,0.95,1.2);
    bubble.visible=u>0;
    const sc=0.7+0.3*eob(u);
    bubble.scale.setScalar(u>0?sc:0.001);
    bubble.position.y=-0.055+0.02*(1-u);
  }
  renderer.render(scene,camera);
};

window.__label=label; window.__camera=camera;
window.DURATION=CFG.dur;
window.__ready=(async()=>{ window.renderFrame(0); })();
if(!/render=1/.test(location.search)){
  const t0=performance.now();
  (function loop(){ window.renderFrame(((performance.now()-t0)/1000)%CFG.dur); requestAnimationFrame(loop); })();
}
