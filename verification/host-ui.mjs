import {webkit,chromium,devices} from 'playwright-core'
import {serve} from './serve.mjs'
import {question} from './product.mjs'
import assert from 'node:assert/strict'
const local=process.argv[2]?null:await serve()
try{
 for(const mobile of [true,false]){
  const browser=await (mobile?webkit:chromium).launch(mobile?{}:{channel:'chrome'})
  try{
   const p=await browser.newPage({...mobile?devices['iPhone 15']:{},reducedMotion:'reduce'})
   await p.addInitScript(()=>localStorage.setItem('fieldnote-gemma-v1','no'))
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto((local?.url||process.argv[2])+'open.html')
   await p.click('#accept')
   await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
   await p.context().setOffline(true)
   async function check(q,match){
    const rows=p.locator('article[data-route]'),n=await rows.count()
    await p.fill('textarea',q);await p.click('#send')
    const row=rows.nth(n)
    assert.match(await row.locator('span').innerText({timeout:5000}),match)
    assert.equal(JSON.parse(await row.getAttribute('data-workspace')).trace.calls,0)
    assert.equal(await row.locator('small').textContent(),'Fieldnote')
   }
   await check(question,/Fieldnote.*BARROS.*fictional/)
   await check('What version is this?',/rc\.19.*rc\.10/)
   await check('Are you saving my chats?',/off/)
   await p.click('#status');await p.check('#remember');await p.click('#close')
   await check('Are you saving my chats?',/Remember is on/)
   await check('Plan DS310 at 7 credits per term.',/Term 4/)
   await check('How does this app work?',/on your device/)
   await check('What if four credits per term?',/Term 5.*DS310/)
   assert.deepEqual(errors,[])
   console.log('PASS',mobile?'WebKit':'Chrome',await p.textContent('#build-info'),'offline app identity, changed settings and plan continuity')
  }finally{await browser.close()}
 }
}finally{local?.server.close()}
