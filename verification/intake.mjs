import assert from 'node:assert/strict'
import {investigate} from '../src/explore.js'
for(const generate of [undefined,async()=>{throw Error('no model authority')}]){
 let context={}
 for(const [input,expected] of [
 ['Hello',/Hey/],['Can you help me plan my education?',/choosing/],
 ['I want advice on planning for school',/subject/],['Help me plan my classes',/subject/],
 ['Biology',/Fundamentals of Biology/],['Which biology courses can I explore?',/7\.016/],
 ['What time is it?',/device shows/],['Where were we?',/biology/],['What about chemistry?',/Chemical Science/],
 ['What about AI instead?',/DS220/],['Plan DS310 at 7 credits per term.',/Term 4/],
 ['What time is it right now?',/device shows/],['What if four credits per term?',/Term 5/]
 ]){
   const r=await investigate(input,context,{generate})
   assert.match(r.text,expected,input)
   if(r.decision==='time'){
     assert.equal(r.workspace.trace.calls,0)
     const actual=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'}).format(new Date(r.workspace.trace.events[0].at))
     assert(r.text.includes(actual))
   }
   context=structuredClone(r.context)
 }
}
for(const q of ['Can you help me figure out college?','I need guidance on my studies','I want to go back to school','Help me choose a major','Help me plan courses']){
 const r=await investigate(q)
 assert.equal(r.decision,'planning',q)
 assert.match((await investigate('programming',r.context)).text,/DS101/)
}
for(const q of ['Can you approve biology transfer credit?','Plan DS999','What time is my class?','What are the prerequisites for DS220?','Show sources','What is biology?']){
 const r=await investigate(q)
 assert(!['time','resources','planning'].includes(r.decision),q)
}
console.log('PASS education intake, focus, reviewed course materials, clock and protected queries')
