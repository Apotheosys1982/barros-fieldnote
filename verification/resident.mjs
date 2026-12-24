// Exercise actual Fieldnote through a single tab. One pinned model and no
// model downloads. An empty cache is a failed precondition, not a cold test.
import {webkit,devices} from 'playwright-core'
import {readFileSync} from 'node:fs'
import {createInterface} from 'node:readline'
import assert from 'node:assert/strict'
import {phoneModel} from '../src/phone-model.js'
import {serve} from './serve.mjs'
import {cacheOnly,modelPort} from './model-session.mjs'
const {server,url}=await serve(modelPort())
let ctx
try{
 ctx=await webkit.launchPersistentContext('',{...devices['iPhone 15'],headless:true,reducedMotion:'reduce',serviceWorkers:'block'})
 await cacheOnly(ctx)
 const page=ctx.pages()[0]
 const outgoing=[],errors=[]
 ctx.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(url))outgoing.push(new URL(r.url()).host)})
 await ctx.route(/^https:\/\//,r=>r.abort())
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(url+'version.json')
 const size=await page.evaluate(async file=>{
   const root=await navigator.storage.getDirectory()
   try{
     const dir=await root.getDirectoryHandle('cache')
     return (await (await dir.getFileHandle(file)).getFile()).size
   }catch{return 0}
 },phoneModel.file)
 assert.equal(size,phoneModel.size,'No complete cached model at '+url+' — stopped before boot. Downloads disabled.')
 await page.addInitScript(()=>{
   window.probe={loads:0,sent:[],done:[],history:[]}
   window.Worker=class extends Worker{
     constructor(...args){
       super(...args)
       this.addEventListener('message',({data:d})=>{
         if(d.type==='ready'||d.type==='error')probe.init=d
         if(d.type==='done')probe.done.push({tokens:d.tokens,elapsed:d.elapsed})
       })
     }
     postMessage(d,...args){
       if(d.type==='load')probe.loads++
       if(d.q){probe.sent.push(d.q.kind||'procedure');probe.history.push(d.q.recent?.length??null)}
       return super.postMessage(d,...args)
     }
   }
 })
 await page.goto(url+'open.html')
 async function verifyBoot(){
   await page.click('#accept')
   await page.waitForFunction(()=>window.probe.init,null,{timeout:90000})
   const init=await page.evaluate(()=>probe.init)
   const version=await page.textContent('#build-info')
   console.log(version,init)
   assert.equal(init.type,'ready')
   assert.equal(init.sha,phoneModel.sha)
   assert.equal(init.warm,true)
   assert.equal(init.cached,true)
   assert.equal(await page.evaluate(()=>probe.loads),1)
   assert.equal(ctx.pages().length,1)
   assert.equal(JSON.parse(readFileSync('dist/version.json')).revision.slice(0,10),version.split(' · ').at(-1))
 }
 await verifyBoot()
 await page.reload()
 await verifyBoot()
 assert.equal(await page.evaluate(()=>performance.getEntriesByType('navigation')[0].type),'reload')
 await ctx.setOffline(true)
 const rows=page.locator('article[data-route]')
 async function ask(q,pattern,count){
   const start=Date.now()
   const row=rows.nth(await rows.count())
   const before=await page.evaluate(()=>probe.done.length)
   await page.fill('textarea',q)
   await page.click('#send')
   const answer=await row.locator('span').innerText({timeout:95000})
   const trace=JSON.parse(await row.getAttribute('data-workspace')).trace
   const generated=await page.evaluate(n=>probe.done.slice(n),before)
   const history=trace.calls?await page.evaluate(()=>probe.history.at(-1)):null
   const review=trace.dialogue?.attempts
   console.log(JSON.stringify({q,answer,calls:trace.calls,generated,history,review,ms:Date.now()-start}))
   if(pattern)assert.match(answer,pattern)
   if(count!==undefined){assert.equal(trace.calls,count);assert.equal(generated.length,count)}
   return {answer,history,calls:trace.calls,review}
 }
 if(process.argv.includes('--continuity')){
   // Keep all turns for semantic review even if a particular assertion fails.
   const turns=[]
   for(const q of [
    "Hi",
    "Good, and you?",
    "I’m not in school yet. I’m interested in learning AI.",
    "What courses are related to my field of interests?",
    "Plan DS310 at 7 credits per term.",
    "Off topic, I'm making a puzzle game about a fox in a lighthouse. Give it a two-word title.",
    "Actually, make the fox an owl. What's a better title now?",
    "What animal did I start with, and what did I change it to?",
    "Back to the plan. What if four credits per term?",
    "Where did you get those requirements?"
])turns.push(await ask(q))
   assert.match(turns[1].answer,/thanks for asking/i)
   assert.match(turns[2].answer,/before enrolling/i)
   assert.match(turns[3].answer,/DS101[\s\S]*DS220/)
   assert.match(turns[4].answer,/Term 4.*DS310/)
   assert.deepEqual(turns.slice(5,8).map(t=>t.history),[0,1,null])
   for(const t of turns.slice(5,7)){
     assert.ok(t.calls>=1&&t.calls<=2)
     assert.equal(t.review.length,t.calls)
     assert.equal(t.answer.trim().split(/\s+/).length,2)
   }
   assert.equal(turns[7].calls,0)
   assert.match(turns[6].answer,/owl/i)
   assert.match(turns[7].answer,/fox[\s\S]*owl/i)
   assert.match(turns[8].answer,/Term 5.*DS310/)
   assert.match(turns[9].answer,/Fictional edition/)
 }else{
   await ask('Where do you get your data from?',/UCSD.*Miramar.*fictional/,0)
   await ask('Who developed this prototype?',/John P. Barros III.*Codex/,0)
   await ask('What about a pilot at our institution?',/hypothetical/,0)
   await ask('UCSD CSE 12',/CSE 8B or CSE 11/,0)
   await ask('Can you cite that?',/General Catalog/,0)
   await ask('Off topic, suggest a vegetarian dinner with beans.',/bean|taco|chili|soup|salad/i,1)
   await ask('How could I make it spicier?',/spic|pepper|chili|chilli|cayenne|jalape|sauce/i,1)
   await ask('Where were we?',/UCSD/,0)
   await page.click('#clear')
   await ask('Plan DS310 at 7 credits per term.',/Term 4/,0)
   await ask('What is the capital of Japan?',/Tokyo/i,1)
   await ask('What if four credits per term?',/Term 5.*DS310/,0)
 }
 if(process.argv.includes('--interactive')){
   console.log('Testing offline in the same tab. Synthetic questions only. /clear starts a new conversation. /quit closes.')
   const input=createInterface({input:process.stdin})
   for await(const line of input){
     if(line==='/quit')break
     if(line==='/clear')await page.click('#clear')
     else if(line.trim())await ask(line)
   }
 }
 const counts=await page.evaluate(()=>({loads:probe.loads,requests:probe.sent,completions:probe.done.length}))
 console.log({pages:ctx.pages().length,counts,outgoing,errors})
 assert.equal(ctx.pages().length,1)
 assert.equal(counts.loads,1)
 assert.deepEqual(outgoing,[])
 assert.deepEqual(errors,[])
}finally{await ctx?.close();server.close()}
