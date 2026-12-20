// 只记录最近一段实际成交。高速时把同类出货合并为一箱，绘制不参与结算。
const shipments=[]
function ship(batch){
 const last=shipments.findLast(b=>b.lane===batch.lane&&b.pack===batch.pack)
 if(last&&last.id===batch.id&&clock-last.at<.25){
  last.units+=batch.units;last.revenue+=batch.revenue
 }else shipments.push({...batch,at:clock})
 if(shipments.length>10)shipments.shift()
}
function factoryLabel(x,y,w,text,c){
 rect(x-w/2,y-10,w,14,ink);rect(x-w/2+1,y-9,w-2,1,steel)
 ctx.font='bold 8px sans-serif';ctx.textAlign='center';ctx.fillStyle=c;ctx.fillText(text,x,y)
}
function conveyor(x,w,t){
 beam(x,181,w,16)
 for(let n=x+6;n<x+w-3;n+=11){
  disk(n,189,4,ink);disk(n,189,2,edge)
  rect(n+Math.sin(t*6)*2,189-Math.cos(t*6)*2,1,1,'#eff7ff')
 }
 for(let n=x+1;n<x+w-9;n+=10)rect(n+t*36%10,182,8,2,'#c8c9d7')
}
function machine(){
 const ids=[]
 for(let i=0;i<s.stock.length;i++)for(let j=0;j<s.stock[i]&&ids.length<4;j++)ids.push(i)
 const id=ids[0],busy=id!==undefined,c=busy?pigment(id):edge
 const t=belt,phase=g.line%1
 const fast=g.stat(9)>5
 const cycle=busy?(fast?t%1:phase):0
 const recent=shipments.filter(b=>!b.lane&&!b.pack&&clock-b.at<.94)
 if(s.plant)auxiliaryLine(t,shipments.filter(b=>b.lane||b.pack))
 // 进料、冲压、装箱
 beam(118,121,74,72);rect(126,133,58,51,'#101528')
 for(let x of [118,182]){
  beam(x,110,10,79);rect(x+3,120,3,54,'#adb1c7')
  for(let j=0;j<3;j++)rect(x,134+j*14,10,4,'#bc6844')
 }
 beam(126,100,58,20);tape(130,104,50)
 beam(111,114,88,22);rect(114,117,82,16,'#bc4e32');rect(114,117,82,10,'#ff993d')
 rect(114,117,82,2,gold)
 for(let j=0;j<4;j++){
  rect(120+j*7,121,4,8,ink);rect(121+j*7,122,2,5,steel)
  rect(161+j*8,121,6,7,ink);rect(162+j*8,122,4,4,busy&&cycle*4>=j?c:steel)
 }
 // 待机时显示本班最近出货品，传送带停在原位。
 if(!busy){
  const last=shipments.findLast(b=>!b.pack&&!b.lane)
  for(let j=0;j<5;j++)rect(129,155+j*5,52,4,'#282942')
  factoryLabel(155,170,46,last?products[last.id]:'M R C',last?pigment(last.id):edge)
 }
 const y=145+Math.round(24*Math.max(0,1-Math.abs(cycle-.78)*5))
 rect(144,135,22,y-135,steel);rect(147,135,6,y-135,edge)
 rect(154,135,2,y-135,'#dae1ed')
 beam(248,139,34,57);beam(244,129,42,15);tape(247,132,36)
 rect(251,149,27,34,ink)
 for(let j=0;j<4;j++)rect(254,151+j*5,21,2,steel)
 conveyor(0,180,t);conveyor(181,98,beltOut)
 for(let j=ids.length-1;j>=0;j--){
  const x=155-36*(j+1-Math.min(1,cycle*1.6))
  const pressed=j===0&&cycle>.65
  if(pressed&&cycle>.78)continue
  cel(ids[j]+3,t*4+j,x,pressed?169:163,pressed?23:35)
  rect(x-13,172,26,9,ink);rect(x-12,173,24,2,gold)
  for(let k=-1;k<=1;k++)rect(x-10+7*(k+1),176,6,4,'#ec863e')
 }
 beam(134,y,42,10);tape(136,y+2,38)
 if(y>161)for(let j of [-1,1])for(let k=0;k<4;k++)rect(154+j*(20+k*3),166-k*k,2,3,gold)
 for(const b of recent){
  const age=clock-b.at,x=178+age*102
  if(age<.79){
   beam(x-11,159,23,22);rect(x-9,161,19,17,shadowTint(b.id));rect(x-9,161,19,4,pigment(b.id))
   rect(x-2,161,5,8,gold);rect(x-7,171,12,5,'#fff3d4')
   for(let j=0;j<4;j++)rect(x-6+j*3,172,1,3,ink)
   if(b.units>1)factoryLabel(x,156,24,'×'+b.units,gold)
  }else factoryLabel(264,121,44,'+'+num(b.revenue),gold)
 }
 beam(251,148,28,48);disk(265,164,11,ink);disk(265,164,9,edge);disk(265,164,7,steel)
 for(let j=0;j<4;j++)rect(264+Math.sin(beltOut*4+j*1.57)*5,163+Math.cos(beltOut*4+j*1.57)*5,3,3,ink)
 rect(256,182,18,4,recent.length?aqua:'#ac6167')
 ctx.save();ctx.translate(30,177);ctx.scale(1.8,1.8)
 operator({x:0,y:0,aim:0},clock);ctx.restore()
 beam(42,179,21,12);rect(45,182,15,3,busy?aqua:edge)
 factoryLabel(60,212,92,busy?'01  '+types[id][0]+' × '+num(s.stock[id]):'01  等待原料',busy?c:'#b7bdd5')
 factoryLabel(155,212,86,busy?'02  冲压加工中':'02  冲压待机',busy?gold:'#b7bdd5')
 factoryLabel(242,212,80,recent.length?'03  '+products[recent.at(-1).id]+'出货':'03  装箱出货',recent.length?aqua:'#b7bdd5')
}
function auxiliaryLine(t,recent){
 const id=g.nextAux(),busy=id>=0,c=busy?pigment(id):edge
 // 送料升降井、后方钢柱和出货滑道。
 for(let x of [184,265]){
  beam(x,94,12,46)
  for(let i=0;i<3;i++)rect(x+2,99+12*i,8,3,'#9796a5')
 }
 beam(169,78,17,32);rect(172,82,10,22,ink)
 for(let j=0;j<3;j++)rect(173,83+j*7-(t*7%7),8,3,busy?gold:steel)
 beam(232,95,9,64);beam(232,150,22,10)
 rect(235,98,2,55,busy?aqua:edge)
 const x=182
 beam(x,84,97,14)
 for(let i=0;i<8;i++){
  disk(188+i*12,91,3,ink)
  rect(185+i*12+t*24%6,85,4,2,edge)
 }
 beam(216,55,29,32);rect(219,58,23,8,'#178a95');tape(219,68,23)
 rect(220,73,21,10,ink)
 for(let i=0;i<4;i++)rect(222+i*5,75,3,6,busy&&i<=t*4%4?c:steel)
 if(s.plant>=2){beam(222,46,17,10);rect(225,49,11,4,busy?aqua:steel)}
 if(busy)cel(id+3,t*5,192+18*(t%1),76,23)
 for(const b of recent){
  const age=clock-b.at
  if(age>.7)continue
  const dx=246+age*37
  beam(dx,71,12,13);rect(dx+2,73,8,7,b.pack?gold:pigment(b.id))
  rect(dx+4,74,3,5,ink)
 }
 if(s.plant===3){
  beam(264,52,14,35);rect(268,39,5,17,ink)
  disk(270,41,4,s.relay?aqua:'#ff695e');tape(265,56,12)
 }
 factoryLabel(207,110,43,'副线 '+g.auxRate()+'/s',aqua)
 factoryLabel(254,110,47,'备弹 '+s.reserve+'/8',gold)
}
// 小型装配台只读生产进度。没有正在加工的零件时，冲头与滚轮保持静止。
function assemblyArt(state){
 const c=$('#assemblyArt').getContext('2d')
 const box=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(Math.round(x),Math.round(y),w,h)}
 const working=state==='冲压中'||state==='封装中'
 const progress=working?Math.min(g.machineTime*4,1):0
 const active=working?aqua:edge
 box(0,0,448,46,'#101227')
 box(0,34,448,10,'#393d5a')
 for(let x=0;x<448;x+=13){
  box(x,35,10,8,ink);box(x+2,37,6,4,edge);box(x+2+progress*5,38,2,2,'#d9e7fb')
 }
 for(const x of [130,292]){
  box(x-23,9,46,25,steel);box(x-18,10,36,24,ink)
  box(x-25,4,50,10,'#bb6838');box(x-25,4,50,3,gold)
  for(let j=-2;j<=2;j++)box(x-3+8*j,9,6,3,active)
  const h=11*Math.sin(progress*Math.PI)
  box(x-7,14,14,4+h,edge);box(x-14,17+h,28,4,'#cedeef')
 }
 for(let i=0;i<Math.min(5,Math.floor(s.billet/4));i++){
  const x=102-i*20+progress*12
  box(x-6,20,14,14,'#944d39');box(x-6,20,14,4,'#ffbb68');box(x-2,20,4,13,'#e88541')
 }
 for(let i=0;i<s.parts;i++){
  const x=247-i*34+progress*22
  box(x-10,24,20,9,'#487e9a');box(x-8,21,16,4,'#77ebf9');box(x-3,25,6,6,ink)
 }
 for(let i=0;i<3;i++){
  const x=350+32*i,color=['#70ecaf','#6bd8fe','#ffae4f'][i]
  box(x,15,21,18,s.items[i]?color:steel);box(x+3,17,15,14,ink)
  for(let j=0;j<s.items[i];j++)box(x+4+j%3*5,25-6*Math.floor(j/3),3,5,color)
  box(x+5,11,11,4,s.recipe&&systems.target(s)===i?gold:edge)
 }
}
