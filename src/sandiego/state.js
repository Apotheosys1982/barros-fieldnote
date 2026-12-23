import {KnowledgeBoundaryAwareness} from '@barros/cooperative-runtime'
import {manifest,records} from './provider.js'
const definitions=[
 ['agreement','Miramar to UCSD CS course agreement','Review a dated ASSIST articulation agreement'],
 ['edition','Another catalog year','Add separately reviewed historical packages'],
 ['coverage','Course outside the reviewed set','Review more course descriptions and terms'],
 ['registration','Registration or admission decision','Refer to the institution'],
 ['scope','Other institutions or majors','Review a separate institution or program package'],
 ['offering','Term-specific availability','Register official schedules'],
 ['uc_schedule','Individual UCSD degree audits or schedules','Review additional UCSD groups and course gates'],
 ['remote_rules','Full entry for a heading-only lookup','Review and pin the applicable prerequisites']
]
export const gaps=definitions.map(([id,missing,resolution])=>({id,missing,resolution}))
export function boundary(store={
 get:key=>JSON.parse(localStorage.getItem(key)),set:(key,value)=>localStorage.setItem(key,JSON.stringify(value))
}){
 return new KnowledgeBoundaryAwareness({domain:'sdcs',revision:manifest.version,gaps,store})
}
export function clearCoverage(){
 for(const g of gaps)localStorage.removeItem('coverage-v1/sdcs/'+g.id)
}
const numbers=['zero','one','two','three','four','five','six','seven','eight']
export const programKeys={ucsd:['ucsd'],miramar:['miramar'],route:['miramar','ucsd','transfer']}
export function interpret(question,previous){
 const q=question.toLowerCase().replace(/[’']/g,'').replace(/[-–]/g,' ')
 const uc=/\b(ucsd|uc san diego|university of california(?:,)? san diego)\b/.test(q)
 const mir=/\bmiramar\b/.test(q)
 const codes=[...q.matchAll(/\b(cse|cisc|math|phys|biol|chem)\s*(\d{1,3}[a-z]?)\b/g)].map(m=>(m[1]+' '+m[2]).toUpperCase())
 const first=codes[0]
 const synthetic=/\b(?:sample|fictional|synthetic|(?:ds|vd)\s*\d{3})\b/.test(q)
 const courseSchool=first?.startsWith('CSE ')?'ucsd':first?.startsWith('CISC ')?'miramar':records[first]?.value.institution
 if(!(uc||mir||courseSchool||previous))return
 if(synthetic&&!uc&&!mir&&!courseSchool)return
 const plan={...previous,fullScience:/\b(science (?:choices|options|alternatives)|all (?:the )?(?:science )?options)\b/.test(q)}
 const cite=/\b(sources?|citations?|evidence|where .*get|where .*from|who says|show .*links?)\b/.test(q)
 if(cite&&plan.lastKeys?.length&&!first&&!uc&&!mir)return {...plan,action:'cite',keys:plan.lastKeys}
 const academic=/\b(courses?|classes|units?|semester|quarter|terms?|transfer\w*|admission\w*|eligib\w*|prereq\w*|degree|major|school|need|start|take|stud\w+|finish\w*|requirements?|math|science|calculus|programming|completed|already|plan\w*|college|credits?|catalog|apply|count|qualify|enroll\w*|graduat\w*|instead|what about|next|before|those|there|alternatives?|options?|how many|how long| cs )\b/.test(q)
 if(!uc&&!mir&&!first&&!academic&&!cite)return

 const role=uc&&mir?'route':uc?'ucsd':mir?'miramar':courseSchool
 if(role==='route'||(mir&&previous?.destination)||(uc&&previous?.origin))plan.path='route'
 else plan.path=role||previous?.path
 if(uc||plan.path==='ucsd')plan.destination='ucsd'
 if(mir||plan.path==='miramar')plan.origin='miramar'
 const reject=(gap,status='missing')=>({...plan,action:'gap',keys:[],gap,status})
 if((/\bmajor(?:ing)? in\b/.test(q)&&!/(?:major(?:ing)? in (?:computer science|cs)\b)/.test(q))||synthetic||/\b(sdsu|ucla|berkeley|mesa college|biology major|engineering major|psychology|business degree|computer engineering|data science)\b/.test(q))return reject('scope','unsupported')
 if(/\b20\d\d\b/.test(q)&&!/\b2026 (?:20)?27\b/.test(q))return reject('edition')
 if(/\b(register me|enroll me|admit me|guarantee\w*|approve|accept me)\b/.test(q))return reject('registration','unsupported')
 if(/\b(open seats?|offered|offering|available this|tuition|deadlines?|fall|spring|summer)\b/.test(q))return reject('offering')
 const transfer=/\b(articulat\w*|equivalen\w*|transfer\w*|count toward\w*|satisf\w*|accepted)\b/.test(q)
 const completed=/\b(completed|passed|finished|took|(?:have|ive|already) taken|already did)\b/.test(q)
 const limit=q.match(/\b(\d+|one|two|three|four|five|six|seven|eight)\s+(?:classes|courses?)\b/)
 if(limit)plan.cap=Number(limit[1])||numbers.indexOf(limit[1])
 const groupQuestion=first&&/\b(alternative\w*|substitut\w*|instead|replace\w*)\b/.test(q)&&/\b(major|degree|requirement\w*|program)\b/.test(q)
 if(groupQuestion&&!transfer)return {...plan,action:'alternative',group:first,keys:[courseSchool||plan.path==='miramar'&&'miramar'||'ucsd']}
 if(first&&!completed&&!transfer){
   if(codes.some(c=>uc&&!mir&&records[c]?.value.institution==='miramar'||mir&&!uc&&c.startsWith('CSE ')))return reject('scope')

   if((uc&&!mir&&courseSchool==='miramar')||(mir&&!uc&&courseSchool==='ucsd'))return reject('scope')
   if(codes.some(k=>!Object.hasOwn(records,k)&&!Object.hasOwn(manifest.lookup,k))||codes.length>4)return reject('coverage')
   return {...plan,action:'course',keys:codes,course:first}
 }
 if(!first&&plan.course&&!uc&&!mir&&!limit&&!transfer&&!completed&&/\b(it|that|units?|prereq\w*|before|corequisite)\b/.test(q))
   return {...plan,action:'course',keys:[plan.course]}
 delete plan.course
 if(completed){
   const confirmed=codes.length===1&&codes.every(k=>records[k]?.value.institution==='miramar')&&mir&&!uc&&
     /\b(?:grade of |with (?:(?:an? )(?=[abcp]\b)|(?!(?:a|an) [a-z]))|grades? )(?:a|b|c|pass|p)\b(?![-−–])/.test(question.toLowerCase())&&!/\b(not|failed|except|didnt|but)\b/.test(q)
   if(confirmed){plan.completed=[...new Set([...(plan.completed||[]),...codes])];delete plan.unspecified}
   else plan.unspecified=true
 }
 if(/\b(?:didnt|did not|never) (?:pass|complete|take)\b/.test(q)&&first){
   plan.completed=(plan.completed||[]).filter(k=>!codes.includes(k))
   return {...plan,action:'progress',keys:programKeys[plan.path]||[]}
 }
 if(transfer&&plan.path!=='route')plan.path=plan.origin||codes.some(k=>k.startsWith('CISC '))?'route':'ucsd'
 let action=limit||plan.cap&&completed||/\b(schedule|per semester|per term|how long)\b/.test(q)?'schedule':
  completed||/\b(remaining|progress|how many more)\b/.test(q)?'progress':
  transfer?'transfer':/\b(classes|courses?|need|requirements?|degree|units?|science options?|alternatives?|take|math)\b/.test(q)?'requirements':
  /\b(computer science|cs|start|study|studying)\b/.test(q)?'overview':'clarify'
 if(plan.path==='ucsd'&&['progress','schedule'].includes(action))return reject('uc_schedule','unsupported')
 const path=plan.path||'ucsd'
 return {...plan,path,action,keys:[...programKeys[path],...(action==='transfer'&&path==='ucsd'?['transfer']:[])]}
}
