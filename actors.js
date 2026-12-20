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
 if(e.flash>.02&&!g.s.calm)ctx.filter='brightness(175%)'
 const frame=e.dead?Math.min(7,(.36-e.remaining)*8/.36):e.anim+e.phase*4
 cel((e.dead?9:3)+e.id,frame,e.x,y-1,[28,27,26,28,26,26][e.id],e.x>r.x)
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
  ctx.save();ctx.beginPath();ctx.rect(-34,-20,68,48);ctx.clip()
  cel(3,3+Math.floor(t*5)%3,0,0,72);ctx.restore()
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
  cel(4,t*12,0,0,64)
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
  cel(7,t*11,0,0,58)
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
