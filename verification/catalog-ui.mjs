import {webkit,chromium,devices} from 'playwright-core'
import assert from 'node:assert/strict'
import {serve} from './serve.mjs'
import {scenario} from './scenario.mjs'
const model=!!process.env.LOCAL_QWEN
const {server,url}=await serve()
try{
 for(const mobile of model?[true]:[false,true]){
  const ctx=await (mobile?webkit:chromium).launchPersistentContext('',{...mobile?devices['iPhone 15']:{channel:'chrome'},headless:true,reducedMotion:'reduce'})
  try{
   const page=ctx.pages()[0],http=[],external=[],errors=[]
   let offline=false
   ctx.on('request',r=>{
    if(offline&&/^https?:/.test(r.url()))http.push(r.url())
    if(r.url().includes('/.netlify/'))external.push(r.url().slice(url.length))
   })
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(model=>{
    if(!model)localStorage.setItem('fieldnote-gemma-v1','no')
    window.events=[];window.calls=0
    window.Worker=class extends Worker{
     constructor(...args){super(...args);this.addEventListener('message',({data})=>{
      if(['ready','error','done'].includes(data.type))events.push(data)
     })}
     postMessage(data,...args){if(data.q)window.calls++;return super.postMessage(data,...args)}
    }
   },model)
   const start=Date.now()
   await page.goto(url+'open.html');await page.click('#accept')
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:12000})
   console.log(await page.textContent('#build-info'),mobile?'WebKit phone emulation':'Chrome',model)
   if(model){
    await page.waitForFunction(()=>events.length||document.querySelector('#setup span').textContent.includes('Retry'),null,{timeout:300000})
    console.log('model init',Date.now()-start,await page.evaluate(()=>events[0]))
    assert.equal(await page.evaluate(()=>events[0]?.type),'ready')
   }
   async function ask(q,re,expected){
    const rows=page.locator('article[data-route]'),n=await rows.count()
    await page.fill('textarea',q)
    const calls=await page.evaluate(()=>window.calls),t=Date.now()
    await page.click('#send')
    const row=rows.nth(n),answer=await row.locator('span').textContent({timeout:98000})
    const ms=Date.now()-t
    const w=JSON.parse(await row.getAttribute('data-workspace'))
    const count=await page.evaluate(()=>window.calls)-calls
    const links=await row.locator('a').evaluateAll(a=>a.map(x=>[x.href,x.textContent]))
    console.log(JSON.stringify({q,answer,ms,count,links,state:w.boundary?.state,trace:w.trace.retrieval,events:w.trace.events}))
    assert.match(answer,re)
    assert.equal(count,w.trace.calls)
    if(!model)assert.equal(count,0)
    if(expected)assert.equal(w.boundary.state,expected)
    if(w.evidence?.length&&w.runtime==='sdcs')assert.ok(links.some(([url,text])=>url.startsWith('https://')&&text.includes('Retrieved')))
   }
   for(const [q,re] of scenario)await ask(q,re)
   await ask('Tell me a joke',/./)
   await ask('Where were we?',/Miramar.*UCSD/)
   await ask('UCSD CSE 110',/Software Engineering.*4 quarter units/,'partial')
   assert.deepEqual(external,['.netlify/functions/ucsd-cse?course=110'])
   await ctx.setOffline(true);offline=true
   await ask('CSE 110',/Software Engineering.*Offline/s,'partial')
   await ask('CSE 101',/isn’t cached/,'unavailable')
   await ask('CSE 12',/CSE 8B or CSE 11/,'verified')
   await ask('Can I register me at UCSD?',/only the institution/,'unsupported')
   await ask('Miramar 2024–25 requirements',/archived catalog/,'unavailable')
   await ask('Plan DS310 at 7 credits per term.',/Term 4/)
   if(model){
    await ask('UCSD computer science',/124 quarter/)
    await ask('What about the shape of that degree?',/major|degree|course/)
    await ask('How should I approach this major?',/major|degree|course/)
    console.log('inference',await page.evaluate(()=>events.filter(e=>e.type==='done')))
    assert.ok(await page.evaluate(()=>events.some(e=>e.type==='done')))
    if(!process.env.FIELD_PORT||process.env.FIELD_PORT==='0')await page.evaluate(async()=>{
      const root=await navigator.storage.getDirectory()
      const cache=await root.getDirectoryHandle('cache')
      await cache.removeEntry('fieldnote-qwen25-1.5b-5ede348e.gguf')
    })
   }
   assert.deepEqual(http,[])
   console.log('offline outgoing requests',http.length,'gateway',external)
   offline=false
   if(!model){
    await page.reload()
    if(await page.isVisible('#accept'))await page.click('#accept')
    await ask('UCSD CSE 110',/Software Engineering.*Offline/s)
    await ask('Miramar PHYS 196',/PHYS 195 and MATH 151/)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
   }
   assert.deepEqual(errors,[])
  }finally{await ctx.close()}
 }
}finally{server.close()}
