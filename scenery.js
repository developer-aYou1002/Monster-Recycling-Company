// 地表只在切换区域时生成，随机纹理按坐标固定，不占用战斗的随机数序列。
const surfaces=[
 ['#172f36','#264747','#34544f','#477165','#4c986e'],
 ['#201936','#372958','#43336a','#5a457d','#a06cd6'],
 ['#19263a','#29394e','#33485b','#516676','#d89551'],
 ['#301d2b','#482832','#59343a','#78413b','#e57532'],
 ['#10293c','#163951','#214662','#316181','#31b9d1'],
 ['#251932','#432242','#4c2d53','#6d385d','#ce5384']
]
let groundCache,groundZone=-1
function turf(x,y,n,seed){
 for(let i=0;i<n;i++){
  const a=seed+i*27,u=x+Math.floor(rand(a)*18),v=y+Math.floor(rand(a+8)*10)
  const h=2+Math.floor(rand(a+5)*5)
  rect(u-1,v,4,2,'#182d36')
  rect(u,v-h,2,h+1,'#276354')
  rect(u,v-h,1,2,rand(a+7)>.65?'#79b369':'#4e9764')
  rect(u+2,v-2,2,2,'#428458')
 }
}
function mineral(x,y,h,z){
 const colors=[['#3b5460','#288974','#8ad27f'],['#352757','#7051ac','#bf94ec'],['#1b2740','#466984','#84bfd3'],['#4d2534','#aa4833','#ff9e55'],['#173655','#277498','#6ae9eb'],['#3a2249','#913d77','#ef87b7']][z]
 for(let j=0;j<h;j++){
  const w=Math.round(Math.min(j*.8,h*.27,(h-j)*1.4)),u=x+Math.round((h-j)*.22)
  rect(u-w,y-h+j,w+1,1,colors[1]);rect(u+1,y-h+j,w,1,colors[0])
  if(j<h*.55)rect(u-w,y-h+j,2,1,colors[2])
 }
}
function island(z){
 const [deep,mid,base,light,accent]=surfaces[z]
 rect(0,0,480,270,deep)
 for(let row=0;row<11;row++){
  const y=23+row*21
  for(let col=-1;col<15;col++){
   const n=180+row*70+col,x=col*36+18*(row%2)
   rect(x+1,y,35,20,mid);rect(x+2,y,33,1,light+'84')
   rect(x+1,y+2,1,16,light+'50');rect(x+2,y+18,31,2,deep+'66')
   if(rand(n)>.38)rect(x+3,y+2,31,15,base+'72')
   for(let k=0;k<6;k++){
    const u=x+3+rand(n*7+k)*25,v=y+2+rand(n*17+k)*15
    rect(u,v,1+k%4,1,k%2?light+'80':deep+'83')
   }
   if(rand(n*2)>.78){
    rect(x+3,y+3,2,2,deep);rect(x+4,y+4,1,1,light)
    rect(x+31,y+15,2,2,deep)
   }
   if(!z&&rand(n+9)>.64)turf(x,y+11,5,n)
  }
 }
 // 两条检修通道，磨损的实线和缺口给走位提供空间参照。
 for(const y of [67,204]){
  rect(0,y,480,2,deep+'cd')
  for(let i=0;i<480;i+=14)rect(i,y+3,10,2,accent+'70')
 }
 for(const x of [46,390])for(const y of [84,168]){
  rect(x,y,44,19,deep);rect(x+1,y+1,42,16,light)
  for(let i=0;i<10;i++)rect(x+3+i*4,y+3,3,13,deep)
  rect(x+2,y+8,40,1,mid)
  if(!z)turf(x-4,y+6,13,x+y)
 }
 for(let i=0;i<3;i++){
  ring(240,136,42+i*3,light+'99')
  for(let j=0;j<10;j++){
   const a=TAU*j/10
   rect(239+45*Math.cos(a),135+45*Math.sin(a),3,3,deep)
  }
 }
 ctx.textAlign='center';ctx.fillStyle=light+'af';ctx.font='bold 31px monospace';ctx.fillText('0'+(z+1),240,145)
 if(z===2)for(let y of [75,181]){
  for(let x=0;x<480;x+=13)rect(x,y,6,20,'#352b35')
  for(let j of [1,16]){
   rect(0,y+j,480,4,deep);rect(0,y+j,480,2,'#6b7382')
  }
 }
 for(let i=0;i<560;i++){
  const x=Math.floor(rand(340+i)*480),y=31+Math.floor(rand(402+i)*210)
  const edgeDist=Math.min(x,480-x,y-31,241-y)
  if(edgeDist>rand(i+10)*28)continue
  disk(x,y,Math.floor(rand(i)*8),deep+'aa')
  if(z===0)turf(x-8,y,6,i)
  else if(z===1||z===5)mineral(x,y,5+Math.floor(rand(i)*15),z)
  else rect(x,y,4,2,accent+'88')
 }
 for(const y of [30,233]){
  rect(0,y,480,11,ink)
  rect(0,y+2,480,7,'#374055');rect(0,y+3,480,2,'#778095')
  for(let x=0;x<480;x+=30){
   rect(x,y,5,11,'#1c1d33');rect(x+1,y+1,2,8,'#53556b')
  }
  for(let x=20;x<480;x+=110){
   beam(x,y-2,36,15);tape(x+3,y+2,30)
  }
 }
 for(const x of [0,465]){
  rect(x,30,16,214,ink)
  for(let j=0;j<3;j++)rect(x+1+j*5,31,4,212,[mid,light,mid][j])
  for(let y=39;y<245;y+=48){
   beam(x-1,y,18,14);rect(x+2,y+4,12,5,ink);rect(x+3,y+5,10,2,pigment(z))
  }
 }
}
function backdrop(z,t){
 if(groundZone!==z){
  island(z)
  groundCache=document.createElement('canvas')
  groundCache.width=canvas.width;groundCache.height=canvas.height
  groundCache.getContext('2d').drawImage(canvas,0,0);groundZone=z
 }
 ctx.drawImage(groundCache,0,0,480,270)
 const shade=surfaces[z][4]
 for(let i=0;i<32;i++){
  const x=16+Math.round(rand(i+77)*442),y=232-(rand(i+18)*182+t*(3+i%7))%190
  rect(x,y,1,i%2+1,shade+'b0')
 }
 if(z===3||z===4)for(const y of [68,205]){
  for(let i=0;i<16;i++)rect((i*31+t*33)%480,y,9,1,shade)
 }
 if(z===5||z===4)for(let i=0;i<8;i++){
  const a=i*TAU/8+t*.5
  rect(239+45*Math.cos(a),135+45*Math.sin(a),3,3,shade)
 }
 const gloom=ctx.createRadialGradient(240,136,75,240,136,264)
 gloom.addColorStop(0,'#090d1d00');gloom.addColorStop(1,'#090d1d8c')
 ctx.fillStyle=gloom;ctx.fillRect(0,31,480,212)
}
