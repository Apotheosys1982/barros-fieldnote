import {cacheOnly,modelPort} from './model-session.mjs'
import {webkit,chromium,devices} from 'playwright-core'
import {serve} from './serve.mjs'
import assert from 'node:assert/strict'
const local=process.argv[2]?null:await serve(modelPort())
const base=local?.url||process.argv[2]
const mobile=!process.env.DESKTOP
const ctx=await (mobile?webkit:chromium).launchPersistentContext('',{...(mobile?devices['iPhone 15']:{channel:'chrome'}),headless:true,reducedMotion:'reduce'})
await cacheOnly(ctx)
const page=ctx.pages()[0]
const requests=[]
let offline=false
ctx.on('request',r=>{if(offline&&/^https?:/.test(r.url()))requests.push(new URL(r.url()).host)})
page.on('pageerror',e=>console.error(e.message))
await page.addInitScript(()=>{
 window.sent=[];window.replies=[]
 window.Worker=class extends Worker{
  constructor(...args){super(...args);this.addEventListener('message',({data:d})=>{
    if(d.type==='done')window.replies.push({exchanges:d.exchanges,tokens:d.tokens,raw:d.answer})
  })}
  postMessage(data,...args){
   if(data.q)window.sent.push(data.q)
   return super.postMessage(data,...args)
  }
 }
})
async function ask(question,model){
 const all=page.locator('article[data-route]'),n=await all.count()
 const before=await page.evaluate(()=>window.sent.length)
 await page.fill('textarea',question)
 await page.click('#send')
 const row=all.nth(n)
 const text=await row.locator('span').textContent({timeout:95000})
 const {prompts,reply}=await page.evaluate(i=>({prompts:window.sent.slice(i),reply:window.replies.at(-1)}),before)
 console.log(question,'=>',text.slice(0,155),prompts.length,model?reply:'')
 assert.equal(prompts.length,model?1:0)
 if(!model)return {text}
 assert(reply.tokens>0)
 const envelope=prompts[0]
 const coordination=JSON.parse(await row.getAttribute('data-workspace')).trace.dialogue
 assert.deepEqual(coordination.waves,[['context'],['draft'],['review']])
 assert.equal(coordination.calls,1)
 console.log('TRACE',JSON.stringify({envelope,model:reply.raw,outcome:coordination.outcome,display:text}))
 if(coordination.outcome==='accepted')assert(text.includes(reply.raw))
 if(coordination.outcome==='quoted')assert(envelope.evidence.every(e=>text.includes(e.quote)))
 assert.doesNotMatch(text,/my name is (?:Juniper|Pepper|Maple|Cosmo)/i)
 assert.equal(envelope.message,question)
 assert.equal(reply.exchanges,envelope.recent.length)
 return {text,envelope}
}
try{
 await page.goto(base+'chat.html')
 await page.click('#accept')
 await page.waitForFunction(()=>document.querySelector('#status span').textContent==='Local AI ready',null,{timeout:430000})
 console.log(await page.textContent('#build-info'))
 await ctx.setOffline(true);offline=true
 const results=[]
 for(const [dog,cat] of [['Juniper','Pepper'],['Maple','Cosmo']]){
   await page.click('#clear')
   await ask('Hi')
   assert.match((await ask('Good, and you?')).text,/thanks for asking/)
   const a='My dog is named '+dog+'.',b='My cat is named '+cat+'.'
   const one=await ask(a,true)
   assert.deepEqual(one.envelope.recent.map(t=>t.user),['Hi','Good, and you?'])
   assert.match(one.envelope.pendingQuestion,/mind/)
   const two=await ask(b,true)
   const last=await ask('What are the names of my dog and cat?',true)
   assert.deepEqual(last.envelope.recent.slice(-2).map(t=>t.user),[a,b])
   assert.deepEqual(last.envelope.recent.slice(-2).map(t=>t.assistant),[one.text,two.text].map(t=>t.split('\n\nGeneral AI')[0].slice(0,220)))
   if(dog==='Maple')assert.doesNotMatch(JSON.stringify(last.envelope),/Juniper|Pepper/)
   results.push(new RegExp('dog[^.]{0,22}'+dog,'i').test(last.text)&&new RegExp('cat[^.]{0,22}'+cat,'i').test(last.text))
 }
 assert.deepEqual(requests,[])
 assert.deepEqual(results,[true,true])
 console.log('PASS prior questions and answers, current turn, changed facts, reset, offline')
}finally{await ctx.close();local?.server.close()}
