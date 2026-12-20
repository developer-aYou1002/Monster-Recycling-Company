// 112px 画格，四个动作共 24 帧。逐行填色并为轮廓补两层暗边。
const fs=require('node:fs')
const colors='100e21 262039 423952 62647b 959bb0 d4e0e0 fffde3 862e39 dc4a38 f78035 ffb839 ffed84 104764 12839a 20cacc 86fff3 2e1957 562e8c 944dd1 d692ff ffd2fb 812860 de3779 ff82b6 175853 198358 49c955 9aef5e e5ff90'.split(' ')
const keys='KabcdefghijklmnoqrstuvwxyzABC'
let txt='scale: 2\npalette:\n'+colors.map((v,i)=>' '+keys[i]+' = #'+v+'\n').join('')
let grid,f,t,b,w,p,r
const {sin,cos,round,abs}=Math
function box(x,y,u,v,c){
 x=round(x)+56;y=round(y)+56
 for(let j=y;j<y+round(v);j++)for(let i=x;i<x+round(u);i++)if(grid[j]&&i>=0&&i<112)grid[j][i]=c
}
function o(x,y,u,v,c){
 u=round(u);v=round(v)
 for(let j=-v;j<=v;j++){let d=round(u*Math.sqrt(1-(j/(v+.16))**2));box(x-d,y+j,d*2+1,1,c)}
}
function bar(x,y,X,Y,d,c){
 let n=Math.ceil(Math.max(abs(x-X),abs(y-Y)))||1
 for(let i=0;i<=n;i++)box(x+(X-x)*i/n-d/2,y+(Y-y)*i/n-d/2,d,d,c)
}
function gem(x,y,d,c){
 for(let i=-d;i<=d;i++)box(x-d+abs(i),y+i,2*(d-abs(i))+1,1,c)
}
function plate(x,y,u,v,c){
 box(x,y,u,v,0);box(x+2,y+2,u-4,v-4,c);box(x+3,y+2,u-6,2,5)
 box(x+2,y+v-5,u-4,3,1)
}
function light(x,y,d,c){
 o(x,y,d+2,d+2,0);o(x,y,d,d,c);o(x-1,y-1,d*.6,d*.6,6)
}
function pudding(){
 const y=round(3*b+9*w-6*p),h=25-y*.52,u=32+y*.53
 for(let k of [-1,1]){
  const a=k*(35+w*4),v=-7+sin(t+k)*3-11*w-18*p
  o(a+sin(t)*3,v,6,7,25);o(a,v-2,5,4,27);box(a-2,v-4,3,2,28)
  o(k*39,v+14,3,3,26)
 }
 o(0,y,u,h,24);o(0,y-3,u-1,h-3,25);o(0,y-6,u-3,h-6,26)
 o(0,y-9,u-6,h-9,27);o(-12,y-h+7,8,3,28);o(-16,y-h+6,3,2,6)
 for(let k=-2;k<=2;k++){o(k*12,18+y*.4-abs(k)*2,8,6,25);o(k*12-1,16+y*.4-abs(k)*2,6,4,26)}
 for(let k of [-1,1]){
  o(k*13,y-1,5,7,0);o(k*13-1,y-3,2,3,r?8:6)
  bar(k*19,y-10-3*w,k*7,y-9+4*w,3,24);o(k*20,y+5,4,2,23)
 }
 o(0,y+7,6+6*p,2+6*p,0);o(0,y+9+4*p,4,1+2*p,22)
 const Y=y-h+6
 for(let k of [-1,0,1]){
  let x=k*13+sin(t)*2,v=Y-12+abs(k)*4-w*4
  bar(k*10,Y,x,v,7,7);bar(k*10,Y,x,v,5,10);light(x,v,3,k?10:22)
 }
 plate(-16,Y-3,32,10,10);box(-13,Y,26,3,11);gem(0,Y+1,7,7);gem(0,Y,5,22);gem(-1,Y-1,2,6)
}
function wing(){
 const y=b*3
 for(const k of [-1,1]){
  const lift=sin(t)*21-14*w+14*p
  for(let j=0;j<42;j++){
   let q=j/41,Y=y-5-12*sin(q*2.7)+q*lift
   let h=round(7+25*(1-q)+7*abs(sin(q*9)))
   box(k*(9+j),Y,1,h,16);box(k*(9+j),Y+3,1,h*.65,17)
   box(k*(9+j),Y,1,3,18);box(k*(9+j),Y,1,1,20)
   if(j%13<2)box(k*(9+j),Y+3,1,h-3,18)
  }
  for(let j=0;j<25;j++){
   let x=k*(23-j*.34),v=y-31+j-4*w
   box(x-j*.34,v,j*.68+2,1,18);box(x-j*.21,v+3,j*.42+1,1,16)
  }
  gem(k*26,y-14+lift*.43,6,19);gem(k*26,y-15+lift*.43,3,6)
 }
 o(0,y+13,14,14,16);gem(0,y+21,12,18);gem(0,y+21,7,19)
 o(0,y,22,17,16);o(0,y-6,19,12,18);o(0,y-9,13,8,19)
 for(let k of [-1,1]){
  o(k*10,y,9,8,0);bar(k*14,y-2-2*w,k*5,y+1,4,r?8:10)
  box(k*11-2,y-2,3,3,6)
  gem(k*8,y+10,4,6)
 }
 o(0,y+9,5,2+7*p,0);gem(0,y-12,6,16);gem(0,y-12,4,15)
}
function fortress(){
 const y=b*2+4*w-3*p
 for(let k of [-1,1]){
  let x=k*17-11,v=17+sin(t)*k*4
  plate(x,v,22,18,3);box(x+4,v+7,14,3,4)
  plate(k*18-6,y-31,12,21,2);box(k*18-3,y-26,6,3,9)
 }
 plate(-25,y-22,50,49,3);plate(-19,y-27,38,14,4)
 box(-16,y-21,32,3,10);plate(-22,y-14,44,20,1)
 box(-16,y-7,32,6,12);box(-12,y-6,24,3,14)
 light(0,y-5,5+2*w,r?8:15)
 for(let j=0;j<6;j++)box(-14+j*5,y+10,3,9,1)
 for(let k of [-1,1]){
  const x=k*(36-3*w),v=y+sin(t)*k*4-12*w+8*p
  plate(x-11,v-16,22,39,3);plate(x-13,v-14,26,14,4)
  for(let j=-1;j<=1;j++)bar(x+j*6-2,v-5,x+j*6+1,v-10,3,1)
  o(x,v+10,11,11,1);o(x,v+10,9,9,4);o(x,v+10,7,7,0);o(x,v+10,4+w*2,4+w*2,14)
  if(p)gem(x,v+10,round(12*p),6)
 }
}
function magma(){
 const y=b*2+6*w
 for(let j=-7;j<=7;j++){
  const h=round(29+10*cos(j*2+t)+6*w-abs(j)*1.5)
  bar(j*4,2,j*4+sin(t+j)*5,-h,8,8);bar(j*4,2,j*4+sin(t+j)*5,-h+4,5,10)
 }
 o(0,y,28,26,7);o(0,y-3,26,22,9);o(0,y-7,22,16,10)
 for(const k of [-1,1]){
  for(let j=0;j<24;j++){
   const x=k*(18+12*sin(j*.075)),v=y-8-j
   o(x,v,8-j*.32,3,1);o(x,v-1,6-j*.25,2,j>16?10:7)
  }
  bar(k*19,y-9,k*6,y-2,8,0);bar(k*17,y-6,k*7,y-1,3,6)
  const x=k*(36+5*p),v=11+sin(t+k)*4-17*w-6*p
  o(x,v,12,14,1);o(x,v-3,10,10,7)
  for(let j=-1;j<=1;j++){gem(x+j*6,v-3+abs(j)*2,5,2);gem(x+j*6,v-4+abs(j)*2,3,9)}
  bar(x-6,v+5,x+3,v+8,2,10)
 }
 gem(0,y+12,14,1);gem(0,y+11,round(7+w*4+5*p),8);gem(0,y+11,5,11);gem(0,y+10,3,6)
}
function storm(){
 const y=b*4
 for(let k of [-1,1]){
  const x=k*(34+5*w),v=y+4*cos(t+k)-5*w
  bar(k*17,y,x,v,9,2);plate(x-8,v-16,17,37,12)
  for(let j=0;j<4;j++)box(x-7,v-11+j*6,15,3,14)
  const d=round(4+abs(sin(t*1.5))*10)
  plate(x-d-2,v-21,2*d+4,7,3);box(x-d,v-19,d*2,2,15)
  plate(x-10,v+6,21,16,3);box(x-6,v+12,13,4,0)
  for(let j=0;j<11+9*p;j++)box(x-5+j*.25,v+19+j,11-j*.5,1,j<6?6:14)
  if(w)gem(k*25,v-28,round(w*5),15)
 }
 o(0,y,24,23,12);o(0,y-5,22,17,4);o(-4,y-10,16,9,5)
 plate(-23,y-11,46,24,1)
 for(let j=-1;j<=1;j++)light(j*13,y,4,j===0?10:14)
 gem(0,y+20,9,1);gem(0,y+19,6,14);gem(0,y+18,3,6)
 if(w||p)for(let k of [-1,1])for(let j=0;j<6;j++)bar(k*(26+j*2),y-14+j*5,k*(32+j*2),y-10+j*5,2,15)
}
function voidEye(){
 for(let k=0;k<8;k++){
  for(let j=12;j>=0;j--){
   const a=k*Math.PI/4+.25*sin(t)+.52*sin(j*.25+t+k*.7)*(1-w),d=16+j*(2.57-.8*w+.45*p)
   const x=d*cos(a),y=d*sin(a),u=8-j*.47
   o(x,y,u+1,u+1,0);o(x,y,u,u,21);o(x-1,y-2,u*.68,u*.68,22)
   if(j%4===0)o(x,y-2,u*.43,u*.43,23)
   if(j===12)gem(x,y,4,20)
  }
 }
 o(0,0,27,27,0);o(0,0,25,25,21);o(0,-2,23,23,22)
 for(let i=0;i<12;i++){const a=i*Math.PI/6+t;gem(22*cos(a),22*sin(a),3,20)}
 o(0,0,20,20,0);const h=round(16-10*w+2*p)
 o(0,0,18,h,20);o(3*sin(t),0,13,h,13);o(3*sin(t),0,11,h-2,15)
 o(3*sin(t),0,4+6*p,h-2,0);o(-5,-h*.45,4,3,6);o(5,2,2,2,6)
}
for(const fn of [pudding,wing,fortress,magma,storm,voidEye]){
 for(f=0;f<24;f++){
  grid=Array.from({length:112},()=>Array(112).fill(null))
  t=f*Math.PI/4;b=cos(t);w=f>=8&&f<16?(f-7)/8:0;p=f>=16&&f<20?(20-f)/4:0;r=f>=20
  if(r){w=.3;p=.35}
  fn()
  if(r)for(let i=0;i<8;i++){
   const a=i*Math.PI/4+t*.32
   gem(47*cos(a),47*sin(a),4,8);gem(47*cos(a),47*sin(a),2,11)
  }
  txt+='frame: '+fn.name+'_'+f+'\n'
  for(let j=0;j<112;j++)txt+=grid[j].map((c,i)=>{
   if(c!==null)return keys[c]
   for(let d of [1,2])if([[d,0],[-d,0],[0,d],[0,-d]].some(([x,y])=>grid[j+y]?.[i+x]!=null))return 'K'
   return '.'
  }).join('')+'\n'
 }
}
fs.writeFileSync(__dirname+'/boss.txt',txt)
