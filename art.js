const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
ctx.imageSmoothingEnabled=false
const sheet=new Image()
sheet.src='art/crew.png'
const ink='#17152b',steel='#474968',edge='#797c98',gold='#ffd261',aqua='#69ffde'
const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function disk(x,y,r,c){
 for(let i=-r;i<=r;i++){const w=Math.round(Math.sqrt(r*r-i*i));rect(x-w,y+i,2*w+1,1,c)}
}
function line(x,y,X,Y,c,width=1){
 ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
}
function ring(x,y,r,c){
 ctx.strokeStyle=c;ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.stroke()
}
function sprite(id,x,y,k=1,flip=false,squash=0){
 if(!sheet.naturalWidth)return
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(flip?-1:1,1)
 const h=18*k-squash
 ctx.drawImage(sheet,id%4*17,Math.floor(id/4)*18,17,18,-Math.round(8*k),9*k-h,Math.round(17*k),h)
 ctx.restore()
}
function rand(i){const n=Math.sin(i*53.78+7)*19321;return n-Math.floor(n)}
function beam(x,y,w,h){
 rect(x,y,w,h,ink);rect(x+2,y+2,w-4,h-5,steel);rect(x+2,y+2,w-4,2,edge)
}
function tape(x,y,w){
 rect(x,y,w,6,ink)
 for(let j=0;j<6;j++)for(let i=0;i<w-8;i+=10)rect(x+i+5-j,y+j,5,1,gold)
}
function sky(t,z){
 const g=ctx.createLinearGradient(0,28,0,159)
 ;['#382853','#86518a','#ee817a','#ffb066','#ffde89'].forEach((c,i)=>g.addColorStop(i/4,c))
 ctx.fillStyle=g;ctx.fillRect(0,0,480,270)
 disk(197,91,31,'#ffab71');disk(197,91,26,'#ffe9a0')
 for(let i=0;i<44;i++){
  const x=(rand(i)*372+t*(1+i%3))%372-60,y=42+Math.floor(rand(i+110)*84)
  rect(x,y,9+Math.floor(rand(i+72)*46),1+i%3,y<79?'#ae669088':'#ffb681aa')
 }
 for(let j=0;j<2;j++)for(let i=0;i<26;i++){
  const x=i*14-5,y=147+j*21-Math.floor(rand(i+80*j)*38),c=j?'#433455':'#9b5370'
  rect(x,y,16,75,c);rect(x+4,y-6,7,6,c);rect(x+6,y-12,1,8,c)
  for(let k=0;k<4;k++)rect(x+2+k*3,y+3,1,4,rand(i+k)>.5?'#ffbe70':c)
 }
 for(const x of [11,133,257,274]){
  const h=x===133?107:85
  for(let i=0;i<7;i++)disk(x+4+i*3,h-5-i*5+Math.round(2*Math.sin(i+t)),3+i,'#49325390')
  rect(x,h,10,80,'#322846');rect(x-2,h,14,4,ink)
  for(let i=1;i<5;i++)rect(x,h+i*9,10,3,'#be5763')
 }
 for(let i=0;i<307;i++){
  rect(i,89+Math.sin(i/43)*15,1,1,ink)
  if(i%17===0)rect(i,90+Math.sin(i/43)*15,2,3,gold)
 }
 rect(0,175,480,95,ink)
 for(let i=0;i<15;i++){rect(i*21,154,2,22,ink);rect(i*21,154,3,1,gold)}
 rect(0,157,320,2,ink)
 rect(0,196,320,8,edge);rect(0,199,320,9,steel)
 for(let i=0;i<320;i+=23)rect(i,198,2,10,ink)
 for(let i=0;i<80;i++)rect(rand(i)*293,210+rand(i+11)*54,i%9+1,1,steel)
 if(z)rect(0,30,320,165,zones[z][5]+'30')
}
function machine(t,z,busy){
 // 进料口、飞轮和传送带共用时间轴，运行时同步加速。
 beam(188,116,78,76);beam(198,106,57,12);tape(202,109,49)
 for(let i=0;i<3;i++){
  beam(203+i*17,92,12,16);rect(206+i*17,95,6,10,i===Math.floor(t*3)%3?gold:'#ab5559')
 }
 beam(247,132,28,62);beam(255,166,26,29)
 rect(194,123,49,64,'#c7573d');rect(195,123,47,5,gold)
 rect(195,128,47,10,'#fb953a');rect(199,131,9,3,ink);rect(228,131,9,3,ink)
 beam(184,142,58,49);rect(189,146,48,39,ink)
 for(let i=0;i<7;i++){
  const d=Math.round(3*Math.sin(t*5+i))
  rect(191+i*6,147,4,7+d,edge);rect(191+i*6,177+d,4,6-d,edge)
 }
 rect(193,158,40,14,'#274354')
 for(let i=0;i<6;i++)rect(196+i*6,160,3,10,busy?aqua:'#31abac')
 disk(260,151,11,ink);disk(260,151,9,edge);disk(260,151,7,steel)
 for(let i=0;i<4;i++)rect(259+5*Math.sin(t+i*1.57),150+5*Math.cos(t+i*1.57),3,3,ink)
 for(let i=0;i<3;i++)rect(260,171+i*5,15,2,ink)
 beam(-4,181,228,16)
 for(let x=1;x<220;x+=12){disk(x,189,4,ink);disk(x,189,2,edge)}
 for(let i=0;i<22;i++)rect(i*10+t*15%10,182,8,2,'#b4b3c5')
 for(let i=0;i<4;i++){
  const x=(i*57+t*15)%228-14
  sprite(1+(z+i)%(z+1),x,170,1.25,false,Math.round(Math.sin(t*4+i)))
  rect(x-12,172,25,9,'#9f4738');rect(x-12,172,25,2,gold)
  for(let j=0;j<3;j++)rect(x-10+j*8,175,5,4,'#f39637')
 }
 sprite(0,61,182,2,false,Math.floor(Math.sin(t*3)*1.2))
 beam(65,177,28,12);rect(68,180,21,3,aqua);tape(38,201,58)
}
const particles=[]
function effect(type,e,d){
 const color=type==='hurt'?'#ff6177':type==='boom'?zones[e.kind][4]:type==='kill'?zones[e.id][4]:aqua
 if(type==='arc')particles.push({x:e.x,y:e.y,d:{x:d.x,y:d.y},color,life:.14})
 if(type==='boom')particles.push({x:e.x,y:e.y,wave:true,color,life:.26})
 const count=type==='kill'?7:type==='burst'?24:type==='hurt'?9:0
 for(let i=0;i<count;i++)particles.push({x:e.x,y:e.y,color,a:Math.random()*TAU,v:30+Math.random()*60,life:.15+Math.random()*.22})
}
function floor(z,t){
 const shade=zones[z][5]
 rect(0,0,480,270,'#191b30')
 for(let i=0;i<240;i++){
  const x=i%20*24,y=Math.floor(i/20)*24
  rect(x,y,23,23,rand(i)>.5?'#26283e':'#24263a')
  rect(x+2,y+2,1,1,'#434563')
  if(rand(i+47)>.8)rect(x+7,y+10,7,1,ink)
  if(i%13===0)rect(x+5,y+2,6,2,shade+'66')
 }
 for(const y of [29,243]){
  rect(0,y,480,4,shade)
  for(let x=0;x<480;x+=30)rect(x,y,16,2,zones[z][4])
 }
 for(let i=0;i<24;i++)rect(rand(i)*480,242-(rand(i+3)*200+t*9)%209,1,2,shade)
 ctx.fillStyle=shade+'28';ctx.textAlign='center';ctx.font='bold 70px monospace';ctx.fillText('0'+(z+1),240,163)
}
function field(g,t,dt){
 const r=g.r
 floor(r.z,t)
 ring(r.x,r.y,g.stat(4),r.cargo.length<g.stat(5)?'#60ffdc55':'#ffbf4255')
 for(const d of r.drops){
  rect(d.x-3,d.y-3,7,7,ink);rect(d.x-2,d.y-2,5,5,zones[d.id][4]);rect(d.x-1,d.y-1,2,2,'white')
 }
 for(const e of r.enemies){
  const k=e.boss?2.7:1,f=Math.sin(t*10+e.phase)
  rect(e.x-e.size,e.y+5,e.size*2,4,'#10112499')
  if(e.boss)ring(e.x,e.y,e.size+2,'#ff7585')
  if(e.flash>0)ctx.filter='brightness(240%)'
  sprite(1+e.id,e.x,e.y+f,k,e.x>r.x,Math.round(1.5*f));ctx.filter='none'
  if(e.slow>0)ring(e.x,e.y,9,aqua)
 }
 for(const b of r.shots){
  const c=b.kind<0?gold:zones[b.kind][4]
  line(b.x,b.y,b.x-Math.cos(b.a)*7,b.y-Math.sin(b.a)*7,c,b.kind<0?2:5)
  rect(b.x-1,b.y-1,3,3,'white')
 }
 for(let i=0;i<g.stat(10);i++){
  const p=g.drone(i);rect(p.x-4,p.y-3,9,6,steel);rect(p.x-3,p.y-1,7,2,aqua)
 }
 if(r.hurt<=0||Math.sin(t*32)>0)sprite(0,r.x,r.y,1.25,Math.cos(r.aim)<0,Math.round(Math.sin(t*10)))
 const p={x:r.x,y:r.y};move(p,r.aim,15)
 line(r.x,r.y+3,p.x,p.y,ink,6);line(r.x,r.y+2,p.x,p.y,aqua,2)
 for(const h of r.hazards){disk(h.x,h.y,4,'#f3416b');disk(h.x,h.y,2,'#ffefbf')}
 for(let i=particles.length-1;i>=0;i--){
  const p=particles[i];p.life-=dt
  if(p.life<=0){particles.splice(i,1);continue}
  if(g.s.calm)continue
  if(p.d)line(p.x,p.y,p.d.x,p.d.y,aqua,2)
  else if(p.wave)ring(p.x,p.y,Math.round((.27-p.life)*176),p.color)
  else{move(p,p.a,p.v*dt);rect(p.x,p.y,2,2,p.color)}
 }
 if(r.hurt>1&&!g.s.calm)rect(0,0,480,270,'#f3485728')
}
