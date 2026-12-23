import {registry,runtime} from '@barros/cooperative-runtime'
import {manifest,providers} from './provider.js'
import {boundary,interpret} from './state.js'
import {label,progress,schedule} from './plan.js'

let service=providers(),coverage=boundary()
export function resetPublic(){
 service=providers()
 coverage=boundary()
}
const descriptor=service.discover()[0]
const supported=key=>descriptor.capabilities.find(c=>c.keys.includes(key))
const messages={
 uc_schedule:'I can show UCSD major requirements, but I don’t have enough reviewed course and term information to audit your record or schedule UCSD quarters.',
 scope:'I cover computer science at UC San Diego and San Diego Miramar College here. Which school and course do you mean? I keep the fictional examples separate.',
 edition:'I have the 2026–27 catalogs only. Check the archived catalog for your year before applying these requirements.',
 registration:'I can help compare requirements, but only the institution can decide admission, credit or enrollment.',
 coverage:'I don’t have that course in my reviewed set. Try the full course number or check the school’s catalog.',
 offering:'I can check catalog requirements, but I can’t verify live sections, prices or deadlines. Check with the school for your term.'
}
function program(p,detail){
 if(p.basis==='semester')return 'Miramar’s '+p.degree+' is a '+p.system+' pathway. The major is '+p.majorUnits.join('–')+
  ' semester units. The award requires '+p.awardUnits+' CSU-transferable semester units, a '+p.gpa.toFixed(1)+' minimum GPA, '+p.ge+' and '+p.minimumGrade+' or better in major classes.'+
  (detail?' Major groups include '+p.groups.map(label).join(', ')+'.':'')
 return 'UC San Diego’s '+p.degree+' major requires '+p.majorUnits+' quarter units ('+p.lower+' lower and '+p.upper+' upper division).'+
  (detail?' Lower-division computing includes '+p.groups.map(label).join(', ')+'. Math includes '+p.math.map(label).join(', ')+'. Statistics options include '+label(p.statistics)+'. '+p.other+' This is a partial degree outline.':' Are you considering direct entry or a transfer?')
}
function course(c){
 const heading=c.identifier+' · '+c.title+' ('+c.units+' '+c.basis+' units). '
 if(!c.institution)return heading+'I verified the heading only. Check the linked catalog for restrictions and prerequisites.'
 return (c.institution==='miramar'?'Miramar':'UCSD')+' · '+heading+
   (c.prerequisite?'Prerequisite '+label(c.prerequisite)+(c.institution==='miramar'?' (C or better in prerequisite courses, or equivalent)':'')+'. ':'No prior course listed as required. ')+
   (c.corequisite?'Take '+label(c.corequisite)+' concurrently. ':'')+c.note
}
function compose(t,r,b){
 const rows=r.acquire,values=r.evaluate.rows
 const text=[],gaps=[]
 const ids=new Map()
 for(const {evidence=[]} of Object.values(rows))for(const {source,retrievedAt} of evidence)ids.set(source.id,retrievedAt)
 if(ids.has('major')||ids.has('courses'))ids.set('edition',manifest.sources[0].retrievedAt)
 const addGap=s=>{text.push(s);gaps.push(s)}
 if(t.action==='gap')addGap(messages[t.gap])
 if(b.state==='stale')addGap('These records are over 90 days old. Check the dated sources before planning. I can’t confirm a newer version.')
 if(b.state==='conflicting')addGap('The current source disagrees with the reviewed record or edition. I’m withholding that result until the catalog is reviewed again.')
 for(const [key,row] of Object.entries(rows)){
   if(!row.value&&row.status!=='conflict')addGap(key+(row.status==='offline'?' isn’t cached on this device. Reconnect to check its catalog entry.':' couldn’t be verified. Check the official catalog or try again later.'))
 }
 if(t.action==='alternative'){
   const group=r.evaluate.group
   if(group)text.push('The published major group is '+label(group)+'. This is a degree requirement, not transfer approval.')
   else addGap('I couldn’t verify a major alternative for that course. Check the original program requirements.')
 }else if(t.action==='cite'){
   if(ids.size)text.push('I used '+manifest.sources.filter(s=>ids.has(s.id)).map(s=>s.title+' ('+s.section+')').join(', ')+'. The links below open the original sources.')
   else addGap('I don’t have a verified source for that request.')
 }else if(t.action==='course'){
   for(const key of t.keys){
     const v=values[key]
     if(!v)continue
     text.push(course(v))
     const alt=values.ucsd?.concurrent?.[key]
     if(alt)text.push('The CS BS notes allow concurrent enrollment with '+label(alt.with)+'. '+alt.condition)
   }
 }else if(t.action==='clarify'){
   addGap('Are you asking about the CS major, transfer preparation or a particular course?')
 }else if(t.action!=='gap'){
   if(t.action==='schedule'&&values.miramar&&b.state!=='stale'){
     const terms=r.schedule
     if(terms)text.push(terms.length?'One possible Miramar CS AS-T sequence at up to '+t.cap+' courses per semester, assuming M60 placement and passing each prerequisite with C or better.\n'+
      terms.map((term,i)=>'Semester '+(i+1)+' · '+term.join(' + ')).join('\n')+
      '\nMajor classes only. General education, actual offerings and any placement support can add time.':'The listed major groups are covered under those assumptions. Check GE and total units separately.')
     else addGap('I can’t construct that example. Choose a limit from one through eight courses per semester and check placement.')
   }else if(t.action==='progress'&&r.evaluate.progress){
     const p=r.evaluate.progress
     text.push('For the Miramar AS-T example, '+p.matched+' of '+p.total+' major groups match the course IDs and grades you supplied. This is hypothetical.'+(p.remaining.length?' Still to check: '+p.remaining.map(label).join(', ')+'.':''))
   }else{
     if(values.miramar)text.push(program(values.miramar,t.action==='requirements'))
     if(values.ucsd&&!values.transfer)text.push(program(values.ucsd,t.action==='requirements'))
     if(values.transfer){
       const list=values.transfer.requirements
       text.push('UCSD lists separate CS transfer preparation in quarter units. Check '+list.slice(0,-1).join(', ')+
         ' and one science option '+(t.fullScience?label(list.at(-1)):'such as '+list.at(-1).any.slice(0,3).join(', '))+'. These are UCSD identifiers. '+values.transfer.deadline)
     }
   }
   if(t.unspecified&&['schedule','progress'].includes(t.action))addGap('I haven’t applied unspecified classes. What were the exact course numbers, college and grades for the work you completed?')
 }
 if(values.transfer&&!values.transfer.articulation&&t.path==='route')addGap('I haven’t verified a Miramar–UCSD course agreement. Check ASSIST for the agreement year before counting any classes toward UCSD.')
 if(!text.length)addGap('I can’t verify that claim. Can you specify the school and program?')
 if(t.offline&&ids.size)text.push('Offline · using saved records.')
 const {action,keys,gap,status,offline,group,fullScience,...plan}=t
 return {text:text.join('\n\n'),sources:[...ids.keys()],gaps,context:{...plan,lastKeys:keys,dates:Object.fromEntries(ids)},constraints:{cap:t.cap}}
}

export async function investigatePublic(question,previous,options={}){
 const input=interpret(question,previous.publicPlan)
 if(!input)return
 const api=options.provider||service
 const offline=!!options.offline||globalThis.navigator?.onLine===false
 const methods=registry([
  {id:'ReadPublicRecords',key:'acquire',description:'Read only approved catalog records',example:'UCSD CSE 12',needs:[],
   async run({task}){
    const keys=new Set(task.keys)
    if(keys.has('CSE 20'))keys.add('ucsd')
    if(task.action==='schedule')for(const k of ['CISC 190','MATH 150','CISC 191','MATH 151','CISC 211','PHYS 195','CISC 246','PHYS 196'])keys.add(k)
    return Object.fromEntries(await Promise.all([...keys].map(async key=>{
     const capability=supported(key)?.id
     const row=await api.query({provider:descriptor.provider,capability,key},{signal:options.signal,offline})
     return [key,row]
    })))
   }},
  {id:'CheckMajorGroups',key:'evaluate',description:'Evaluate groups against user assumptions',example:'Miramar CS progress',needs:['acquire'],
   run({task,deps}){
    const rows=Object.fromEntries(Object.entries(deps.acquire).filter(([,v])=>['ok','stale'].includes(v.status)).map(([k,v])=>[k,v.value]))
    const p=rows.ucsd||rows.miramar
    const contains=g=>typeof g==='string'?g===task.group:(g.any||g.all).some(contains)
    const group=task.action==='alternative'&&p?[...p.groups,...(p.math||[]),...(p.statistics?[p.statistics]:[])].find(contains):null
    return {rows,group,progress:rows.miramar?progress(rows.miramar,task.completed||[]):null}
   }},
  {id:'SequenceMajor',key:'schedule',description:'Order one Miramar major pathway',example:'Two courses per semester',needs:['evaluate'],
   run:({task,deps})=>deps.evaluate.rows.miramar?schedule(deps.evaluate.rows,task.completed||[],task.cap):null},
  ...['requirements','overview'].map(key=>({id:'Public_'+key,key,description:key==='requirements'?'Specific degree course groups':'Program overview',example:'UCSD CS',needs:['evaluate'],run:()=>key}))
 ],[])
 const domain={id:'sdcs',revision:manifest.version,capabilities:methods.manifest,operations:methods.operations,
  boundary:options.boundary||coverage,recordGaps:!options.replay,
  prepare:()=>({...input,offline,objectives:['Computer science',input.path]}),
  choices:(stage,t)=>({summary:{path:t.path,subject:'computer science'},menu:stage==='plan'&&t.action==='clarify'?
   {requirements:'Find required classes',overview:'Explain the CS degree'}:{}}),
  admit:(stage,key,t)=>stage==='plan'&&t.action==='clarify'&&['requirements','overview'].includes(key)?{action:key}:null,
  plan:(t,stage)=>stage==='plan'?methods.expand([['requirements','overview','schedule'].includes(t.action)?t.action:'evaluate']):[],
  validate:(t,r)=>!!r.evaluate&&t.keys.every(k=>Object.hasOwn(r.acquire,k)),
  assess(t,r){
   if(t.action==='gap')return [{status:t.status,id:t.gap}]
   const parts=Object.values(r.acquire)
   if(t.keys.includes('ucsd')&&t.action==='requirements'&&!t.keys.includes('transfer'))parts.push({status:'missing'})
   if(t.path==='route'&&r.evaluate.rows.transfer)parts.push({status:r.evaluate.rows.transfer.articulation?'ok':'missing',id:'agreement',evidence:r.acquire.transfer.evidence})
   if(t.action==='course'&&t.keys.some(k=>supported(k)?.mode==='remote'))parts.push({status:'missing',id:'remote_rules'})
   if((t.action==='alternative'&&!r.evaluate.group)||(t.unspecified&&['progress','schedule'].includes(t.action))||t.action==='clarify'||r.schedule===null)parts.push({status:'missing'})
   return parts.length?parts:[{status:'missing'}]
  },finish:compose}
 const model=options.generate?{id:'fieldnote-worker',cancel(){},async infer(input){
   return {text:await options.generate('<start_of_turn>user\n'+input.replaceAll('<',' ')+'<end_of_turn>\n<start_of_turn>model\n')}
 }}:null
 const w=await runtime(domain,{model,timeoutMs:91000}).run(question,{signal:options.signal})
 const {dates,objectives,...publicPlan}=w.context
 const retrieval=Object.entries(w.results.acquire).map(([key,v])=>({key,status:v.status,...v.trace}))
 const {results,...receipt}=w
 return {decision:'official',text:w.text,sources:w.evidence,inference:w.trace.invocations?'local':'none',
  path:results.schedule||input.action==='progress'?'calculate':w.evidence.length?'retrieve':'missing',
  context:{publicPlan},workspace:{...receipt,runtime:'sdcs',catalog:manifest.recordsSHA256,dates,
   procedures:methods.outcomes(results).map(({id})=>({id})),trace:{...w.trace,calls:w.trace.invocations,retrieval}}}
}
