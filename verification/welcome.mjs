import {webkit,devices} from 'playwright-core'
import {serve} from './serve.mjs'
import assert from 'node:assert/strict'
const local=process.argv[2]?null:await serve()
const browser=await webkit.launch()
const page=await browser.newPage({...devices['iPhone 15'],timezoneId:'America/Los_Angeles'})
try{
 await page.addInitScript(()=>localStorage.setItem('fieldnote-gemma-v1','no'))
 await page.goto((local?.url||process.argv[2])+'chat.html')
 assert(!await page.isVisible('textarea'))
 assert(await page.isVisible('#accept'))
 await page.evaluate(()=>{document.querySelector('textarea').value='Hello';document.querySelector('form').requestSubmit()})
 assert.equal(await page.locator('article').count(),0)
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 if(process.env.SHOT)await page.screenshot({path:process.env.SHOT})
 await page.click('#accept')
 for(const [question,re] of [['Hello',/Hey/],['Can you help me plan my education?',/choosing/],['I want advice on planning for school',/subject/],['Help me plan my classes',/subject/],['Biology',/Fundamentals/],['Which biology courses can I explore?',/Introductory Biology/],['What time is it?',/device shows/],['Where were we?',/biology/]]){
  const rows=page.locator('article[data-route]'),n=await rows.count()
  await page.fill('textarea',question)
  await page.click('#send')
  const active=page.locator('article[aria-busy=true]')
  await active.waitFor({timeout:3000})
  assert.equal(await active.locator('.source').count(),0)
  const partial=await active.locator('span').textContent()
  const row=rows.nth(n)
  const text=await row.locator('span').textContent({timeout:6500})
  assert(text.startsWith(partial)&&partial.length<text.length)
  assert.match(text,re)
  assert.equal(await row.getAttribute('data-inference'),'none')
  console.log(question,partial.length,text.length,text.slice(0,62))
 }
 await page.fill('textarea','Biology')
 await page.click('#send')
 await page.waitForSelector('article[aria-busy=true]')
 await page.click('#clear')
 assert.equal(await page.locator('article').count(),0)
 console.log('PASS welcome, locked form, progressive replies, source ordering, context, clear')
}finally{await browser.close();local?.server.close()}
