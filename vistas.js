// All preview animation uses a separate clock. It never advances combat or inventory.
const vistas=(()=>{
 const thumbs=[]
 function terrain(i){
  if(thumbs[i])return thumbs[i]
  const copy=document.createElement('canvas')
  copy.width=480;copy.height=270
  ctx.save();ctx.setTransform(2,0,0,2,0,0);island(i);ctx.restore()
  const c=copy.getContext('2d')
  c.imageSmoothingEnabled=false;c.drawImage(canvas,0,0,480,270)
  thumbs[i]=copy
  return copy
 }
 function mapArt(t){
  const boards=document.querySelectorAll('.zoneArt')
  if(!boards.length)return
  const still=thumbs.length===6
  boards.forEach((tile,i)=>{
   const c=tile.getContext('2d')
   c.imageSmoothingEnabled=false
   c.drawImage(terrain(i),0,34,480,202,0,0,264,110)
   const gradient=c.createLinearGradient(0,0,210,0)
   gradient.addColorStop(0,'#0a1026ef');gradient.addColorStop(1,'#0a102624')
   c.fillStyle=gradient;c.fillRect(0,0,264,110)
   if(!bossSheet.naturalWidth)return
   c.fillStyle='#111428aa';c.beginPath();c.ellipse(201,89,42,7,0,0,TAU);c.fill()
   c.drawImage(bossSheet,Math.floor(t*6+i)%8*112,i*224,112,112,143,0,112,112)
  })
  if(!still){sky(clock,s.stage);machine()}
 }
 function mapPanel(){
  const entries=zones.map(([name,boss,,goal],i)=>{
   const locked=i>s.open,done=i<s.open||s.won
   return '<button class="zoneTile '+(s.stage===i?'here':'')+'" style="--hue:'+pigment(i)+'" data-do="zone'+i+'" '+(locked?'disabled':'')+'><canvas width="264" height="110" class="zoneArt"></canvas><div><small>SECTOR　0'+(i+1)+'</small><b>'+name+'</b><span>'+boss+'</span></div><label>'+(locked?'击败'+zones[i-1][1]+'解锁':(s.stage===i?'◆ 当前区域　':'')+(done?'✓ 已净化':'击倒 '+s.progress[i]+'/'+goal+'　回收 '+s.delivered[i]+'/'+orders[i]))+'</label></button>'
  }).join('')
  show('区域地图　/　第 '+(s.loop+1)+' 周目','<div class="zoneTiles">'+entries+'</div>',btn('back','返回')+(s.won&&s.loop<99?btn('loop','开启下一周目','primary'):''))
  mapArt(clock)
 }
 function preview(t){
  const view=$('#demonstration')
  if(!view||!sheet.naturalWidth)return
  const c=view.getContext('2d'),id=markedBranch+1,n=markedSkill
  c.clearRect(0,0,180,88);c.imageSmoothingEnabled=false
  const hue=builds.specs[id].color
  const block=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
  const draw=(row,x,y,size)=>c.drawImage(sheet,Math.floor(t*7)%8*48,row*48,48,48,x-size/2,y-size/2,size,size)
  const circle=(x,y,r,col,width=1)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
  const ray=(x,y,X,Y,w,col)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  const u=t%2/2
  block(0,66,180,2,'#709abf44')
  for(let j=0;j<16;j++)block(j*12,71,6,1,'#6584aa55')
  const x=id===1?27+69*Math.min(1,u*4)*Math.min(1,(1-u)*4):id===4?77:30
  for(let i=0;i<3;i++){
   const a=2.2*i+t*.6
   draw(3+i,Math.round(129+Math.cos(a)*28),Math.round(46+Math.sin(a)*21),28)
  }
  if(id===1){
   if(u<.56)for(let i=-2;i<=2;i++)ray(22,49+i*2,x,49+i*4,2,hue)
   const radius=(n===1||n===2?43:32)
   if(u<.55)circle(x,47,Math.min(1,u*4)*radius,hue,2)
   if(n===2&&u>.5)circle(96,47,(u-.5)*2*radius,'#ffdc7c',2)
  }
  if(id===2){
   const f=n>=3?.29:.46
   if(u<f){for(let k of [-1,1])ray(45,48,180,48+k*(1-u/f)*40,1,hue)}
   else if(u<f+.27){
    ray(45,48,180,48,n===1||n===2?17:9,hue+'77')
    ray(45,48,180,48,3,'#ffffff')
   }
  }
  if(id===3){
   const w=n===1||n===2?42:32
   circle(125,44,w,hue);circle(125,44,w*((t*(n>=3?2.5:1.6))%1),hue+'88')
   for(let i=0;i<6;i++){const a=i*TAU/6+t*.3;ray(125,44,125+w*Math.cos(a),44+w*Math.sin(a),2,'#d5faff')}
  }
  if(id===4){
   const count=n===1||n===2?7:5
   circle(x,46,35,hue+'66')
   for(let i=0;i<count;i++){
    const a=i*TAU/count+t*4,X=x+35*Math.cos(a),Y=46+35*Math.sin(a)
    circle(X,Y,n>=3?8:6,hue,3);block(X-2,Y-2,4,4,'#fff')
   }
  }
  if(id===5)for(const dx of n===2?[40,85]:[77]){
   block(dx-6,40,12,20,steel);block(dx-4,36,8,14,hue);block(dx-9,56,18,6,edge)
   if(t%.55<.27)for(let i=0;i<6;i++){
    const y=j=>j===0?38:45+Math.sin(j*5+Math.floor(t*9))*8
    ray(dx+i*13,y(i),dx+(i+1)*13,y(i+1),2,hue)
   }
  }
  draw(0,Math.round(x),47,48)
 }
 function intro(t){
  sky(t,0)
  // Paired gantry towers and a suspended shipping container.
  for(let i=0;i<14;i++){
   const x=266+i*17,y=129-rand(i+52)*53
   rect(x,y,19,51,'#563454');rect(x+2,y-4,4,5,'#563454')
   for(let k=0;k<3;k++)rect(x+4*k,y+4,2,3,'#ee8d6c')
  }
  for(const x of [272,452]){
   rect(x,52,15,155,ink);rect(x+4,51,3,147,'#413657')
   for(let j=0;j<7;j++)rect(x,59+j*18,15,6,'#ac5256')
  }
  rect(258,39,222,14,ink)
  for(let i=0;i<14;i++){const x=261+i*16;line(x,50,x+8,41,'#9c5251',2);line(x+8,41,x+16,50,'#744955',2)}
  const hook=401+Math.sin(t*.36)*27,y=90+Math.sin(t*.69)*10
  for(let k of [-1,1])rect(hook+k*20,52,2,y-52,ink)
  beam(hook-31,y,62,39);rect(hook-28,y+3,56,32,'#bd5041')
  for(let i=0;i<7;i++)rect(hook-25+i*8,y+6,4,25,'#853346')
  tape(hook-24,y+4,51);rect(hook-27,y+26,17,6,'#ffdf94')
  for(let i=0;i<12;i++){const x=247+i*22;rect(x,144,3,34,ink);rect(x,144,3,3,gold)}
  rect(246,152,234,3,ink);rect(260,173,220,33,'#282440')
  for(let i=0;i<5;i++){beam(221+i*62,206,62,42);tape(225+i*62,208,57)}
  for(let i=0;i<3;i++)conveyor(201+i*98,97,t*.45)
  cel(3,t*5,414,164+Math.sin(t*4)*3,64)
  cel(1,t*6,322,136,126,true)
  for(let j=0;j<48;j++)rect(248+rand(j)*230,210-(t*(5+j%8)+rand(j+28)*156)%159,2,1,'#ffcd7b99')
  const shade=ctx.createLinearGradient(0,0,300,0)
  shade.addColorStop(0,'#070f25fa');shade.addColorStop(.63,'#0e142cdd');shade.addColorStop(1,'#10172b00')
  ctx.fillStyle=shade;ctx.fillRect(0,0,480,270)
  rect(0,0,480,12,ink);rect(0,242,480,28,ink)
 }
 function title(){
  if(g.r)return
  $('#base').hidden=true;modal.hidden=true;hud.hidden=true;noticeTime=0;$('#notice').hidden=true
  const menu=$('#title')
  menu.hidden=false
  menu.innerHTML='<div class="brand"><small>MONSTER RECYCLING CO.</small><h1>怪物<span>回收</span>公司</h1><p>苔港工业区　/　外勤回收部</p></div><div class="mainActions">'+btn('enterGame',s.runs?'继续经营　▶':'开始经营　▶','primary')+btn('manualTitle','出勤手册')+(window.desktopGame?btn('fullscreen','切换全屏　F11')+btn('quit','退出游戏'):'')+'</div><div class="titleFoot">MRC　/　PC　2.0　　<span>'+(s.runs?'第 '+(s.loop+1)+' 周目　·　'+zones[s.stage][0]+'　·　出勤 '+s.runs+' 班':'新员工报到')+'</span></div>'
  intro(clock)
 }
 return {mapPanel,mapArt,preview,intro,title}
})()
