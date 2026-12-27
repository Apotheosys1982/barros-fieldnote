import {independentStudy} from './study-context.js'
import {messagesFor} from './dialogue.js'
import {CacheManager,Wllama} from '@wllama/wllama'
import {sha256} from '@noble/hashes/sha2.js'
import {bytesToHex} from '@noble/hashes/utils.js'
import {phoneModel as model} from './phone-model.js'

const emit=(type,data={})=>postMessage({type,...data})
let engine,busy=false,phase='storage'
// Never materialize the whole GGUF in JS. Use one bounded read buffer on
// cache hits. Resume a partial download only after hashing its prefix.
async function acquire(allow){
 const root=await navigator.storage.getDirectory()
 const folder=await root.getDirectoryHandle("cache",{create:true})
 const file=await folder.getFileHandle(model.file,{create:true})
 const io=await file.createSyncAccessHandle()
 const warm=io.getSize()===model.size
 let digest=sha256.create()
 let at=0,percent=-1
 function consume(bytes){
   digest.update(bytes)
   at+=bytes.length
   const next=Math.floor(100*at/model.size)
   if(next!==percent)emit('progress',{warm,percent:percent=next})
 }
 try{
   if(io.getSize()>model.size)io.truncate(0)
   const saved=io.getSize()
   if(saved){
     phase='cache verification'
     const block=new Uint8Array(1024*1024)
     while(at<saved){
       const n=io.read(block,{at})
       if(!n)throw Error('Short read')
       consume(block.subarray(0,n))
     }
   }
   for(let attempt=0;at<model.size;attempt++){
     phase='download'
     if(allow!==true)throw Error('Download permission required')
     try{
       const headers=at?{Range:'bytes='+at+'-'}:{}
       const r=await fetch(model.url,{headers,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'})
       if(!r.ok)throw Error('Download failed')
       if(at&&r.status===200){
         io.truncate(0)
         at=0
         digest=sha256.create()
       }
       const reader=r.body.getReader()
       while(true){
         const {value,done}=await reader.read()
         if(done)break
         if(at+value.length>model.size||io.write(value,{at})!==value.length)throw Error('Incomplete write')
         consume(value)
       }
       if(at!==model.size)throw Error('Interrupted download')
       io.flush()
     }catch(error){
       if(at>=model.size||attempt>=2||error.name==='QuotaExceededError')throw error
       io.flush()
       await new Promise(done=>setTimeout(done,1000*(attempt+1)))
     }
   }
   phase='integrity check'
   if(at!==model.size||bytesToHex(digest.digest())!==model.sha){
     io.truncate(0)
     throw Error('Model integrity mismatch')
   }
 }finally{io.close()}
 // CacheManager registers the OPFS path for direct reads into Wasm.
 const blob=await new CacheManager().open(model.file)
 if(blob?.size!==model.size)throw Error('Model unavailable')
 return {blob,warm}
}
async function load({allow,start}){
 const {blob,warm}=await acquire(allow)
 const readMs=Date.now()-start
 emit('init')
 phase='CPU initialization'
 engine=new Wllama({default:'/native.wasm'},{suppressNativeLog:true})
 engine.setCompat({wasm:'/compat.wasm'})
 await engine.loadModel([blob],{n_ctx:768,n_batch:64,n_ubatch:32,n_threads:1,n_gpu_layers:0,rpc_workers:0,warmup:false})
 emit('ready',{id:model.id,sha:model.sha,total:model.size,cached:true,warm,readMs,setupMs:Date.now()-start})
}
async function generate(q){
 phase='response'
 const packet=independentStudy(q)?{...q,recent:[]}:q
 const turns=typeof q==='object'?messagesFor(packet,true):Array.from(q.matchAll(/<start_of_turn>(user|model)\n([\s\S]*?)<end_of_turn>/g),m=>({role:m[1]==='user'?'user':'assistant',content:m[2]}))
 if(turns.at(-1)?.role!=='user')return emit('empty')
 // The shared adapter owns the identity and paired turns on both devices.
 const messages=turns
 const user=messages.at(-1)
 const general='Answer the study question briefly in plain text. Do not invent school policies. '
 if(typeof q==='string'&&user.content.startsWith(general)){
   user.content=user.content.slice(general.length)
   messages.unshift({role:'system',content:'You are Fieldnote, a helpful study assistant. Answer clearly and accurately. Give a brief definition when asked. If unsure, say so.'})
 }
 // Budget actual tokens before allocating the 768-token inference context.
 // Drop complete oldest pairs only. Never truncate the current instruction.
 let exchanges=0
 if(typeof q==='object'){
   const costs=[]
   for(const m of messages)costs.push(8+(await engine.tokenize(m.content)).length)
   while(costs.reduce((a,b)=>a+b,0)>676){
     if(messages.length<=2)return emit('length')
     messages.splice(1,2)
     costs.splice(1,2)
   }
   exchanges=(messages.length-2)/2
 }
 const start=performance.now()
 const result=await engine.createChatCompletion({messages,max_tokens:64,temperature:0,seed:12,stream:true})
 let first,answer='',tokens=0
 for await(const item of result){
   const s=item.choices?.[0]?.delta?.content
   if(s){first??=performance.now();answer+=s;tokens++}
   if(item.usage?.completion_tokens)tokens=item.usage.completion_tokens
 }
 if(!answer.trim())return emit('empty')
 const elapsed=performance.now()-start
 emit('done',{exchanges,answer:answer.trim(),firstMs:(first??start)-start,tokens,elapsed,tps:tokens*1000/elapsed})
}
onmessage=async({data})=>{
 if(busy)return
 busy=true
 try{
   if(data.type==='load')await load(data)
   else if(engine)await generate(data.q)
 }catch(e){
   console.warn('Phone model',phase,e.name,String(e.message).slice(0,160))
   const tip=e.name==='QuotaExceededError'?'Free some device storage and retry.':phase==='storage'?'Close other Fieldnote tabs and try a regular Safari tab.':phase==='download'?'Retry to resume the download.':'Try restarting Fieldnote.'
   emit('error',{message:'Qwen stopped during '+phase+' ('+e.name+'). '+tip})
 }finally{busy=false}
}
