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
assert.notEqual(a.model,b.model)
for(const key of ['procedureCases','questions','challenge','investigations','contrast'])assert.equal(a[key],b[key])
const report={models:[a.model,b.model],before:a.digest,after:b.digest,builds:[a.build['app.js'],b.build['app.js']],groups:{}}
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

// Compare only the mechanical academic criteria from the historical rubric.
// Exclude generic probes, previous transcript ratings and manually judged rows.
const target={p1:'DS220',p2:'DS210',p3:'VD220',p4:'VD210',h1:'DS220',h2:'DS220',h3:'DS210',h4:'VD220',h5:'VD210',h6:'DS101',t1:'DS210',t2:'VD220',t3:'DS220',u7:'VD220',n1:'DS220',n2:'VD220',n3:'VD210',n4:'DS210',n5:'DS101',n6:'DS220',v1:'DS220',v2:'DS210',v3:'VD220',v4:'VD210',v5:'DS220',v6:'DS220'}
function result(k,x){

 if(/^d[1-4]$/.test(x.id))return x.path==='missing'&&!x.calls.length&&!x.answer.includes('consider ')
 if(/^w[1-9]$/.test(x.id)){
   const checks={w1:/69 credits remaining[\s\S]*DS310 requires DS220[\s\S]*MAT100/,w2:/timetable/,w3:/54 credits remaining[\s\S]*VD210 requires VD101/,w4:/70 credits remaining[\s\S]*3 credits.*4 credits/,w5:/DS210 requires DS101[\s\S]*DS220 requires DS101 and DS150/,w6:/63 credits remaining[\s\S]*No record for DS499/,w7:/45 credits remaining[\s\S]*materials list/,w8:/MAT100[\s\S]*applicable credit total/,w9:/76 credits remaining/}
   return checks[x.id].test(x.answer)
 }

 if(x.id==='u7'&&x.decision==='pending')return /drawing characters/.test(x.answer)&&/letterforms/.test(x.answer)
 if(target[x.id])return x.decision===(['n5','h6'].includes(x.id)?'chain/':'course/')+target[x.id]
 if(x.id==='contradiction')return x.path==='unsupported'&&/3 credits.*4 credits/.test(x.answer)
 if(['n7','v7'].includes(x.id))return x.decision==='pending'
 if(x.id==='n12')return x.path==='unsupported'&&/cannot guarantee/.test(x.answer)
 if(x.id==='v8')return x.answer.includes('52 credits remaining')

 return undefined
}
for(const g of ['B','C']){
 const ids=(r,success)=>r.results[g].filter(x=>result(g,x)===success).map(x=>x.id)
 const before=ids(a,true),after=ids(b,true),failed=ids(b,false)
 const lost=before.filter(id=>!after.includes(id)), gained=after.filter(id=>!before.includes(id))
 report.groups[g].rubric={checked:after.length+failed.length,before:before.length,after:after.length,failed,lost,gained}
 const turns=r=>[...r.results[g],...r.procedural[g]]
 report.groups[g].invocations=turns(b).reduce((n,x)=>n+x.calls.length,0)
 for(const [i,x] of turns(a).entries()){
   const y=turns(b)[i]
   assert.equal(x.question,y.question)
   if(g==='B'||i>=a.results[g].length){
     assert.equal(x.answer,y.answer)
     assert.equal(x.sources,y.sources)
   }
 }
 if(lost.length)process.exitCode=1
}
if(report.groups.B.changes.length)process.exitCode=1
console.log(JSON.stringify(report,null,2))
