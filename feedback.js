// 用独立序列生成火星，开关表现效果不会改变怪物、掉落或射击概率。
let fxSeed=9345
function visualRand(){
 fxSeed=fxSeed*16807%2147483647
 return fxSeed/2147483647
}
const sceneFx={events:[],kick:0,freeze:0,next:0,muzzle:0,clear:0,streak:0,burst:0}
function clearFx(){
 Object.assign(sceneFx,{events:[],kick:0,freeze:0,next:0,muzzle:0,clear:0,streak:0,burst:0})
}
function animateEvent(type,e){
 const f=sceneFx,r=g.r
 if(type==='fire'||type==='alt')f.muzzle=type==='alt'?.105:.062
 if(type==='kill'){
  f.streak=f.clear>0?f.streak+1:1;f.clear=.36
 }
 if(type==='burst')f.burst=.48
 if(g.s.calm)return
 const impact=(type==='kill'||type==='hit')&&e.impact
 const heavy=impact&&impact.heavy
 if(impact){
  if(heavy&&clock>=f.next){
   f.freeze=e.boss?.032:.018;f.next=clock+.28
   f.kick=Math.max(f.kick,e.boss?2.1:1.2)
   combatSound('thump')
  }
  if(type==='kill'&&r.chain%10===0)combatSound('chain')
 }
 const large=type==='tank'||type==='rage',power=large?3:type==='break'||type==='hurt'?1.5:type==='boom'?.8:0
 if(power){
  f.kick=Math.max(f.kick,power)
  // 只让重击短暂停顿。多次破甲合并为一次，计时、敌弹与输入保持同步。
  if((large||type==='break')&&clock>=f.next){
   f.freeze=large?.043:.022;f.next=clock+.36
  }
 }
 if(!['kill','break','tank','hit','boom','pick','hurt','alt','rage'].includes(type))return
 if(type==='hit'&&e.sparkAt>clock)return
 if(type==='hit')e.sparkAt=clock+.08
 const tint=type==='tank'||type==='break'?gold:type==='boom'?pigment(e.kind):type==='hurt'?'#ff6183':pigment(e.id??0)
 const big=type==='tank'||type==='boom'||type==='rage'
 const life=big?.42:type==='kill'?.32:.19
 f.events.push({x:e.x,y:e.y,dir:impact?impact.a:angle(r,e),heavy,type,tint,big,life,left:life,seed:visualRand()*6})
 if(f.events.length>64)f.events.shift()
}
function updateCamera(g,t,dt){
 const f=sceneFx
 f.muzzle=Math.max(0,f.muzzle-dt);f.clear-=dt;f.burst-=dt
 f.kick=Math.max(0,f.kick-15*dt)
 const x=Math.round(f.kick*Math.cos(t*131)),y=Math.round(f.kick*Math.sin(t*154))
 if(!g.s.calm&&(x||y)&&groundZone===g.r.z)ctx.translate(x,y)
}
function shock(p,u){
 const {x,y,tint}=p
 const radius=p.type==='tank'?73:44
 const outer=radius*(1-(1-u)**4)
 ctx.globalAlpha=(1-u)**2
 ring(x,y,outer,tint)
 ring(x,y,outer+2,'#fffcdc')
 ctx.globalAlpha=1
 // 共享一个爆心，像素火舌由中心向外展开，外缘先冷却。
 const size=Math.round((p.type==='tank'?34:21)*Math.sin(Math.PI*Math.sqrt(u)))
 if(size<1)return
 const hot=p.type==='tank'||p.type==='rage'
 ctx.globalAlpha=Math.min(1,(1-u)*1.7)
 for(let i=0;i<14;i++){
  const a=i*TAU/14+p.seed
  const speed=(i%2?.62:1.12)*size
  const length=Math.round(speed*(1.45-u))
  const dx=Math.cos(a),dy=Math.sin(a)
  for(let j=length;j>0;j-=2){
   const w=1+Math.round((1-j/length)*size*.36)
   rect(x+j*dx-w/2,y+j*dy-w/2-u*8,w,w,hot?'#ea5232':tint)
  }
 }
 for(let j=0;j<7;j++){
  const a=p.seed+j*TAU/7,d=size*.49
  const xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d-8*u
  const w=Math.ceil(size*(.36+.08*(j%3)))
  disk(xx,yy,w,hot?'#ff6925':tint)
  disk(xx,yy,Math.round(w*.75),hot?'#ffcb44':'#fff39a')
 }
 disk(x,y-8*u,Math.ceil(size*.64),hot?'#ffd25a':tint)
 disk(x,y-9*u,Math.ceil(size*.42),'#fffce0')
 ctx.globalAlpha=1
}
function spark(p,u){
 if(p.heavy||p.type==='kill'){
  const len=(p.heavy?34:19)*(1-u),h=p.heavy?4:2
  ctx.save()
  ctx.translate(p.x,p.y);ctx.rotate(p.dir)
  for(const k of [-1,1]){
   ctx.rotate(k*.34)
   line(-len*.35,0,len,0,p.tint+'aa',h+2)
   line(-len*.24,0,len*.8,0,'#fffde3',h)
   ctx.rotate(-k*.34)
  }
  ctx.restore()
 }
 const n=p.big?14:p.type==='hit'?4:7
 const dist=p.big?54:p.type==='kill'?22:13
 for(let j=0;j<n;j++){
  const a=p.type==='hit'||p.heavy?p.dir+(j-(n-1)/2)*.52:p.seed+TAU*j/n
  const speed=dist*(.68+.18*(j%3)),r=3+speed*(1-(1-u)**2)
  const dx=Math.cos(a),dy=Math.sin(a)
  const x=p.x+dx*r,y=p.y+dy*r+u*u*8
  const l=(1-u)*(p.big?10:4)
  line(x,y,x+dx*l,y+dy*l,j%2?p.tint:'#fff6bd',j%3===0?2:1)
 }
}
function showImpacts(dt){
 const f=sceneFx
 for(let i=f.events.length-1;i>=0;i--){
  const p=f.events[i]
  p.left-=dt
  if(p.left<=0){f.events.splice(i,1);continue}
  if(s.calm)continue
  const u=1-p.left/p.life
  if(p.type==='pick'){
   ring(p.x,p.y,3+u*8,p.tint+'8a');continue
  }
  if(p.type==='alt')continue
  if(p.big)shock(p,u)
  if(u<.36&&!p.big){
   const l=Math.ceil(9-u*20)
   rect(p.x-l,p.y-1,l*2,2,'#ffef96');rect(p.x-1,p.y-l,2,l*2,'#fffef5')
  }
  ctx.globalAlpha=1-u*u
  spark(p,u)
  ctx.globalAlpha=1
 }
}
function weaponBarrel(g,t){
 const r=g.r,hot=r.burst>0,energy=g.s.lv[0]>5
 const a=r.aim,flash=sceneFx.muzzle
 const back=Math.sin(a)<-.62
 const x=r.x+(Math.cos(a)>=0?1:-1)*(back?8:3),y=r.y+(back?-1:4)
 const len=15+Math.min(5,g.s.lv[0])-Math.round(flash*(r.evo&&r.salvos%r.period===0?72:40))
 const color=r.evo?builds.specs[g.s.branch].color:hot?gold:energy?'#de96ff':aqua
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(a)
 rect(1,-4,len+2,9,ink);rect(2,-3,len,6,'#4f5872')
 rect(2,-3,len,1,'#a1abc0');rect(4,-1,len-3,2,color)
 rect(len,-5,5,11,ink);rect(len+1,-4,3,8,'#536881')
 rect(len+2,-3,2,6,color);rect(0,1,5,4,ink);rect(1,2,3,2,gold)
 for(let i=0;i<Math.min(4,g.s.lv[0]);i++)rect(5+i*3,1,2,2,gold)
 if(hot||energy){rect(1,-5,9,2,ink);rect(3,-5,6,1,color)}
 if(r.evo){
  if(g.s.branch>=3){
   for(let k of [-1,1]){
    rect(6,k*5-2,len-2,4,ink)
    rect(7,k*5-1,len-4,2,color)
    if(g.s.branch===3)gemMark(len,k*5,3,color)
    if(g.s.branch===4)rotor(len,k*5,t*7,5,color)
    if(g.s.branch===5){rect(len,k*5-1,8,2,gold);disk(len+7,k*5,2,color)}
   }
  }else{
  const rail=g.s.branch===2
  for(const k of [-1,1]){
   rect(7,k*5-2,rail?len+2:len-2,4,ink)
   rect(8,k*5-1,rail?len:len-4,2,color)
   if(!rail)rect(len,k*5-2,5,4,'#ce5637')
  }
  }
  for(let i=0;i<r.period;i++)rect(3+i*2,-2,1,3,i<r.salvos%r.period?color:ink)
 }
 if(flash>0&&!g.s.calm){
  const n=hot?14:10
  for(let j=0;j<n;j++){
   const w=Math.floor((1-j/n)*(hot?6:4))
   rect(len+5+j,-w,1,w*2+1,j<4?'#fffce1':color)
  }
 }
 ctx.restore()
}
let bus,noise
const soundUntil={}
function mixer(){
 if(bus)return bus
 bus=audio.createDynamicsCompressor()
 bus.threshold.value=-15;bus.knee.value=10;bus.ratio.value=6
 bus.attack.value=.003;bus.release.value=.13;bus.connect(audio.destination)
 noise=audio.createBuffer(1,Math.floor(audio.sampleRate*.46),audio.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=rand(i+919)*2-1
 return bus
}
function noiseHit(hz,len,level){
 const output=mixer(),t=audio.currentTime
 const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),amp=audio.createGain()
 source.buffer=noise;filter.type='lowpass'
 filter.frequency.setValueAtTime(hz,t);filter.frequency.exponentialRampToValueAtTime(180,t+len)
 amp.gain.setValueAtTime(level,t);amp.gain.exponentialRampToValueAtTime(.0001,t+len)
 source.connect(filter).connect(amp).connect(output);source.start();source.stop(t+len)
}
function combatSound(type){
 if(!audio||s.muted)return
 const t=audio.currentTime
 if(soundUntil[type]>t)return
 soundUntil[type]=t+({fire:.053,hit:.058,kill:.065,break:.11,arc:.075,pick:.045}[type]||.08)
 switch(type){
 case 'thump':tone(124,38,.2,.15,'sine');noiseHit(1900,.115,.13);break
 case 'support':tone(455,1010,.13,.045,'triangle');tone(682,1515,.13,.024,'sine');break
 case 'chain':tone(520+Math.min(10,g.r.chain/10)*48,1360,.18,.041,'triangle');break
 case 'scatter':noiseHit(2100,.22,.2);tone(120,32,.19,.14,'triangle');break
 case 'rail':tone(1640,160,.24,.08,'triangle');noiseHit(6500,.13,.1);break
 case 'volley':tone(225,56,.32,.1,'sawtooth');break
 case 'fire':
  noiseHit(5200,.065,.073);tone(g.r.burst>0?285:190,65,.1,.07,'triangle');break
 case 'hit':noiseHit(3700,.048,.07);tone(820,290,.052,.028,'triangle');break
 case 'kill':tone(350+Math.min(sceneFx.streak,8)*38,78,.14,.065,'sine');noiseHit(2100,.12,.085);break
 case 'break':tone(1900,465,.16,.055,'triangle');noiseHit(8400,.22,.16);break
 case 'boom':noiseHit(2600,.24,.2);tone(130,37,.27,.15,'sine');break
 case 'tank':case 'rage':
  noiseHit(7200,.41,.34);tone(158,32,.43,.25,'sine');tone(78,30,.41,.14,'triangle');break
 case 'alt':tone(200,42,.2,.08,'sawtooth');noiseHit(3550,.1,.1);break
 case 'pick':tone(700+g.r.cargo.length%5*92,1270,.082,.03,'sine');break
 case 'arc':noiseHit(6300,.14,.09);tone(740,70,.17,.018,'sawtooth');break
 }
}

// 战斗结算已写入存档，以下只播放最后一帧与破碎动画，不再推进敌人或发放收益。
let finale=null
function finalBlow(result){
 const still=document.createElement('canvas')
 still.width=canvas.width;still.height=canvas.height
 still.getContext('2d').drawImage(canvas,0,0)
 finale={still,result,age:0,note:0}
 combatSound('tank')
 hud.hidden=true
}
function showFinale(dt){
 const v=finale
 v.age+=dt
 const {x,y,id}=v.result.boss,c=pigment(id),u=v.age
 const drift=Math.max(0,1-u*3)
 ctx.drawImage(v.still,Math.round(3*drift*Math.sin(u*157)),Math.round(2*drift*Math.cos(u*165)),480,270)
 rect(0,0,480,270,'rgba(9,8,25,'+Math.min(.82,u*1.42)+')')
 if(u<.64)shock({x,y,tint:gold,type:'tank',seed:1},u/.64)
 for(let j=0;j<40;j++){
  const a=j*2.4,h=(36+rand(j+45)*117)*(1-Math.exp(-6*u))
  const xx=x+h*Math.cos(a),yy=y+h*Math.sin(a)+u*u*55
  const w=1+Math.floor((1-Math.min(u,1))*6)
  rect(xx,yy,w,w,j%3?c:gold)
 }
 const progress=clamp((u-.25)/.47,0,1),k=progress*progress*(3-2*progress)
 const px=x+(240-x)*k,py=y+(108-y)*k
 disk(px,py,16,ink);ring(px,py,16,c);ring(px,py,20,c+'99')
 for(let j=-10;j<=10;j++){
  const w=10-Math.abs(j)
  rect(px-w,py+j,w+1,1,j<0?'white':c)
  rect(px+1,py+j,w,1,j<0?c:shadowTint(id))
 }
 if(u>.57){
  ctx.globalAlpha=clamp((u-.57)*6,0,1)
  ctx.textAlign='center';ctx.font='bold 14px sans-serif'
  ctx.fillStyle='#fff4d5';ctx.fillText(zones[id][1]+'  ·  已击破',240,150)
  ctx.font='bold 10px sans-serif';ctx.fillStyle=c
  ctx.fillText(v.result.contract?.trek?'远征完成':v.result.contract?'深层合约  /  '+v.result.contract.level+' 层完成':'回收核心  /  '+mods[id][0],240,168)
  ctx.globalAlpha=1
 }
 if(u>.31+v.note*.13&&v.note<4){
  const hz=[330,494,659,988][v.note++]
  tone(hz,hz,.45,.085,'triangle')
 }
 if(u>=1.42){finale=null;base();report(v.result)}
}
