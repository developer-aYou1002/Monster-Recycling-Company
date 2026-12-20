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
// 地貌全部画在战斗层下方，使用坐标噪声，重绘不改变出怪随机数。
function tiles(z,w,h){
 const [deep,mid,base,light]=surfaces[z]
 for(let j=0;j<270;j+=h)for(let i=-w;i<480;i+=w){
  const x=i+(j/h%2)*Math.floor(w/2),a=i+377*j
  rect(x+1,j+1,w-1,h-1,rand(a)>.74?base:mid)
  rect(x+2,j+1,w-4,1,light+'99')
  for(let n=0;n<8;n++)rect(x+rand(a+n)*(w-9),j+rand(a-n)*(h-2),n%6+1,1,n%2?deep+'96':light+'70')
 }
}
function docks(){
 for(let i=0;i<2200;i++){
  const x=rand(i)*480,y=rand(i+8)*270
  rect(x,y,i%9+2,1,['#226061','#215554','#38706c','#123445'][i%4])
  if(i%13===0){disk(x,y,4,'#194b42');rect(x-3,y-2,6,3,'#468456');rect(x,y,5,1,'#255752')}
 }
 for(const [x,y,w,h] of [[0,85,480,97],[104,21,88,220],[288,21,88,220]]){
  rect(x-3,y-4,w+6,h+12,'#0e2630')
  for(let v=y;v<y+h;v+=9)for(let u=x;u<x+w;u+=44){
   rect(u,v,43,8,rand(u+v)>.56?'#40514a':'#49564c')
   rect(u,v,42,1,'#727354');rect(u+4,v+4,23,1,'#314842')
   for(const d of [2,39])rect(u+d,v+2,1,2,'#213538')
  }
  for(let u=x;u<x+w;u+=44)for(const v of [y,y+h]){
   disk(u,v,5,'#1f2931');disk(u,v-1,4,'#886448');disk(u,v-1,2,'#463a36')
  }
 }
 for(let i=0;i<74;i++)turf(rand(260+i)*480,i%2?74:190,6,i)
 for(let i=0;i<58;i++)turf(i*9,45+i%4,14,i+124)
}
function mines(){
 for(let i=0;i<1360;i++){
  const x=rand(i+31)*480,y=rand(i+92)*264,h=2+i%14
  for(let j=-h;j<h;j++){
   const w=(h-Math.abs(j))*2
   rect(x-w,y+j,w,1,j<0?'#3a2d59':'#32254e');rect(x,y+j,w,1,j<0?'#463361':'#2d224a')
  }
 }
 for(let i=0;i<12;i++){
  let x=240,y=138
  for(let j=0;j<22;j++){
   const X=x+Math.cos(i*TAU/12)*13+rand(i*111+j)*16-8,Y=y+Math.sin(i*TAU/12)*9+rand(i*666+j)*14-7
   line(x,y,X,Y,'#1a1736',4);line(x,y,X,Y,'#9253ba88')
   x=X;y=Y
  }
 }
 for(let i=0;i<34;i++){
  const x=i<20?i*25:i%2?10:460,y=i<20?i%2?246:61:56+(i-20)*13
  disk(x,y,15,'#211c39')
  for(let k=-2;k<=2;k++)mineral(x+k*7,y+Math.abs(k)*2,12+Math.floor(rand(i+k)*25),1)
 }
}
function stationDeck(){
 tiles(2,52,28)
 for(const y of [62,184]){
  rect(0,y,480,36,'#181c2c')
  for(let x=0;x<480;x+=12){
   rect(x,y+2,7,32,'#483641');rect(x,y+3,3,30,'#765245')
   rect(x,y-4,8,2,'#c29853');rect(x,y+38,8,2,'#c29853')
  }
  for(let dy of [7,26]){rect(0,y+dy,480,6,ink);rect(0,y+dy,480,3,'#8490a3')}
 }
 for(let x=6;x<480;x+=52){
  rect(x,114,36,45,'#212c40')
  for(let i=2;i<36;i+=4)rect(x+i,116,2,41,'#34455c')
 }
 for(let x=18;x<480;x+=112){
  rect(x,30,102,22,'#14172b');rect(x+2,31,98,16,'#aa503c')
  for(let k=0;k<6;k++){rect(x+6+k*15,32,12,10,ink);rect(x+7+k*15,33,10,7,'#479ba5')}
  rect(x+3,45,96,2,'#dfa156')
 }
}
function furnace(){
 tiles(3,31,23)
 for(let j=30;j<245;j++){
  for(let k of [0,1]){
   const x=Math.floor(83+302*k+Math.sin(j*.047+k)*29+Math.sin(j*.19)*4)
   const w=Math.round(12+Math.cos(j*.11)*5+rand(j)*4)
   rect(x-w-5,j,2*w+10,1,'#21172b')
   rect(x-w,j,2*w,1,'#a23e2d')
   rect(x-w+2,j,w,1,'#dd612c');rect(x-w+3,j,2,1,'#ffb544')
  }
 }
 for(let y=42;y<245;y+=47)for(let x of [36,338]){
  rect(x,y,108,20,'#221e2c')
  for(let i=3;i<108;i+=6)rect(x+i,y,3,18,'#704139')
  rect(x,y,108,2,'#ab5c40')
 }
 for(let x of [165,315])for(let y of [51,224]){
  disk(x,y,27,ink);disk(x,y,24,'#824331');disk(x,y,20,'#341e2a')
  for(let i=-3;i<=3;i++)rect(x-13,y+i*4,27,2,'#e56632')
  for(let i=-2;i<=2;i++)rect(x+i*6,y-15,3,31,'#492834')
 }
}
function roof(){
 tiles(4,64,39)
 for(let i=0;i<36;i++){
  const x=i*14,y=i%2?218+rand(i)*14:20
  rect(x,y,13,38,'#0a1a36')
  for(let j=1;j<36;j+=5)for(let k=2;k<12;k+=4)
   rect(x+k,y+j,2,2,rand(i+j+k)>.68?'#4bd4d4':'#243455')
 }
 for(let x of [62,418])for(let y of [84,187]){
  disk(x,y,33,'#0e243b');disk(x,y,30,'#437590');disk(x,y,28,'#0a2037')
  for(let i=0;i<12;i++)rect(x+Math.cos(i*TAU/12)*31,y+Math.sin(i*TAU/12)*31,2,2,'#8abdda')
 }
 for(let i=0;i<5;i++){
  const d=48+i*5
  ring(240,136,d,'#4cd8f04a')
  for(let k of [-1,1])line(240+k*d,136,240+k*(d+95),136+i*9-18,'#60e0ff54',2)
 }
}
function nest(){
 for(let i=0;i<400;i++){
  const x=rand(i)*480,y=rand(i+14)*270
  disk(x,y,i%15+4,'#271631');disk(x,y,i%15+2,'#452040')
 }
 for(let i=0;i<18;i++){
  let x=240,y=136
  for(let k=0;k<24;k++){
   const a=i*TAU/18+.24*Math.sin(k*.8+i),X=x+Math.cos(a)*13,Y=y+Math.sin(a)*10
   line(x,y,X,Y,'#20132c',9);line(x,y,X,Y,'#672851',5);line(x,y-2,X,Y-2,'#a93b7055',2)
   x=X;y=Y
  }
 }
 for(let r=52;r>6;r-=7){disk(240,136,r,'#361533');ring(240,136,r,'#913360')}
 for(let i=0;i<54;i++){
  const x=i*27%480,y=i%2?39:235
  disk(x,y,13,ink);disk(x,y,10,'#862f5c');disk(x,y,7,'#441d45');rect(x-6,y-8,6,2,'#d36888')
 }
}
function island(z){
 rect(0,0,480,270,surfaces[z][0])
 ;[docks,mines,stationDeck,furnace,roof,nest][z]()
 rect(0,0,480,270,'#0b132634')
}
function backdrop(z,t){
 if(groundZone!==z){
  // 生成缓存时不继承镜头震动。
  ctx.save();ctx.setTransform(2,0,0,2,0,0);island(z);ctx.restore()
  groundCache=document.createElement('canvas')
  groundCache.width=canvas.width;groundCache.height=canvas.height
  groundCache.getContext('2d').drawImage(canvas,0,0);groundZone=z
 }
 ctx.drawImage(groundCache,0,0,480,270)
 if(s.calm)t=0
 if(z===4)for(let x of [62,418])for(let y of [84,187]){
  ctx.save();ctx.translate(x,y);ctx.rotate(t*1.9)
  for(let i=0;i<6;i++){
   ctx.rotate(TAU/6);rect(6,-2,18,7,'#2a5872');rect(15,-6,9,4,'#397792')
  }
  ctx.restore();disk(x,y,7,ink);ring(x,y,6,'#65bccc')
 }
 if(z===5){
  const h=3+Math.floor(11*Math.abs(Math.sin(t*.86)))
  for(let i=-h;i<=h;i++){
   const w=Math.round(30*(1-(i/h)**2))
   rect(240-w,136+i,w*2,1,'#8f325a')
  }
  disk(240,136,h,'#c14a76');rect(238,136-h,5,h*2,ink)
 }
 for(let i=0;i<50;i++){
  let x=rand(i+77)*480,y=236-(rand(i+18)*187+t*(4+i%9))%206
  if(z===0){if(y<79||y>196)rect((x+t*8)%480,y,9,1,'#85d7c299')}
  if(z===1)rect(x,y,2,2,'#d999ff77')
  if(z===2)rect((i*18+t*23)%480,107+i%2*67,9,1,'#e7b96d70')
  if(z===3)rect(x,y,1,3,'#ffc755aa')
  if(z===4)line(x,y,x-3,y+8,'#97d6ff55')
  if(z===5)rect(x,y,2,2,'#ff89ae66')
 }
 const gloom=ctx.createRadialGradient(240,136,80,240,136,276)
 gloom.addColorStop(0,'#090d1d00');gloom.addColorStop(1,'#090d1d76')
 ctx.fillStyle=gloom;ctx.fillRect(0,30,480,214)
}
