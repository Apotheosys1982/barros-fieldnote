// Compare two complete application runs. Keep raw student turns out of summaries.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const load=p=>{
 const data=fs.readFileSync(p)
 const r=JSON.parse(data)
 assert(r.completed&&r.removal&&r.mobile&&r.recovery&&!r.errors.length)
 return {...r,digest:createHash('sha256').update(data).digest('hex')}
}
const a=load(process.argv[2]),b=load(process.argv[3])
for(const key of ['procedureCases','questions','challenge','investigations','contrast','model'])assert.equal(a[key],b[key])
const report={before:a.digest,after:b.digest,builds:[a.build['app.js'],b.build['app.js']],groups:{}}
for(const group of ['A','B','C']){
 const rows=r=>[...r.results[group],...r.procedural[group]]
 const before=rows(a),after=rows(b)
 assert.equal(before.length,97)
 assert.equal(after.length,97)
 const changes=[]
 for(const [i,x] of before.entries()){
   const y=after[i]
   assert.equal(x.id,y.id)
   assert.equal(x.question,y.question)
   const fields=['answer','path','decision','sources'].filter(k=>x[k]!==y[k])
   if(x.calls.length!==y.calls.length)fields.push('invocations')
   if(fields.length)changes.push({id:x.id,fields})
 }
 report.groups[group]={turns:after.length,unchanged:after.length-changes.length,changes}
}
console.log(JSON.stringify(report,null,2))
if(Object.values(report.groups).some(g=>g.changes.length))process.exitCode=1
