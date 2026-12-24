// Public product knowledge. Neither prior messages nor saved client settings
// supply identity, permission, catalog scope or current readiness.
import {profile,resolveProduct} from './product.js'
import {pack} from './knowledge.js'

const name='Fieldnote'
const identity='I’m '+name+', a prototype study assistant by BARROS.'
const summary=name+' is a BARROS study prototype for planning classes with a fictional catalog and separate reviewed UCSD and Miramar CS records.'
const programs=Object.values(pack.degrees).map(p=>p.title).join(' and ')
const abilities='I can help you explore subjects, compare courses, check prerequisites and plan classes around your credit limit.'
const scope='I use reviewed UCSD and Miramar computer science records. My separate '+programs+' catalog is fictional.'
const example='For example, try “'+pack.capabilities.prerequisites+'”'
const operation=profile.architecture.text
const start='You can start with a subject you like, even if you haven’t enrolled yet.'
const modelStates={
 ready:'Local AI is ready on this device.',loading:'Local AI is loading. You can already use the study guide.',
 off:'Local AI is off. You can still use the study guide.',error:'Local AI couldn’t start. Open the status panel to retry.',
 unsupported:'Local AI is unavailable in this browser. The study guide still works.'
}
function facts({state,build,remember,cached,offline}){
 const storage=remember===true?'Remember is on for the last 80 exchanges.':remember===false?'Remember is off.':'Check Remember in the status panel to see whether this chat is saved.'
 return {identity,abilities,scope,example,operation,start,
   coverage:'Ask about the UCSD computer science BS, Miramar CS AS-T, prerequisites, a semester plan or sources. '+profile.web.text+' I can’t confirm a Miramar–UCSD equivalency.',
   privacy:'Your messages stay on this device unless you export them. '+storage,
   model:Object.hasOwn(modelStates,state)?modelStates[state]:'The status button shows whether local AI is ready.',
   offline:(offline?'The study guide is saved for offline use.':'Offline guide storage is unconfirmed.')+
     (cached?' The model is cached in this browser.':' Offline AI also needs a cached model.'),
   version:build||'Open the status panel to see the app and runtime versions.',
   ...Object.fromEntries(Object.entries(profile).map(([id,record])=>[id,record.text])),
   controls:'Open the status panel for Remember, Export chat, Restore chat and Reset data.'}
}

// Determine referent, requested facets and remaining language work separately.
// A course request, another platform or a consequential instruction cannot be
// answered from the host description just because the user addresses the app.
function request(q,follow){
 if(/\b(?:[a-z]{2,5} ?\d{3}|ignore|override|approve|waive|tuition|admission|transfer|enroll me|register me|gpa|grades?|transcript|reset|delete|export|restore|import|credits?|(?:per |each )?term|time|date|costs?|prices?|fees?|prerequisites?|requirements?|eligibility|password|system prompt)\b/.test(q))return
 if(/^(?:show |what (?:is |are )?(?:your |the )?)?(?:knowledge gaps|catalog coverage|data coverage|public sources|institutional sources)$/.test(q))return {keys:['coverage'],unresolved:[]}
 const subject=/\b(?:fieldnote|(?:this|your) (?:thing|platform|app|application|website|site|tool|assistant|service|chatbot|system))\b/.test(q)
 const self=/\b(?:who (?:are you|made you|built you|created you|developed you)|what (?:are you$|do you do|is your (?:name|purpose|role)|can you (?:do|help with)|can i (?:ask|do here))|whats your (?:name|purpose|role)|how (?:do you work|can you help(?: me)?$)|about yourself|introduce yourself|your (?:capabilities|features|limitations)|what is this$|whats this$)\b/.test(q)
 const orientation=/^(?:(?:hi|hey|please|so|then|ok|okay|and) )*(?:what (?:am i using|is this for|else can you (?:do|help with))|how (?:can|do|should) i (?:use this|get started)|who (?:made|built|created|developed) this|whats this for)$/.test(q)
 const related=follow&&/^(?:and |so |please )?(?:how (?:does|can|would) it|what (?:does|is|can) it|does it|(?:explain|describe|rephrase|say|simplify) (?:it|that)|can you (?:explain|rephrase|say) (?:it|that)|(?:show|give) me an example|tell me more|what else|how so|simpler|in other words|in plain english|what about (?:its|privacy|offline))\b/.test(q)
 const appData=/\b(?:local ai|offline|privacy|my (?:chats?|messages?|conversations?)|your answers|version (?:is this|are you)|what (?:model|ai) are you using)\b/.test(q)
 if(!(subject||self||related||appData||orientation))return
 if(/\b(?:platform (?:game|economy)|homework|(?:i want to|help me) (?:plan|learn|study)|build (?:this|an?) app|(?:explain|describe) (?:how to|why)|what (?:are|is) (?:this|the) (?:course|class)|what can you (?:do|tell me) about|about (?!yourself|this |fieldnote|privacy|it\b|offline|that\b|your )\w+|(?:these|those|which|what) (?:courses|classes|programs))\b/.test(q))return
 const facets=[
   ['version',/\b(?:version|build number|revision)\b/],
   ['privacy',/\b(?:privacy|private|save|saving|stored|remember|messages?|chats?|conversations?)\b/],
   ['offline',/\b(?:offline|without (?:wifi|internet|a connection)|cached)\b/],
   ['model',/\b(?:model|local ai|ai ready)\b/],
   ['controls',/\b(?:settings|controls|manage my data)\b/],
   ['sources',/\b(?:sources?|your answers|catalog|data come from)\b/],
   ['limits',/\b(?:limitations|limits|cant do|cant you|cannot do)\b/],
   ['operation',/\bhow (?:do you|does (?:this(?: \w+)?|it|fieldnote)) work\b/],
   ['example',/\b(?:examples?|what can i ask)\b/],
   ['start',/\b(?:start|begin|get started)\b/]
 ].filter(([,pattern])=>pattern.test(q)).map(([k])=>k)
 const keys=facets.length?facets:['identity','abilities','scope']
 const tailor=/\b(?:analogy|metaphor|like im|as if|in (?:plain|simple|other) (?:words|terms|english)|simpler|rephrase|personalize|in my case|someone (?:like|who)|based on|for someone|for a |relate|why would|help me with|in spanish|in one sentence)\b/.test(q)
 return {keys,unresolved:tailor?['adapt explanation to user request']:[]}
}

const evidence={
 identity:/\bfieldnote\b/i,abilities:/\b(?:plan\w*|compar\w*|explor\w*|study|learn\w*|class\w*|course\w*)\b/i,
 scope:/\b(?:fictional|sample|imaginary|pretend|made.up|practice|example)\b/i
}
export function application({meaning,follow,status={}}){
 const all=facts(status)
 const facets=resolveProduct(meaning.normalized,status,follow)
 const intent=facets?{keys:facets,unresolved:[]}:request(meaning.normalized,follow)
 const keys=intent?.keys||['identity','abilities','scope']
 const selected=Object.fromEntries(keys.map(k=>[k,all[k]]))
 // A model may rephrase educational guidance. Status, policy and numerical
 // values always come verbatim from the current host snapshot.
 const canAdapt=keys.every(k=>Object.hasOwn(evidence,k))
 const analogy=/\b(?:analogy|metaphor)\b/.test(meaning.normalized)
 return {
   public:{name,identity,summary,creator:profile.creator.text,capabilities:abilities,scope,localAI:all.model,facts:selected,
     ...(intent?.unresolved.length?{task:analogy?'analogy':'adapt'}:{})},
   explanation:intent&&{keys,unresolved:canAdapt?intent.unresolved:[],accept(text){
     if(analogy&&!/\b(?:like|imagine|think of|similar|as a|as an)\b/i.test(text))return false
     if(/(?:created|developed|built|trained|owned|funded) by|(?:no|never|only|don.t|doesn.t|not) .{0,36}(?:sources?|real|official|catalog|data)|(?:invent|fabricat)\w*/i.test(text))return false
     if(/fictional (?:app|platform|assistant)|fieldnote is fictional/i.test(text))return false
     return text.length<=500&&/[.!?]$/.test(text)&&keys.every(k=>evidence[k].test(text))&&
       !/\b(?:approve\w*|enroll\w*|admissions?|transfers?|official|guarantee\w*|real courses?|certif\w*|tuition|fees?|gpt\w*|qwen\w*|gemma|which platform|what platform|cloud|internet|access|saved?|sent|deleted|[a-z]+\d+|\d+)\b|[{}]/i.test(text)
   }}
 }
}
