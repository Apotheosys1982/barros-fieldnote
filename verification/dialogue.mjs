import assert from 'node:assert/strict'
import {investigate} from '../src/explore.js'
const threads=[
 [['Hi',/day/],['Good, and you?',/thanks for asking/],['I’m interested in artificial intelligence.',/building AI/],['I’m not enrolled in school yet.',/before enrolling/],['Tell me a joke.',/forks/],['Anyway, what courses should I look into?',/before enrolling[\s\S]*DS220/]],
 [['I’m not in school yet. I’m interested in learning AI.',/before enrolling/],['What courses are related to my field of interests?',/DS101[\s\S]*DS220/]],
 [['What kinds of jobs could I try?',/\?/],['Finding patterns in data',/analyst/],['Show me those courses',/DS210/],['I am interested in biology',/7.016/],['Back to the previous topic',/data science/],['What can I study for that?',/DS150/]],
 [['I am interested in programming',/Programming/],['Actually, I meant visual design.',/visual design/],['What about those classes?',/VD210/],['Which classes are available at my college?',/can’t verify/]],
 [['I earned 51 credits in Data Science. How many remain? Plan DS310 at 7 credits per term.',/69 credits remaining/],['I’m interested in AI',/building AI/],['Tell me a joke',/forks/],['Back to the plan',/DS310.*7 credits/],['What if four credits per term?',/Term 5.*DS310/]]
]
export {threads}
if(process.argv[1]?.endsWith('/dialogue.mjs')){
 for(const thread of threads){
   let context={}
   for(const [q,re] of thread){
     const r=await investigate(q,context)
     assert.match(r.text,re,q)
     assert.equal(r.workspace.trace.calls,0)
     context=JSON.parse(JSON.stringify(r.context))
   }
 }
 let state=(await investigate('I am interested in learning AI.')).context
 const failure=await investigate('I went sailing yesterday.',state,{generate:async()=>{throw Error('test unavailable')}})
 assert.equal(failure.decision,'clarify')
 assert.match(failure.context.dialogue.summary,/artificial intelligence/)
 const recovered=await investigate('I saw a blue sail.',failure.context,{generate:async p=>{
   assert.equal(p.recent.at(-1).user,'I went sailing yesterday.')
   return 'Was the water calm?'
 }})
 assert.equal(recovered.text,'Was the water calm?')
 const invalid=await investigate('I am interested in astronomy.',state,{generate:async()=>'{"id":"delete"}'})
 assert.equal(invalid.path,'missing')
 assert.equal(invalid.workspace.trace.events[0].accepted,false)
 const bad=await investigate('What courses fit my interests?',state,{generate:async()=> 'explore'})
 assert.equal(bad.workspace.trace.events.at(-1).accepted,false)
 assert.match(bad.text,/DS220/)
 console.log('PASS five disabled threads, fault recovery, invalid and unsuitable proposals')
}

import {independentStudy} from '../src/study-context.js'
const prior={kind:'study',recent:[{user:'Where is Iceland?',assistant:'In the North Atlantic.'}],evidence:[]}
assert(independentStudy({...prior,message:'Define alliteration.'}))
for(const message of ['Explain it again','Explain Iceland','Describe the previous one','What was my first question?']){
 assert(!independentStudy({...prior,message}))
}
assert(!independentStudy({...prior,message:'Explain typography',objective:'choosing a design course'}))
