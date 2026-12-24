// Domain ontology. Pathways link activities to catalog topics, not job offers.
import {clean,includes,pack,record,ref} from './knowledge.js'
const paths=[
 {goal:'building predictive models',roles:['data scientist','machine learning engineer'],field:'artificial intelligence',program:'DS',example:'Try predicting a result from a small table of past observations.'},
 {goal:'explaining patterns in numbers',roles:['data analyst','business analyst'],field:'data science',program:'DS',example:'Try making a chart and explaining the pattern you see.'},
 {goal:'communicating visually',roles:['graphic designer','illustrator'],field:'visual design',program:'VD',example:'Try designing a poster with a clear visual hierarchy.'}
]
const activities=['building models','finding patterns in data','designing visuals']
const linkedSubjects=['prediction','charts','illustration'].map(tag=>record(Object.entries(pack.topics).find(([,tags])=>tags.includes(tag))[0]).title)
// Never resolve an anaphor into an authoritative action.
const guarded=/\b(?:[a-z]{2,5} ?\d{3}|\d+|waiv\w*|ignore|override|approv\w*|guarantee|transfer\w*|admissions?|tuition|fees?|cost|financial|register|enroll me|credits?|units?|grades?|gpa|requirements?|prereq\w*|policy|official|local ai|sources?|download|delete|privacy|reset|export|schedule|semester|terms?|weekends?|evenings?|compare|deadline\w*)\b/
const classes=/\b(?:courses?|class(?:es)?|subjects?|modules?|take first|learn first|start with|begin with|study first|where (?:can|do|should|could) i (?:begin|start))\b/
const careers=/\b(?:jobs?|careers?|occupations?|professions?|work as|job opportunities|do for work)\b/
const degree=/\b(?:programs?|majors?|degrees?)\b/
const school=/\b(?:at (?:my|the|[a-z]+) (?:school|college|university)|at [a-z]{2,8} (?:this|next)|offered|available at|does .* offer|this fall|this spring)\b/
const extract=(q,concepts)=>[...new Set(concepts.filter(([,words])=>words.some(w=>includes(q,w))).map(([label])=>label))]
export function subjects(concepts){
 return {
   capture:c=>Object.fromEntries(['planning','discovery','publicPlan'].filter(k=>c[k]).map(k=>[k,structuredClone(c[k])])),
   restore(c,p){
     const {planning,discovery,publicPlan,...rest}=c
     return {...rest,...p,discovery:{...p.discovery,prospect:discovery?.prospect??p.discovery?.prospect}}
   },
   interpret({normalized:q,reference,resume,correction,continuation,detour},c,focus,keys){
     // Only an explicit academic reference can reach across an unrelated aside.
     // A pronoun alone refers to the conversation in progress.
     const prior=(continuation||detour)&&!resume&&!/\b(?:courses?|class(?:es)?|study|school|subject|my interests?|my field|programs?|major|careers?)\b/.test(q)?[]:c.discovery?.labels||[]
     const academic=classes.test(q)||degree.test(q)||careers.test(q)
     if(school.test(q)&&academic&&!guarded.test(q))return {gap:true}
     if(guarded.test(q))return {}
     const room=keys.filter(k=>/^(?:study|explore|courses|plan)\//.test(k))
     const previous=resume&&room.findLast(k=>includes(q,clean(k.split('/')[1]))||/\b(?:previous|earlier|original|first|other)\b/.test(q)||k.startsWith('plan/')&&/\bplan\b/.test(q))
     if(previous)return {resumeKey:previous,resumeOnly:!academic,follow:academic}
     if(c.program&&!prior.length&&correction&&!academic)return {}
     const role=paths.find((p,i)=>p.roles.some(r=>includes(q,r))||includes(q,activities[i])||includes(q,p.goal))
     const after=q.split(/\b(?:i meant|actually|instead i|rather study|i mean|i prefer)\b/).at(-1).split(/\b(?:rather than|instead of|not)\b/)[0]
     const labels=role?[role.field]:extract(correction?after:q,concepts)
     const related=reference||/\b(?:my interests?|my field|related|next|again|there|anyway|fit me)\b/.test(q)
     const changed=!!labels.length&&(correction||/\b(?:prefer|rather|switch to)\b/.test(q))
     const chosen=labels.length?labels:prior
     if(prior.length&&/\b(?:not (?:yet )?(?:enrolled|in (?:school|college))|havent (?:started|enrolled))\b/.test(q)&&!labels.length&&!academic&&!/\bboth\b/.test(q))
       return {status:true,labels:prior}
     const available=chosen.length&&(!/\b(?:about|for|in) [a-z]+/.test(q)||related||labels.length)
     const asks=classes.test(q)
     const seeking=role||careers.test(q)||degree.test(q)&&related
     if(seeking&&(available||!prior.length)&&!asks&&!/\b(?:what is|define|explain)\b/.test(q)){
       const hits=paths.filter((p,i)=>chosen.some(l=>l===p.field||l===linkedSubjects[i]))
       if(!chosen.length||hits.length)return {paths:hits,labels:chosen,replace:changed}
     }
     const bare=labels.length&&concepts.some(([,words])=>words.includes(q))
     const explicit=changed||role||bare&&!!focus.key||labels.length&&/\b(?:fascinated|drawn|love|enjoy|passionate|pursue|exploring|learn|study|interested|interests|career|into)\b/.test(q)
     if(available&&(explicit||prior.length&&asks&&related||labels.length&&asks)){
       const prospect=/\b(?:not (?:yet )?(?:enrolled|in (?:school|college))|havent (?:started|enrolled)|prospective student|before enrolling)\b/.test(q)
       return {labels:chosen,ask:asks||changed,replace:changed,prospect:prospect||!!c.discovery?.prospect}
     }
     if(prior.length&&reference&&/\b(?:study|learn|start|begin|take|show|explore|options|learn more)\b/.test(q)&&!labels.length)
       return {follow:true}
     return {}
   }
 }
}
export function orient(intent,previous,revision,catalog){
 if(!intent.paths&&!intent.gap&&!intent.status)return
 const items=intent.paths||[]
 const sources=[...new Set(items.map(p=>ref(p.program)))]
 const text=intent.status?'You can start exploring '+intent.labels.join(' and ')+' before enrolling. Want to see the related courses?':intent.gap?'I can’t verify that school’s offerings from the sample catalog. Which school and catalog year should we check?':
   !items.length?'Which sounds more interesting to you right now — building models, finding patterns in data, or designing visuals?':
   items.map(p=>'If you enjoy '+p.goal+', you might explore roles such as '+p.roles.join(' or ')+'. '+p.example+' The sample '+pack.degrees[p.program].title+' program is one place to start.').join('\n')+' Want to see the related courses?'
 const context=intent.status?{...previous,discovery:{...previous.discovery,prospect:true}}:items.length?{...previous,discovery:{labels:intent.labels,prospect:!!previous.discovery?.prospect}}:previous
 return {decision:intent.gap?'institution':'pathway',path:intent.gap?'missing':'direct',text,sources,context,inference:'none',
   workspace:{version:1,revision,catalog,runtime:'conversation',objectives:['exploration'],evidence:sources,unresolved:items.length||intent.status?[]:[intent.gap?'institution and year':'interests'],trace:{calls:0,invocations:0,events:[],waves:[]}}}
}
