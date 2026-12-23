import assert from 'node:assert/strict'
import {executive} from '../src/runtime/executive.js'
import {investigate as run} from '../src/runtime/academic.js'
const proc=executive({left:{run:()=>1},right:{run:()=>2},sum:{run:({deps})=>deps.left+deps.right},
  unsafe:{run:()=>{throw Error('unauthorized')}},
  request:{model:true,async run({request,ask}){
    assert.equal(request({id:'unsafe'}),null)
    assert.equal(request({id:'left',code:'anything'}),null)
    await ask('1');await ask('2');assert.equal(await ask('3'),null)
  }}})
const graph=[{id:'left',needs:[]},{id:'right',needs:[]},{id:'sum',needs:['left','right']},{id:'request',needs:[]}]
const simple=await proc({},graph,{generate:async p=>p})
assert.equal(simple.results.sum,3);assert.equal(simple.trace.calls,2)
assert.equal(simple.trace.waves.length,2)
await assert.rejects(proc({},[{id:'sum',needs:['sum']}]),/Cyclic/)
await assert.rejects(proc({},[{id:'sum',needs:['other']}]),/dependency/)
await assert.rejects(proc({},[{id:'request',needs:[],allow:['unsafe']}]),/scope/)
const q='In Data Science I completed 48 credits. How many remain, and what must I take before DS310?'
for(const answer of ['sequence','breakdown','delete','DS310 first','change balance to 2 units','sequence and breakdown']){
 const out=await run(q,{},{generate:async()=>answer})
 assert.match(out.text,/72 credits remaining/)
 assert.match(out.text,/DS310 requires DS220/)
 assert.equal(out.workspace.balance.remaining,72)
 assert.equal(out.workspace.trace.events.some(e=>e.operation==='invoke'),answer==='sequence')
 assert(!out.text.includes('DS310 first'))
}
const mixed=await run('I have 60 applicable credits in Data Science. How many remain and what about DS290?')
assert.match(mixed.text,/60 credits remaining/)
assert.match(mixed.text,/Conflicting/)
assert(mixed.sources.includes('X/DS290'))
const planner=await run('Which of DS210 or DS220 suits my outlook for demand?',{},{generate:async()=> 'forecasting'})
assert(planner.workspace.trace.waves.some(w=>w.includes('proposal')&&w.includes('guide')))
assert.equal(planner.decision,'course/DS220')
const gap=await run('Which of VD220 or VD210 requires fewer hours per week?',{},{generate:async()=>{throw Error('invalid')}})
assert.equal(gap.path,'missing');assert.equal(gap.workspace.trace.calls,0)
assert.equal((await run('Now which of those meets online?',gap.context)).path,'missing')
console.log('PASS execution graph, authority, bounded delegation, concurrent planning, partial retention and coverage')

const approved=await run('I completed 30 credits in Data Science. Show the degree breakdown and compare DS210 and DS220.',{},{generate:async()=> 'breakdown'})
assert.match(approved.text,/24 electives/)
assert.equal(approved.workspace.trace.events.at(-1).procedure,'breakdown')
