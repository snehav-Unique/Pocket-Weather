// Orthographic globe. Longitude and light are cached per pixel.
const canvas=document.querySelector('#planet'), ctx=canvas.getContext('2d');
const map=document.createElement('canvas'); map.width=1440;map.height=720;
const g=map.getContext('2d');
let seed=22;
const rand=()=>((seed=seed*16807%2147483647)/2147483647);
g.scale(4,4);g.translate(180,90);
g.fillStyle='#165cce';g.fillRect(-180,-90,360,180);
const coasts=[
'-168,67 -152,71 -126,69 -112,74 -94,70 -81,63 -94,58 -83,51 -77,55 -78,62 -62,57 -53,49 -67,47 -75,40 -81,31 -80,25 -84,28 -90,30 -97,26 -94,18 -87,21 -89,16 -80,9 -77,8 -83,8 -92,14 -105,20 -114,29 -108,23 -117,32 -124,41 -125,49 -133,56 -151,61 -164,55 -155,61 -166,62',
'-81,9 -72,12 -61,10 -50,2 -35,-6 -40,-20 -48,-26 -53,-34 -62,-40 -67,-54 -74,-51 -75,-37 -71,-20 -81,-6',
'-73,78 -46,84 -17,79 -25,68 -44,60 -54,66 -55,74',
'-17,15 -12,27 -5,36 10,37 20,33 32,31 36,22 44,11 51,12 46,3 41,-2 40,-15 35,-20 31,-30 20,-35 13,-27 11,-15 13,-5 9,3 1,6 -10,5',
'-9,36 -10,43 -1,44 -5,48 7,54 14,55 9,60 21,70 31,71 27,61 39,65 52,69 67,66 86,75 111,73 125,71 140,72 151,68 172,66 180,62 163,58 157,50 151,58 138,55 141,47 130,42 128,35 122,39 119,34 122,29 113,22 107,20 109,12 105,9 100,15 103,2 98,6 94,17 89,22 83,18 77,8 73,15 68,24 60,25 55,27 50,30 56,23 50,16 43,13 36,28 32,35 26,38 23,35 16,43 17,39 12,42 8,44 2,42 0,37',
'113,-22 120,-18 130,-12 137,-16 143,-10 146,-19 153,-27 149,-37 140,-38 132,-32 116,-35',
'47,-14 50,-17 45,-26 43,-22','130,32 139,38 143,44 142,35 134,32',
'-7,50 -5,59 1,52','-11,51 -9,56 -6,54 -7,51','-25,64 -20,67 -13,65',
'95,6 105,-4 114,-8 106,-7','109,6 118,7 119,-4 110,-3','120,17 126,9 124,6','130,-2 144,-4 151,-10 136,-7','166,-46 177,-37 174,-42','79,9 82,7 81,5'];
const land=new Path2D();
for(const poly of coasts){
 poly.split(' ').forEach((s,i)=>{const [x,y]=s.split(',').map(Number);if(i)land.lineTo(x,-y);else land.moveTo(x,-y)});land.closePath();
}
g.lineJoin='round';g.strokeStyle='#2caddc';g.lineWidth=6;g.stroke(land);g.strokeStyle='#77f1e5';g.lineWidth=2.4;g.stroke(land);
g.fillStyle='#47ce98';g.fill(land);
g.save();g.clip(land);
for(let i=0;i<1200;i++){
 const x=rand()*360-180,y=rand()*180-90;
 g.fillStyle=(x>-16&&x<60&&y>-32&&y< -14 || x>113&&y>20)?'#ffd778':y< -64?'#edffff':rand()<.5?'#9ce47e':'#23b991';
 g.globalAlpha=.65;g.beginPath();g.ellipse(x,y,rand()*11,rand()*6,0,0,7);g.fill()
}
g.restore();
for(let i=0;i<700;i++){
 g.fillStyle='#ffffff20';g.fillRect(rand()*360-180,rand()*160-80,rand()*4,.35)
}
g.fillStyle='#ebfaff';g.fillRect(-180,73,360,17);
for(let i=0;i<44;i++){
 let x=rand()*360-180,y=rand()*150-75;
 for(let j=0;j<6;j++){
 g.fillStyle='#ffffffce';g.beginPath();g.ellipse(x+j*2,y+Math.sin(j)*1.3,rand()*5+1,rand()*2+.5,-.18,0,7);g.fill()
 }}
const src=g.getImageData(0,0,1440,720).data;
const size=480,rad=size/2;
canvas.width=canvas.height=size;
const frame=ctx.createImageData(size,size),out=frame.data;
const base=new Int32Array(size*size),light=new Float32Array(base.length),rim=new Float32Array(base.length);
for(let i=0;i<base.length;i++){
 const x=(i%size-rad+.5)/rad,y=(rad-Math.floor(i/size)-.5)/rad,z=Math.sqrt(1-x*x-y*y);
 if(!Number.isFinite(z))continue;
 const lon=Math.atan2(x,z*.94-y*.341),lat=Math.asin(y*.94+z*.341);
 base[i]=Math.floor(360-lat*720/Math.PI)*1440+Math.floor(720+lon*720/Math.PI);
 light[i]=.57+.51*Math.max(0,-.46*x+.48*y+.75*z);rim[i]=Math.pow(1-z,3);
 out[i*4+3]=255;
}
let angle=220,drag=null,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let stars=0;
function growWorld(count){
 stars=count;
 draw();
}
// Project landmarks along with the moving texture. Hide the far hemisphere.
function landscape(shift){
 const time=lastFrame/1000;
 function mark(lon,lat,render){
  const a=(lon-shift/4)*Math.PI/180,b=lat*Math.PI/180;
  const x=Math.sin(a)*Math.cos(b),z=Math.cos(a)*Math.cos(b);
  const depth=.94*z+.341*Math.sin(b);
  if(depth<.16)return;
  ctx.save();ctx.translate(rad*(1+x),rad*(1-.94*Math.sin(b)+.341*z));
  ctx.scale(depth**.55,depth**.55);ctx.strokeStyle='#103153';ctx.lineWidth=3;
  render();ctx.restore();
 }
 function oval(x,y,w,h,color){
  ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.stroke()
 }
 ctx.save();ctx.beginPath();ctx.arc(rad,rad,rad,0,Math.PI*2);ctx.clip();
 const sites=[[76,22],[19,2],[-62,-7],[-104,47],[136,-24],[108,50]];
 for(let n=0;n<sites.length;n++){
  const [lon,lat]=sites[n];
  mark(lon,lat,()=>{
   for(let j=0;j<Math.min(3,stars);j++){
    const x=[0,-18,18][j],y=j?5:0;
    ctx.fillStyle='#804332';ctx.fillRect(x-3,y-20,6,24);
    oval(x,y-26,13,18,j?'#96ee57':'#35d890')
   }
  });
  if(stars>=3)mark(lon+12,lat+12,()=>{
   for(let j=0;j<3;j++){
    const x=j*14-22,h=[25,39,19][j];
    ctx.fillStyle=['#ff9978','#fff6d0','#99edff'][j];
    ctx.fillRect(x,-h,14,h);ctx.strokeRect(x,-h,14,h);
    ctx.fillStyle='#123c73';for(let y=6;y<h-2;y+=9)ctx.fillRect(x+5,-y,5,4)
   }
  })
 }
 ctx.restore();
 // Pip's butterfly stays visible as the globe turns.
 const count=Math.min(6,1+Math.floor(stars/4));
 for(let i=0;i<count;i++){
  const phase=time*.83+i*6.28/count;
  ctx.save();ctx.translate(240+122*Math.sin(phase),131+44*Math.cos(phase*2)+8*Math.sin(time*3));
  ctx.rotate(.32*Math.cos(phase));ctx.scale(.55+.45*Math.abs(Math.cos(time*5)),1);
  ctx.strokeStyle='#142957';ctx.lineWidth=3;
  for(const d of [-1,1]){
   ctx.save();ctx.scale(d,1);ctx.rotate(-.5);
   oval(16,-6,14,19,i%2?'#ff92c3':'#ffb338');oval(7,12,11,10,'#ffe681');
   ctx.restore()
  }
  oval(0,0,3,15,'#132949');ctx.restore()
 }
}
let lastFrame=0;
function draw(){
 const shift=(Math.round(angle)%1440+1440)%1440;
 for(let i=0;i<base.length;i++){
 const j=i*4;if(!out[j+3])continue;
 let k=base[i]+shift;if(k>=1440*(1+Math.floor(base[i]/1440)))k-=1440;k*=4;
 const b=light[i],r=rim[i];
 out[j]=src[k]*b+115*r;out[j+1]=src[k+1]*b+172*r+(stars>=2 && src[k+2]>src[k+1]?48:0);out[j+2]=src[k+2]*b+52+90*r;
 }
 ctx.putImageData(frame,0,0);if(stars)landscape(shift)
}
draw();
canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(drag!==null){angle-=(e.clientX-drag)*1.6;drag=e.clientX;draw()}};
canvas.onlostpointercapture=()=>drag=null;
canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();angle+=e.key==='ArrowLeft'?65:-65;draw()}};
let last=0;
function tick(ms){if(playing&&drag===null&&ms-last>45){lastFrame=ms;angle+=Math.min(2,(ms-last)*.018);draw();last=ms}requestAnimationFrame(tick)}
requestAnimationFrame(tick);
function syncMotion(){
 const b=document.querySelector('#pause');document.body.classList.toggle('stop',!playing);
 b.textContent=playing?'II':'\u25b6';b.title=playing?'Pause motion':'Resume motion';b.setAttribute('aria-label',b.title)
}
document.querySelector('#pause').onclick=()=>{playing=!playing;syncMotion()};syncMotion();