import {requireColdTest} from './model-session.mjs'
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {serve} from './serve.mjs'
import {MODEL} from '../src/model.js'
import procedures from './procedure-cases.json' with {type:'json'}
import prior from './questions.json' with {type:'json'}
import challenge from './challenge.json' with {type:'json'}
import contrast from './contrast.json' with {type:'json'}
import investigations from './investigations.json' with {type:'json'}
const tests=[...prior,...challenge,...contrast,...investigations]
const {server,url}=await serve(requireColdTest(),'cold')
const dir=process.env.FIELD_OUT||'verification/latest'
mkdirSync(dir,{recursive:true})
const hash=path=>createHash('sha256').update(readFileSync(path)).digest('hex')
const report={procedural:{},procedureCases:hash('verification/procedure-cases.json'),contrast:hash('verification/contrast.json'),investigations:hash('verification/investigations.json'),timestamp:new Date().toISOString(),model:MODEL.label,questions:hash('verification/questions.json'),challenge:hash('verification/challenge.json'),build:{},results:{},rssMiB:{},requests:[],errors:[],physicalPhone:'untested'}
for(const f of readdirSync('dist',{recursive:true}))if(f!=='wasm')report.build[f]=hash('dist/'+f)
const save=()=>writeFileSync(dir+'/observations.json',JSON.stringify(report,null,2)+'\n')
const browser=await chromium.launchPersistentContext(process.env.FIELD_PROFILE||'',{headless:true,channel:'chrome',viewport:{width:1360,height:850}})
const p=browser.pages()[0]
const cdp=await browser.browser().newBrowserCDPSession()
report.browser=(await cdp.send('Browser.getVersion')).product
let phase='shell'
browser.on('request',r=>{
 const u=new URL(r.url())
 report.requests.push({phase,host:u.host,path:u.origin===new URL(url).origin?u.pathname:'external asset',method:r.method(),body:!!r.postData()})
})
p.on('pageerror',e=>{report.errors.push(e.message);console.error(e.message)})
async function memory(name){
 const {processInfo}=await cdp.send('SystemInfo.getProcessInfo')
 const ids=processInfo.map(x=>x.id)
 const rss=execFileSync('ps',['-o','rss=','-p',ids.join(',')],{encoding:'utf8'}).trim().split(/\s+/).reduce((a,x)=>a+Number(x),0)
 report.rssMiB[name]=Math.round(rss/1024)
}
await p.addInitScript(()=>{
 window.events=[]
 window.Worker=class extends Worker{
   constructor(...args){
     super(...args);window.engine=this
     this.addEventListener('message',({data})=>{if(!['chunk','progress','restart'].includes(data.type))window.events.push(data)})
   }
 }
})
async function ready(){
 await p.waitForFunction(()=>window.events.some(d=>['ready','error','missing'].includes(d.type))||document.querySelector('#setup span').textContent.includes('Retry'),null,{timeout:435000})
 const d=await p.evaluate(()=>window.events.at(-1))
 console.log('boot',d)
 assert.equal(d?.type,'ready');assert.equal(d.sha,MODEL.sha);assert(d.cached)
 return d
}
async function turn(page,question){
 await page.fill('textarea',question)
 return page.evaluate(async()=>{
   const $=s=>document.querySelector(s),rows=()=>document.querySelectorAll('#history article:not(.user)')
   const count=rows().length,start=performance.now(),e0=window.events?.length||0
   $('#send').click()
   while(!rows()[count]?.dataset.route){
     if(performance.now()-start>95000)throw Error('UI timeout')
     await new Promise(requestAnimationFrame)
   }
   const row=rows()[count]
   return {workspace:JSON.parse(row.dataset.workspace||'null'),steps:JSON.parse(row.dataset.steps||'null'),ms:performance.now()-start,path:row.dataset.route,decision:row.dataset.decision,answer:row.querySelector('span').textContent,sources:row.querySelector('.source')?.textContent||'',calls:window.events?.slice(e0)||[]}
 },null)
}
async function raw(question,history){
 return p.evaluate(async({question,history})=>{
   const start=performance.now(),n=window.events.length
   const q=history+'<start_of_turn>user\n'+question+'<end_of_turn>\n<start_of_turn>model\n'
   window.engine.postMessage({q})
   while(window.events.length===n){
     if(performance.now()-start>95000)throw Error('Qwen timeout')
     await new Promise(requestAnimationFrame)
   }
   const d=window.events[n]
   return {ms:performance.now()-start,answer:d.answer||'',path:'standalone',sources:'',calls:[d]}
 },{question,history})
}
async function suite(key){
 phase=key
 const results=report.results[key]=[]
 let history=''
 for(const [id,question,,,category=''] of tests){
   if(!category.includes('follow')){history='';if(key!=='A')await p.click('#clear')}
   const result=key==='A'?await raw(question,history):await turn(p,question)
   results.push({id,question,...result})
   console.log(key,id,Math.round(result.ms),result.path,result.decision||'',result.answer.slice(0,58).replaceAll('\n',' '))
   history='<start_of_turn>user\n'+question+'<end_of_turn>\n<start_of_turn>model\n'+result.answer.slice(0,480)+'<end_of_turn>\n'
   if(key==='C'&&result.steps&&result.path==='hybrid'&&result.calls.length===2&&!report.recoveryCapture){report.recoveryCapture=id;await p.screenshot({path:dir+'/recovered.png'})}
   if(key==='C'&&id==='w1')await p.screenshot({path:dir+'/workspace.png'})
   if(key==='C'&&id==='h7')await p.screenshot({path:dir+'/hybrid.png'})
   save()
 }
 await memory(key)
 const added=report.procedural[key]=[]
 for(const [id,question,,continuation] of procedures){
   if(!continuation){history='';if(key!=='A')await p.click('#clear')}
   const result=key==='A'?await raw(question,history):await turn(p,question)
   added.push({id,question,...result})
   history='<start_of_turn>user\n'+question+'<end_of_turn>\n<start_of_turn>model\n'+result.answer.slice(0,480)+'<end_of_turn>\n'
   console.log(key,id,result.answer.slice(0,55))
   save()
 }
}
async function mobile(){
 const context=await browser.browser().newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2})
 const phone=await context.newPage()
 await phone.addInitScript(()=>Object.defineProperty(navigator,'gpu',{value:undefined}))
 await phone.goto(url);await phone.click('#accept')
 await phone.evaluate(async()=>{await document.fonts.ready;await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error("Shell install timeout")),30000))])})
 await phone.waitForFunction(()=>navigator.serviceWorker.controller)
 assert.equal(await phone.innerText('#setup span'),'Study guide')
 await phone.getByText('Plan a semester',{exact:true}).tap();await phone.waitForSelector('article[data-route]')
 assert.match(await phone.innerText('#history'),/15-credit/)
 await phone.tap('#clear')
 await context.setOffline(true);await phone.reload();await phone.click('#accept')
 const r=await turn(phone,'Visual Design credits remaining after 40 completed?')
 assert.match(r.answer,/50 credits remaining/)
 assert(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await phone.screenshot({path:dir+'/mobile.png'})
 await context.close()
 report.mobile='390 × 844 emulated touch. WebGPU disabled, semester button, offline reload, credit calculation, horizontal fit.'
}
async function storage(){
 phase='storage'
 await p.click('#clear');await p.click('#status');await p.check('#remember');await p.click('#close')
 await turn(p,'Visual Design degree requirements')
 await p.waitForTimeout(180);await p.reload();await p.click('#accept')
 await p.waitForSelector('article[data-route]')
 assert.match((await turn(p,'I completed 20 units. How many left?')).answer,/70 credits remaining/)
 await p.click('#status')
 const [file]=await Promise.all([p.waitForEvent('download'),p.click('#export')])
 const data=JSON.parse(readFileSync(await file.path()))
 assert.equal(data.turns.length,2);data.turns[0].text='FALSE CONTENT'
 await p.click('#close');await p.click('#clear')
 await p.click('#status');p.once('dialog',d=>d.accept())
 await p.setInputFiles('#file',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
 await p.waitForSelector('dialog',{state:'hidden'})
 assert(!/FALSE CONTENT/.test(await p.innerText('#history')))
 assert.match(await p.innerText('#history'),/70 credits remaining/)
 await p.click('#status');p.once('dialog',d=>d.accept());await p.click('#erase')
 await p.waitForFunction(()=>document.querySelector('#notice').textContent.includes('cleared'))
 await p.reload();await p.click('#accept');await p.waitForTimeout(250)
 assert.equal(await p.locator('article').count(),0)
 assert.equal(await p.isChecked('#remember'),false)
 report.recovery='Opt-in, reload, follow-up, JSON export, tamper-resistant question replay and reset passed.'
}
try{
 // First exercise the explicit off preference. Remove it before the cold boot.
 await p.addInitScript(()=>{if(!sessionStorage.getItem('tested-off')){localStorage.setItem('fieldnote-gemma-v1','no');sessionStorage.setItem('tested-off','yes')}})
 await p.emulateMedia({reducedMotion:'reduce'});await p.goto(url);await p.click('#accept')
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error("Shell install timeout")),30000))])})
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
 await p.screenshot({path:dir+'/desktop.png'})
 await storage()
 await browser.setOffline(true);await p.reload();await p.click('#accept')
 assert.equal(await p.evaluate(()=>!!window.engine),false)
 await suite('B')
 assert(!report.requests.some(r=>r.host.includes('huggingface')))
 await browser.setOffline(false)
 phase='cold';await p.click('#clear');await p.evaluate(()=>localStorage.removeItem('fieldnote-gemma-v1'));await p.reload();await p.click('#download')
 await p.getByText('Study tips',{exact:true}).click();await p.waitForSelector('article[data-route]')
 assert.match(await p.innerText('#history'),/notes/)
 report.cold=await ready()
 assert.equal(report.cold.warm,false)
 report.storage=await p.evaluate(()=>navigator.storage.estimate())
 report.gpu=await p.evaluate(async()=>(await navigator.gpu.requestAdapter()).info.vendor)
 await memory('ready')
 phase='online';report.probe=await turn(p,'Explain evaporation in one sentence.')
 assert.match(report.probe.answer,/vapor|vapour|gas/i)
 phase='disconnect';await browser.setOffline(true)
 assert(await p.evaluate(async()=>{try{await fetch('/network-negative-control');return false}catch{return true}}))
 assert.match((await turn(p,'What is the capital of France? Reply with one word.')).answer,/Paris/i)
 phase='reload';await p.reload();await p.click('#accept');report.warm=await ready()
 assert(report.warm.warm&&report.warm.runtimeFromCache)
 await suite('C')
 phase='confirm'
 report.continuations=[]
 for(const [q,a] of [['Which would work for my project, DS220 or DS210?','I mean charts'],['Which should I take for my hobby, VD210 or VD220?','I want illustration']]){
   await p.click('#clear')
   const proposal=await turn(p,q)
   const result=await turn(p,a)
   report.continuations.push({proposal,result})
   assert.equal(result.calls.length,0)
   assert.equal(proposal.decision,'pending')
   assert.equal(result.decision,a.includes('charts')?'course/DS210':'course/VD220')
 }
 await p.click('#clear');phase='reload';await p.reload();await p.click('#accept');await ready()
 await suite('A')
 assert(!report.requests.some(r=>r.method!=='GET'||r.body))
 assert(!report.requests.some(r=>['online','A','B','C','confirm'].includes(r.phase)))
 assert(!report.requests.some(r=>r.phase!=='cold'&&r.host!==new URL(url).host))
 assert(report.results.C.every(r=>r.calls.length<=2))
 assert.equal(report.errors.length,0)
 phase='reset';await p.click('#setup');await p.click('#remove')
 await p.waitForFunction(()=>!document.querySelector('dialog').open)
 assert.equal(await p.evaluate(async names=>(await caches.keys()).some(k=>names.includes(k)),[...MODEL.caches,'fieldnote-model-v1']),false)
 report.removal=true
 await browser.setOffline(false);phase='mobile';await mobile()
 report.completed=true
 console.log('PASS browser run',report.rssMiB)
}finally{save();await browser.close();server.close()}
