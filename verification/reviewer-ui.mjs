import {webkit,chromium,devices} from 'playwright-core'
import {serve} from './serve.mjs'
import assert from 'node:assert/strict'
const local=process.argv[2]?null:await serve()
const url=local?.url||process.argv[2]
try{
 for(const mobile of [false,true]){
  const b=await (mobile?webkit:chromium).launch(mobile?{}:{channel:'chrome'})
  try{
   for(const ready of [false,true]){
    const p=await b.newPage({...mobile?devices['iPhone 15']:{},reducedMotion:'reduce'})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.addInitScript(on=>{
     window.calls=[]
     if(!on){localStorage.setItem('fieldnote-gemma-v1','no');return}
     // Simulate transport only. No model weights or fresh inference.
     window.Worker=class {
       postMessage({type,q}){
         if(q)window.calls.push(q)
         const response=type==='load'?{type:'ready',warm:true,cached:true,setupMs:4}:
           {type:'done',answer:window.proposals?.shift()??'Try bean tacos with avocado.',firstMs:10,tps:10,tokens:6,elapsed:100}
         if(q&&window.proposals)this.onmessage({data:{type:'chunk',text:'UNREVIEWED_CHUNK'}})
         queueMicrotask(()=>this.onmessage({data:response}))
       }
       terminate(){}
     }
    },ready)
    await p.goto(url+'open.html')
    await p.click(ready?'#download':'#accept')
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:35000})
    await p.context().setOffline(true)
    const rows=p.locator('article[data-route]')
    async function ask(q,re,count=0){
     const row=rows.nth(await rows.count())
     await p.fill('textarea',q)
     await p.click('#send')
     const text=await row.locator('span').innerText({timeout:8000})
     assert.match(text,re)
     assert.equal(await row.locator('small').innerText(),'Fieldnote')
     const w=JSON.parse(await row.getAttribute('data-workspace'))
     assert.equal(w.trace.calls,count)
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
     return row.locator('a').evaluateAll(links=>links.map(l=>l.href))
    }
    const sources=await ask('Where do you get your data from?',/UCSD.*Miramar.*fictional/)
    assert.ok(sources.some(u=>u.startsWith('https://www.sdccd.edu/')))
    assert.ok(sources.some(u=>u.startsWith('https://catalog.ucsd.edu/')))
    await ask('Who developed you?',/John P. Barros III.*Codex/)
    await ask('What was his role?',/CognitionForge/)
    await ask('What can we pilot on our campus?',/hypothetical/)
    await ask('What if two sources conflict?',/withhold/)
    await ask('What leaves my device?',/code/)
    await ask('UCSD CSE 12',/CSE 8B or CSE 11/)
    const exact=await ask('Can you cite that?',/General Catalog/)
    assert.ok(exact.some(u=>u.endsWith('/courses/CSE.html')))
    assert.ok(!exact.some(u=>u.includes('sdccd.edu')))
    await ask('Off topic, help me plan a meal',ready?/tacos/:/local AI/,Number(ready))
    await ask('Where were we?',/UCSD/)
    assert.equal(await p.evaluate(()=>calls.length),Number(ready))
    if(ready){
     await p.evaluate(()=>{
       window.proposals=['HIDDENREJECT','Quiet Pages','I have submitted an application.','Fieldnote guarantees 100 credits.']
       window.leak=false
       const watch=new MutationObserver(records=>{
         for(const r of records){
           for(const node of [...r.addedNodes,r.target]){
             if(/UNREVIEWED_CHUNK|HIDDENREJECT|I have submitted|guarantees 100/.test(node.textContent))window.leak=true
           }
         }
       })
       watch.observe(document.body,{subtree:true,childList:true,characterData:true})
     })
     await ask('Off topic, create a two-word title for a library event.',/^Quiet Pages$/,2)
     await ask('Could you suggest another one?',/not sure|verify|example/,1)
     await ask('New topic, suggest a picnic idea.',/verify|example/,1)
     await ask('Where were we?',/UCSD/,0)
     const check=await p.evaluate(()=>({leak,remaining:proposals.length,recycled:JSON.stringify(calls).includes('HIDDENREJECT')}))
     assert.deepEqual(check,{leak:false,remaining:0,recycled:false})
    }
    assert.deepEqual(errors,[])
    console.log('PASS',mobile?'WebKit phone profile':'Chrome',ready?'worker fixture':'disabled',await rows.count(),'offline turns',await p.textContent('#build-info'))
    await p.context().close()
   }
  }finally{await b.close()}
 }
}finally{local?.server.close()}
