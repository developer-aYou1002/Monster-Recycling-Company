function shadeAt(x,y,w){
 rect(x-w+3,y-2,2*w-6,6,'#10112999');rect(x-w,y,2*w,3,'#12142abb')
}
function operator(r,t){
 const gait=r.stride||0,walk=r.walking,side=Math.cos(r.aim)<0?-1:1
 const step=walk?Math.sin(gait):0
 const bounce=walk?Math.round(Math.abs(step)*2):Math.round(Math.sin(t*3)*.65)
 shadeAt(r.x,r.y+10,12)
 ctx.save();ctx.translate(Math.round(r.x),Math.round(r.y));ctx.scale(side,1)
 for(const k of [-1,1]){
  const u=Math.round(k*(4+3*step)),v=Math.round(Math.min(k*step,0)*3)
  rect(u-3,4+v,6,8,ink);rect(u-2,5+v,4,4,'#546183')
  rect(u-3,9+v,8,4,ink);rect(u-2,9+v,6,2,'#985049')
 }
 ctx.translate(0,-bounce)
 // 储液罐、风巾和面罩分开绘制，保持脚步、呼吸和枪口各自的节奏。
 const tail=Math.round(Math.sin(gait+t*6)*2)
 rect(-15,tail,7,3,'#e94e37');rect(-11,0,8,3,'#ff8b41')
 rect(-12,-7,8,16,ink);rect(-11,-5,5,12,'#ac4d33');rect(-10,-4,3,8,gold)
 rect(-10,-2,3,4,aqua);rect(-8,0,16,9,ink)
 rect(-6,1,12,6,'#e8652c');rect(-3,2,6,5,'#5b4156')
 rect(-1,3,3,2,'#ffdd6c');rect(-8,-2,13,4,'#ba3a37')
 rect(-8,-12,17,13,ink);rect(-6,-15,13,5,ink)
 rect(-7,-11,15,11,'#c96228');rect(-6,-13,13,4,'#fb9731')
 rect(-4,-14,9,2,gold);rect(-5,-12,6,2,'#fff6b2')
 rect(-1,-14,2,5,'#ffb332');rect(4,-13,2,4,'#cd5625')
 rect(-4,-8,14,8,ink);rect(-3,-7,12,5,'#137a94')
 rect(-2,-7,10,3,aqua);rect(-1,-7,4,2,'#f4ffff');rect(6,-7,1,2,'white')
 rect(-9,-9,20,2,ink);rect(-8,-10,18,2,gold)
 rect(-9,-6,5,6,ink);rect(-8,-5,3,4,'#fa922b')
 rect(-7,-4,1,2,'#ffe580')
 ctx.restore()
}
function blob(e,t){
 const f=t*7+e.phase,j=Math.max(0,Math.sin(f)),lift=Math.round(j*3)
 const blink=Math.sin(f*.32)>.985
 ctx.translate(0,-lift)
 const wide=lift===0?1:0
 for(let y=-6;y<=6;y++){
  const w=[4,6,7,7,8,8,8,9,9,9,9,8,6][y+6]+wide
  rect(-w,y,2*w+1,1,'#122331')
  if(y!==-6&&y!==6)rect(1-w,y,2*w-1,1,y>=4?'#139884':y>=2?'#41cc6b':'#91ec61')
 }
 rect(-4,-5,8,1,'#d7ff8c');rect(-6,-3,3,2,'#eaffb2')
 rect(-7,-1,1,2,'#c6fa89');rect(-4,4,5,1,'#5cdd6e')
 for(const x of [-2,4]){
  rect(x,blink?1:-2,2,blink?1:4,'#1a2033')
  if(!blink)rect(x,-2,1,1,'#f0ffff')
 }
 rect(1,2,2,1,'#205754')
 rect(0,-8,1,3,'#319353');rect(-3,-9,3,2,'#5bb34e');rect(1,-10,3,2,'#b1f572')
}
function actor(e,r,t){
 const sign=e.x>r.x?-1:1,phase=t*9+e.phase
 shadeAt(e.x,e.y+e.size*.82,e.size+2)
 if(e.boss)return guardian(e,t)
 ctx.save()
 const push=e.flash>0?(e.boss?1:2)*e.flash/.07:0
 const dir=angle(r,e)
 ctx.translate(Math.round(e.x+push*Math.cos(dir)),Math.round(e.y+push*Math.sin(dir)))
 ctx.scale(sign,1)
 if(e.flash>0&&!g.s.calm)ctx.filter='brightness(175%)'
 if(!e.id){
  blob(e,t)
 }else{
  const k=1.15,f=Math.sin(phase)
  if(e.id===1){
   for(let s of [-1,1]){
    const w=6
    for(let j=0;j<w;j++){
     const y=Math.round(f*(j+1)*.87)
     rect(s*(j+Math.round(6*k)),y-3,2,6,'#2b1c4d')
     rect(s*(j+Math.round(6*k)),y-3,2,3,'#c589ff')
    }
   }
  }
  sprite(1+e.id,0,f*k,k,false,Math.round(1.5*f))
  if(e.id===3)rect(-3,-10+3*f,2,3,gold)
  if(e.id===4)rect(-2,5*k,4,3+Math.round(2*f),aqua)
  if(e.id===5)for(let j=-1;j<=1;j++)rect(j*5+Math.round(f*2),5*k,2,4,'#dc65a0')
 }
 ctx.restore()
}
// 六个首领均以实际碰撞中心为轴绘制。外侧装甲只负责提示阶段与开火时机。
function guardian(e,t){
 const c=pigment(e.id),d=shadowTint(e.id),hot=e.rage?'#ff6979':gold
 const wind=clamp(1-e.cd/.52,0,1)
 const f=Math.sin(t*5)
 ctx.save()
 ctx.translate(Math.round(e.x),Math.round(e.y))
 if(e.flash>.03&&!g.s.calm)ctx.filter='brightness(150%)'
 if(e.id===0){
  ctx.save();ctx.scale(2.42,2.25);blob(e,t);ctx.restore()
  for(let j=-1;j<=1;j++){
   const h=7+(j===0?4:0)
   rect(j*8-3,-19-h,6,h,ink);rect(j*8-2,-19-h,4,h,gold)
   disk(j*8,-19-h,2,'#ff9650')
  }
  rect(-12,-21,25,7,ink);rect(-11,-20,23,4,'#ffc145');rect(-10,-20,20,1,'#fffbad')
  disk(0,-19,3,'#ad464c');disk(0,-19,2,'#ff7187')
 }else if(e.id===1){
  for(let sign of [-1,1]){
   for(let j=0;j<25;j++){
    const y=-8-Math.floor(j*.45)+Math.round(j*.46*f),h=24-Math.floor(j*.75)+j%7
    rect(sign*(9+j),y,1,h,ink);rect(sign*(9+j),y+2,1,h-5,d)
    if(j%7<2)rect(sign*(9+j),y+2,1,h-6,c)
    rect(sign*(9+j),y+1,1,2,'#ffb7f5')
   }
  }
  sprite(2,0,3*f,2.3,false)
  mineral(-2,17,14,1)
 }else if(e.id===2){
  for(let sign of [-1,1]){
   const x=sign*19,y=sign*f*4
   beam(x-9,y-8,18,24);tape(x-7,y-3,14)
   for(let j=0;j<3;j++)rect(x-5+j*4,y+6,2,7,ink)
  }
  beam(-15,-17,30,34);tape(-12,7,24)
  rect(-14,-11,28,13,ink);rect(-10,-7,20,4,c)
  for(let j=0;j<3;j++)rect(-8+j*7,-15,3,4,edge)
  rect(-3,-6,6,3,'white')
 }else if(e.id===3){
  for(let j=-3;j<=3;j++){
   const h=Math.round(19+9*Math.sin(t*9+j)+10-3*Math.abs(j))
   rect(5*j-3,6-h,6,h,'#b73139');rect(5*j-2,8-h,4,h,gold)
  }
  disk(0,2,19,ink);disk(0,2,16,'#bd3d29');disk(0,2,12,'#ff962d')
  disk(0,2,Math.round(7+2*f),'#fff480')
  for(let s of [-1,1]){
   beam(s*18-7,-7+f*s*4,14,22)
   rect(s*18-4,-3+f*s*4,8,8,'#f35525')
   for(let j=0;j<7;j++)rect(s*(4+j),-2-j,3,4,ink)
  }
 }else if(e.id===4){
  for(let s of [-1,1]){
   const x=s*(21+2*f)
   beam(x-6,-15,13,30)
   for(let j=0;j<5;j++)rect(x-4,-11+5*j,9,3,j===Math.floor(t*9)%5?'#fff':c)
   line(x,-16,s*12,-23+f*2,c,2);line(s*12,-23+f*2,0,-14,c,2)
  }
  sprite(5,0,2*f,2.2)
  ring(0,0,20,c+'77')
 }else{
  for(let i=0;i<6;i++){
   const a=i*TAU/6+t*.39
   for(let j=7;j>=0;j--){
    const b=a+Math.sin(t*3+j*.45)*.38
    const x=(13+j*2.7)*Math.cos(b),y=(13+j*2.7)*Math.sin(b)
    disk(x,y,5-Math.floor(j/3),ink);disk(x,y,4-Math.floor(j/3),j===7?hot:d)
   }
  }
  disk(0,0,19,ink);disk(0,0,17,d);disk(0,0,14,c);disk(0,0,12,ink)
  const a=angle(e,g.r)
  disk(3*Math.cos(a),3*Math.sin(a),9,aqua);disk(4*Math.cos(a),4*Math.sin(a),5,ink)
  disk(-2,-4,3,'#faffe2')
 }
 ctx.filter='none'
 if(e.guard>0){disk(0,0,25,'#72dfff41');ring(0,0,26,'#bdeefe')}
 if(e.rage)ring(0,0,25+f*2,'#ff5970')
 if(wind>0){
  for(let i=0;i<8;i++){
   const a=i*TAU/8,r=37-12*wind
   rect(r*Math.cos(a)-1,r*Math.sin(a)-1,3,3,'#ff5766')
  }
 }
 ctx.restore()
}
