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
const bossSheet=new Image()
bossSheet.src='art/boss.png'
function guardian(e,t){
 const wind=e.lockAngle!=null
 const frame=e.guard>0?20+(Math.floor(e.anim)%4):e.recovery>0?16+Math.min(3,Math.floor((.26-e.recovery)*4/.26)):
  wind?8+clamp(Math.floor(8*(1-e.cd/.52)),0,7):Math.floor(e.anim)%8
 ctx.save()
 ctx.translate(Math.round(e.x),Math.round(e.y))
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
