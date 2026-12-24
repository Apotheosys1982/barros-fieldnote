import {cacheOnly,modelPort} from './model-session.mjs'
// Use only a disposable profile created for this test. Runs offline after startup.
import {webkit,devices} from 'playwright-core'
import {serve} from './serve.mjs'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {question} from './product.mjs'
import assert from 'node:assert/strict'
const {server,url}=await serve(modelPort())
const ctx=await webkit.launchPersistentContext(process.env.TEST_PROFILE||'',{...devices['iPhone 15'],headless:true,reducedMotion:'reduce',serviceWorkers:'block'})
await cacheOnly(ctx)
const page=ctx.pages()[0]
const network=[],errors=[]
let offline=false
ctx.on('request',r=>{if(offline&&/^https?:/.test(r.url()))network.push(new URL(r.url()).host)})
page.on('pageerror',e=>errors.push(e.message))
await page.addInitScript(()=>{
 if(location.protocol==='about:')return
 localStorage.removeItem('fieldnote-gemma-v1')
 window.sent=[];window.replies=[]
 window.Worker=class extends Worker{
   constructor(...args){super(...args);this.addEventListener('message',({data:d})=>{
    if(['ready','done','error'].includes(d.type))window.replies.push(d)
   })}
   postMessage(data,...args){if(data.q)window.sent.push(data.q);return super.postMessage(data,...args)}
 }
})
const results=[]
async function ask(q){
 const rows=page.locator('article[data-route]'),n=await rows.count()
 const [i,j]=await page.evaluate(()=>[sent.length,replies.length])
 const t=Date.now()
 await page.fill('textarea',q);await page.click('#send')
 const row=rows.nth(n)
 const answer=await row.locator('span').textContent({timeout:96000})
 const [packets,generated]=await page.evaluate(([i,j])=>[sent.slice(i),replies.slice(j)],[i,j])
 const trace=JSON.parse(await row.getAttribute('data-workspace')).trace
 const phases=await page.evaluate(()=>Array.from(window.phases))
 await page.evaluate(()=>window.phases.clear())
 const item={q,answer,ms:Date.now()-t,packets,generated,trace,phases}
 console.log(JSON.stringify(item));results.push(item)
}
try{
 // Empty only the test origin's app shell between builds, retaining the pinned model.
 await page.goto(url+'version.json')
 await page.evaluate(async()=>{
   for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister()
   for(const k of await caches.keys())if(k.startsWith('fieldnote-shell-'))await caches.delete(k)
 })
 await page.goto('about:blank')
 await page.goto(url+'open.html')
 for(const file of ['open.js','open-phone-worker.js']){
   const hash=await page.evaluate(async f=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await (await fetch('/'+f)).arrayBuffer()))).map(b=>b.toString(16).padStart(2,'0')).join(''),file)
   assert.equal(hash,createHash('sha256').update(readFileSync('dist/'+file)).digest('hex'))
   console.log('verified',file,hash)
 }
 assert.match(await page.textContent('#build-info'),/rc\.18 .+rc\.10/)
 await page.click('#accept')
 await page.waitForFunction(()=>replies.length>0,null,{timeout:210000})
 const event=await page.evaluate(()=>replies.at(-1))
 console.log(await page.textContent('#build-info'),JSON.stringify(event))
 assert.equal(event.type,'ready')
 await ctx.setOffline(true);offline=true
 await page.evaluate(()=>{window.phases=new Set();setInterval(()=>{
  const dots=document.querySelectorAll('.thinking i')
  if(dots.length)phases.add([...dots].map(d=>Number(getComputedStyle(d).opacity)>.9?'1':'0').join(''))
 },60)})
 await ask(question)
 await ask('Explain that with an analogy.')
 await ask('Are you saving my chats?')
 await ask('Plan DS310 at 7 credits per term.')
 await ask('How does this app work?')
 await ask('What if four credits per term?')
 await page.click('#clear')
 await ask('What is the capital of France?')
 await ask('Explain evaporation in one sentence.')
 for(const i of [0,2,3,4,5])assert.equal(results[i].packets.length,0)
 assert.match(results[0].answer,/Fieldnote.*fictional/)
 assert.match(results[2].answer,/off/)
 assert.match(results[5].answer,/Term 5.*DS310/)
 assert.equal(results[1].packets.length,1)
 assert.equal(results[1].packets[0].recent.at(-1).user,question)
 assert.equal(results[1].answer,results[1].generated[0]?.answer)
 assert.equal(results[1].trace.events.at(-1).accepted,true)
 assert.equal(results[1].phases.length,3)
 assert.match(results[6].answer,/Paris/)
 assert.match(results[7].answer,/gas|vapou?r/i)
 assert.deepEqual(network,[])
 assert.deepEqual(errors,[])
 console.log('PASS offline live inference, model-ready direct, grounded draft, blinking and resumed schedule')
}finally{await ctx.close();server.close()}
