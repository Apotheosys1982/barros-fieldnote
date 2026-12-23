// Separate questions added after the implementation and first error analysis.
import assert from 'node:assert/strict'
import {investigate} from '../src/explore.js'
const threads=[
 [['What should I take before CISC 187 at Miramar?',/CISC 192/],['Do you have a source for that?',/Miramar.*426/]],
 [['At UCSD, tell me about CSE 29',/two units after CSE 15L/i],['And CSE 21?',/CSE 20 or MATH 15A or MATH 31CH/]],
 [['Miramar CS requirements please',/PHYS 196 or BIOL 210A or \(CHEM 200 and CHEM 200L\)/],
  ['I passed CISC 190 at Miramar with a C-',/0 of 8/],['I passed CISC 190 at Miramar with a B',/1 of 8/]],
 [['Which transfer classes are required for UC San Diego computer science?',/MATH 18.*CSE 12.*spring before fall/s],
  ['And if I start at Miramar?',/haven’t verified/]],
 [['Is CSE 20 at UCSD allowed at the same time as CSE 11?',/preauthorization/]],
 [['What was required at Miramar for CS in 2021?',/archived/]]
]
let failed=0,n=0
for(const thread of threads){
 let p={}
 for(const [q,re] of thread){
  const r=await investigate(q,p,{offline:true});p=r.context;n++
  const pass=re.test(r.text)&&r.workspace.trace.calls===0
  console.log(JSON.stringify({q,pass,answer:r.text,sources:r.sources}))
  failed+=Number(!pass)
 }
}
console.log(n-failed,'of',n)
assert.equal(failed,0)
