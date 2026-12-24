import assert from 'node:assert/strict'
import cases from './reviewer.json' with {type:'json'}
import {investigate} from '../src/explore.js'
import {linksFor,profile} from '../src/product.js'
import {messagesFor} from '../src/dialogue.js'

for(const [label,url] of linksFor(Object.keys(profile))){
 assert.ok(label)
 assert.match(url,/^https:\/\/(?:github.com|catalog.ucsd.edu|admissions.ucsd.edu|www.sdccd.edu|ocw.mit.edu)\//)
}
for(const enabled of [false,true]){
 let ctx={},calls=0
 for(const [q,re] of cases){
   const r=await investigate(q,/\b(?:he|his)\b/.test(q)?ctx:{},{
     offline:true,application:{state:enabled?'ready':'off'},
     generate:enabled?async()=>{calls++;return "I don't get my data from real sources."}:null})
   assert.match(r.text,new RegExp(re,'i'),q+' → '+r.text)
   assert.equal(r.decision,'application',q)
   assert.equal(r.workspace.trace.calls,0)
   assert.ok(r.workspace.evidence.length)
   ctx=r.context
 }
 assert.equal(calls,0)
 console.log('PASS',cases.length,'public product and reviewer cases, generator available:',enabled)
}
let context={},calls=[]
const turn=async(q,re,draft)=>{
 const r=await investigate(q,context,{offline:true,generate:async packet=>{
    calls.push(packet)
    return draft||'I do not get my data from real sources.'
 }})
 context=structuredClone(r.context)
 assert.match(r.text,re,q+' → '+r.text)
 return r
}
await turn('What comes before Miramar CISC 187?',/192/)
await turn('Can you cite that?',/Miramar.*426/)
await turn('Where do you get your data from?',/UCSD.*Miramar.*fictional/)
await turn('How is that verified?',/source.*edition/)
await turn('Who built this tool and why?',/John.*Codex.*explore/)
await turn('Does he have a PhD?',/verified personal/)
await turn('Where were we?',/Miramar/)
assert.equal(calls.length,0)
await turn('Off topic, help me plan a meal for four.',/tacos/,'How about making bean tacos?')
await turn('What about something warmer?',/soup/,'Try a bean soup.')
assert.equal(calls.length,2)
assert.match(calls[1].recent.at(-1).assistant,/tacos/)
for(const mobile of [true,false]){
 const prompt=messagesFor(calls[1],mobile)
 assert.match(prompt[0].content,/UCSD.*Miramar.*fictional.*John P. Barros III.*unrelated/)
 assert.equal(prompt.at(-1).content.split('\n').at(-1),'What about something warmer?')
}
await turn('Where did you get that?',/don’t have a verified citation/)
await turn('Where were we?',/Miramar/)
context={}
await turn('I’m into biology',/OpenCourseWare/)
await turn('Show me the sources',/OpenCourseWare/)
context={}
await turn('Plan DS310 at 7 credits per term.',/Term 4/)
await turn('How would we pilot this with our students?',/hypothetical/)
await turn('Help me write a toast',/friends/,'To good friends!')
await turn('What if four credits per term?',/Term 5.*DS310/)
context={}
for(const q of ['Explain photosynthesis','I was at the lake today.']){
 const r=await investigate(q,{}, {generate:async()=> "I'm Fieldnote. I don't get my data from real sources."})
 assert.doesNotMatch(r.text,/real sources/)
}
console.log('PASS reference ownership, history, open conversation, resumed plan and draft rejection')

// Domain selection must preserve the active thread even when an unrelated
// question uses comparison language or an ambiguous reference.
context={}
calls.length=0
await turn('I’m not in school yet. I’m interested in learning AI.',/before enrolling/,'explore')
await turn('Plan DS310 at 7 credits per term.',/Term 4/)
await turn('Off topic, give a fox puzzle game a two-word title.',/Fox/,'Fox Cove')
await turn('Actually, make the fox an owl. What’s a better title now?',/Owl/,'Owl Cove')
// The controller has the user edit and needs no untrusted paraphrase.
const recalled=await turn('What animal did I start with, and what did I change it to?',/fox.*owl/i,'Incorrect')
assert.equal(recalled.workspace.trace.calls,0)
assert.equal(recalled.workspace.trace.events[0].operation,'recall-change')
assert.deepEqual(calls.slice(-2).map(p=>[p.kind,p.recent.length]),[['chat',0],['chat',1]])
// Independently exercise an open-ended third chat call with two prior pairs.
context=recalled.context
await turn('New topic, suggest a dessert.',/cake/,'Lemon cake.')
await turn('Can you make it fruity?',/berries/,'Add berries.')
await turn('How would I serve that?',/slices/,'Serve in slices.')
assert.deepEqual(calls.slice(-3).map(p=>[p.kind,p.recent.length]),[['chat',0],['chat',1],['chat',2]])
assert(!calls.at(-1).receipt)
await turn('Back to the plan. What if four credits per term?',/Term 5.*DS310/)
await turn('Where did you get those requirements?',/Fictional edition/)
console.log('PASS active chat correction, scoped model history, resumed schedule and source')
