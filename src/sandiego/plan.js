// Evaluate the catalog expression tree, counting groups, never inferred credit.
export function satisfied(expr,ids){
 if(!expr)return true
 if(typeof expr==='string')return ids.has(expr)
 const test=x=>satisfied(x,ids)
 return expr.all?expr.all.every(test):expr.any.some(test)
}
export function label(expr){
 if(typeof expr==='string')return expr
 return '('+(expr.all||expr.any).map(label).join(expr.all?' and ':' or ')+')'
}
export function progress(program,completed){
 const known=new Set(completed)
 const remaining=program.groups.filter(g=>!satisfied(g,known))
 return {matched:program.groups.length-remaining.length,total:program.groups.length,remaining}
}
// One example through the Java and physics alternatives. This is a feasible
// ordering of major classes, never an assertion of availability or admission.
export function schedule(rows,completed,cap){
 const done=new Set([...completed,'Milestone M60'])
 const pick=g=>typeof g==='string'?g:g.any.find(c=>['CISC 191','PHYS 196'].includes(c))
 const left=progress(rows.miramar,completed).remaining.map(pick)
 // Prefer courses that unlock another required class next semester.
 const urgency=k=>left.filter(c=>rows[c]?.prerequisite===k||rows[c]?.prerequisite?.all?.includes(k)).length
 const terms=[]
 if(!Number.isInteger(cap)||cap<1||cap>8)return null
 while(left.length){
   const ready=left.filter(k=>rows[k]&&satisfied(rows[k].prerequisite,done)&&
     (!rows[k].corequisite||satisfied(rows[k].corequisite,done))).sort((a,b)=>urgency(b)-urgency(a)).slice(0,cap)
   if(!ready.length)return null
   terms.push(ready)
   for(const k of ready){left.splice(left.indexOf(k),1);done.add(k)}
 }
 return terms
}
