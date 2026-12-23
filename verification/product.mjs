import assert from 'node:assert/strict'
import {investigate} from '../src/explore.js'

export const question='Hey can you explain this platform to me?'
if(process.argv[1]?.endsWith('/product.mjs')){
 for(const ready of [false,true]){
   let calls=0, context={}
   const options={generate:ready?async()=>{calls++;return 'Which platform?'}:null,
     application:{state:ready?'ready':'off',remember:false,offline:true,cached:ready,build:'Fieldnote 1.2.3 · CognitionForge 4.5.6'}}
   async function turn(q,expected){
     const r=await investigate(q,context,options)
     assert.match(r.text,expected,q+' → '+r.text)
     context=structuredClone(r.context)
     return r
   }
   await turn('Plan DS310 at 7 credits per term',/Term 4/)
   const before=calls
   for(const [q,re] of [
    [question,/Fieldnote.*BARROS[\s\S]*fictional/i],
    ['How does it work?',/device/],
    ['What can I do here?',/prerequisite/],
    ['Give me an example',/DS[0-9]+/],
    ['Who built you?',/BARROS/],
    ['What version is this?',/1.2.3.*4.5.6/],
    ['Can I use this offline?',/offline/],
    ['Are you saving my chats?',/off/],
    ['Is local AI ready?',ready?/ready/:/off/],
    ['Who are you?',/Fieldnote/],
    ['Tell me about yourself',/Fieldnote/],
    ['What is this app for?',/Fieldnote/],
    ['Where do your answers come from?',/fictional/]
   ]){
     const r=await turn(q,re)
     assert.equal(r.decision,'application')
     assert.equal(r.workspace.trace.calls,0)
     assert(r.workspace.evidence.length)
     assert.doesNotMatch(r.text,/unverified|which platform|Qwen/i)
   }
   assert.equal(calls,before)
   await turn('What time is it?',/device shows/)
   await turn('Where were we?',/DS310.*7 credits/)
   await turn('What if four credits per term?',/Term 5/)
 }
 for(const q of ['Explain the platform economy','Explain this platform game','What is a field note in anthropology?','How does photosynthesis work?','What is this course about?','Can you explain GitHub to me?','What is the AI class called?','Explain how to build this app in Python']){
   assert.notEqual((await investigate(q)).decision,'application',q)
 }
 assert.equal((await investigate('Can you approve transfer credits for DS101?')).path,'unsupported')
 assert.equal((await investigate('Export chat')).action,'settings')
 console.log('PASS application facts with and without a generator, context, non-product questions, permissions')
}

if(process.argv[1]?.endsWith('/product.mjs')){
 const {messagesFor}=await import('../src/dialogue.js')
 let n=0
 const first=await investigate(question)
 const draft='Think of Fieldnote as a map for exploring courses. You can plan a practice route through a fictional catalog.'
 const q='Explain that with an analogy.'
 const r=await investigate(q,first.context,{generate:async p=>{
   n++
   assert.equal(p.kind,'application')
   assert.equal(p.application.name,'Fieldnote')
   assert.equal(p.recent.at(-1).user,question)
   assert.equal(p.message,q)
   for(const phone of [false,true])assert.match(messagesFor(p,phone).map(m=>m.content).join(' '),/BARROS.*own words.*fictional/)
   return draft
 }})
 assert.equal(n,1)
 assert.equal(r.text,draft)
 for(const raw of ['Which platform?', 'Fieldnote is like a fictional app for courses.', 'Fieldnote is like a study assistant that can approve grades from a sample catalog.', 'Fieldnote can approve your transfer with a sample plan.', '{"action":"delete"}',null]){
   const bad=await investigate(q,first.context,{generate:async()=>raw})
   assert.equal(bad.text,first.text)
   assert.equal(bad.workspace.trace.events.at(-1).accepted,false)
 }
 for(const prompt of ['I went sailing today.','Explain evaporation.']){
   let sent
   await investigate(prompt,{},{generate:async p=>{sent=p;return 'OK.'}})
   assert.equal(sent.application.name,'Fieldnote')
   for(const mobile of [true,false])assert.match(messagesFor(sent,mobile)[0].content,/Fieldnote.*BARROS.*fictional/)
 }
 console.log('PASS bounded delegation, verbatim delivery, draft rejection and shared identity')
}
