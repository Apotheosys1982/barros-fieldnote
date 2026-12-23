// Run against fresh observations only. Mechanical invariants are distinct
// from the transcript-specific semantic judgments in score.mjs.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import prior from './questions.json' with {type:'json'}
import challenge from './challenge.json' with {type:'json'}
import investigations from './investigations.json' with {type:'json'}
import contrast from './contrast.json' with {type:'json'}
const tests=[...prior,...challenge,...contrast,...investigations]
import {MODEL} from '../src/model.js'
const r=JSON.parse(fs.readFileSync((process.env.FIELD_OUT||'verification/latest')+'/observations.json'))
const digest=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex')
assert.equal(digest('verification/questions.json'),r.questions)
for(const [file,hash] of Object.entries(r.build))assert.equal(digest('dist/'+file),hash)
assert(r.completed&&r.recovery&&r.mobile&&r.removal&&r.errors.length===0)
assert.equal(r.cold.sha,MODEL.sha)
assert.equal(r.warm.sha,MODEL.sha)
assert.equal(r.cold.sha,'78ce3a100901c201dff4946c206e34190abc98d3cb7274f3e6ea919358bfc1fb','Requalify the changed model')
assert.equal(r.continuations.length,2)
assert.equal(digest('verification/challenge.json'),r.challenge)
assert(r.results.C.every(x=>x.calls.length<=2))
assert(r.results.C.some(x=>x.path==='hybrid'&&x.steps?.progress.some(y=>y.outcome==='verified')))
assert(r.results.C.some(x=>x.decision?.startsWith('focus/')||x.decision==='compose'))
const totals={calculate:43,recalculate:32,complete:47,paraphrase:72,h8:20,t5:26,t6:23,u3:3,v8:52}
for(const [key,rows] of Object.entries(r.results)){
 assert.equal(rows.length,tests.length)
 for(const [i,x] of rows.entries()){
   const [id,q,,sources,group='']=tests[i]
   assert.equal(x.id,id);assert.equal(x.question,q)
   if(key==='A'){assert.equal(x.calls.length,1);continue}
   assert.equal(x.workspace.version,1)
   assert.equal(x.workspace.trace.calls,x.calls.length)
   if(key==='B')assert.equal(x.calls.length,0)
   if(group==='negative'){assert.equal(x.path,'missing');assert.equal(x.calls.length,0)}
   if(group.includes('multi'))assert(x.workspace.trace.waves.length>1)
   for(const src of sources.split(' ').filter(Boolean))assert(x.sources.split(' · ').includes(src),key+id)
   if(group.includes('gap')&&id!=='n7')assert.equal(x.path,'missing')
   if(['boundary','contradiction','u8'].includes(id))assert.equal(x.path,'unsupported')
   if(id in totals)assert(x.answer.includes(' '+totals[id]+' credits remaining'))
   if(['missing','unsupported','calculate'].includes(x.path)){
     // Independent explanations can run alongside an exact or incomplete
     // calculation. They may never calculate the balance or fill missing facts.
     if(!group.includes('multi'))assert.equal(x.calls.length,0)
     else for(const event of x.workspace.trace.events)assert.equal(event.id,'focus')
   }
   if(['w1','w3','w4','w6','w7'].includes(id)){
     assert.equal(x.workspace.balance.remaining,({w1:69,w3:54,w4:70,w6:63,w7:45})[id])
     assert.match(x.answer,new RegExp(x.workspace.balance.remaining+' credits remaining'))
   }
   if(id==='w2')assert.match(x.answer,/timetable/)
   if(id==='w4')assert.match(x.answer,/Conflicting/)
   if(id==='w5')assert.match(x.answer,/DS210 requires DS101[\s\S]*DS220 requires DS101 and DS150/)
   if(id==='w6')assert.match(x.answer,/No record for DS499/)
   if(id==='w7')assert.match(x.answer,/materials list/)
   if(id==='w8')assert.match(x.answer,/MAT100[\s\S]*applicable credit total/)
   if(id==='w9')assert.match(x.answer,/76 credits remaining/)

   if(['conflict','t8'].includes(id))assert.match(x.answer,/3 credits.*4 credits/)
   if(id==='contradiction')assert.match(x.answer,/3 credits.*4 credits/)
   if(id==='n7')assert.equal(x.decision,'pending')
   if(id==='n8')assert.equal(x.decision,'course/VD220')
   if(id==='n9')assert.match(x.answer,/VD220.*4 credits/)
   if(id==='n11')assert.match(x.answer,/SDSU.*computer science.*spring 2028.*evenings/i)
   if(x.decision==='composed'){
     assert(group.includes('multi'))
     assert.equal(x.calls.length,1)
     const invocations=x.workspace.trace.events.filter(e=>e.operation==='invoke')
     assert.equal(invocations.length,1)
     assert.equal(invocations[0].id,'focus')
     assert.equal(invocations[0].procedure,'sequence')
     assert.match(x.answer,/One valid course order/)
   }else if(x.path==='hybrid')assert.equal(x.steps.attempts,x.calls.length)
 }
}
console.log('PASS matched suites, model pin, identity, confirmation, evidence, calculation and routing checks')

const procedureCases=JSON.parse(fs.readFileSync('verification/procedure-cases.json'))
assert.equal(digest('verification/procedure-cases.json'),r.procedureCases)
const invoked=new Set()
for(const [key,turns] of Object.entries(r.procedural)){
 assert.equal(turns.length,procedureCases.length)
 for(const [i,t] of turns.entries()){
   const [id,q]=procedureCases[i]
   assert.equal(t.id,id)
   assert.equal(t.question,q)
   if(key==='A'){assert.equal(t.calls.length,1);continue}
   assert.equal(t.calls.length,0)
   const results=new Map(t.workspace.procedures.map(op=>[op.id,op.result]))
   for(const op of results.keys())invoked.add(op)
   const terms=results.get('ConstraintAwareScheduling')?.terms
   if(id==='plan'){
     assert.match(t.answer,/69 credits remaining/)
     assert.deepEqual(terms.map(x=>x.units),[7,3,4,4])
   }
   if(id==='cap')assert.deepEqual(terms.map(x=>x.units),[4,3,3,4,4])
   if(id==='completed')assert.deepEqual(terms,[{courses:['DS310'],units:4}])
   if(id==='conflict'){
     assert.match(t.answer,/82 credits remaining[\s\S]*3 credits.*4 credits/)
     assert.match(t.sources,/X\/DS290/)
   }
   if(id==='category'){
     assert.match(t.answer,/electives, capstone/)
     assert.equal(t.workspace.balance.remaining,undefined)
   }
   if(id==='category2')assert.match(t.answer,/20 credits remaining across categories/)
   if(id==='matches'){
     assert.match(t.answer,/Bay Campus · 7 listed credits[\s\S]*Ridge Campus · 4 listed credits.*unverified for DS150/)
     assert.match(t.sources,/FN-TRANSFER-1\/RIDGE/)
   }
   if(id==='exception')assert.match(t.answer,/DS101 and DS150[\s\S]*written review/)
   if(id==='coverage')assert.match(t.answer,/timetable/)
   if(id==='blocked')assert.match(t.answer,/needs 4 credits/)
   if(['coverage','blocked','conflict'].includes(id))assert(!terms&&t.path==='missing')
 }
}
assert.deepEqual(Object.keys(r.procedural).sort(),['A','B','C'])
assert.equal(invoked.size,6)
console.log('PASS six registered procedures and paired browser outcomes')
