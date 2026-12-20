// node art/demo.cjs <临时帧目录>，预览与游戏共用同一张图集。
const {chromium}=require('playwright-core')
const {execFileSync}=require('node:child_process')
const fs=require('node:fs'),path=require('node:path')
;(async()=>{
 const dir=process.argv[2];fs.mkdirSync(dir,{recursive:true})
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage()
  await p.setContent('<canvas width="672" height="314"></canvas><img src="data:image/png;base64,'+fs.readFileSync(__dirname+'/crew14.png').toString('base64')+'">')
  for(let n=0;n<32;n++){
   const data=await p.evaluate(n=>{
    const canvas=document.querySelector('canvas'),c=canvas.getContext('2d'),sheet=document.querySelector('img')
    c.imageSmoothingEnabled=false
    c.fillStyle='#121327';c.fillRect(0,0,672,314)
    for(let j=0;j<2;j++)for(let i=0;i<(j?6:3);i++){
     const x=6+110*i+(j?0:165),y=6+154*j
     c.fillStyle='#22243e';c.fillRect(x,y,106,148)
     const a=j?i+3:i
     const down=j&&n>=24
     const row=down?a+6:a
     c.fillStyle='#111126';c.fillRect(x+24,y+100,60,6)
     c.drawImage(sheet,n%8*48,row*48,48,48,x+5,y+9-(down?Math.round(9*Math.sin((n-24)*Math.PI/8)):0),96,96)
     c.textAlign='center';c.fillStyle=j?['#9dea69','#da98ff','#92eaff','#ff9952','#4dffee','#ff78b2'][i]:'#ffd261'
     c.font='bold 16px sans-serif';c.fillText((j?['凝胶','音翼','铁矿','火种','电池','星核']:['待机','跑动','背面'])[i],x+53,y+133)
    }
    return canvas.toDataURL().split(',')[1]
   },n)
   fs.writeFileSync(path.join(dir,n+'.png'),Buffer.from(data,'base64'))
  }
 }finally{await browser.close()}
 execFileSync('ffmpeg',['-v','error','-y','-framerate','12','-i',dir+'/%d.png','-filter_complex','split[x][y];[x]palettegen[p];[y][p]paletteuse=dither=none','-loop','0',__dirname+'/../preview/crew14.gif'])
})()
