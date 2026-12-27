// Hold a synthetic worker message at the UI boundary. No weights or API calls.
import {webkit,chromium,devices} from 'playwright-core'
import {serve} from './serve.mjs'
import assert from 'node:assert/strict'
const local=process.argv[2]?null:await serve()
const url=(local?.url||process.argv[2])+'open.html'
try{
 for(const mobile of [true,false]){
  const browser=await (mobile?webkit:chromium).launch({headless:true,...mobile?{}:{channel:'chrome'}})
  try{
   const p=await browser.newPage(mobile?devices['iPhone 15']:{viewport:{width:1280,height:800}})
   await p.addInitScript(()=>{
    window.Worker=class {
     constructor(){window.testWorker=this}
     postMessage(data){
      if(data.type==='load')queueMicrotask(()=>this.send({type:'ready',cached:true,warm:true,setupMs:50}))
     }
     send(data){this.onmessage({data})}
     terminate(){}
    }
   })
   await p.goto(url)
   await p.click('#download')
   const wait=p.locator('.thinking')
   async function start(){
    await p.fill('textarea','I went sailing today.')
    await p.click('#send')
    await wait.waitFor({timeout:5000})
    assert.equal(await wait.textContent(),'Thinking')
    assert.equal(await wait.locator('i').count(),3)
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   }
   const speakers=async()=>{
    const labels=await p.locator('#history article:not(.user) small').allTextContents()
    assert(labels.length&&labels.every(label=>label==='Fieldnote'))
    assert.doesNotMatch(await p.innerText('#history'),/Qwen|· Conversation|Study guide|General AI explanation/i)
   }
   await p.click('#status');await p.check('#remember');await p.click('#close')
   for(const q of ['Hi','Good, and you?','I earned 51 credits in Data Science. How many remain?']){
    const rows=p.locator('article[data-route]'),n=await rows.count()
    await p.fill('textarea',q);await p.click('#send')
    await rows.nth(n).waitFor()
    await speakers()
   }
   await start()
   await speakers()
   // Confirm brightness on actual rendered pixels, even if CSS animations
   // have been suspended. Decode the screenshot on a separate blank page.
   const decoder=await browser.newPage()
   async function verifyLights(mode){
    const frames=new Set()
    const boxes=await wait.locator('i').evaluateAll(nodes=>nodes.map(n=>{
      const b=n.getBoundingClientRect()
      return [Math.floor(b.x+b.width/2),Math.floor(b.y+b.height/2)]
    }))
    const start=Date.now()
    while(frames.size<3&&Date.now()-start<5500){
     const png=await p.screenshot({scale:'css'})
     const pattern=await decoder.evaluate(async({image,boxes})=>{
       const img=new Image()
       img.src='data:image/png;base64,'+image
       await img.decode()
       const canvas=document.createElement('canvas')
       canvas.width=img.width;canvas.height=img.height
       const ctx=canvas.getContext('2d')
       ctx.drawImage(img,0,0)
       return boxes.map(([x,y])=>ctx.getImageData(x,y,1,1).data[0]<125?'1':'0').join('')
     },{image:png.toString('base64'),boxes})
     frames.add(pattern)
     await p.waitForTimeout(90)
    }
    console.log(mode,'rendered dots',...frames)
    assert.deepEqual([...frames].sort(),['001','010','100'])
   }
   await verifyLights('normal')
   if(mobile&&process.env.SHOT)await p.screenshot({path:process.env.SHOT,scale:'css'})
   const answer='How was the wind out on the water today?'
   await p.evaluate(answer=>testWorker.send({type:'done',answer,tokens:10,tps:10,firstMs:22}),answer)
   await p.waitForFunction(()=>!document.querySelector('.thinking')&&document.querySelector('article[aria-busy] span')?.textContent.length>0)
   const partial=await p.locator('article[aria-busy] span').textContent()
   assert(answer.startsWith(partial)&&partial.length<answer.length)
   await speakers()
   await p.locator('[data-route]').nth(3).waitFor()
   assert.equal(await p.locator('[data-route] span').last().textContent(),answer)
   await speakers()
   await p.waitForTimeout(300)
   await p.reload();await p.click('#download')
   await p.locator('[data-route]').nth(3).waitFor()
   await speakers()
   assert.equal(await p.locator('[data-route] span').last().textContent(),answer)
   await start();await p.click('#send')
   assert.equal(await wait.count(),0)
   assert.match(await p.innerText('#history'),/Stopped/)
   await p.emulateMedia({reducedMotion:'reduce'})
   await start()
   await verifyLights('reduced motion')
   await p.evaluate(()=>testWorker.onerror())
   assert.equal(await wait.count(),0)
   assert.match(await p.innerText('#history'),/Generation stopped/)
   console.log('PASS',mobile?'WebKit phone profile':'Chrome',await p.textContent('#build-info'),'unified speaker through reload, three blinking dots, first character, stop, reduced motion and error')
  }finally{await browser.close()}
 }
}finally{local?.server.close()}
