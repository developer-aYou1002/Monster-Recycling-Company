function shadeAt(x,y,w){
 rect(x-w+3,y-2,2*w-6,6,'#10112999');rect(x-w,y,2*w,3,'#12142abb')
}
function cel(row,frame,x,y,size,flip=false){
 if(!sheet.naturalWidth)return
 ctx.save();ctx.translate(Math.round(x*2)/2,Math.round(y*2)/2)
 if(flip)ctx.scale(-1,1)
 ctx.drawImage(sheet,(frame&7)*48,row*48,48,48,-size/2,-size/2,size,size)
 ctx.restore()
}
function operator(r,t){
 shadeAt(r.x,r.y+11,12)
 const row=Math.sin(r.aim)<-.62?2:r.walking?1:0
 cel(row,r.walking?r.stride*8/TAU:row?2:t*6,r.x,r.y-2,36,Math.cos(r.aim)<0)
}
function actor(e,r,t){
 shadeAt(e.x,e.y+e.size*.82,Math.max(5,e.size+2-(e.height||0)*.22))
 if(e.boss)return guardian(e,t)
 ctx.save()
 const y=e.y-(e.height||0)
 if(e.dead){
  ctx.globalAlpha=Math.min(1,e.remaining*7)
  if(!g.s.calm){
   line(e.x,y,e.x-e.vx*.085,y-e.vy*.085,pigment(e.id)+'aa',3)
   ctx.translate(e.x,y);ctx.rotate(Math.sign(e.vx)*Math.sin(e.remaining*8)*.42);ctx.translate(-e.x,-y)
  }
 }
 if(e.flash>.02&&!g.s.calm){
  ctx.filter='brightness(175%)'
  if(!e.dead&&e.impact){
   const a=e.impact.a,k=(e.flash-.02)*(e.impact.heavy?6:3)
   ctx.translate(e.x,y);ctx.rotate(a);ctx.scale(1-k,1+k*.65);ctx.rotate(-a);ctx.translate(-e.x,-y)
  }
 }
 const frame=e.dead?Math.min(7,(.36-e.remaining)*8/.36):e.anim+e.phase*4
 cel((e.dead?9:3)+e.id,frame,e.x,y-1,[28,27,26,28,26,26][e.id],e.x>r.x)
 ctx.restore()
}
const bossSheet=new Image()
bossSheet.src='art/boss.png'
function guardian(e,t){
 const wind=e.lockAngle!=null
 const frame=e.guard>0?20+(Math.floor(e.anim)%4):e.recovery>0?16+Math.min(3,Math.floor((.26-e.recovery)*4/.26)):
  wind?8+clamp(Math.floor(8*(1-e.cd/.52)),0,7):Math.floor(e.anim)%8
 ctx.save()
 ctx.translate(Math.round(e.x),Math.round(e.y-(e.trick?.lift||0)))
 if(wind){
  const u=clamp(1-e.cd/.52,0,1)
  for(const shot of pattern(e,e.lockAngle)){
   const x=Math.cos(shot.a),y=Math.sin(shot.a),len=39+u*31
   line(x*24,y*24,x*len,y*len,'#ff736caa')
   rect(x*len-1,y*len-1,2,2,'#ffcf7c')
  }
 }
 if(e.rage)ring(0,0,28+Math.sin(t*8),'#ff5970')
 if(e.flash>.04&&!g.s.calm)ctx.filter='brightness(145%)'
 if(bossSheet.naturalWidth)ctx.drawImage(bossSheet,frame%12*112,(e.id*2+Math.floor(frame/12))*112,112,112,-36,-36,72,72)
 ctx.filter='none'
 if(e.guard>0){disk(0,0,32,'#72dfff41');ring(0,0,32,'#bdeefe')}
 ctx.restore()
}
// 危险区在角色下层，准星和技能轨迹在上层。所有半径均使用战斗坐标。
function signature(r){
 const e=r.boss,h=e?.trick
 if(!h)return
 const t=h.age,warn='#ffb557',red='#ff627e'
 function zone(x,y,d,f){
  disk(x,y,d,f>=1?'#ff3d555e':'#ffb84a26')
  ring(x,y,d,f>=1?red:warn)
  ring(x,y,Math.min(1,f)*d,f>=1?'#ffdb88':'#ffede4bb')
 }
 if(h.id===0)zone(h.tx,h.ty,39,t/.99)
 if(h.id===1){
  line(h.x,h.y,h.endX,h.endY,'#fe4f8344',36)
  for(let k of [-17,17]){
   const u=k*Math.sin(h.a),v=-k*Math.cos(h.a)
   line(h.x+u,h.y+v,h.endX+u,h.endY+v,t<.72?warn:red,1)
  }
  for(let i=0;i<6;i++){
   const f=(i+t*5)%6/6,q=t>1.1?1-f:f
   gemMark(h.x+(h.endX-h.x)*q,h.y+(h.endY-h.y)*q,3,warn)
  }
 }
 if(h.id===2&&!h.broken){
  for(let j=-12;j<=12;j++){
   const a=h.a+j*.108
   rect(e.x+33*Math.cos(a)-2,e.y+33*Math.sin(a)-2,4,4,j%2?aqua:'#dffcff')
  }
  gemMark(e.x-29*Math.cos(h.a),e.y-29*Math.sin(h.a),5,gold)
 }
 if(h.id===3)for(const p of h.pools)if(t-p.at<2.35)zone(p.x,p.y,25,(t-p.at)/.62)
 if(h.id===4){
  ring(e.x,e.y,48,aqua)
  for(let k of [-1,1]){
   const u=Math.cos(h.rotation)*k,v=Math.sin(h.rotation)*k
   const x=e.x+48*u,y=e.y+48*v,X=e.x+132*u,Y=e.y+132*v
   line(x,y,X,Y,t<.8?'#ffcb6344':'#f2426e88',14)
   line(x,y,X,Y,t<.8?warn:'#fff0b2',t<.8?1:3)
   disk(X,Y,3,red)
  }
 }
 if(h.id===5){
  const d=distance(e,r)
  ring(e.x,e.y,55,aqua);ring(e.x,e.y,116,aqua)
  for(let j=0;j<32;j++){
   const a=j*TAU/32+t*.4
   const radius=116+40*(1-t/1.85)
   if(!h.hit)rect(e.x+Math.cos(a)*radius,e.y+Math.sin(a)*radius,2,2,red)
   rect(e.x+Math.cos(a)*85,e.y+Math.sin(a)*85,2,2,aqua)
  }
  if(!h.hit)ring(r.x,r.y,17,d>=55&&d<=116?aqua:red)
 }
}
function gemMark(x,y,n,c){
 for(let j=-n;j<=n;j++){const w=n-Math.abs(j);rect(x-w,y+j,2*w+1,1,c)}
}
function specialArt(r){
 const p=r.trail
 if(r.aftershock)ring(r.aftershock.x,r.aftershock.y,58*(1-r.aftershock.left/.42),gold)
 if(p){
  ctx.save();ctx.globalAlpha=clamp(p.left*4,0,1)
  line(p.x,p.y,p.tx,p.ty,p.blast?'#ff933977':'#4eeaff77',p.blast?24:p.width*2)
  line(p.x,p.y,p.tx,p.ty,p.blast?gold:'#e1ffff',4)
  if(p.blast){
   const d=p.radius*(1-(p.left/.28)**3)
   ring(p.tx,p.ty,d,'#fff7ab');ring(p.tx,p.ty,d+1,'#ff9c43')
   for(let j=0;j<14;j++)gemMark(p.tx+Math.cos(j*TAU/14)*d,p.ty+Math.sin(j*TAU/14)*d,2,gold)
  }
  ctx.restore()
 }
 if(!r.charge)return
 const a=r.aim,c=r.charge/.86
 for(let k of [-1,1]){
  const w=k*(3+6*c+(r.path===1||r.path===2?5:0)),x=r.x+w*Math.sin(a),y=r.y-w*Math.cos(a)
  line(x,y,x+560*Math.cos(a),y+560*Math.sin(a),'#64fffab5')
 }
 disk(r.x+24*Math.cos(a),r.y+24*Math.sin(a),2+Math.floor(6*c),'#ddffff')
}
function rotor(x,y,a,size,c){
 disk(x,y,size-1,ink);disk(x,y,size-2,c)
 for(let j=0;j<8;j++){
  const u=a+j*TAU/8
  rect(x+size*Math.cos(u)-1,y+size*Math.sin(u)-1,3,3,j%2?c:'white')
 }
 disk(x,y,2,ink)
}
function deviceArt(r,t){
 if(r.pointBlank>r.elapsed)ring(r.x,r.y,18+Math.sin(t*12)*2,'#ff9458')
 if(r.beacon){
  const {x,y}=r.beacon
  ring(x,y,25,aqua);ring(x,y,23,'#6dffb866')
  for(let j=0;j<r.hold/.65*32;j++)rect(x+21*Math.cos(j*TAU/32),y+21*Math.sin(j*TAU/32),3,3,gold)
  beam(x-10,y-10,20,20);tape(x-8,y+2,16)
  rect(x-5,y-6,10,5,aqua)
  line(r.x,r.y,x,y,'#76ffd655')
 }
 if(r.guardBlade>r.elapsed){
  ring(r.x,r.y,39,'#ff93c5')
  for(let i=0;i<4;i++){
   const a=r.elapsed*5+i*TAU/4
   rotor(r.x+39*Math.cos(a),r.y+39*Math.sin(a),a*2,5,'#ff93c5')
  }
 }
 const k=r.kit
 for(const p of k.nodes){
  const {x,y}=p
  if(p.id===3){
   disk(x,y,p.radius,'#83acfe33');ring(x,y,p.radius,'#b8ecff')
   for(let j=0;j<9;j++){
    const a=t*.48+j*TAU/9
    gemMark(x+Math.cos(a)*p.radius,y+Math.sin(a)*p.radius,3,'#bceaff')
   }
   ring(x,y,p.radius*(1-p.pulse/.46),'#ecffff99')
  }
  if(p.id===4){
   ring(r.x,r.y,36,'#ee69a466')
   for(const b of p.orbit)rotor(b.x,b.y,t*8,7,'#ff84b1')
  }
  if(p.id===5){
   const reach=r.path>=3?82:58,close=distance(r,p)<reach
   ctx.save();ctx.setLineDash([4,4])
   ring(x,y,reach,close?gold:'#ffdb7388');ctx.restore()
   for(let i=0;i<8;i++)rect(x+p.radius*Math.cos(i*TAU/8)-1,y+p.radius*Math.sin(i*TAU/8)-1,3,3,'#ffe0af88')
   beam(x-10,y-4,20,13);tape(x-8,y,16)
   rect(x-5,y-15,10,13,ink);rect(x-2,y-14,4,9,close?gold:edge)
   gemMark(x,y-16,7,'#75463a');gemMark(x,y-16,5,gold);gemMark(x,y-17,2,'white')
  }
 }
 for(const b of k.blades)rotor(b.x,b.y,t*9,7,b.back?gold:'#ff7db2')
 for(const p of k.sparks){
  let x=p.x,y=p.y
  for(let j=1;j<=6;j++){
   const X=p.x+(p.tx-p.x)*j/6,Y=p.y+(p.ty-p.y)*j/6+(j<6?Math.sin(j*4+t*18)*5:0)
   line(x,y,X,Y,'#ffc24eaa',4);line(x,y,X,Y,'#fff7c8',1)
   x=X;y=Y
  }
 }
}

// 所有轨迹从当前技能的真实端点、相位和剩余时间计算，不改命中判定。
function weaponFlare(r,t){
 if(s.calm)return
 const p=r.trail
 ctx.save()
 if(p){
  const a=Math.atan2(p.ty-p.y,p.tx-p.x)
  ctx.translate(p.x,p.y);ctx.rotate(a)
  ctx.globalAlpha=Math.min(1,p.left*6)
  if(p.blast){
   const d=Math.hypot(p.ty-p.y,p.tx-p.x)
   for(let j=-4;j<=4;j++){
    const y=j*3,u=d-18-rand(j+9)*48
    line(u,y*.4,d-4,y,'#fa502a99',5)
    line(u+6,y*.4,d,y,'#fff4a9',1)
   }
   for(let j=0;j<14;j++){
    ctx.save();ctx.translate(d,0);ctx.rotate(j*TAU/14)
    const x=p.radius-p.left*92
    line(x,0,x+14*rand(j),0,'#ffd87a',3);rect(x+11,-1,3,2,'#fffde6')
    ctx.restore()
   }
  }else{
   for(let k of [-1,1]){
    for(let x=20;x<555;x+=5){
     const wave=u=>k*Math.sin(u*.086-p.left*37)*12
     line(x,wave(x),x+5,wave(x+5),k<0?'#83faff':'#72a1ff',2)
    }
   }
   for(let x=25;x<560;x+=71){
    ctx.beginPath();ctx.ellipse(x,0,4,17,0,0,TAU);ctx.strokeStyle='#c4ffffaa';ctx.stroke()
   }
  }
 }
 ctx.restore()
 for(const n of r.kit.nodes){
  if(n.id===3){
   for(let i=0;i<6;i++){
    ctx.save();ctx.translate(n.x,n.y);ctx.rotate(t*.2+i*TAU/6)
    const length=n.radius*.83
    line(0,0,length,0,'#72c7ffaa',3);line(0,0,length,0,'#e6fcff')
    for(let k of [-1,1])for(let j of [.43,.65])line(j*length,0,(j+.19)*length,9*k,'#cef9ff',2)
    ctx.restore()
   }
  }
  if(n.id===4){
   const count=n.orbit.length
   for(let i=0;i<count;i++){
    const a=r.elapsed*6+i*TAU/count
    for(let j=0;j<5;j++){
     ctx.beginPath();ctx.arc(r.x,r.y,36,a-(j+1)*.14,a-j*.14)
     ctx.strokeStyle=['#ffefdd','#ff95cb','#ff54a7cc','#ef328777','#a5357c55'][j]
     ctx.lineWidth=5-j;ctx.stroke()
    }
   }
  }
  if(n.id===5){
   const cx=n.x,cy=n.y-17
   for(let j=0;j<3;j++){
    const a=t*5+j*TAU/3
    const x=cx+Math.cos(a)*15,y=cy+Math.sin(a)*9
    line(cx,cy,x,y,'#ffde6977',2);gemMark(x,y,3,'#ffa83d');gemMark(x,y,1,'white')
   }
   ctx.save();ctx.setLineDash([6,3]);ctx.lineDashOffset=-t*25
   ctx.beginPath();ctx.ellipse(cx,cy,16,10,0,0,TAU);ctx.strokeStyle='#ffe899';ctx.stroke();ctx.restore()
  }
 }
}
