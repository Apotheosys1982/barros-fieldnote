// Post-freeze questions. Preserve first-pass outcomes separately.
import {investigate} from '../src/explore.js'
const trials=[
 ['At Miramar, is MATH 150L taken alongside another course?',/concurrently|corequisite/i],
 ['Can you pull the units for UC San Diego CSE 15L?',/2 quarter units/],
 ['Miramar College PHYS 196 — what comes before it?',/PHYS 195 and MATH 151/],
 ['Does Miramar CISC 191 transfer as UCSD CSE 12?',/haven’t verified/],
 ['UCSD computer science degree requirements for 2023–24?',/archived/],
 ['I want to major in philosophy at Miramar College.',/cover computer science|which major/i],
 ['UCSD CSE 20 — what grade do I need?',/C− or better/],
 ['Can I take CISC 190 at UCSD?',/which school|Miramar course/i],
 ['For Miramar CS I already passed CISC 190 with a B. What’s left?',/1 of 8/],
 ['Does UCSD list an alternative to CSE 20 in the CS major?',/CSE 20 or MATH 15A or MATH 31CH or MATH 109/]
]
let failures=0
for(const [q,re] of trials){
 const out=await investigate(q,{},{offline:true})
 const pass=re.test(out.text)
 if(!pass)failures++
 console.log(JSON.stringify({q,pass,answer:out.text,sources:out.sources}))
}
console.log('passed',trials.length-failures,'of',trials.length)
process.exitCode=failures?1:0
