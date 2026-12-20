const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
ctx.imageSmoothingEnabled=false
const sheet=new Image()
sheet.src='art/crew14.png'
ctx.scale(2,2)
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
 // Sunset ridges behind the foundry and a migrating flock.
 for(let j=0;j<2;j++)for(let i=0;i<480;i+=3){
  const y=100+16*j+10*Math.sin(i*.044+j)+6*Math.sin(i*.09)+rand(i+j)*3
  rect(i,y,3,76,j?'#b85c71':'#d97579')
  rect(i,y,3,2,j?'#d97977':'#f5957a')
 }
 for(let i=0;i<7;i++){
  const x=(t*8+152)%404-44+i*6,y=65+Math.abs(i-3)*2+Math.sin(t+i)
  const wing=Math.round(Math.sin(t*5+i))
  rect(x,y,2,1,ink);rect(x-1,y+wing,1,1,ink);rect(x+2,y+wing,1,1,ink)
 }
 for(let j=0;j<2;j++)for(let i=0;i<35;i++){
  const x=i*14-5,y=147+j*21-Math.floor(rand(i+80*j)*38),c=j?'#433455':'#9b5370'
  rect(x,y,16,75,c);rect(x+4,y-6,7,6,c);rect(x+6,y-12,1,8,c)
  for(let k=0;k<12;k++)if(rand(i*11+k)>.54)rect(x+2+k%4*3,y+3+Math.floor(k/4)*7,1,3,k%3?'#ffbe70':'#ee8676')
  if(i%4===0)rect(x+6,y-13,1,2,Math.sin(t*2+i)>.25?'#ffd395':'#ce5163')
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
const particles=[]
function effect(type,e,d){
 combatText(type,e,d)
 if(type==='bounce')particles.push({x:e.x,y:e.y,d:{x:d.x,y:d.y},color:'#b8ff66',life:.22})
 const color=type==='hurt'?'#ff6177':type==='boom'?pigment(e.kind):type==='break'?gold:type==='kill'?pigment(e.id):aqua
 if(type==='express')particles.push({x:e.x,y:e.y,a:-Math.PI/2,v:65,color:aqua,life:.33,express:true})
 if(type==='arc')particles.push({x:e.x,y:e.y,d:{x:d.x,y:d.y},color,life:.14})
 if(type==='burst')for(let i=0;i<15;i++)particles.push({x:e.x,y:e.y,color:gold,a:i*TAU/15,v:84,life:.2})
}
function field(g,t,dt){
 const r=g.r
 ctx.save();updateCamera(g,t,dt)
 backdrop(r.z,t)
 for(const tank of r.tanks)tankArt(tank,t)
 stations(r,t);warningArt(r);weaponFlare(r,t);deviceArt(r,t);signature(r)
 ring(r.x,r.y,g.stat(4),r.cargo.length<capacity(g)?'#60ffdc55':'#ffbf4255')
 for(const d of r.drops)crate(d,t)
 for(const e of r.debris)actor(e,r,t)
 for(const e of r.enemies){
  actor(e,r,t)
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
  if(b.evolved===3){gemMark(b.x,b.y,5,'#6883ff');gemMark(b.x,b.y,3,'#e9ffff');continue}
  if(b.evolved){
   const rail=b.evolved===2,len=rail?34:14
   const dx=Math.cos(b.a)*len,dy=Math.sin(b.a)*len
   line(b.x,b.y,b.x-dx,b.y-dy,rail?'#26ddff88':'#ff723d99',rail?6:3)
   line(b.x,b.y,b.x-dx*.8,b.y-dy*.8,rail?'#daffff':'#ffe880',rail?2:1)
   continue
  }
  const tint=b.kind<0&&r.evo?builds.specs[s.branch].color:null
  const c=b.fuse?'#65ffda':b.kind<0?(r.burst>0?gold:tint||'#ffda82'):pigment(b.kind)
  line(b.x,b.y,b.x-Math.cos(b.a)*13,b.y-Math.sin(b.a)*13,c+'55',b.kind<0?3:7)
  line(b.x,b.y,b.x-Math.cos(b.a)*7,b.y-Math.sin(b.a)*7,c,b.kind<0?2:5)
  rect(b.x-1,b.y-1,3,3,'white')
 }
 for(let i=0;i<g.stat(10);i++){
  const p=g.drone(i);rect(p.x-4,p.y-3,9,6,steel);rect(p.x-3,p.y-1,7,2,aqua)
 }
 specialArt(r);showImpacts(dt)
 if(r.echo&&!s.calm){
  const u=(r.elapsed-r.echo.at)/.42
  if(u<1){
   const {x,y,radius}=r.echo,color=builds.specs[r.assist.id].color
   const d=radius*(1-(1-u)**3)
   ctx.globalAlpha=1-u
   ring(x,y,d,color)
   for(let j=0;j<8;j++){
    const a=j*TAU/8+u*.6
    gemMark(x+d*Math.cos(a),y+d*Math.sin(a),3,color)
   }
   ctx.globalAlpha=1
  }
 }
 if(r.hurt>0)ring(r.x,r.y,14,r.hitTime>0?'#ff7291':aqua)
 const back=Math.sin(r.aim)<-.62
 if(back)weaponBarrel(g,t)
 operator(r,t)
 if(!back)weaponBarrel(g,t)
 weaponArt(g,t)

 for(let i=particles.length-1;i>=0;i--){
  const p=particles[i];p.life-=dt
  if(p.life<=0){particles.splice(i,1);continue}
  if(g.s.calm)continue
  if(p.label){
   p.y-=dt*(p.life>.35?37:20)
   p.x=clamp(p.x+(p.drift||0)*dt,16,464)
   ctx.font='bold '+(p.heavy&&p.life>.33?13:p.heavy?10:9)+'px sans-serif';ctx.textAlign='center'
   const top=Math.max(41,Math.round(p.y))
   ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.strokeText(p.label,p.x,top)
   ctx.fillStyle=p.color;ctx.fillText(p.label,p.x,top)
  }
  else if(p.express){
   move(p,p.a,p.v*dt);rect(p.x-3,p.y,7,2,aqua);rect(p.x-1,p.y-3,3,7,aqua)
  }
  else if(p.d){
   const x=(p.x+p.d.x)/2+5,y=(p.y+p.d.y)/2-6
   line(p.x,p.y,x,y,p.color,2);line(x,y,p.d.x,p.d.y,p.color,2)
  }
  else{move(p,p.a,p.v*dt);rect(p.x,p.y,2,2,p.color)}
 }
 // 最后绘制危险弹，避免被掉落数字或爆炸覆盖。
 for(const h of r.hazards){
  line(h.x,h.y,h.x-7*Math.cos(h.a),h.y-7*Math.sin(h.a),'#e9235ac0',4)
  disk(h.x,h.y,5,'#360f2a');disk(h.x,h.y,4,'#f94163');disk(h.x,h.y,2,'#fff6c8')
 }
 if(r.hitTime>0&&!g.s.calm)rect(0,0,480,270,'#f3485728')
 ctx.restore()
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
 if((type==='kill'||type==='hit')&&e.impact){
  const {a,heavy,damage}=e.impact
  if(heavy||type==='kill'||!(e.floatUntil>clock)){
   e.floatUntil=clock+.23
   // Merge pellet damage on one target, preserving the actual HP loss.
   const prior=e.damageLabel
   if(prior&&prior.life>.24&&particles.includes(prior)){
    prior.amount+=damage;prior.label=Math.max(1,Math.round(prior.amount))
    prior.heavy||=heavy
    if(heavy)prior.color=gold
   }else if(!s.calm&&damage>0){
    const p={amount:damage,label:Math.max(1,Math.round(damage)),x:e.x,y:e.y-e.size-4,drift:Math.cos(a)*16,heavy,life:heavy?.51:.4,color:heavy?gold:'#fff9dd'}
    e.damageLabel=p;particles.push(p)
   }
  }
  return
 }
 if(type==='hit'&&e.floatUntil>clock)return
 if(type==='hit')e.floatUntil=clock+.32
 const label=type==='break'?'破甲 ×3':type==='tank'?'引爆':type==='burst'?'超载！':type==='hit'?Math.round(n*(e.armor?.22:1)):''
 if(!label)return
 particles.push({label,x:e.x,y:e.y-10,life:type==='hit'?.42:.72,color:type==='hit'?'#fff4d0':gold})
}
