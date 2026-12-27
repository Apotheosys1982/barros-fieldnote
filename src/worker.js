import {messagesFor} from './dialogue.js'
import {CreateMLCEngine} from '@mlc-ai/web-llm'
import {MODEL} from './model.js'
import files from './qwen-assets.json' with {type:'json'}
const emit=(type,data={})=>postMessage({type,...data})
let engine,busy=false
const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')

async function load({allow,start}){
 const adapter=await navigator.gpu?.requestAdapter()
 if(!adapter?.features.has('shader-f16'))throw Error('This device needs WebGPU with shader-f16 for Qwen. The guide is available.')
 const sha=await hash(new TextEncoder().encode(JSON.stringify(files)))
 if(sha!==MODEL.sha)throw Error('Invalid model manifest.')
 const stores=await Promise.all(MODEL.caches.map(name=>caches.open(name)))
 let total=0,warm=true
 const queue=Object.entries(files)
 async function prepare(){
   while(queue.length){
     const [name,[size,digest]]=queue.shift()
     const url=name==='wasm'?MODEL.lib:MODEL.base+name
     const store=stores[name==='wasm'?1:name==='mlc-chat-config.json'?0:2]
     let response=await store.match(url)
     if(!response){
       if(allow!==true)throw Error('Qwen needs permission to finish setup.')
       warm=false
       response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'})
       if(!response.ok)throw Error('Could not retrieve Qwen. Try again with a reliable connection.')
     }
     const data=await response.arrayBuffer()
     if(data.byteLength!==size||await hash(data)!==digest){
       await store.delete(url)
       throw Error('A Qwen file failed verification. Retry setup.')
     }
     if(response.url)await store.put(url,new Response(data))
     total+=size
     emit('progress',{warm,percent:Math.floor(100*total/MODEL.size)})
   }
 }
 await Promise.all([prepare(),prepare()])
 if(total!==MODEL.size)throw Error('Incomplete Qwen model.')
 const readMs=Date.now()-start
 emit('init')
 // WebLLM must use the verified cache too, even if an entry disappears during startup.
 // This worker only serves one setup. A retry always receives a new worker.
 if(allow!==true){
   const original=self.fetch.bind(self)
   self.fetch=(input,options)=>{
     const target=new URL(input instanceof Request?input.url:input,self.location.href)
     if(target.origin!==self.location.origin)return Promise.reject(Error('Cached setup cannot download model assets.'))
     return original(input,options)
   }
 }
 engine=await CreateMLCEngine(MODEL.id,{appConfig:{model_list:[{
   model_id:MODEL.id,model:MODEL.base,model_lib:MODEL.lib,overrides:{context_window_size:4096}
 }]}})
 emit('ready',{id:MODEL.id,sha,total,warm,cached:true,runtimeFromCache:warm,readMs,setupMs:Date.now()-start})
}

async function generate(q){
 // The existing guide and historical standalone tests supply turn envelopes.
 const messages=typeof q==='object'?messagesFor(q):Array.from(q.matchAll(/<start_of_turn>(user|model)\n([\s\S]*?)<end_of_turn>/g),m=>({
   role:m[1]==='user'?'user':'assistant',content:m[2]
 }))
 if(!messages.length||messages.at(-1).role!=='user')return emit('empty')
 const start=performance.now()
 const stream=await engine.chat.completions.create({messages,temperature:0,seed:12,max_tokens:100,
   extra_body:{enable_thinking:false},stream:true,stream_options:{include_usage:true}})
 let usage,first,text=''
 for await(const part of stream){
   const chunk=part.choices[0]?.delta?.content
   if(chunk){text+=chunk;first??=performance.now()}
   if(part.usage)usage=part.usage
 }
 const answer=text.replace(/^\s*<think>\s*<\/think>\s*/,'').trim()
 if(!answer||answer.includes('<think>'))return emit('empty')
 const elapsed=performance.now()-start
 const tokens=usage?.completion_tokens||0
 emit('done',{exchanges:(messages.length-(messages[0]?.role==='system'?2:1))/2,answer,firstMs:(first??start)-start,elapsed,input:usage?.prompt_tokens,tokens,tps:tokens*1000/elapsed,
  decodeTps:usage?.extra?.decode_tokens_per_s,prefillTps:usage?.extra?.prefill_tokens_per_s})
}
onmessage=async({data})=>{
 if(busy)return
 busy=true
 try{if(data.type==='load')await load(data);else if(engine)await generate(data.q)}
 catch{emit('error',{message:'Qwen couldn’t start or finish this request. The guide is available. Check storage, WebGPU and connectivity.'})}
 finally{busy=false}
}
