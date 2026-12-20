// 分区订单以实际带回的本地原料计算。已在战场消耗的特殊弹不计入。
const orders=[20,52,105,190,310,460]
const products=['缓冲垫','声呐盒','轨道钢','燃料棒','蓄电池','跃迁芯']
const districts=[
 ['软泥喷泉','避开地面标记，喷泉爆发后留下凝胶。'],
 ['晶簇共振','成对的共振波在你脚下延迟爆发。'],
 ['失控列车','横向警戒带亮起后尽快换行。'],
 ['熔炉泄漏','离开火圈，连续的喷发会追踪你。'],
 ['高压电网','交叉电网放电前，沿斜线逃离。'],
 ['裂隙潮汐','避开成环爆发的裂隙和中央冲击。']
]
const mods=[
 ['胶质装甲','受伤后无敌时间 +0.7 秒，每次出勤多 3 点耐久'],
 ['回声分裂','每三次射击，额外发射两颗追击弹'],
 ['合金货柜','货舱扩容 60%，吸附半径增加 18'],
 ['焚化引擎','超载持续 7 秒，超载期间主炮伤害翻倍'],
 ['磁能回路','回收弹消耗降低 25 个百分点，威力提高 45%'],
 ['星核反应','基础弹穿透两个额外目标，额外获得 20% 伤害']
]
function demand(g){
 const r=g.r
 return Math.max(0,orders[r.z]-g.s.delivered[r.z]-r.local)
}
function addWarning(r){
 const x=r.x,y=r.y,z=r.z
 const circle=(px,py,radius,delay)=>r.warnings.push({x:px,y:py,radius,delay})
 const strip=(vertical,delay)=>r.warnings.push({x,y,strip:true,vertical,delay,radius:17})
 if(!z)circle(x,y,24,1.7)
 if(z===1){circle(x-22,y,29,1.35);circle(x+22,y,29,1.55)}
 if(z===2)strip(false,1.4)
 if(z===3)circle(x,y,31,1.2)
 if(z===4){strip(false,1.35);strip(true,1.35)}
 if(z===5){
  for(let i=0;i<6;i++)circle(x+56*Math.cos(i*2*Math.PI/6),y+56*Math.sin(i*2*Math.PI/6),21,1.55)
  circle(x,y,21,1.15)
 }
 r.warnCD=[6,5,4,2,4,4][z]
}
function warningStep(g,dt){
 const r=g.r
 r.warnCD-=dt
 if(r.warnCD<=0)addWarning(r)
 for(const w of r.warnings){
  w.delay-=dt
  if(w.delay>0||w.fired)continue
  w.fired=true
  const d=w.strip?Math.abs(w.vertical?w.x-r.x:w.y-r.y):Math.hypot(w.x-r.x,w.y-r.y)
  if(d<w.radius)g.hurt()
  if(!r.z)r.drops.push({x:w.x,y:w.y,id:0})
 }
 r.warnings=r.warnings.filter(w=>w.delay>-.22)
}
if(typeof module!=='undefined')module.exports={orders,districts,products,mods,demand,warningStep}
