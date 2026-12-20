const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
process.chdir(path.join(__dirname,'..'))
require('../build.cjs')
const out='windows/MRC-1.8-Win64.exe'
execFileSync('go',['build','-trimpath','-buildvcs=false','-ldflags=-s -w -H=windowsgui','-o',out,'launcher_windows.go'],
 {stdio:'inherit',env:{...process.env,GOOS:'windows',GOARCH:'amd64',CGO_ENABLED:'0'}})
const exe=fs.readFileSync(out),pe=exe.readUInt32LE(60)
assert.equal(exe.toString('ascii',pe,pe+4),'PE\0\0')
assert.equal(exe.readUInt16LE(pe+4),0x8664)
assert.equal(exe.readUInt16LE(pe+24+68),2)
assert(exe.includes(fs.readFileSync('怪物回收公司.html')))
console.log(out,exe.length,'bytes',require('node:crypto').createHash('sha256').update(exe).digest('hex'))
