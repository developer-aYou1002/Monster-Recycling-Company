// 速度单位为场景像素/秒。追踪由 AI 驱动，冲量单独积分，离地高度只影响表现。
const motion=(()=>{
 const weights=[1,.78,2.45,1.05,1.45,1.25]
 const mass=e=>e.boss?14:(weights[e.id]||1)*(e.armor?1.7:1)
 function kick(e,a,power){
  const v=power/mass(e)
  e.vx=(e.vx||0)+Math.cos(a)*v
  e.vy=(e.vy||0)+Math.sin(a)*v
  const cap=Math.max(1,Math.hypot(e.vx,e.vy)/248)
  e.vx/=cap;e.vy/=cap
  if(!e.boss)e.lift=Math.max(e.lift||0,Math.min(141,v*.68))
 }
 function contact(a,b,hit){
  const x=b.x-a.x,y=b.y-a.y,d2=x*x+y*y,R=a.size+b.size
  if(d2>=R*R)return
  const d=Math.sqrt(d2),nx=d?x/d:1,ny=d?y/d:0
  const u=1/mass(a),v=1/mass(b),push=(R-d)/(u+v)
  a.x-=nx*push*u;a.y-=ny*push*u;b.x+=nx*push*v;b.y+=ny*push*v
  const closing=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny
  if(closing<=0)return
  const impulse=1.54*closing/(u+v)
  a.vx-=nx*impulse*u;a.vy-=ny*impulse*u;b.vx+=nx*impulse*v;b.vy+=ny*impulse*v
  if(closing>82)hit(a.x+nx*a.size,a.y+ny*a.size)
 }
 function wall(e,axis,speed,lo,hi,hit){
  if(e[axis]>=lo&&e[axis]<=hi)return
  const left=e[axis]<lo
  e[axis]=left?lo:hi
  if((left?-1:1)*e[speed]>0){
   if(Math.abs(e[speed])>65)hit(e.x,e.y)
   e[speed]*=-.55
  }
 }
 function step(r,dt,hit=()=>{}){
  const bodies=r.enemies.filter(e=>!e.dead).concat(r.debris)
  const steps=Math.max(1,Math.ceil(dt*90)),h=dt/steps
  for(let k=0;k<steps;k++){
   for(const e of bodies){
    const drag=Math.exp(-(e.dead?3.3:7)*h)
    e.vx=(e.vx||0)*drag;e.vy=(e.vy||0)*drag
    // 黑洞会持续吸向弹着点。中心怪也受约束，接触解算保持实体间距。
    if(e.well?.left>0){
     const w=e.well,alpha=1-Math.exp(-25*h)
     w.left-=h
     e.vx+=(Math.max(-225,Math.min(225,(w.x-e.x)*13))-e.vx)*alpha
     e.vy+=(Math.max(-225,Math.min(225,(w.y-e.y)*13))-e.vy)*alpha
    }
    e.x+=e.vx*h;e.y+=e.vy*h
    e.lift=(e.lift||0)-850*h
    e.height=Math.max(0,(e.height||0)+e.lift*h)
    if(!e.height)e.lift=e.lift< -84?-e.lift*.26:0
    if(e.dead)e.remaining-=h
   }
   for(let i=0;i<bodies.length;i++){
    const a=bodies[i]
    for(let j=i+1;j<bodies.length;j++){
     const b=bodies[j]
     if(a.remaining<.14||b.remaining<.14)continue
     if(Math.abs(a.x-b.x)<a.size+b.size)contact(a,b,hit)
    }
   }
   for(const e of bodies){
    wall(e,'x','vx',e.size,480-e.size,hit)
    wall(e,'y','vy',33+e.size,243-e.size,hit)
   }
  }
  r.debris=r.debris.filter(e=>e.remaining>0)
 }
 return {kick,step,mass}
})()
if(typeof module!=='undefined')module.exports=motion
