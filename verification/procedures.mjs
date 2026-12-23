import assert from 'node:assert/strict'
import {academic} from '../src/runtime/methods.js'
import {registry} from '../src/runtime/registry.js'
import {investigate as run} from '../src/runtime/academic.js'
import {pack,record} from '../src/knowledge.js'
import pathways from '../knowledge/pathways.json' with {type:'json'}

const outcome=(result,id)=>result.workspace.procedures.find(entry=>entry.id===id)?.result
const terms=result=>outcome(result,'ConstraintAwareScheduling')?.terms
const listing=await run('Show procedures')
for(const item of academic.manifest){
  assert(listing.text.includes(item.example))
  assert(outcome(await run(item.example),item.id),item.id)
  assert(!item.run&&Object.isFrozen(item.needs))
}
const bad={id:'Bad',key:'bad',needs:['bad'],run:()=>1,description:'test',example:'test'}
assert.throws(()=>registry([bad],[]),/cyclic/)
assert.throws(()=>registry([{...bad,needs:['unknown']}],[]),/Unknown/)
assert.throws(()=>registry([bad,bad],[]),/duplicate/)
assert.throws(()=>academic.expand(['__proto__']),/Unknown/)
assert.equal(pathways.kind,'fictional')
assert.equal(pathways.catalog,pack.edition)
for(const p of pathways.destinations){
  assert.equal(new Set(p.accepts).size,p.accepts.length)
  for(const id of p.accepts)assert(record(id))
}
const comparison=await run('Compare sample transfer pathways for DS101, DS101 and DS150')
assert.deepEqual(outcome(comparison,'TransferPathwayComparison').options.map(o=>o.units),[7,4])
assert(comparison.sources.includes('FN-TRANSFER-1/BAY'))
assert.match(comparison.text,/unverified for DS150/)
assert.doesNotMatch((await run('Compare transfer pathways for SDSU with DS101')).text,/Bay Campus/)
assert.match((await run('Compare fictional transfer pathways for DS290')).text,/Conflicting/)
assert.equal((await run('Approve a prerequisite exception for DS220')).path,'unsupported')
const exception=await run('How can I request a prerequisite exception for DS220?')
assert.match(exception.text,/written review/)
assert.equal(exception.path,'missing')
assert.match(exception.text,/DS101 and DS150/)
const partial=await run('Progress in Data Science with 40 general education, 40 major')
assert(!partial.workspace.balance.remaining)
const full=await run('12 electives and 12 capstone',partial.context)
assert.equal(full.workspace.balance.remaining,20)
assert.equal((await run('Progress in Data Science with 12 major and 14 major')).path,'missing')
assert.equal((await run('Visual Design progress with -5 major')).path,'missing')
const multi=await run('I earned 51 credits in Data Science. How many remain? Plan DS310 at 7 credits per term.')
assert.equal(multi.workspace.balance.remaining,69)
assert.deepEqual(terms(multi).map(t=>t.units),[7,3,4,4])
assert(multi.workspace.trace.waves.some(w=>w.includes('balance')&&w.includes('evidence')))
assert.equal(terms(await run('What if 4 credits per term?',multi.context)).length,5)
assert.deepEqual(terms(await run('I completed DS220.',multi.context)),[{courses:['DS310'],units:4}])
const gap=await run('I earned 51 credits in Data Science. How many remain? Plan DS290 at 7 credits per term.')
assert.match(gap.text,/69 credits remaining[\s\S]*Conflicting/)
assert(!terms(gap))
for(const q of ['Plan DS310 at 3 credits per term','Schedule DS310 at 4.5 credits per term',
 'Schedule DS310 at -8 credits per term','Plan DS310 on weekends','Plan DS499','Plan VD260',
 'I have not completed DS220. Schedule DS310.']){
 const r=await run(q)
 assert(!terms(r)&&r.path==='missing',q)
}
// Independent forward simulation verifies every term before allowing new prerequisites.
let feasible=0,blocked=0
const valid=Object.keys(pack.index).filter(k=>record(k)?.needs)
for(const [i,a] of valid.entries())for(const b of valid.slice(i))for(const cap of [3,4,5,6,7,10,15]){
 const result=await run('Schedule '+a+' and '+b+' at '+cap+' credits per term')
 const needed=new Set([a,b])
 for(const id of needed)for(const parent of record(id).needs)needed.add(parent)
 if([...needed].some(id=>record(id).units>cap)){
   assert(!terms(result)&&result.path==='missing')
   blocked++
   continue
 }
 const done=new Set()
 for(const {courses,units} of terms(result)){
   assert(courses.length&&units<=cap)
   assert.equal(units,courses.reduce((n,id)=>n+record(id).units,0))
   for(const id of courses){
     assert(!done.has(id))
     assert(record(id).needs.every(k=>done.has(k)))
   }
   for(const id of courses)done.add(id)
 }
 assert.deepEqual(done,needed)
 feasible++
}
console.log('PASS registry, progress, conflicts, comparison, exception review and schedules',{feasible,blocked})
