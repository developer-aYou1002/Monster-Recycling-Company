// 预览图使用和游戏一致的图集，不依赖游戏运行时状态。
const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
;(async()=>{
 const dir=process.argv[2];fs.mkdirSync(dir,{recursive:true})
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage()
  const src=fs.readFileSync(__dirname+'/boss.png').toString('base64')
  await page.setContent('<canvas width="708" height="520"></canvas><img src="data:image/png;base64,'+src+'">')
  for(let n=0;n<32;n++){
   const data=await page.evaluate(n=>{
    const img=document.querySelector('img'),canvas=document.querySelector('canvas')
    const c=canvas.getContext('2d')
    c.imageSmoothingEnabled=false
    c.fillStyle='#101126';c.fillRect(0,0,708,520)
    const frame=n<20?n:20+n%4
    for(let i=0;i<6;i++){
     const x=i%3*234+6,y=Math.floor(i/3)*257+6
     const color=['#adf579','#d3a3ff','#91dbff','#ff9f6a','#71ffed','#ff8ebd'][i]
     c.fillStyle='#1e213a';c.fillRect(x,y,228,251)
     c.fillStyle=color+'12'
     for(let j=0;j<9;j++){c.fillRect(x+2+j*28,y,1,219);c.fillRect(x,y+4+j*26,228,1)}
     c.fillStyle='#13142b';c.fillRect(x+48,y+174,132,10)
     c.drawImage(img,frame%12*112,(i*2+Math.floor(frame/12))*112,112,112,x+2,y,224,224)
     c.fillStyle=color;c.font='bold 19px sans-serif';c.textAlign='center'
     c.fillText(['胶王布丁','回声翼兽','重装堡垒','熔岩巨像','雷云哨兵','吞星核心'][i],x+114,y+237)
    }
    return canvas.toDataURL().split(',')[1]
   },n)
   fs.writeFileSync(path.join(dir,n+'.png'),Buffer.from(data,'base64'))
  }
 }finally{await browser.close()}
 execFileSync('ffmpeg',['-v','error','-y','-framerate','12','-i',dir+'/%d.png','-filter_complex','split[x][y];[x]palettegen[p];[y][p]paletteuse=dither=none','-loop','0',__dirname+'/../preview/elite.gif'])
})()
