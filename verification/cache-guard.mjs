import assert from 'node:assert/strict'
import {cacheOnly,modelPort,requireColdTest} from './model-session.mjs'
import {serve} from './serve.mjs'
import {runInNewContext} from 'node:vm'
assert.equal(modelPort({FIELD_PORT:'0'}),51577)
assert.throws(()=>modelPort({FIELD_MODEL_PORT:'0'}))
assert.throws(()=>requireColdTest({FIELD_PORT:'51578'}))
const approved={FIELD_COLD_TEST:'allow-download-and-removal'}
for(const FIELD_PORT of [undefined,'0','4197','51577','70000','abc'])
 assert.throws(()=>requireColdTest({...approved,FIELD_PORT}))
assert.equal(requireColdTest({...approved,FIELD_PORT:'51578'}),51578)
class Worker{postMessage(m){return m}}
await cacheOnly({
 addInitScript:fn=>runInNewContext('('+fn.toString()+')()',{Worker}),
 route:pattern=>{
   for(const host of ['huggingface.co','cas-bridge.xethub.hf.co','raw.githubusercontent.com'])
     assert.match('https://'+host+'/weights',pattern)
 }
})
const w=new Worker()
assert.equal(w.postMessage({type:'load',allow:true}).allow,false)
const q={q:'test'}
assert.equal(w.postMessage(q),q)
const {server,url}=await serve(0)
try{
 for(const file of ['open-worker.js','open-phone-worker.js']){
   const r=await fetch(url+file,{method:'HEAD'})
   assert.equal(r.status,200)
   assert.match(r.headers.get('content-security-policy'),/connect-src 'self';/)
 }
}finally{server.close()}
console.log('PASS cached worker policy, download interception and isolated cold benchmark gate')
