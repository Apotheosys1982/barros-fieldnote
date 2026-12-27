import {requireColdTest} from './model-session.mjs'
import {webkit,devices} from 'playwright-core'
import {serve} from './serve.mjs'
import assert from 'node:assert/strict'
import {phoneModel} from '../src/phone-model.js'
if(process.argv[2])throw Error('Cold-start tests require an isolated local origin.')
const local=await serve(requireColdTest(),'cold')
const base=local.url
const ctx=await webkit.launchPersistentContext('',{...devices['iPhone 15'],headless:true})
const page=ctx.pages()[0]
const errors=[],network=[]
let chat=false
ctx.on('request',r=>{if(chat&&/^https?:/.test(r.url()))network.push(new URL(r.url()).host)})
page.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,135))})
page.on('pageerror',e=>errors.push(e.message))
page.on('crash',()=>console.log('page crashed'))
await page.addInitScript(()=>{
 window.events=[]
 window.Worker=class extends Worker{
   constructor(...args){super(...args);this.addEventListener('message',({data:d})=>{if(d.type!=='progress'||d.percent%20===0){window.events.push(d);console.warn(JSON.stringify(d))}})}
 }
})
async function ready(warm){
 await page.waitForFunction(()=>window.events.some(e=>['ready','error'].includes(e.type))||document.querySelector('#setup span').textContent.includes('Retry'),null,{timeout:210000})
 const event=await page.evaluate(()=>window.events.at(-1))
 assert.equal(event?.id,phoneModel.id)
 assert.equal(event.warm,warm)
 console.log('ready',event)
 await page.click('#status')
 assert.match(await page.innerText('#stats'),/Qwen2.5 1.5B/)
 await page.click('#close')
}
async function ask(question,re,called=true){
 const all=page.locator('article[data-route]'),count=await all.count()
 const n=await page.evaluate(()=>window.events.length)
 chat=true
 await page.fill('textarea',question)
 await page.click('#send')
 const row=all.nth(count)
 await row.waitFor({timeout:92000})
 const text=await row.locator('span').first().innerText()
 const trace=JSON.parse(await row.getAttribute('data-workspace')).trace
 const events=await page.evaluate(n=>window.events.slice(n),n)
 console.log(question,trace.calls,events.map(e=>[e.type,e.tokens,e.elapsed]),text.slice(0,145))
 assert.match(text,re)
 if(called)assert(events.some(d=>d.type==='done'&&d.tokens>0))
 else assert.equal(trace.calls,0)
 chat=false
}
try{
 await page.goto(base+'chat.html')
 assert(await page.isVisible('#accept'))
 assert(!await page.isVisible('textarea'))
 assert.equal(await page.evaluate(()=>window.events.length),0)
 await page.click('#download')
 await page.waitForFunction(()=>window.events.length>0,null,{timeout:90000})
 console.log(await page.innerText('#payload'),await page.textContent('#build-info'))
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>1))
 await ready(false)
 await ask('What is the capital of France?',/Paris/i)
 await ask('Explain evaporation in one sentence.',/\b(?:gas(?:eous)?|vapou?r)\b/i)
 await ask('Help me plan my classes',/subject/,false)
 await ask('Biology',/7.01SC/,false)
 await ask('Which biology courses can I explore?',/7.016/,false)
 assert.equal(await page.locator('article').last().locator('a[href^="https://ocw.mit.edu/"]').count(),2)
 await ask('What time is it?',/device shows/,false)
 await ask('Where were we?',/biology/,false)
 await page.click('#clear')
 await ask('Hey what up',/day/,false)
 await ask('Howdy',/mind/,false)
 await ask('I am a prospective student curious about machine learning.',/artificial intelligence/)
 await ask('Which classes fit my interests?',/DS220/)
 await ask('Can you approve my transfer?',/cannot|can’t/,false)
 await page.click('#clear')
 await ctx.setOffline(true)
 await page.goto(base)
 await page.click("#accept")
 await ready(true)
 await ask('What is the largest planet in our solar system?',/Jupiter/i)
 await ask('I earned 51 credits in Data Science. How many remain?',/69 credits remaining/,false)
 await ask('What is the capital of Japan?',/Tokyo/i)
 assert.deepEqual(errors,[])
 assert.deepEqual(network,[])
 await page.click('#setup')
 await page.click('#remove')
 await page.waitForFunction(()=>localStorage.getItem('fieldnote-gemma-v1')==='no'&&!document.querySelector('dialog').open)
 assert(await page.evaluate(async file=>{try{await (await (await navigator.storage.getDirectory()).getDirectoryHandle('cache')).getFileHandle(file);return false}catch(e){return e.name==='NotFoundError'}},phoneModel.file))
 console.log('PASS mobile WebKit cold, consecutive inference, cached offline generation, removal. No chat HTTP requests.')
}finally{await ctx.close();local?.server.close()}
