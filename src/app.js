import {linksFor} from './product.js'
import {manifest} from './sandiego/provider.js'
import {resetPublic} from './sandiego/investigate.js'
import {clearCoverage} from './sandiego/state.js'
import {readings} from './resources.js'
import {revision} from './runtime/methods.js'
import './landscape.js'
import {MODEL} from './model.js'
import assets from './qwen-assets.json' with {type:'json'}
import {phoneModel} from './phone-model.js'
const phone=/^\/phone(?:\.html)?\/?$/.test(location.pathname)||/iPhone|iPad|iPod/i.test(navigator.userAgent)||
  (/Mac/i.test(navigator.platform)&&navigator.maxTouchPoints>1)
const activeModel=phone?phoneModel:MODEL
const payload=Math.ceil(activeModel.size/1e6)+' MB'
import {pack} from './knowledge.js'
import {investigate} from './explore.js'
import {storage,snapshot,questions} from './storage.js'

const $=s=>document.querySelector(s)
const dialog=$('dialog'),log=$('#history'), input=$('textarea'),size=$('#size'), bar=$('form progress')
let job,turns=[],context={},worker,state='off',current,setup,metrics,timer,offline=false
// Keep the prior local opt-out across model migrations.
const enabledKey='fieldnote-gemma-v1'
const removeModels=async()=>{
  if(window.caches)await Promise.all([...MODEL.caches,'fieldnote-model-v1'].map(name=>caches.delete(name)))
  if(navigator.storage?.getDirectory){
    try{await (await (await navigator.storage.getDirectory()).getDirectoryHandle('cache')).removeEntry(phoneModel.file)}
    catch(e){if(e.name!=='NotFoundError'&&(phone||e.name!=='UnknownError'))throw e}
  }
}
const welcome=$('#welcome'),boot=$('#boot-progress'),statusText=$('#boot-label')
const downloadLabel='Download local AI · '+payload
$('#amount').textContent=$('#payload').textContent=payload
$('#download').textContent=downloadLabel
function enterGuide(){
  welcome.hidden=true
  document.body.classList.remove('locked')
  $('nav').hidden=false
  $('form').inert=false
  scrollLog()
}
$('#accept').onclick=enterGuide
$('#download').onclick=()=>{enterGuide();requestDownload()}
$('#boot-stop').onclick=()=>$('#remove').click()
if(phone){
  $('#model-note').textContent='Qwen2.5 1.5B runs locally on the CPU. Only after you choose Download local AI, this browser downloads 753 MB from Hugging Face and keeps the verified model on this device. The host sees asset requests. Messages stay here unless you export them.'
}
function save(value){try{localStorage.setItem(enabledKey,value?'yes':'no')}catch{}}
function info(status,caption,detail){
  state=status
  const pending=status==='loading', ready=status==='ready'
  $('#status span').textContent=ready?'Local AI ready':'Study guide ready'
  $('#setup span').textContent=caption
  $('#details').textContent=detail
  $('#enable').hidden=ready||pending||status==='unsupported'
  $('#model-choice').hidden=$('#enable').hidden
  $('#accept').textContent=ready||pending?'Continue':'Continue with study guide'
  $('#enable').textContent=downloadLabel
  $('#remove').hidden=status==='off'||status==='unsupported'
  $('#startup').hidden=!pending
  $('#remove').textContent=pending?'Cancel setup and clear model':'Turn off and remove model'
  boot.hidden=$('#boot-stop').hidden=bar.hidden=!pending
  if(pending)boot.removeAttribute('value')
  statusText.textContent=ready?'Local AI ready':pending?'Preparing local AI…':status==='error'||status==='unsupported'?detail:'Study guide ready · No model download required'
  size.textContent=ready?(setup.cached?'Cached':'Session only'):''
  stats()
}
function stats(){
  const values=[phone?'Qwen2.5 1.5B · WebAssembly CPU':'Qwen3 1.7B · WebGPU',offline?'Study guide saved for offline use.':'Offline guide cache unconfirmed.']
  if(setup)values.push('Model '+(setup.warm?'read from cache':'downloaded')+' · '+(setup.setupMs/1000).toFixed(1)+' s to ready.')
  if(metrics)values.push('Last reply · '+metrics.tokens+' tokens · '+Math.round(metrics.firstMs)+' ms to first text · '+metrics.tps.toFixed(1)+' tokens/s.')
  $('#stats').textContent=values.join(' ')
}
function show(){stats();dialog.showModal()}
for(const id of ['#status','#setup','#privacy'])$(id).onclick=show
$('#pause').onclick=()=>$('#remove').click()
$('#close').onclick=()=>dialog.close()
// Download authority lasts for this setup attempt only. A stored preference is never a grant.
function requestDownload(){
  if(!['off','error'].includes(state))return
  save(true)
  load(true)
}
$('#enable').onclick=()=>{dialog.close();requestDownload()}
$('#remove').onclick=async()=>{
  stop('Local AI turned off.');save(false)
  try{await removeModels()}catch{info('error','Check storage','Model removal failed. Clear site data in browser settings.');return}
  reset();dialog.close()
}
function reset(){
  if(phone&&(!navigator.storage?.getDirectory||!window.Worker))return info('unsupported','Study guide','Local AI needs local file storage. Open this URL in a regular Safari tab.')
  if(!phone&&(!navigator.gpu||!window.Worker||!window.caches))return info('unsupported','Study guide','This browser lacks WebGPU or storage support. The study guide remains available.')
  info('off','Study guide','The study guide is ready. Local AI is optional. Saved models load automatically.')
}
function stop(reason){
  clearTimeout(timer);worker?.terminate();worker=null;setup=metrics=null
  if(current){
    clearTimeout(job?.timer)
    job?.controller.abort()
    job?.reply?.(null)
    job=null
    current.textContent=reason
    finish()
  }
}
function fail(message){
  if(job&&!job.reply){clearTimeout(timer);worker?.terminate();worker=null;setup=metrics=null}
  else stop('Generation stopped. The built-in study guide is available.')
  info('error','Retry local AI',message+' The study guide is still available.')
}
async function load(allow){
  if(state==='loading'||state==='ready')return
  bar.value=0
  info('loading','Preparing…','The model loads in a separate worker. You can use the study guide now.')
  try{worker=new Worker(phone?'/open-phone-worker.js':'/open-worker.js')}catch{return fail('Worker unavailable.')}
  worker.onerror=()=>{if(source===worker)fail('Unable to start the local runtime.')}
  timer=setTimeout(()=>fail('Setup timed out.'),420000)
  const source=worker
  worker.onmessage=({data:d})=>{
    if(source!==worker)return
    switch(d.type){
      case 'progress':
        statusText.textContent=(d.warm?'Checking saved model':'Downloading local AI')+' · '+d.percent+'%'
        boot.value=bar.value=d.percent;size.textContent=d.percent+'%'
        $('#setup span').textContent=d.warm?'Reading cache':'Downloading AI'
        break
      case 'missing':stop();reset();break
      case 'init':statusText.textContent='Starting local AI…';$('#setup span').textContent='Starting local AI…';size.textContent='';break
      case 'ready':
        clearTimeout(timer);setup=d
        info('ready','Local AI',d.cached?'Local AI is ready. The model is saved in this browser.':'Local AI is ready for this session. The browser could not keep the model for later visits.')
        break
      case 'restart':case 'chunk':break // buffer until validation
      case 'empty':case 'length':job?.reply?.(null);break
      case 'done':{
        const {answer,...usage}=d
        metrics=usage;stats()
        job?.reply?.(answer)
        break
      }
      case 'error':fail(d.message);break
    }
  }
  worker.postMessage({type:'load',allow,start:Date.now()})
}
function scrollLog(){log.scrollTop=log.scrollHeight}
function entry(assistant,body){
  const row=document.createElement('article'),span=document.createElement('span')
  if(assistant){const label=document.createElement('small');label.textContent='Fieldnote';row.append(label)}
  else row.className='user'
  span.textContent=body;row.append(span);log.append(row);scrollLog();return span
}
function finish(){
  current=null;$('#send').ariaLabel='Send';$('#send path').setAttribute('d','M12 21V3m-8 8 8-8 8 8')
  input.required=true;scrollLog()
}
const remember=$('#remember'),notice=$('#notice')
// The renderer never derives speaker identity from a model, route or saved turn.
function visibleText(r){
  return r.text.replace(/\n\nGeneral AI explanation · unverified$/, '\n\nUnverified explanation')
}
// Internal tool requests and unverified completions must never appear in chat.
async function reveal(span,r,run){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.hidden)return
  const row=span.parentElement
  span.replaceChildren()
  row.setAttribute('aria-busy','true')
  const text=visibleText(r)
  const chars=Intl.Segmenter?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text),x=>x.segment):Array.from(text)
  input.required=false
  $('#send').ariaLabel='Show full answer'
  $('#send path').setAttribute('d','M12 21V3m-8 8 8-8 8 8M4 2h16')
  await new Promise(resolve=>{
    let frame,i=0
    const start=performance.now(),ms=Math.min(17,4200/chars.length)
    const end=()=>{
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',end)
      run.controller.signal.removeEventListener('abort',end)
      row.removeAttribute('aria-busy')
      run.skip=null
      resolve()
    }
    function tick(now){
      const follow=log.scrollHeight-log.clientHeight-log.scrollTop<42
      const next=Math.min(chars.length,1+Math.floor(Math.max(0,now-start)/ms))
      if(next>i)span.textContent+=chars.slice(i,next).join('')
      i=next
      if(follow)scrollLog()
      if(i>=chars.length)end()
      else frame=requestAnimationFrame(tick)
    }
    run.skip=end
    document.addEventListener('visibilitychange',end)
    run.controller.signal.addEventListener('abort',end)
    tick(start)
  })
}
function display(span,r){
  const el=span.parentElement
  if(r.task)el.dataset.steps=JSON.stringify({attempts:r.task.attempts,progress:r.task.progress,unresolved:r.task.unresolved})
  if(r.workspace)el.dataset.workspace=JSON.stringify(r.workspace)
  el.dataset.route=r.path
  el.dataset.inference=r.inference||'none'
  el.dataset.decision=r.decision||''
  span.textContent=visibleText(r)
  if(r.decision==='application'){
    for(const [label,url] of linksFor(r.workspace.evidence.map(k=>k.slice('application/'.length)))){
      const link=document.createElement('a')
      link.className='source'
      link.href=url
      link.textContent=label
      link.target='_blank'
      link.rel='noopener noreferrer'
      el.append(link)
    }
  }else if(r.decision==='official'){
    for(const s of manifest.sources.filter(s=>r.sources.includes(s.id))){
      const link=document.createElement('a')
      link.className='source'
      link.href=s.url
      link.textContent=[s.title,s.catalog||'Undated', 'Retrieved '+r.workspace.dates[s.id].slice(0,10)].join(' · ')
      link.target='_blank'
      link.rel='noopener noreferrer'
      el.append(link)
    }
    if(r.sources.includes('prep')){
      const link=document.createElement('a')
      link.className='source'
      link.href='https://assist.org/'
      link.textContent='Check ASSIST · agreement unverified'
      link.target='_blank'
      link.rel='noopener noreferrer'
      el.append(link)
    }
  }else if(r.decision==='resources'){
    for(const record of readings.filter(x=>r.sources.includes(x.id))){
      const link=document.createElement('a')
      link.className='source'
      link.href=record.url
      link.textContent='MIT OpenCourseWare · '+record.id
      link.target='_blank'
      link.rel='noopener noreferrer'
      el.append(link)
    }
  }else if(r.sources.length){
    const cite=document.createElement('button')
    cite.className='source'
    cite.textContent='Fictional · '+pack.edition+' · '+r.sources.join(' · ')
    cite.onclick=()=>ask('Show sources')
    el.append(cite)
  }
}
function persist(){
  const value=remember.checked?snapshot(turns,activeModel.sha):null
  return storage(value?'save':'clear',value).catch(()=>{
    remember.checked=false
    notice.textContent='Browser storage unavailable. Changes may not persist.'
  })
}
async function ask(question){
  if(!welcome.hidden||!question||current||restoring)return
  input.value=''
  document.body.classList.add('chat')
  const author=entry(false,question).parentElement
  current=entry(true,'')
  // The first text write (reply, error or stop) replaces the entire indicator.
  const wait=document.createElement('bdi')
  wait.className='thinking'
  wait.textContent='Thinking'
  for(let n=0;n<3;n++){
    const dot=document.createElement('i')
    dot.setAttribute('aria-hidden','true')
    wait.append(dot)
  }
  current.append(wait)
  // Vary brightness even when the browser suppresses CSS motion. Only the
  // decorative dots change, keeping the live region quiet and the text steady.
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  let phase=0
  const blink=setInterval(()=>{
    phase=(phase+1)%3
    wait.dataset.lit=String(phase)
  },motion.matches?550:320)
  wait.dataset.lit='0'
  scrollLog()
  const run=job={controller:new AbortController()}
  const generate=state!=='ready'?null:prompt=>new Promise(done=>{
    if(job!==run||!worker)return done(null)
    input.required=false
    $('#send').ariaLabel='Stop response'
    $('#send path').setAttribute('d','M6 6H18V18H6Z')
    if(!run.timer)run.timer=setTimeout(()=>fail('Generation timed out.'),90000)
    run.reply=done
    worker.postMessage({q:prompt})
  })
  try{
    const result=await investigate(question,context,{generate,signal:run.controller.signal,
      application:{state,cached:setup?.cached===true,offline,remember:remember.checked,build:$('#build-info').textContent}})
    clearInterval(blink)
    if(job!==run)return
    if(result.action){
      current.parentElement.remove()
      author.remove()
      if(!turns.length)document.body.classList.remove('chat')
      show()
      $('#data').scrollIntoView()
      return
    }
    clearTimeout(run.timer)
    run.reply=null
    await reveal(current,result,run)
    if(job!==run)return
    context=result.context
    display(current,result)
    turns.push({question,...result})
    if(remember.checked)persist()
  }catch{
    if(job===run)current.textContent='This investigation could not be completed. Your prior answers are unchanged.'
  }finally{
    clearInterval(blink)
    clearTimeout(run.timer)
    if(job===run){job=null;finish()}
  }
}
function cancel(){
  if(job?.skip){job.controller.abort();job=null;finish();return}
  const resume=state==='ready'
  stop('Stopped.');reset();if(resume)load(false)}
$('form').onsubmit=e=>{e.preventDefault();if(job?.skip)job.skip();else if(current)cancel();else ask(input.value.trim())}
input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(!current)ask(input.value.trim())}}
for(const btn of document.querySelectorAll('#suggest button'))btn.onclick=()=>ask(btn.textContent)
function clearChat(){
  turns=[];context={};metrics=null;log.replaceChildren();input.value=''
  document.body.classList.remove('chat')
}
$('#clear').onclick=()=>{
  if(current)cancel()
  clearChat();persist();input.focus()
}
remember.onchange=()=>{notice.textContent='';persist()}
$('#export').onclick=()=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot(turns,activeModel.sha),null,2)],{type:'application/json'}))
  link.download='Fieldnote-chat.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
$('#restore').onclick=()=>$('#file').click()
let restoring=false
async function replay(value,local){
  const qs=questions(value)
  if(current)throw Error('Busy')
  if(restoring)throw Error('Busy')
  restoring=true
  try{
  const restored=[]
  let prior={}
  for(const [i,question] of qs.entries()){
    const saved=value.turns[i]
    const base=await investigate(question,prior,{offline:true,replay:true})
    if(base.action)continue
    // Imports can only supply questions. Resume an on-device workspace
    // only under the same engine schema and catalog.
    const compatible=local&&!base.context?.publicPlan&&!saved.context?.publicPlan&&saved.workspace?.version===1&&saved.workspace.catalog===pack.sha256&&saved.workspace.revision===revision
    const r=compatible?saved:base
    prior=r.context
    restored.push({question,...r})
  }
  clearChat()
  context=prior
  for(const r of restored){
    const question=r.question
    document.body.classList.add('chat')
    entry(false,question);display(entry(true,''),r)
    turns.push({question,...r})
  }
  scrollLog()
  }finally{restoring=false}
}
$('#file').onchange=async e=>{
  try{
    const f=e.target.files[0]
    if(!f||f.size>1000000)throw Error('Invalid')
    const value=JSON.parse(await f.text())
    questions(value)
    if(!confirm('Replace this conversation with the restored questions?'))return
    await replay(value,false);await persist();dialog.close()
  }catch{notice.textContent='Could not restore. Use a backup from this sample edition after any response finishes.'}
  finally{e.target.value=''}
}
$('#erase').onclick=async()=>{
  if(!confirm('Clear this chat, saved data and downloaded model and turn off local AI on this device?'))return
  stop('Reset');clearChat();remember.checked=false;save(false);reset()
  try{await storage('clear');clearCoverage();resetPublic();if(window.caches){for(const key of await caches.keys())if(key.startsWith('fn-public-sdcs-'))await caches.delete(key);await removeModels()};notice.textContent='Local data cleared.'}
  catch{notice.textContent='Clear site data in browser settings to complete the reset.'}
}
reset()
if('serviceWorker'in navigator) navigator.serviceWorker.register('/sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{offline=true;stats()}).catch(()=>{})
// Check existing model storage without creating it or downloading missing pieces.
// This includes installs from before the explicit consent screen.
async function hasSavedModel(){
  if(phone){
    const root=await navigator.storage.getDirectory()
    const folder=await root.getDirectoryHandle('cache')
    const handle=await folder.getFileHandle(phoneModel.file)
    return (await handle.getFile()).size===phoneModel.size
  }
  const available=await caches.keys()
  if(!MODEL.caches.every(name=>available.includes(name)))return false
  const stores=await Promise.all(MODEL.caches.map(async name=>{
    const store=await caches.open(name)
    return new Set((await store.keys()).map(key=>key.url))
  }))
  return Object.keys(assets).every(key=>{
    if(key==='wasm')return stores[1].has(MODEL.lib)
    return stores[key==='mlc-chat-config.json'?0:2].has(MODEL.base+key)
  })
}
async function resumeSavedModel(){
  try{
    if(state!=='off'||localStorage.getItem(enabledKey)==='no')return
    if(await hasSavedModel()&&state==='off'&&localStorage.getItem(enabledKey)!=='no')load(false)
  }catch{} // Missing or restricted storage leaves the guide usable.
}
resumeSavedModel()
storage('read').then(async value=>{
  if(value&&!turns.length&&!current){await replay(value,true);remember.checked=true}
}).catch(()=>{notice.textContent='Saved chat unavailable. This session works without storage.'})
