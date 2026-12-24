import {cacheOnly,modelPort} from './model-session.mjs'
// Exercise the same UI with a cold deterministic guide and a ready cached worker.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {serve} from './serve.mjs'
const local=process.argv[2]?null:await serve(modelPort())
const url=local?.url||process.argv[2]
const questions=['I am a prospective student curious about machine learning.','Which classes fit my interests?']
const ctx=await chromium.launchPersistentContext('',{channel:'chrome',headless:true})
await cacheOnly(ctx)
const p=ctx.pages()[0]
const report={runs:[],errors:[]}
let during=false
ctx.on('request',r=>{if(during&&/^https?:/.test(r.url()))report.errors.push('Request during chat '+r.method())})
p.on('pageerror',e=>report.errors.push(e.name))
await p.addInitScript(()=>{
 window.calls=0
 window.Worker=class extends Worker{postMessage(o,...args){if(o.q)window.calls++;return super.postMessage(o,...args)}}
})
async function run(mode,list=questions){
 await p.click('#clear')
 const turns=[]
 report.runs.push({mode,turns})
 for(const question of list){
   await p.fill('textarea',question)
   const before=await p.evaluate(()=>window.calls)
   during=true
   await p.click('#send')
   const row=p.locator('article[data-route]').nth(turns.length)
   await row.waitFor({timeout:97000})
   during=false
   turns.push({events:JSON.parse(await row.getAttribute('data-workspace')).trace.events,question,text:await row.locator('span').first().innerText(),sources:await row.locator('.source').allInnerTexts(),calls:await p.evaluate(()=>window.calls)-before,route:await row.getAttribute('data-route')})
 }
}
try{
 await p.goto(url);await p.click('#accept')
 await p.evaluate(async()=>{await navigator.serviceWorker.ready})
 report.version=await p.locator('#build-info').allTextContents()
 await p.click('#status');await p.locator('#build-info').waitFor({state:'visible'});await p.click('#close')
 const ready=async()=>{await p.waitForFunction(()=>document.querySelector('#status span').textContent==='Local AI ready',null,{timeout:435000})}
 await ready()
 await ctx.setOffline(true);await p.reload();await p.click('#accept');await ready()
 await run('initialized-offline')
 const interruption=['What’s up?','Pretty good. Thinking about getting into AI.','Both, actually. But I’m not in school yet.','Hold on, tell me a joke first.','Terrible. Anyway, where were we?']
 const salutations=['Hey what up','Howdy','Hey friend, how are you today?','Hey, can you approve my transfer?']
 await run('greetings-on',salutations)
 await run('free-chat',['I had a really long day at work.'])
 await run('conversation-on',interruption)
 await run('unmatched',['I want to learn to estimate how many visitors will arrive next winter.'])
 await run('open',['Explain evaporation in one sentence.'])
 // Disable inference without deleting the shared model cache. Removal belongs to the cold suite.
 await p.evaluate(()=>localStorage.setItem('fieldnote-gemma-v1','no'))
 await p.waitForFunction(()=>localStorage.getItem('fieldnote-gemma-v1')==='no')
 await ctx.setOffline(false);await p.reload();await p.click('#accept')
 assert.equal(await p.innerText('#setup span'),'Study guide')
 await run('disabled')
 await run('greetings-off',salutations)
 await run('conversation-off',interruption)
 if(!process.env.OBSERVE){
   for(const {turns:[first,next]} of report.runs.filter(x=>questions.includes(x.turns[0].question))){
     assert.match(first.text,/explor|enroll|school|student/i)
     assert.match(next.text,/artificial intelligence|\bAI\b/i)
     for(const code of ['DS101','DS150','DS220']){
       assert(next.text.includes(code))
       assert(next.sources.join().includes('C/'+code))
     }
     assert.match(next.text,/no dedicated|doesn.t list|no standalone/i)
   }
   for(const r of report.runs.filter(x=>x.mode.startsWith('conversation-'))){
     assert.match(r.turns[2].text,/enrolled.*building.*applying/)
     assert.match(r.turns[3].text,/forks/)
     assert.match(r.turns[4].text,/building AI systems and applying AI/)
   }
   for(const r of report.runs.filter(x=>x.mode.startsWith('greetings-'))){
     assert(r.turns.slice(0,3).every(t=>t.route==='direct'&&t.events[0].operation==='greet'&&t.calls===0))
     assert.equal(r.turns[3].route,'unsupported')
     assert.equal(r.turns[3].calls,0)
   }
   const aside=report.runs.find(r=>r.mode==='free-chat').turns[0]
   assert.equal(aside.calls,1)
   assert.equal(aside.route,'chat')
   assert(report.runs[0].turns.every(t=>t.calls===1))
   assert(report.runs.find(r=>r.mode==='disabled').turns.every(t=>!t.calls))
   assert.match(report.runs.find(r=>r.mode==='open').turns[0].text,/\b(?:gas(?:eous)?|vapou?r)\b/i)
   assert.equal(report.errors.length,0)
   assert.match(report.version.join(),/Fieldnote.*CognitionForge/)
 }
}finally{console.log(JSON.stringify(report,null,2));await ctx.close();local?.server.close()}
