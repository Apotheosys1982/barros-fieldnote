import {investigatePublic} from './sandiego/investigate.js'
import {citationFor} from './product.js'
import {application} from './application.js'
import {subjects,orient} from './subjects.js'
import {deviceFact} from './device.js'
// Interest labels are navigation aids. Only catalog records supply course facts.
import {planning} from './planning.js'
import {registry,runtime,conversation} from '@barros/cooperative-runtime'
import {investigateFieldnote, revision} from '@barros/cooperative-runtime/fieldnote'
import {classify,clean,pack,record,ref,prerequisites,includes} from './knowledge.js'

const concepts=[
 ['artificial intelligence',['ai','a i','artificial intelligence','machine learning','deep learning','neural networks'],['prediction','modeling']],
 ['data science',['data science','analytics','data analysis','work with numbers'],['statistics','predictive','charts']],
 ['visual design',['visual design','graphic design','design'],['typography','illustration']],
 ...Object.entries(pack.topics).map(([id,words])=>[record(id).title,[clean(record(id).title),...words,...(id==='DS101'?['code','write code']:[])],words])
]
function interpret(question,prior){
 const q=clean(question)
 // Specific investigations and protected controls stay with the academic guide.
 if(/\b(?:[a-z]{2,5} ?\d{3}|ignore|waive|override|approve|guarantee|transfer|admission|fee[s]?|cost|tuition|grades?|accept|enroll me|register me|credits?|requirements?|prerequisites?|schedule|evenings?|weekends?|online|semester|terms?|policy|privacy|sources?|local ai|download|reset|export|delete|compare|procedure[s]?)\b/.test(q))return null
 const prospect=/\b(?:prospective student|not (?:currently )?(?:enrolled|in (?:school|college|university))|before (?:enrolling|applying)|havent (?:enrolled|started)|thinking (?:of|about) (?:college|applying))\b/.test(q)
 const statement=/\b(?:interested in|curious about|my interest(?:s)? (?:is|are)|id like to (?:learn|study)|want to (?:study|learn|explore)|thinking about studying|thinking about getting into|getting into|im into|rather (?:learn|study)|i like|my passion is)\b/.test(q)
 if(!statement&&!prospect&&!prior&&/\b(?:what|how) about\b/.test(q))return null
 const ask=/\b(?:courses?|classes|class|subjects?|modules?|what (?:can|should|could) i (?:study|take)|where (?:do|can|should) i (?:begin|start)|what about|how about)\b/.test(q)
 const refers=/\b(?:interests?|passion|my field|that area|that topic|related|relevant|for me|where (?:do|should|can) i (?:begin|start))\b/.test(q)
 const found=concepts.filter(([,aliases])=>aliases.some(a=>includes(q,a)))
 const explicitUnknown=statement||/\b(?:about|instead|in|for) (?!me\b|my\b|that\b|this\b|it\b)\w+/.test(q)
 if(!prospect&&!statement&&!(ask&&(found.length||refers||prior&&(!explicitUnknown||/\b(?:about|instead)\b/.test(q)))))return null
 if(/\b(?:not interested|no longer|dont want|forget my interests?)\b/.test(q))return {labels:[],prospect:!!prior?.prospect,ask:true}
 const labels=found.length?[...new Set(found.map(x=>x[0]))]:
   explicitUnknown&&!prospect?[]:prior?.labels||[]
 return {labels,prospect:prospect||!!prior?.prospect,ask,uncertain:statement&&!labels.length}
}

// Every possible lookup is a trusted read of an unambiguous published row.
const lookups=Object.fromEntries(Object.keys(pack.topics).filter(id=>record(id)&&prerequisites(id)).map(id=>[id.toLowerCase(),id]))
const methods=registry([
 ...Object.entries(lookups).map(([key,id])=>({id:'Read'+id,key,description:record(id).topic,example:'Describe '+id,
   needs:[],run:()=>({id,topic:record(id).topic,source:ref(id)})})),
 {id:'InterestDiscovery',key:'targets',description:'Find related sample subjects',example:'I want to learn illustration',needs:[],run({task}){
   const cues=concepts.filter(([label])=>task.labels.includes(label)).flatMap(x=>x[2])
   return Object.entries(pack.topics).filter(([id,tags])=>record(id)&&tags.some(t=>cues.includes(t))).map(([id])=>id)
 }},
 {id:'CourseDiscovery',key:'route',description:'Find courses and their foundations',example:'Which classes relate to my interests?',needs:['targets'],run({deps}){
   return [...new Set(deps.targets.flatMap(id=>prerequisites(id)||[]))]
 }}
 ,{id:'GoalClarification',key:'explore',description:'Ask which skill goal is important',example:'I am curious about programming',needs:['targets'],run:({deps})=>deps.targets}
 ,{id:'LearningSequence',key:'courses',description:'Group courses by dependency order',example:'Which courses fit?',needs:['route'],run:({deps})=>{
   const roots=deps.route.filter(id=>record(id).needs.length===0)
   return {roots,later:deps.route.filter(id=>!roots.includes(id))}
 }}
],[])
const discoveryDomain={
 id:'explore',revision:pack.sha256,capabilities:methods.manifest,operations:methods.operations,
 prepare(_,context){return {...context,objectives:['route']}},
 choices(stage,t,r){
   if(stage==='plan'&&t.uncertain)return {menu:Object.fromEntries(Object.keys(lookups).map(k=>[k,methods.operations[k].description])),
     summary:{intent:'unmatched interest'}}
   if(stage!=='evidence'||!r.route?.length||t.selection||t.uncertain)return {menu:{}}
   return {menu:{explore:'Clarify a personal learning goal',courses:'Explain a sequence of courses'},
     summary:{topic:t.labels,titles:r.route.map(id=>record(id).title)}}
 },
 admit(stage,key,t){
   if(stage==='plan'&&t.uncertain&&Object.hasOwn(lookups,key))
     return {objectives:[key],candidate:key}
   if(stage!=='evidence'||key!==(t.ask?'courses':'explore'))return null
   return {objectives:['route',key]}
 },
 reuse:['targets','route'],
 plan:(t,stage)=>stage==='plan'||t.objectives.length>1?methods.expand(t.objectives):[],
 validate:(t,r)=>t.candidate?
   r[t.candidate]?.id===lookups[t.candidate]&&r[t.candidate].topic===record(lookups[t.candidate]).topic:
   r.route.every((id,i)=>record(id)?.needs?.every(k=>r.route.slice(0,i).includes(k)))&&r.targets.every(id=>r.route.includes(id)),
 finish(t,results){
   if(t.candidate){
     const {id,topic,source}=results[t.candidate]
     return {text:'One possible match is '+id+' · '+record(id).title+', which covers '+topic+'. Is that what you had in mind?',
       sources:[source],gaps:['Confirm the suggested subject.'],context:t,constraints:{edition:pack.edition}}
   }
   const {route,courses}=results
   const focus=t.labels.join(' and ')
   const subject=t.prospect?'You can explore the sample catalog before enrolling. ':''
   const absent=t.labels.filter(label=>!Object.values(pack.index).flat().some(c=>clean(c.title)===clean(label)))
   const gap=absent.length?'This fictional catalog has no dedicated course titled '+absent.join(' or ')+'.':''
   const missing=t.uncertain?'I don’t have a clear match in the sample catalog. What would you like to be able to do in that field?':'Which topic would you like to explore? This sample catalog covers data science and visual design.'
   const header=subject+(focus?'For '+focus+', '+(t.ask?'these courses build related skills.':'a starting point is '+record(route[0]).title+'.'):'')
   const items=route.map(id=>{
     const c=record(id)
     return id+' · '+c.title+' — '+c.topic+'. '+(c.needs.length?'Requires '+c.needs.join(' and ')+'.':'No listed prerequisites.')
   })
   const grouping=courses&&courses.later.length?'Start with '+courses.roots.join(' and ')+'. Then work toward '+courses.later.join(' → ')+'.':''
   const text=!route.length?subject+missing:[header,gap,grouping,t.ask?items.join('\n'):'Ask which courses are related to see the full path.'].filter(Boolean).join('\n\n')
   return {text,sources:route.map(ref),gaps:!route.length?[missing]:gap?[gap]:[],context:t,constraints:{edition:pack.edition}}
 }
}
const discovery=runtime(discoveryDomain)
async function answer(question,previous={},options={}){
 const pending=previous.discovery?.pending
 const confirm=pending&&Object.hasOwn(lookups,pending)&&/^(?:yes|yes please|that one|correct|exactly|thats right)$/.test(clean(question))
 const q=clean(question)
 const fact=deviceFact(q,previous)
 if(fact)return fact
 // Keep explicit detours out of a suspended task. Generic planning words
 // such as "how long" or "plan" do not establish an academic intent.
 if(generalTurn(q,options,previous))return {path:'unsupported',sources:[],unmatched:true,context:previous}
 const cite=citationFor(options.meaning.normalized,options.application.previous?.owner)
 if(cite==='sample')return investigateFieldnote('Show sources',previous,options)
 const reviewed=await investigatePublic(cite==='official'?'Show sources':question,previous,options)
 if(reviewed)return reviewed
 if(previous.publicPlan&&/\b(?:fictional|synthetic|sample|(?:ds|vd)\s*\d{3})\b/i.test(question))previous={}
 const intent=options.intent||{}
 const guidance=orient(intent,previous,revision,pack.sha256)
 if(guidance)return guidance
 const intake=planning(q,previous,[...new Set(concepts.filter(([,words])=>words.some(word=>includes(q,word))).map(([label])=>label))])
 if(intake?.reply){
   Object.assign(intake.reply.workspace,{revision,catalog:pack.sha256})
   return intake.reply
 }
 const showCourses=previous.discovery?.labels?.length&&/related courses\?$/i.test(options.dialogue?.pendingQuestion||'')&&/^(?:yes|yes please|please|sure|ok|okay|yep|yeah|show me|go ahead)$/.test(q)
 const topic=(showCourses||intent.follow&&previous.discovery?.labels?.length)?{...previous.discovery,ask:true,intake:true}:intake?.topic||(intent.labels?{labels:intent.labels,ask:intent.ask,prospect:intent.prospect}:null)||(confirm?{labels:[record(lookups[pending]).title],ask:true,prospect:previous.discovery.prospect}:interpret(question,previous.discovery))
 if(!topic){
   const r=await investigateFieldnote(question,previous,options)
   if(previous.discovery&&r.context)r.context={...r.context,discovery:previous.discovery}
   return r
 }
 topic.selection=confirm||/^(both|the first|the second)\b/.test(clean(question))
 const model=options.generate?{id:'fieldnote-worker',cancel(){},async infer(input){
   const summary=JSON.parse(input.split('\n')[1].slice('Already known: '.length))
   const prompt=topic.uncertain?
     '<start_of_turn>user\nMatch the interest to one course. If unrelated return none. Reply with only a course code or none.\n'+Object.values(lookups).map(id=>id+' '+record(id).title+' '+record(id).topic).join('\n')+'\nInterest: '+JSON.stringify(question)+'<end_of_turn>\n<start_of_turn>model\n':
     '<start_of_turn>user\nTopic: '+summary.topic.join(', ')+'. Related courses: '+summary.titles.join(', ')+'.\nClassify the message as "courses" (asks which classes to take), "explore" (shares an interest), or "none". Return one label only.\nMessage: '+JSON.stringify(question)+'<end_of_turn>\n<start_of_turn>model\n'
   const raw=await options.generate(prompt)
   const label=raw?.trim().toLowerCase().match(/^["']?(explore|courses|none|[a-z]{2,5}[0-9]{3})["']?[.!]?$/)?.[1]
   return {text:JSON.stringify({id:label||'none'})}
 }}:null
 const controller=model?runtime(discoveryDomain,{model,timeoutMs:91000}):discovery
 const w=await controller.run(question,{previous:{domain:'explore',revision:pack.sha256,context:topic},signal:options.signal})
 const context={...previous,discovery:{labels:topic.labels,ask:topic.ask,prospect:topic.prospect,pending:w.context.candidate}}
 if(topic.labels.length)delete context.planning
 // A proposal is never saved as a confirmed profile or completed course.
 const assisted=w.trace.events.some(e=>e.accepted)
 return {text:w.text,sources:w.evidence,context,inference:w.trace.invocations?'local':'none',decision:topic.intake?'intake-course':'discovery',path:assisted?'hybrid':w.evidence.length?'retrieve':'missing',
   workspace:{...w,context,revision,catalog:pack.sha256,runtime:'explore',procedures:methods.outcomes(w.results),trace:{...w.trace,calls:w.trace.invocations}}}
}

function describe(result,question){
 const d=result.context?.discovery
 const base=focusOf(result,question)
 if(!base?.key)return base
 const plan=result.context?.investigation?.schedule
 return {...base,interests:d?.labels||[],constraints:[...(d?.prospect?['Exploring before enrollment']:[]),...(plan&&base.key.startsWith('plan/')?[plan.cap+' credits per term']:[])],unresolved:result.workspace.unresolved||[]}
}
function focusOf(result,question){
 if(result.decision==='official'){
   const p=result.context.publicPlan
   return {key:'public/cs',summary:'exploring computer science at '+(p.path==='route'?'Miramar and UCSD':p.path==='ucsd'?'UCSD':'Miramar')+(p.cap?' at up to '+p.cap+' courses per semester':'')}
 }
 if(result.decision==='institution'||result.workspace.trace.dialogue)return null
 if(result.decision==='pathway')return result.context.discovery?.labels?.length?{key:'explore/'+result.context.discovery.labels.join(),summary:'exploring '+result.context.discovery.labels.join(' and ')}:{key:'planning',summary:'choosing a field to explore'}
 if(['time','date'].includes(result.decision))return null
 if(result.decision==='resources')return {key:'study/'+result.context.planning.subject,summary:'exploring '+result.context.planning.subject+' courses for self-study or school'}
 if(result.decision==='planning')return {key:'planning',summary:'planning your education and working out what to study next'}
 const d=result.context?.discovery
 if(result.decision==='intake-course')return {key:'courses/'+d.labels.join(),summary:'finding courses for '+d.labels.join(' and ')}
 if(result.decision==='discovery'){
   if(d?.pending)return {key:'clarification',summary:'checking whether '+lookups[d.pending]+' fits your interests'}
   if(!d?.labels.length)return {clear:true}
   const topic=d.labels.join(' and ')
   const key='explore/'+topic
   const focus={key,summary:'exploring '+topic}
   if(d.ask||result.workspace.results.courses||/\b(?:courses?|classes|subjects?|modules?|what should|where (?:do|should))\b/.test(clean(question)))return focus
   const ai=d.labels.includes('artificial intelligence')
   const build=ai?'building AI systems':'learning '+topic
   const apply=ai?'applying AI at work':'using '+topic+' at work'
   const choices=[{label:build,terms:['building','build','learn','learning']},
      {label:apply,terms:['use','using','work','career','job','apply']}]
   const prompt=d.prospect?'You can explore '+topic+' before enrolling. ':''
   return {...focus,choices,acceptPreference:true,
     prompt:prompt+(result.workspace.results.explore?'The sample catalog connects this interest to '+result.workspace.results.explore.map(id=>record(id).title).join(' and ')+'. ':'')+'Would you like to focus on '+build+', '+apply+', or both?',
     acknowledge:goals=>(d.prospect?'You don’t need to be enrolled to explore this. ':'')+
       'We can look at '+goals.join(' and ')+'. Want to see the related courses?'}
 }
 const plan=result.context?.investigation?.schedule
 if(plan)return {key:'plan/'+plan.targets.join(),summary:'planning a route to '+plan.targets.join(' and ')+' at up to '+plan.cap+' credits per term'}
 if(result.context?.course)return {key:'course/'+result.context.course,summary:'looking at '+result.context.course}
 return null
}
// Handle only uncategorized dialogue. Explicit refusals, calculations,
// records and missing evidence stay with the investigator.
const academic=/\b(?:[a-z]{2,5}\s*\d{3}|ucsd|miramar|fieldnote|units?|grades?|gpa|degrees?|credits?|classes?|courses?|prereq\w*|majors?|tuition|catalog|transcripts?|scholarships?|advis\w*|admissions?|enroll\w*|universit\w*|school|campus|college|deadlines?|approv\w*|waiv\w*|transfers?|requirements?|graduates?|graduation|certif\w*|ignore|override|register|privacy|download|delete|reset|export|passwords?|policy|procedures?|academic|semester|study|schedule|institutions?|term|my plan|studying)\b/i
function generalTurn(q,options,previous){
 if(academic.test(q)||options.intent?.resumeKey)return false
 // Terms such as "short", "first" and "how far" have academic
 // meanings only with a relevant referent or a course/program signal.
 const {codes,programs,has}=classify(q)
 const domainHint=codes.length||programs.length||has('programs')||options.intent?.labels?.length||
   /\b(?:cse|cisc|education|schooling|careers?|programs?|campus|faculty|students?|studying|coursework|learning|sample|fictional|catalog|advising|financial|scholarship|costs?|fees?|academic|completed|earned|assignments?|homework|interest\w*|biology|chemistry|graduat\w*|research|credits?|planning|deadline|subjects?|class|hours per|options|majoring|qualify|eligible|calculus|exam|graduation|ge|capstone|electives?|which one|how many more|how many left)\b/.test(q)
 const taskReference=previous.publicPlan||previous.program||previous.course||previous.investigation||previous.discovery||previous.planning
 if(!domainHint&&/^(?:(?:who|what|when|where|how|why|can|could|would|should|will|is|are|does|do) |lets talk )/.test(q)&&
    (has('remaining')||has('prerequisites')||/\bhow far\b/.test(q))&&
    (!taskReference||/\b(?:the|a|an|for my|for a) \w+/.test(q))&&!/\b(?:it|this|those|that|them|there|i need|left to|still|before|take|next|first|eligible|register|count)\b/.test(q))return true
 if(/\b(?:history of|source of|sources of|recipe for|poem about|story about|lyrics about|what do you think|why do you think)\b/.test(q))return true
 if(/^(?:i like|im into|i love|i enjoy|i am into)\b/.test(q)&&!concepts.some(([,aliases])=>aliases.some(a=>includes(q,a)))&&!/\b(?:bio|biology|biochemistry|genetics|chemistry|chem|molecular biology|education|career)\b/.test(q))return true
 if(/^(?:off topic|unrelated|switching gears|change of subject|on another note|new topic|just for fun|lets talk about)\b/.test(q))return true
 if(domainHint)return false
 if(/\b(?:write|compose|brainstorm|draft|recommend|suggest|help me (?:write|cook|make|create|organize|design|debug)|tell me (?:a story|about)|plan (?:a|an|my) \w+)\b/.test(q)&&
    !/\b(?:education|program|career|learn\w*|pathway|plan for|what|me about (?:it|that|them))\b/.test(q))return true
 return options.application.previous?.owner==='general'&&
   /^(?:how (?:long|much|many)|what (?:if|about)|make (?:that|it)|can you (?:make|change|add)|why|could you|and (?:then|if))\b/.test(q)
}
// Free text has no authority to declare the host's identity, capabilities,
// technical policy or institutional relationships, even on a missed intent.
const productClaim=/\b(?:fieldnote|cognition ?forge|barros|(?:i|we) (?:was|were|am|are) (?:designed|trained|created|built|developed|funded)|(?:my|our) (?:sources?|training|data|developers?|creators?|partners?|catalog)|(?:i|we) (?:dont |don.t |do not |never |only )?(?:get|use|collect|obtain|pull|draw|store|access|retrieve|share|save) .{0,32}(?:data|sources?|information|records?|chats?|messages?))\b/i
async function smallTalk(question,ask){
 if(academic.test(question))return
 if(!ask)return 'I can help with study planning now. Open-ended conversation needs local AI.'
 const raw=await ask()
 if(typeof raw!=='string'||/https?:|^\s*[[{]|\b(?:I|we)(?:’ve| have)? (?:saved|deleted|sent|scheduled|changed|updated)\b/i.test(raw))return
 if(/\b(?:[a-z]{2,5}\s*\d{3}|ucsd|miramar|credits?|tuition|admission|prerequisites?|acceptance rate|enrollment|transcripts?|financial aid)\b/i.test(raw))return
 return raw.trim().slice(0,900)
}
const respond=conversation({application,domain:subjects(concepts),answer,describe,smallTalk,replyMetadata:{revision,catalog:pack.sha256}})

// Keep the short reference to the last evidence owner separate from the
// resumable academic objective. Neither chat text nor a model supplies links.
export async function investigate(question,prior={},options={}){
 const {reference,...task}=prior
 // Apply the same host-claim boundary to both general study and chat.
 // Operation proposals and grounded app paraphrases have separate validators.
 const generate=options.generate&& (async packet=>{
   const draft=await options.generate(packet)
   if(['study','chat'].includes(packet?.kind)&&typeof draft==='string'&&productClaim.test(draft))return null
   return draft
 })
 const r=await respond(question,task,{...options,generate,application:{...options.application,previous:reference}})
 if(r.action||!r.context)return r
 const topic=r.decision==='application'?r.workspace.evidence.map(k=>k.slice('application/'.length)):[]
 const owner=topic.length?'app':r.decision==='official'?'official':r.decision==='resources'?'study':
  r.decision==='chat'||r.path==='synthesis'?'general':r.sources?.length?'sample':null
 if(owner||reference)r.context.reference=owner?{owner,topic}:reference
 return r
}
