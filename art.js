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
 if(z>=1){
  beam(81,136,33,44)
  for(let i=0;i<z+1;i++)rect(85+i*4,141,3,20,pigment(i))
  tape(85,166,25)
 }
 if(z>=2){
  beam(100,123,88,11);beam(92,123,12,13)
  for(let i=0;i<z;i++)rect(107+i*15,126,9,4,i===Math.floor(t*3)%z?aqua:edge)
 }
 if(z>=3){
  beam(142,141,38,39);disk(161,159,14,ink);disk(161,159,10,shadowTint(z))
  for(let i=0;i<4;i++)rect(159+8*Math.cos(i*1.57+t),157+8*Math.sin(i*1.57+t),4,4,gold)
 }
 for(let i=0;i<15;i++){rect(i*21,154,2,22,ink);rect(i*21,154,3,1,gold)}
 rect(0,157,320,2,ink)
 rect(0,196,320,8,edge);rect(0,199,320,9,steel)
 for(let i=0;i<320;i+=23)rect(i,198,2,10,ink)
 for(let i=0;i<80;i++)rect(rand(i)*293,210+rand(i+11)*54,i%9+1,1,steel)
 if(z)rect(0,30,320,165,shadowTint(z)+'30')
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
 combatText(type,e,d)
 if(type==='tank')particles.push({x:e.x,y:e.y,wave:true,color:gold,life:.26,tank:true})
 if(type==='bounce')particles.push({x:e.x,y:e.y,d:{x:d.x,y:d.y},color:'#b8ff66',life:.22})
 const color=type==='hurt'?'#ff6177':type==='boom'?pigment(e.kind):type==='break'?gold:type==='kill'?pigment(e.id):aqua
 if(type==='express')particles.push({x:e.x,y:e.y,a:-Math.PI/2,v:65,color:aqua,life:.33,express:true})
 if(type==='arc')particles.push({x:e.x,y:e.y,d:{x:d.x,y:d.y},color,life:.14})
 if(type==='boom')particles.push({x:e.x,y:e.y,wave:true,color,life:.26})
 const count=type==='break'?13:type==='kill'?7:type==='burst'?24:type==='hurt'?9:0
 for(let i=0;i<count;i++)particles.push({x:e.x,y:e.y,color,a:Math.random()*TAU,v:30+Math.random()*60,life:.15+Math.random()*.22})
}
function floor(z,t){
 const shade=shadowTint(z)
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
  for(let x=0;x<480;x+=30)rect(x,y,16,2,pigment(z))
 }
 for(let i=0;i<24;i++)rect(rand(i)*480,242-(rand(i+3)*200+t*9)%209,1,2,shade)
 ctx.fillStyle=shade+'28';ctx.textAlign='center';ctx.font='bold 70px monospace';ctx.fillText('0'+(z+1),240,163)
}
function field(g,t,dt){
 const r=g.r
 floor(r.z,t);terrain(r.z);districtArt(r.z,t);
 for(const tank of r.tanks)tankArt(tank,t)
 stations(r,t);warningArt(r)
 ring(r.x,r.y,g.stat(4),r.cargo.length<capacity(g)?'#60ffdc55':'#ffbf4255')
 for(const d of r.drops)crate(d,t)
 for(const e of r.enemies){
  const k=e.boss?2.85:1.13,f=Math.sin(t*10+e.phase)
  rect(e.x-e.size,e.y+5,e.size*2,4,'#10112499')
  if(e.boss)ring(e.x,e.y,e.size+2,'#ff7585')
  if(e.flash>0)ctx.filter='brightness(240%)'
  sprite(1+e.id,e.x,e.y+f,k,e.x>r.x,Math.round(1.5*f));ctx.filter='none'
  if(e.boss)bossArt(e,t)
  if(e.armor){
   rect(e.x-7,e.y-10,15,3,ink);rect(e.x-6,e.y-10,13,2,gold)
   rect(e.x-2,e.y-9,5,3,gold)
  }
  if(!e.boss&&e.hp<e.max){
   rect(e.x-7,e.y+9,15,2,ink);rect(e.x-7,e.y+9,Math.ceil(15*e.hp/e.max),1,pigment(e.id))
  }
  if(e.slow>0)ring(e.x,e.y,9,aqua)
 }
 if(r.lock&&r.lock.cd<=0){
  const {x,y}=r.lock
  ring(x,y,16,gold);ring(x,y,73,'#ffdc8199')
  line(r.x,r.y,x,y,'#ffdf8888')
 }
 for(const b of r.shots){
  const c=b.fuse?'#65ffda':b.kind<0?(r.burst>0?gold:'#ffda82'):pigment(b.kind)
  line(b.x,b.y,b.x-Math.cos(b.a)*13,b.y-Math.sin(b.a)*13,c+'55',b.kind<0?3:7)
  line(b.x,b.y,b.x-Math.cos(b.a)*7,b.y-Math.sin(b.a)*7,c,b.kind<0?2:5)
  rect(b.x-1,b.y-1,3,3,'white')
 }
 for(let i=0;i<g.stat(10);i++){
  const p=g.drone(i);rect(p.x-4,p.y-3,9,6,steel);rect(p.x-3,p.y-1,7,2,aqua)
 }
 if(r.hurt>0)ring(r.x,r.y,14,r.hitTime>0?'#ff7291':aqua)
 sprite(0,r.x,r.y,1.25,Math.cos(r.aim)<0,Math.round(Math.sin(t*10)))
 weaponArt(g,t)
 for(const h of r.hazards){disk(h.x,h.y,4,'#f3416b');disk(h.x,h.y,2,'#ffefbf')}
 for(let i=particles.length-1;i>=0;i--){
  const p=particles[i];p.life-=dt
  if(p.life<=0){particles.splice(i,1);continue}
  if(g.s.calm)continue
  if(p.label){
   p.y-=dt*23
   ctx.font='bold 9px sans-serif';ctx.textAlign='center'
   const top=Math.max(41,Math.round(p.y))
   ctx.fillStyle=ink;ctx.fillText(p.label,p.x+1,top+1)
   ctx.fillStyle=p.color;ctx.fillText(p.label,p.x,top)
  }
  else if(p.express){
   move(p,p.a,p.v*dt);rect(p.x-3,p.y,7,2,aqua);rect(p.x-1,p.y-3,3,7,aqua)
  }
  else if(p.d){
   const x=(p.x+p.d.x)/2+5,y=(p.y+p.d.y)/2-6
   line(p.x,p.y,x,y,p.color,2);line(x,y,p.d.x,p.d.y,p.color,2)
  }
  else if(p.wave)ring(p.x,p.y,Math.round((.27-p.life)*(p.tank?276:176)),p.color)
  else{move(p,p.a,p.v*dt);rect(p.x,p.y,2,2,p.color)}
 }
 if(r.hitTime>0&&!g.s.calm)rect(0,0,480,270,'#f3485728')
}
function warningArt(r){
 for(const w of r.warnings){
  const c=w.fired?'#ffdf92':'#ff587d'
  if(w.strip){
   const x=w.vertical?w.x-w.radius:0,y=w.vertical?30:w.y-w.radius
   rect(x,y,w.vertical?34:480,w.vertical?213:34,c+'55')
   for(const j of [0,33]){
    if(w.vertical)rect(x+j,y,1,213,c)
    else rect(x,y+j,480,1,c)
   }
  }else{
   disk(w.x,w.y,w.radius,c+'36');ring(w.x,w.y,w.radius,c)
   ring(w.x,w.y,w.radius*(1-clamp(w.delay/1.75,0,1)),c)
  }
 }
}
// 场地装饰保留低对比度，红色留给敌方攻击和危险预警。
function districtArt(z,t){
 const shade=shadowTint(z)
 for(const x of [0,465]){
  for(let y=35;y<244;y+=28){
   rect(x,y,15,26,'#191932');rect(x+3,y,8,24,shade+'55')
   rect(x+4,y+3,6,2,pigment(z)+'aa')
  }
 }
 for(const x of [54,367]){
  for(const y of [60,183]){
   if(z===0){
    rect(x,y,55,27,'#152437');rect(x+2,y+2,51,23,'#1d3740')
    for(let i=0;i<10;i++)rect(x+4+i*5,y+2,2,23,'#2b4150')
    for(let i=0;i<4;i++)ring(x+8+i*12,y+11+Math.sin(i+t)*5,2,'#366359')
   }
   if(z===1){
    for(let i=0;i<5;i++){
     const h=12+Math.round(rand(x+i)*18)
     for(let j=0;j<h;j++){
      const w=Math.min(j,6,h+2-j)
      rect(x+10*i-w,y+26-h+j,w,1,'#45355f')
      rect(x+10*i,y+26-h+j,w,1,'#312853')
     }
    }
   }
   if(z===3||z===4){
    for(let i=0;i<4;i++){
     const color=z===3?'#9d463e80':'#2a778680'
     rect(x+10*i,y,7,27,'#151b2c')
     rect(x+10*i+1,y+5+Math.sin(t*3+i)*4,5,16,color)
    }
   }
  }
 }
 if(z===2)for(const y of [65,180]){
  for(let i=0;i<480;i+=14)rect(i,y-4,6,36,'#363146')
  for(const j of [0,23]){
   rect(0,y+j,480,5,'#19182c');rect(0,y+j,480,2,'#46526b')
  }
 }
 if(z===4||z===5)for(let i=0;i<3;i++){
  const rad=52+i*30
  ring(240,135,rad,shade+'66')
  for(let j=0;j<8;j++){
   const a=j*TAU/8+t*(i%2?-.22:.15)
   rect(238+rad*Math.cos(a),133+rad*Math.sin(a),5,5,shade+'99')
  }
 }
}
function bossArt(e,t){
 const x=e.x,y=e.y,c=pigment(e.id)
 if(e.id===0){
  rect(x-11,y-23,22,5,gold)
  for(let i=-1;i<2;i++)rect(x-10+8*i+8,y-28,4,6,gold)
  rect(x-2,y-23,4,4,'#ff5570')
 }
 if(e.id===1||e.id===5){
  for(let j=0;j<5;j++){
   const a=t*1.6+j*TAU/5
   const dx=x+Math.cos(a)*28,dy=y+Math.sin(a)*26
   disk(dx,dy,4,ink);disk(dx,dy,3,c);rect(dx-1,dy-1,2,2,'white')
  }
 }
 if(e.id===2||e.id===4){
  for(const sign of [-1,1]){
   const dx=x+sign*21
   beam(dx-6,y-15,13,27)
   for(let j=0;j<3;j++)rect(dx-3,y-11+7*j,7,4,c)
  }
 }
 if(e.id===3){
  for(let i=-2;i<=2;i++){
   const h=8+Math.round(Math.sin(t*8+i)*5)
   rect(x+6*i-2,y-13-h,4,h,'#ff6b32')
   rect(x+6*i-2,y-13-h,4,3,gold)
  }
 }
 if(e.rage)ring(x,y,26+Math.sin(t*6)*2,'#ff476d')
}
function stations(r,t){
 for(const [i,p] of r.pads.entries()){
  const {x,y}=p,c=i?'#ffbf4b':aqua
  disk(x,y,23,i?'#70422288':'#0d836577')
  ring(x,y,23,c)
  for(let j=0;j<8;j++){
   const a=j*TAU/8+t*.7
   rect(x+25*Math.cos(a)-1,y+25*Math.sin(a)-1,3,3,c)
  }
  beam(x-11,y-10,23,20)
  if(i){
   for(let k=-1;k<=1;k++){
    rect(x+k*6-2,y-4,4,9,c);rect(x+k*6-1,y-6,2,2,'#fff3a3')
   }
  }else{
   rect(x-6,y+3,13,2,c);rect(x-1,y-7,3,8,c)
   for(let j=0;j<5;j++)rect(x-4+j,y-3+j,9-j*2,1,c)
  }
  rect(x-27,y+19,54,13,ink)
  ctx.textAlign='center';ctx.font='bold 9px sans-serif';ctx.fillStyle=c
  ctx.fillText((i?'武装 ':'卸货 ')+Math.ceil(r.until-r.elapsed)+'s',x,y+29)
  if(p.hold)rect(x-26,y+32,Math.ceil(p.hold/.38*52),2,c)
 }
 if(r.wave>0)ring(r.x,r.y,69*(1-r.wave/.28),aqua)
 if(r.magnet>0||r.route===0)ring(r.x,r.y,13+Math.sin(t*5)*2,aqua)
}

// 不把首领生命和颜色的下标散落在绘图函数中。
function pigment(id){return zones[id][5]}
function shadowTint(id){return zones[id][6]}
function terrain(z){
 const accent=pigment(z),shade=shadowTint(z)
 const dark=['#122e35','#261d41','#1d2c40','#3a232e','#112e40','#321d39'][z]
 rect(0,31,480,213,dark+'80')
 for(const y of [33,230]){
  rect(0,y,480,13,ink)
  rect(0,y+2,480,9,shade+'77')
  for(let x=0;x<480;x+=32){
   beam(x,y,6,13)
   rect(x+7,y+3,22,2,accent+'70')
   for(let i=0;i<4;i++)rect(x+10+i*5,y+7,3,3,ink)
   if(!z)for(let j=0;j<6;j++){
    const h=Math.floor(rand(x+y+j)*10)
    rect(x+6+j*4,y+9,4,h,'#275245')
    rect(x+6+j*4,y+9,3,2,'#639257')
   }
  }
 }
 for(let i=0;i<20;i++){
  const x=20+Math.round(rand(i+7)*432),y=49+Math.floor(rand(i+40)*173)
  if(!z){
   for(let j=0;j<5;j++){
    rect(x+j*3,y-j%3,2,2+j%3,'#426253')
    rect(x+j*3,y-j%3,1,1,'#709960')
   }
  }else{
   rect(x,y,8,1,shade+'99');rect(x-2,y+2,4,1,shade+'88')
  }
 }
}
function tankArt(tank,t){
 const {x,y,cd}=tank
 disk(x,y+6,10,'#111323');rect(x-10,y+4,21,7,ink)
 if(cd>0){rect(x-8,y+6,Math.ceil(17*(1-cd/14)),2,edge);return}
 const c=pigment(tank.kind)
 disk(x,y,14,c+'1c')
 beam(x-8,y-10,17,21);rect(x-5,y-12,11,3,ink)
 rect(x-5,y-8,11,13,c);rect(x-4,y-7,2,11,'#fffac9')
 rect(x-7,y-3,15,6,ink);rect(x-6,y-2,13,4,'#984324')
 for(let i=0;i<3;i++)for(let j=0;j<4;j++)rect(x-4+i*5-j,y-2+j,2,1,gold)
 rect(x-4,y+6,9,2,aqua)
 const top=y-17+Math.round(Math.sin(t*5))
 for(let i=0;i<3;i++)rect(x-3+i,top+i,7-i*2,1,gold)
}
function crate(d,t){
 const x=d.x,y=d.y+Math.round(Math.sin(d.x+t*4)),c=pigment(d.id)
 if(d.units===3){ring(x,y,7,gold);rect(x-5,y-7,3,3,gold)}
 rect(x-4,y-4,9,9,ink);rect(x-3,y-3,7,7,c)
 rect(x-3,y+2,7,2,shadowTint(d.id));rect(x-2,y-2,3,2,'#fffdd7')
 rect(x+1,y-3,1,7,ink+'88')
}
function weaponArt(g,t){
 const r=g.r,x=r.x,y=r.y
 const flash=r.gun>1/(g.stat(1)*(r.burst>0?2:1))-.048
 const color=r.burst>0?gold:g.s.lv[0]>=3?'#b8a1ff':aqua
 const len=15+Math.min(6,g.s.lv[0])-(flash?2:0)
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(r.aim)
 rect(3,-4,len-1,9,ink);rect(5,-3,len-3,6,steel)
 rect(6,-3,len-4,2,color);rect(len,-4,4,8,ink);rect(len+1,-3,2,6,color)
 for(let i=0;i<Math.min(g.s.lv[0],4);i++)rect(6+i*3,0,2,3,gold)
 if(flash&&!g.s.calm){
  rect(len+4,-3,4,6,gold);rect(len+4,-1,9,2,'white')
 }
 ctx.restore()
 if(r.burst>0){
  for(let i=0;i<3;i++){
   const a=t*5+i*TAU/3
   rect(x+17*Math.cos(a)-1,y+17*Math.sin(a)-1,3,3,gold)
  }
 }
 for(const b of r.tool.discs){
  disk(b.x,b.y,6,ink);ring(b.x,b.y,6,'#eb98ff')
  for(let j=0;j<6;j++)rect(b.x-1+7*Math.cos(j*TAU/6+t*12),b.y-1+7*Math.sin(j*TAU/6+t*12),3,3,'#ffd4ff')
  disk(b.x,b.y,3,'#cb6cef')
 }
}
function combatText(type,e,n){
 if(type==='hit'&&e.floatUntil>clock)return
 if(type==='hit')e.floatUntil=clock+.32
 const label=type==='break'?'破甲 ×3':type==='tank'?'引爆':type==='burst'?'超载！':type==='hit'?Math.round(n*(e.armor?.22:1)):''
 if(!label)return
 particles.push({label,x:e.x,y:e.y-10,life:type==='hit'?.42:.72,color:type==='hit'?'#fff4d0':gold})
}
