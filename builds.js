// 每个分支有两个独立联动条件，按出勤时的副武器等级和核心锁定。
const builds=(()=>{
 const specs=[
  {name:'脉冲枪',level:0},
  {name:'熔芯霰炮',skill:'爆破突进',level:2,tool:1,mod:0,passive:'近距扇射',action:'突进增伤 1.4 秒，贴脸双爆，命中三只冷却减半',link:'突进令锯盘立即就绪',core:'落点命中恢复 1 耐久并超载 0.75 秒',color:'#ff9257'},
  {name:'极光轨炮',skill:'蓄力贯穿',level:2,tool:2,mod:1,passive:'百步外增伤 34%',action:'按住 E 蓄力，松开贯穿，后排每层增伤 35%',link:'命中后追加一次雷击',core:'贯穿两只返还一半冷却',color:'#60eaff'},
  {name:'霜环投射器',skill:'极寒陷阱',level:3,tool:0,mod:2,passive:'冰冻增伤 25%',action:'在瞄准点布下冰场，减速后周期碎冰破甲',link:'弹跳胶弹使冰场扩至 68',core:'冰场持续吸取掉落',color:'#9cbcff'},
  {name:'绯刃切割机',skill:'公转刃阵',level:4,tool:1,mod:3,passive:'双向回旋刃',action:'贴敌绕行，环刃切割并拦截碰到的敌弹',link:'环刃额外增加两片',core:'拦下敌弹续超载 0.25 秒',color:'#ff83ab'},
  {name:'伏特工程炮',skill:'架设电塔',level:5,tool:2,mod:4,passive:'连锁放电',action:'瞄准架塔，间歇电击附近目标，站近加速',link:'电塔额外跳跃两次',core:'电塔首次开火补一发本区弹',color:'#ffe37b'}
 ]
 const mastery=['','突进后无敌延长至 0.65 秒','蓄力时间缩短至 0.56 秒','冰场结束前追加碎冰冲击','刃阵持续时间延长 0.8 秒','电塔始终以近身速度开火']
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 const aim=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)
 function kit(s,r){
  const spec=specs[s.branch]
  return {mix:r.tool.rank&&r.evo?mixes.findIndex(m=>m.tool===r.tool.id&&m.mod===s.mod):-1,master:!!s.mastery[s.branch-1],link:!!(r.evo&&r.tool.rank&&r.tool.id===spec.tool),core:!!(r.evo&&s.mod===spec.mod),nodes:[],blades:[],sparks:[],blocked:0}
 }
 function arc(g,from,count,power,range,first,breakAll=false,slow=false){
  const r=g.r,seen=new Set()
  for(let j=0;j<count;j++){
   let to=first,limit=range
   if(!to)for(const e of r.enemies){
    if(e.dead||seen.has(e))continue
    const d=dist(e,from)
    if(d<=limit){to=e;limit=d}
   }
   if(!to)break
   first=null;seen.add(to)
   if(slow)to.slow=Math.max(to.slow,1.5)
   r.kit.sparks.push({x:from.x,y:from.y,tx:to.x,ty:to.y,life:.16})
   g.damage(to,power,aim(from,to),j===0||breakAll)
   from=to
  }
 }
 function frost(g,p,rad,power,crack){
  for(const e of g.r.enemies){
   if(e.dead||dist(p,e)>rad+e.size)continue
   const frozen=e.slow>0
   e.slow=Math.max(.96,e.slow);e.frozenUntil=g.r.elapsed+.96
   g.damage(e,power*(crack&&frozen?2:1),aim(p,e),crack&&frozen)
  }
 }
 function passive(g,enemy,dmg){
  const r=g.r,k=r.kit
  if(g.s.branch===3){
   g.fire(r,r.aim,dmg*1.4)
   Object.assign(r.shots.at(-1),{evolved:3,manual:false})
  }else if(g.s.branch===4){
   for(const sign of [-1,1])k.blades.push({x:r.x,y:r.y,a:r.aim+sign*.22,age:0,hits:new Set(),power:dmg*(1+r.evo*.35)})
  }else if(enemy&&!enemy.dead)arc(g,r,2+r.evo,dmg*1.7,108,enemy)
 }
 function cast(g,input){
  const r=g.r,k=r.kit,id=g.s.branch
  const target=input.aim||r.enemies.filter(e=>!e.dead).sort((a,b)=>dist(r,a)-dist(r,b))[0]||r
  const loc={x:Math.min(466,Math.max(14,target.x)),y:Math.min(229,Math.max(46,target.y))}
  const radius=id===3?(k.link?68:49)+(r.path===1||r.path===2?14:0):id===4?36:103
  k.nodes.push({...loc,id,radius,left:[0,0,0,r.path===2?4:3,k.master?3.4:2.6,4][id],pulse:0,first:true})
  if(id===5&&r.path===2)k.nodes.push({...k.nodes.at(-1),x:r.x,y:r.y,left:2,first:false})
  if(id===3&&r.path===4){
   for(const e of r.enemies)if(!e.dead&&dist(loc,e)<=radius+e.size)g.damage(e,g.stat(0)*4,aim(loc,e),true)
  }
  r.skillCD=[0,0,0,4.15,3.8,5][id];r.casts++
  g.fx('deploy',r,id)
 }
 function step(g,dt){
  const r=g.r,k=r.kit,dmg=g.stat(0)
  k.sparks=k.sparks.filter(l=>(l.life-=dt)>0)
  for(const b of k.blades){
   b.age+=dt
   if(b.age>=.39){
    if(!b.back){b.back=true;b.hits.clear()}
    if(dist(b,r)<9){b.age=2;continue}
    b.a=aim(b,r)
   }
   b.x+=Math.cos(b.a)*dt*292;b.y+=Math.sin(b.a)*dt*292
   for(const e of r.enemies)if(!e.dead&&!b.hits.has(e)&&dist(e,b)<8+e.size){
    b.hits.add(e);g.damage(e,b.power,b.a,b.back||r.evo===3)
   }
  }
  k.blades=k.blades.filter(b=>b.age<1.4)
  for(const p of k.nodes){
   p.left-=dt;p.pulse-=dt
   if(p.id===3&&p.left<=0){
    if(k.master)frost(g,p,p.radius+14,dmg*6,true)
    if(r.path===2)frost(g,p,p.radius,dmg*5,true)
   }
   if(p.id===4){
    const n=2+r.evo+(k.link?2:0)+(r.path===1||r.path===2?2:0)
    p.orbit=[]
    for(let i=0;i<n;i++){
     const a=r.elapsed*6+i*Math.PI*2/n
     const blade={x:r.x+Math.cos(a)*36,y:r.y+Math.sin(a)*36}
     p.orbit.push(blade)
     for(const e of r.enemies)if(!e.dead&&!(e.cutUntil>r.elapsed)&&dist(blade,e)<10+e.size){
      e.cutUntil=r.elapsed+(r.path===2?.11:.16);g.damage(e,dmg*(1.6+r.evo*.45),aim(r,e),true)
     }
     for(const h of r.hazards)if(h.life>0&&dist(blade,h)<(r.path>=3?16:11)){
      h.life=0;k.blocked++
      if(r.path===4&&k.blocked%3===0){r.free++;r.freeId=r.z}
      if(k.core&&r.burst<7)r.burst=Math.min(7,Math.max(0,r.burst)+.25)
     }
    }
    r.hazards=r.hazards.filter(h=>h.life>0)
   }else if(p.pulse<=0){
    if(p.id===3){
     frost(g,p,p.radius,dmg*(1.4+r.evo*.5),true);p.pulse+=r.path>=3?.32:.45
     if(k.core)r.magnet=Math.max(r.magnet,.5)
    }else{
     const near=dist(p,r)<(r.path>=3?82:58)
     if(r.path===4&&near)r.skillCD=Math.max(0,r.skillCD-.14)
     arc(g,p,2+(k.link?2:0)+(r.path===1||r.path===2?2:0),dmg*(1.6+r.evo*.6)*(near?1.25:.65),p.radius)
     p.pulse+=(k.master||near)?.29:.65
     if(p.first&&k.core){r.free++;r.freeId=r.z}
    }
    p.first=false
   }
  }
  k.nodes=k.nodes.filter(p=>p.left>0)
 }
 // A support is a triggered effect, never a cast. It cannot recurse into relics.
 function support(g,input){
  const r=g.r,{id,rank,right}=r.assist,high=rank===2,dmg=g.stat(0)
  const nearest=r.enemies.filter(e=>!e.dead).sort((a,b)=>dist(r,a)-dist(r,b))[0]
  const p=id===3?(input.aim||nearest||r):r
  let radius=20
  if(id===1&&right){
   if(r.casts%2)return
   r.hp=Math.min(r.maxHP,r.hp+rank)
  }else if(id===1||id===3&&right){
   radius=id===1?(high?62:46):48
   for(const e of r.enemies)if(!e.dead&&dist(p,e)<=radius+e.size)
    g.damage(e,dmg*(id===1?3:high?5:3),aim(p,e),true)
  }else if(id===2){
   if(right){r.free+=rank;r.freeId=r.z}
   else{
    g.fire(r,r.aim,dmg*(high?5:3))
    Object.assign(r.shots.at(-1),{evolved:2,pierce:6,manual:false})
   }
  }else if(id===3){
   radius=high?58:42;frost(g,p,radius,dmg*2,false)
  }else if(id===4){
   if(right){
    radius=39;r.guardBlade=r.elapsed+(high?1:.6)
   }else for(let j=0;j<rank;j++)r.kit.blades.push({x:r.x,y:r.y,a:r.aim+(high?j*.18-.09:0),age:0,hits:new Set(),power:dmg*3})
  }else if(right)r.rapid=Math.max(r.rapid||0,r.elapsed+(high?1.2:.8))
  else arc(g,r,high?5:3,dmg*2,122)
  r.echo={x:p.x,y:p.y,radius,at:r.elapsed}
  g.fx('support',p,id)
 }
 const mixes=[
  {tool:0,mod:3,name:'余烬',desc:'超载时施放技能续时 1 秒'},
  {tool:1,mod:1,name:'回声刃',desc:'施放技能令锯盘就绪并返还 20% 冷却'},
  {tool:2,mod:2,name:'电磁牵引',desc:'施放技能全场吸附 2 秒并刷新线圈'},
  {tool:0,mod:0,name:'再生',desc:'每两次技能修复 2 点耐久'},
  {tool:1,mod:4,name:'切屑回收',desc:'每两次技能补充 2 发本区弹'},
  {tool:2,mod:5,name:'裂变',desc:'施放技能向附近最多 6 个目标放电破甲'}
 ]
 function combo(g){
  const r=g.r
  switch(r.kit.mix){
   case 0:if(r.burst>0&&r.burst<8)r.burst=Math.min(8,r.burst+1);break
   case 1:r.tool.cd=0;r.skillCD*=.8;break
   case 2:r.magnet=Math.max(r.magnet,2);r.tool.cd=0;break
   case 3:if(!(r.casts%2))r.hp=Math.min(r.maxHP,r.hp+2);break
   case 4:if(!(r.casts%2)){r.free+=2;r.freeId=r.z}break
   case 5:arc(g,r,6,g.stat(0)*6,132,null,true);break
  }
 }
 return {support,mixes,combo,mastery,specs,kit,cast,passive,step,frost,arc}
})()
if(typeof module!=='undefined')module.exports=builds
