import {pack} from './knowledge.js'
import {MODEL} from './model.js'
// The public catalog is immutable in the offline shell. IndexedDB holds only
// opt-in user state. Imported transcripts never supply facts or instructions.
let pending
function open(){
  return pending??=new Promise((ok,no)=>{
    const req=indexedDB.open('fieldnote-private',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('state')
    req.onsuccess=()=>ok(req.result)
    req.onerror=()=>no(req.error)
  })
}
export async function storage(mode,value){
  const db=await open()
  return new Promise((ok,no)=>{
    const t=db.transaction('state',mode==='read'?'readonly':'readwrite')
    const s=t.objectStore('state')
    const req=mode==='read'?s.get('chat'):mode==='save'?s.put(value,'chat'):s.clear()
    t.oncomplete=()=>ok(req.result)
    t.onabort=()=>no(t.error)
  })
}
export function snapshot(turns,sha=MODEL.sha){
  return {schema:'fieldnote/1',catalog:pack.sha256,edition:pack.edition,model:sha,turns:turns.slice(-80)}
}
export function questions(value){
  if(value?.schema!=='fieldnote/1'||value.catalog!==pack.sha256||!Array.isArray(value.turns)||value.turns.length>80)throw Error('Invalid backup')
  return value.turns.map(t=>{
    if(typeof t?.question!=='string'||!t.question.trim()||t.question.length>700)throw Error('Bad turn')
    return t.question
  })
}
