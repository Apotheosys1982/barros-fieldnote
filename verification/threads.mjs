import {cacheOnly,modelPort} from './model-session.mjs'
// Synthetic trials only. No page telemetry outside the disposable browser.
import {webkit,chromium,devices} from 'playwright-core'
import {serve} from './serve.mjs'
import {threads} from './dialogue.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const local=process.argv[2]?null:await serve(process.env.MODEL_OFF?undefined:modelPort())
const base=local?.url||process.argv[2]
const mobile=!process.env.DESKTOP
const off=!!process.env.MODEL_OFF
const ctx=await (mobile?webkit:chromium).launchPersistentContext('',{...(mobile?devices['iPhone 15']:{channel:'chrome'}),headless:true,reducedMotion:'reduce'})
await cacheOnly(ctx)
const page=ctx.pages()[0]
const errors=[],http=[]
let offline=false
ctx.on('request',r=>{if(offline&&/^https?:/.test(r.url()))http.push(new URL(r.url()).host)})
page.on('pageerror',e=>errors.push(e.message))
await page.addInitScript(disabled=>{
 if(disabled)localStorage.setItem('fieldnote-gemma-v1','no')
 window.sent=[];window.replies=[]
 window.Worker=class extends Worker{
  constructor(...args){super(...args);this.addEventListener('message',({data:d})=>{
    if(d.type==='done')window.replies.push({exchanges:d.exchanges,tokens:d.tokens,raw:d.answer})
  })}
  postMessage(data,...args){if(data.q)window.sent.push(data.q);return super.postMessage(data,...args)}
 }
},off)
async function run(id,steps){
 await page.click('#clear')
 for(const [q,test] of steps){
   const list=page.locator('article[data-route]'),n=await list.count()
   const [i,j]=await page.evaluate(()=>[sent.length,replies.length])
   await page.fill('textarea',q)
   const t=Date.now()
   await page.click('#send')
   const row=list.nth(n)
   const answer=await row.locator('span').textContent({timeout:95000})
   const ms=Date.now()-t
   const [packets,replies]=await page.evaluate(([i,j])=>[window.sent.slice(i),window.replies.slice(j)],[i,j])
   const trace=JSON.parse(await row.getAttribute('data-workspace')).trace
   const valid=test?test.test(answer):null
   console.log(JSON.stringify({id,q,answer,ms,calls:packets.length,offers:trace.events?.filter(x=>x.offered),review:trace.dialogue?.outcome,valid,packets:packets.filter(x=>typeof x==='object'),replies}))
   if(valid===false)errors.push(id+' '+q)
   if(off&&packets.length)errors.push('unexpected inference')
   if(packets.some(x=>typeof x==='object')&&(packets.length!==1||!trace.dialogue))errors.push('bad delegation')
 }
}
try{
 await page.goto(base+'chat.html');await page.click('#accept')
 if(!off)await page.waitForFunction(()=>document.querySelector('#status span').textContent==='Local AI ready',null,{timeout:430000})
 console.log(await page.textContent('#build-info'))
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
 await page.evaluate(async()=>{await document.fonts.ready})
 await page.waitForLoadState('networkidle')
 await ctx.setOffline(true);offline=true
 for(const [i,t] of threads.entries())await run('thread'+i,t)
 if(!off)await run('procedure-aside',[
  ['Plan DS310 at 7 credits per term.',/DS310/],
  ['What is the capital of Japan?',/Tokyo/i],
  ['Where were we?',/DS310.*7 credits/],
  ['What if four credits per term?',/Term 5.*DS310/]])
 if(process.env.BLIND){
  const file=readFileSync(process.env.BLIND)
  assert.equal(createHash('sha256').update(file).digest('hex'),'46c6ceb29e7293fc0246da9931ebf838ebadac251789bd6c015292a50cc6fa20')
  for(const [i,item] of JSON.parse(file).entries())await run('blind'+i,item.r.answer.trim().split(/\n+/).map(s=>[s.trim()]))
 }
 assert.deepEqual(http,[])
 assert.deepEqual(errors,[])
 console.log('PASS fixed threads offline. Holdout graded separately.')
}finally{await ctx.close();local?.server.close()}
