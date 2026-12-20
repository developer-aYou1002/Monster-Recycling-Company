// 每个动作独立栅格化，图集每行 8 帧，原点位于 48×48 单元的中心。
const fs=require('node:fs')
const colors={K:'100f23',B:'29273e',D:'474763',S:'747b93',L:'becdd6',W:'ffffe5',Y:'ffe376',A:'ffb132',O:'f27624',R:'b53b30',V:'6f2637',F:'ff5151',C:'71ffea',T:'28bad1',U:'166286',G:'c6ff76',I:'81e855',M:'3bba68',H:'167d60',P:'ffbafa',J:'db86ff',Q:'9751ce',Z:'532e87',X:'f15291'}
let text='scale: 3\npalette:\n'+Object.entries(colors).map(([k,c])=>' '+k+' = #'+c+'\n').join('')
let grid,time,frame
function box(x,y,w,h,c){
 x=24+Math.round(x);y=24+Math.round(y)
 for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(grid[j]&&i>=0&&i<48)grid[j][i]=c
}
function oval(x,y,w,h,c){
 for(let j=-h;j<=h;j++){
  const u=Math.round(w*Math.sqrt(1-(j/(h+.18))**2))
  box(x-u,y+j,2*u+1,1,c)
 }
}
function rod(x,y,u,v,d,c){
 const n=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)))||1
 for(let i=0;i<=n;i++)box(x+(u-x)*i/n-d/2,y+(v-y)*i/n-d/2,d,d,c)
}
function panel(x,y,w,h,c){box(x,y,w,h,'K');box(x+1,y+1,w-2,h-2,c)}
function draw(name,paint){
 for(frame=0;frame<8;frame++){
  grid=Array.from({length:48},()=>Array(48).fill('.'))
  time=frame*Math.PI/4;paint()
  text+='frame: '+name+'_'+frame+'\n'+grid.map(row=>row.join('')).join('\n')+'\n'
 }
}
function engineer(idle,rear){
 const phase=idle?0:Math.sin(time),bob=idle?Math.round(Math.sin(time)):Math.round(-2*Math.abs(phase))
 // 工靴前后换步，近腿覆盖远腿，脚尖在落地时展开。
 for(const k of [1,-1]){
  const x=k*4+phase*k*5,y=15+Math.min(0,k*Math.cos(time)*(idle?0:5))
  rod(k*4,6,x,y,8,'K');rod(k*4,6,x,y,5,k===1?'B':'D')
  panel(x-4,y,11,6,'B');box(x-2,y+1,7,2,k===1?'R':'O')
  box(x+3,y+1,2,1,'Y');box(x-3,y+4,9,1,'D')
 }
 const b=bob
 for(let j=0;j<14;j++){
  const u=1+b+Math.sin(j*.38-time)*2+j*.2
  box(-7-j,u,1,j<10?5:3,'V');box(-7-j,u,1,2,'F')
 }
 panel(-16,b-6,10,19,'D');panel(-15,b-4,7,16,'O')
 box(-14,b-2,4,8,'U');box(-14,b+1,4,5,'C');box(-14,b+1,1,4,'W')
 panel(-9,b+1,21,13,'R');box(-5,b+4,15,7,'O')
 for(const x of [-4,5]){box(x,4+b,3,8,'B');box(x,6+b,3,2,'Y')}
 panel(-5,b+9,14,5,'D');box(0,b+10,4,2,'Y')
 const hand=-10-phase*4
 rod(-7,b+5,hand,10+b,8,'K');rod(-7,b+5,hand,b+10,5,'A')
 panel(hand-4,b+9,8,6,'D');box(hand-3,b+10,5,1,'L')
 oval(0,b+2,12,3,'V');box(-7,b+1,15,2,'F')
 oval(0,b-7,15,12,'K');oval(-1,b-7,13,11,'R')
 oval(-1,b-9,13,10,'O');oval(-2,b-12,11,7,'A')
 box(-8,b-17,9,2,'Y');box(-9,b-16,4,2,'W')
 box(2,b-18,3,8,'O');box(1,b-18,2,8,'Y')
 panel(-14,b-12,31,5,'A');box(-12,b-11,24,1,'Y')
 panel(-1,b-21,8,10,'D');panel(0,b-20,6,7,'U');box(1,b-19,4,4,'W')
 if(rear){
  panel(-9,b-7,19,7,'R');box(-6,b-4,14,1,'Y')
  panel(-9,b+2,18,12,'D');panel(-6,b+3,12,9,'U');box(-5,b+6,10,5,'T');box(-4,b+6,8,1,'W')
 }else{
  oval(5,b-4,11,6,'K');panel(-5,b-9,21,11,'B')
  box(-3,b-7,17,7,'U');box(-2,b-7,15,5,'T')
  box(-1,b-7,13,3,'C');box(-1,b-7,5,2,'W')
  for(let j=0;j<5;j++)box(9-j,b-7+j,2,1,'C')
  if(!idle||frame!==6)for(let x of [3,11])box(x,b-5,2,4,'K')
  else box(1,b-4,13,1,'B')
 }
 panel(-15,b-9,10,11,'O');panel(-13,b-7,6,7,'B');box(-12,b-6,3,3,'Y')
 box(-14,b-8,5,1,'Y')
}
function slime(){
 const h=[10,9,12,14,15,13,10,8][frame],w=[16,17,14,13,12,14,16,18][frame]
 const y=[2,3,-1,-3,-3,-2,2,4][frame]
 oval(0,y,w+1,h+1,'K');oval(0,y,w,h,'H');oval(0,y-2,w-1,h-2,'M')
 oval(-1,y-3,w-2,h-3,'I');oval(-4,y-h+4,6,2,'G')
 box(-8,y-h+3,5,2,'W');box(-w+4,y-3,2,3,'G')
 const sway=Math.sin(time)*3
 rod(0,y-h,2+sway,y-h-4,2,'H');oval(-2+sway,y-h-4,3,1,'M')
 oval(5+sway,y-h-4,3,1,'G')
 for(const x of [-3,8]){
  oval(x,y,2,frame===7?0:3,'K')
  if(frame!==7)box(x-1,y-2,2,2,'W')
  box(x-2,y+4,3,1,'Y')
 }
 box(1,y+3,4,1,'H')
}
function bat(){
 const y=Math.round(Math.cos(time)*2)
 for(const k of [-1,1]){
  for(let j=0;j<15;j++){
   const top=y-4+Math.round(Math.sin(time)*j*.96)-Math.floor(j/4)
   const h=13-Math.floor(j*.7)+(j%5)
   box(k*(7+j),top,1,h,'K');box(k*(7+j),top+1,1,h-3,j%5?'Z':'Q')
   box(k*(7+j),top+1,1,2,'J')
  }
  for(let j=0;j<11;j++)box(k*(9-j*.25)-j/3,y-15+j,1+Math.floor(j*.65),1,'Z')
 }
 oval(0,y,11,10,'K');oval(0,y,10,9,'Z');oval(0,y-2,9,7,'Q')
 for(const k of [-1,1]){
  oval(k*4,y,4,4,'K');box(k*4-2,y,5,2,'Y');box(k*4-1,y+4,2,3,'W')
 }
 box(-2,y-7,5,2,'P')
}
function golem(){
 const y=Math.abs(Math.sin(time))*2
 for(let s of [-1,1]){
  panel(s*7-5,8+s*Math.sin(time)*4,10,9,'D')
  panel(s*7-5,13+s*Math.sin(time)*4,11,5,'S')
 }
 panel(-13,-12+y,27,24,'D');box(-11,-11+y,21,16,'S')
 box(-9,-13+y,16,3,'L');box(-8,-11+y,7,2,'W')
 panel(-9,-6+y,21,9,'B');box(-6,-3+y,15,2,'U')
 for(let k of [-1,1]){
  box(k*5,-4+y,4,3,'C')
  const u=k*14-5,v=k*Math.cos(time)*5
  panel(u,v,11,13,'D');box(u+1,v+1,8,7,'S');box(u+2,v+1,5,2,'L')
  for(let j=0;j<3;j++)box(u+1+3*j,v+9,2,2,'S')
 }
 box(-2,5+y,6,3,'C')
}
function ember(){
 const y=2+Math.sin(time)*2
 for(let j=-5;j<=5;j++){
  const h=Math.round(10+Math.sin(time+j*1.4)*4+6-1.2*Math.abs(j))
  box(j*2-2,y-h,5,h,'R');box(j*2-1,y-h+2,3,h,'O')
 }
 oval(0,y,14,12,'V');oval(0,y-2,13,11,'O');oval(1,y-2,10,9,'A')
 oval(0,y+2,7,6,'Y')
 for(let k of [-1,1]){
  rod(k*9,y-6,k*3,y-2,3,'V');box(k*5-1,y-2,3,4,'K')
  box(k*15,y-11+Math.sin(time+k)*6,2,3,'Y')
 }
}
function drone(){
 const y=Math.round(2*Math.sin(time))
 for(const k of [-1,1]){
  panel(k*14-4,y-5,9,14,'U')
  const w=[8,6,1,5,8,6,2,5][frame]
  box(k*14-w,y-7,2*w+1,2,'C')
  box(k*14-2,y+8,4,4+frame%3,'W')
 }
 panel(-12,y-11,25,23,'D');panel(-10,y-13,21,8,'S');box(-7,y-12,11,2,'W')
 panel(-11,y-7,23,12,'B');box(-8,y-4,17,5,'U')
 for(let k of [-1,1])box(k*5-1,y-4,4,4,'C')
 box(-6,y+7,13,2,'A');box(-1,y+6,3,4,'O')
}
function core(){
 const y=Math.sin(time)*2
 for(let k=-2;k<=2;k++)for(let j=0;j<13;j++){
  const x=k*5+Math.sin(time+j*.43+k)*j*.37
  box(x-2,y+5+j,4,2,'Z');box(x-2,y+5+j,2,2,j>10?'P':'X')
 }
 oval(0,y-3,15,13,'K');oval(0,y-3,14,12,'Z');oval(0,y-5,13,10,'X')
 oval(-4,y-12,5,2,'P');oval(1,y-3,10,9,'B')
 const h=frame===6?1:7
 oval(2,y-3,8,h,'C');oval(2+Math.sin(time)*3,y-3,4,Math.min(5,h),'U')
 box(0,y-6,3,2,'W')
}
draw('stand',()=>engineer(true,false));draw('walk',()=>engineer(false,false));draw('back',()=>engineer(false,true))
;[slime,bat,golem,ember,drone,core].forEach(fn=>draw(fn.name,fn))
// 受击姿势分别绘制眼部、肢体和外壳，末三帧破散成可回收的像素块。
function knockout(id){
 const n=frame,dy=[2,0,-2,-3,-1,1,4,6][n]
 const c=['I','Q','S','O','T','X'][id],d=['H','Z','D','V','U','Z'][id]
 const spread=[0,3,5,6,7,8,10,12][n]
 const w=[16,14,12,12,11,8,5,2][n],h=[8,10,13,12,11,8,5,2][n]
 for(const k of [-1,1]){
  if(id===0)rod(k,dy-h,k*(5+spread),dy-h-4+n,4,'M')
  if(id===1)for(let j=0;j<10;j++){
   const y=dy-4+Math.round((n-3)*j*.4)
   box(k*(w-3+j),y,1,10-j%4,'Z');box(k*(w-3+j),y,1,2,'J')
  }
  if(id===2)panel(k*(14+n)-3,dy-6+k*n,7,10,'S')
  if(id===3)rod(k*w/2,dy-h+3,k*(5+n),dy-h-5+n,5,'R')
  if(id===4)rod(k*w,dy-4,k*19,dy-9+n*2,3,'C')
  if(id===5)for(let j=1;j<=2;j++)rod(k*j*4,dy+4,k*(j*5+n),dy+16-n,3,'X')
 }
 if(id===2||id===4)panel(-w,dy-h,w*2+1,h*2+1,d)
 else oval(0,dy,w+1,h+1,'K')
 oval(0,dy,w,h,d);oval(0,dy-1,w-1,h-2,c)
 if(n<5){
  box(-6,dy-h+2,7,2,'W')
  if(id===2||id===4)panel(-10,dy-4,21,9,'B')
  for(const x of id===5?[0]:[-5,5]){
   const color=id===2||id===4?'Y':'K'
   rod(x-2,dy-2,x+2,dy+2,2,color);rod(x-2,dy+2,x+2,dy-2,2,color)
  }
 }
 for(let j=0;j<9;j++){
  const a=j*2.4+id*.52,r=9+spread
  const u=Math.round(r*Math.cos(a)),v=Math.round(r*.8*Math.sin(a))
  const size=n<4?2:n===7?3:5
  box(u-1,v-1,size,size,j%3?c:d);box(u-1,v-1,size-1,1,'W')
 }
}
for(let i=0;i<6;i++)draw('recycle'+i,()=>knockout(i))
fs.writeFileSync(__dirname+'/crew14.txt',text)
