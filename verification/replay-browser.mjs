// Compare a candidate's investigator with browser evidence, never count as inference.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {investigate} from '../src/explore.js'
const get=name=>JSON.parse(readFileSync('verification/'+name+'.json'))
const cases=['questions','challenge','contrast','investigations'].flatMap(get)
const procedures=get('procedure-cases')
const report=JSON.parse(readFileSync(process.argv[2]))
let total=0,errors=0
for(const mode of ['B','C']){
 for(const [rows,data] of [[report.results[mode],cases],[report.procedural[mode],procedures]]){
  assert.equal(data.length,rows.length)
  let prior={}
  for(const [i,row] of rows.entries()){
   const [id,q,,follow,category='']=data[i]
   assert.equal(q,row.question)
   if(!(data===cases?category.includes('follow'):follow))prior={}
   let calls=0
   const x=await investigate(q,prior,{offline:true,replay:true,generate:mode==='C'?async()=>row.calls[calls++]?.answer:null})
   prior=x.context
   total++
   if(x.text.replace(/\n\nGeneral AI explanation · unverified$/,'\n\nUnverified explanation')!==row.answer||
      x.path!==row.path||calls!==row.calls.length||(x.decision||'')!==row.decision){
     console.error('Mismatch',mode,id,x.path,row.path,calls,row.calls.length);errors++
   }
  }
 }
}
console.log({total,errors})
assert.equal(errors,0)
