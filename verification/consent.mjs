// No inference or model downloads. The first context uses the real page and service
// worker. The second intercepts worker messages and simulates saved model metadata.
import {chromium,webkit,devices} from 'playwright-core'
import {serve} from './serve.mjs'
import {MODEL} from '../src/model.js'
import {phoneModel} from '../src/phone-model.js'
import assets from '../src/qwen-assets.json' with {type:'json'}
import assert from 'node:assert/strict'

const local=process.argv[2]?null:await serve(4215)
const base=new URL(local?.url||process.argv[2])
const url=new URL('open.html',base).href
try{
 for(const phone of [false,true]){
  const label=phone?'mobile':'desktop'
  const browser=await (phone?webkit:chromium).launch(phone?{}:{channel:'chrome'})
  try{
   const options={...phone?devices['iPhone 15']:{viewport:{width:1360,height:880}},reducedMotion:'reduce'}
   const unexpected=[]
   async function page(mock){
    const p=await browser.newPage({...options,serviceWorkers:mock?'block':'allow'})
    p.setDefaultTimeout(12000)
    p.on('pageerror',e=>unexpected.push(e.message))
    p.context().on('request',r=>{
      const u=new URL(r.url())
      if(u.origin!==base.origin||/worker\.js$|\.wasm$/.test(u.pathname))unexpected.push(u.href)
    })
    await p.context().route(u=>u.protocol==='https:'&&u.origin!==base.origin,r=>r.abort())
    return p
   }
   const fresh=await page(false)
   await fresh.goto(url,{timeout:45000})
   await fresh.waitForSelector('#accept')
   assert.equal(await fresh.evaluate(()=>localStorage.getItem('fieldnote-gemma-v1')),null)
   await fresh.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:90000})
   await fresh.evaluate(()=>window.dispatchEvent(new Event('online')))
   assert.ok(await fresh.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   if(process.env.SHOTS)await fresh.screenshot({path:process.env.SHOTS+label+'.png'})
   await fresh.click('#accept')
   await fresh.click('#status')
   await fresh.click('#close')
   await fresh.waitForTimeout(400)
   assert.deepEqual(unexpected,[])
   console.log('PASS',label,'fresh landing, guide, settings and reconnect, zero AI asset or external requests')
   await fresh.context().close()

   const p=await page(true)
   await p.addInitScript(({phone,model,files,mobile})=>{
     window.calls=[]
     window.Worker=class{
       postMessage(m){if(m.type==='load')window.calls.push(m.allow)}
       terminate(){}
     }
     const stored=sessionStorage.getItem('fixture')
     if(phone){
       Object.defineProperty(navigator.storage,'getDirectory',{value:async()=>{
         if(!stored)throw Error('No cache')
         return {getDirectoryHandle:async dir=>({getFileHandle:async file=>({
           getFile:async()=>({size:dir==='cache'&&file===mobile.file&&stored==='full'?mobile.size:128})
         })})}
       }})
     }else{
       if(!navigator.gpu)Object.defineProperty(navigator,'gpu',{value:{}})
       if(stored){
         const urls=[[],[],[]]
         for(const file of files)urls[file==='wasm'?1:file==='mlc-chat-config.json'?0:2].push(file==='wasm'?model.lib:model.base+file)
         if(stored==='partial')urls[2].pop()
         caches.keys=async()=>model.caches
         caches.open=async name=>({keys:async()=>urls[model.caches.indexOf(name)].map(url=>({url}))})
       }
     }
   },{phone,model:MODEL,mobile:phoneModel,files:Object.keys(assets)})
   const calls=async expected=>assert.deepEqual(await p.evaluate(()=>window.calls),expected)
   async function visit(file='open.html'){
     await p.goto(new URL(file,base).href,{timeout:45000})
     await p.evaluate(()=>window.dispatchEvent(new Event('online')))
     await p.waitForTimeout(120)
   }
   await visit()
   await calls([])
   assert.match(await p.innerText('#download'),new RegExp(Math.ceil((phone?phoneModel:MODEL).size/1e6)+' MB'))
   await p.click('#download')
   await calls([true])
   await visit()
   await calls([])
   await p.click('#accept')
   await p.click('#status')
   await calls([])
   await p.click('#enable')
   await calls([true])
   await p.evaluate(()=>sessionStorage.setItem('fixture','partial'))
   await visit()
   await calls([])
   await p.evaluate(()=>{sessionStorage.setItem('fixture','full');localStorage.removeItem('fieldnote-gemma-v1')})
   await visit()
   await calls([false])
   await p.click('#accept')
   await calls([false])
   await p.evaluate(()=>localStorage.setItem('fieldnote-gemma-v1','no'))
   await visit()
   await calls([])
   await p.evaluate(()=>{sessionStorage.clear();localStorage.removeItem('fieldnote-gemma-v1')})
   for(const file of ['','start.html','chat.html','talk.html','phone.html']){
     await visit(file)
     await calls([])
     assert.ok(await p.isVisible('#accept'))
   }
   assert.deepEqual(unexpected,[])
   console.log('PASS',label,'worker contract fixtures, two explicit grants, missing/partial storage, cache-only resume, opt-out, aliases')
  }finally{await browser.close()}
 }
}finally{local?.server.close()}
