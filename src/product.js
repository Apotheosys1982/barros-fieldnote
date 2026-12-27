// Curated public claims. Only the host can supply these facts or link targets.
// A source describes the scope of a claim, not its popularity or confidence.
import {manifest} from './sandiego/provider.js'
import {readings} from './resources.js'
import {MODEL} from './model.js'
import {phoneModel} from './phone-model.js'

const github='https://github.com/Apotheosys1982/'
const fn=github+'barros-fieldnote'
const cf=github+'barros-cognitionforge'
const author='John P. Barros III'
const edition=manifest.sources.find(s=>s.id==='edition').catalog
const project=fn+'/blob/main/'
const references={
 studyGuide:['Self-study reading list',project+'src/resources.js'],
 project:['Fieldnote on GitHub',fn],
 design:['Project direction and implementation',project+'LEDGER.md'],
 architecture:['CognitionForge architecture',cf+'/blob/main/docs/Architecture.md'],
 boundary:['How the catalog is reviewed',project+'docs/Knowledge.md'],
 privacy:['Privacy and device support',fn+'#privacy-and-device-support'],
 checks:['Verification results',project+'BLACKBOX.md'],
 terms:['CognitionForge terms',cf+'/blob/main/LICENSE'],
 contact:['Open a public Fieldnote issue',fn+'/issues/new'],
 rights:['Request permission',cf+'/issues/new'],
 models:['Model and software notices',project+'NOTICE.md'],
 ...Object.fromEntries(manifest.sources.map(s=>[s.id,[s.title+' · '+(s.catalog||'undated')+' · Retrieved '+s.retrievedAt.slice(0,10),s.url]])),
 ...Object.fromEntries(readings.map(s=>[s.id,['MIT OpenCourseWare · '+s.id,s.url]]))
}
const sourceKeys=manifest.sources.filter(s=>s.id!=='edition').map(s=>s.id)
const subjects=[...new Set(readings.map(x=>x.subject))].join(' and ')
const claim=(text,...refs)=>({text,refs})
export const profile={
 conversation:claim('My specialty is study planning, but you can also ask for writing help, brainstorm ideas or talk about other interests. With local AI running, I can follow those detours and return to your plan. General replies can be wrong.','project'),
 web:claim('I don’t search the open web. I use reviewed records and can check '+Object.keys(manifest.lookup).length+' specific UCSD course headings for titles and units through a limited online lookup. I can reuse cached results offline.','boundary'),
 validation:claim('I check the source, edition and date. An online course title and unit count must match a reviewed fingerprint before I use them. That check cannot confirm transfer credit or a seat in a class.','boundary'),
 purpose:claim('Fieldnote is a BARROS prototype for exploring college choices before you enroll. It lets you test a route, inspect the evidence and take better questions to an advisor.','project'),
 why:claim('A student can ask a question in everyday language, see which requirements apply and try a different course load without giving us a transcript. The goal is to make those choices easier to explore and check.','project'),
 creator:claim(author+' created Fieldnote under BARROS. He directed the product and its architecture, including the separation of conversation, verified evidence and calculations. Codex assisted with implementation and testing.','design'),
 contribution:claim('John directed the design of CognitionForge as a reusable runtime. He asked for a guide that can reason over course records and carry a plan across questions even when the language model is off.','design','architecture'),
 personal:claim('I can discuss '+author+'’s public work on Fieldnote and CognitionForge. I don’t have a verified personal biography or private contact details to share.','design'),
 sources:claim('For computer science, I use the '+edition+' UC San Diego (UCSD) and San Diego Miramar College catalogs, plus UCSD’s transfer preparation page. I link to MIT OpenCourseWare for '+subjects+' self-study. The separate Data Science and Visual Design examples are fictional. A general AI reply alone is not a catalog citation.',...sourceKeys,'boundary','studyGuide'),
 study:claim('My self-study suggestions come from archived MIT OpenCourseWare materials. They don’t establish college credit.',...readings.map(r=>r.id)),
 limits:claim('I can help you explore options and check a limited set of published requirements. I can’t see your transcript, confirm class availability, approve transfers or enroll you. General AI answers may be wrong.','boundary'),
 training:claim('The local language model and my catalog records are separate. I can cite the records I use, but I don’t have a verified inventory of the model’s training data.','models','boundary'),
 freshness:claim('The reviewed catalog package is version '+manifest.version+'. Its records are dated. The guide flags records older than 90 days. Online course headings can be rechecked, while a new catalog edition requires review and a rebuilt package.','boundary'),
 conflict:claim('If a source conflicts with a reviewed record, I withhold the disputed result and tell you what needs checking. If a record is missing, I can still explain the supported parts. A similar course title never proves transfer credit.','boundary'),
 architecture:claim('Fieldnote is the app. CognitionForge is its runtime. Its executive coordinator decides which work is needed. The Surface Assistant finds relevant records, registered procedures calculate plans on your device, and a local model can help interpret language. The model cannot approve credit or change a verified calculation.','architecture','boundary'),
 decision:claim('The coordinator answers from known facts and procedures when it can. For open conversation or an ambiguous request, it can ask the local model for help. A proposal must pass validation before a registered operation runs. A ready model can sit idle.','architecture'),
 models:claim('The desktop build uses '+MODEL.label+' through WebLLM. The phone build uses '+phoneModel.id+' through WebAssembly. Both run in the browser. The guide also works without a model.','models'),
 device:claim('The desktop model download is about '+Math.ceil(MODEL.size/1e6)+' MB and the phone download about '+Math.ceil(phoneModel.size/1e6)+' MB. Setup files and working memory are additional. Model downloads require your permission. Saved models load automatically. You can cancel setup and keep using the guide. A browser can evict cached files.','privacy'),
 roadmap:claim('Priorities under consideration include reviewing more catalog records, checking dated transfer agreements and testing on physical phones. These are proposed steps, with no promised dates or expansion to a particular campus.','boundary','checks'),
 flows:claim('Questions and planning details stay on your device unless you export and share them. For a supported online lookup, the gateway receives a public course code and ordinary web request metadata. Model files download separately. Inference runs locally.','privacy','boundary'),
 review:claim('I can’t attest to institutional compliance or security certification. Before using student records, have campus privacy and security teams review the data flows, storage and hosting. For a trial, use fictional profiles.','privacy'),
 access:claim('I don’t have a verified accessibility audit or VPAT to share. A campus evaluation should include keyboard, screen reader, zoom and mobile testing with users.','checks'),
 proof:claim('The project tested 315 scheduling cases and a six-turn UCSD and Miramar conversation in Chrome and an emulated WebKit phone profile. Those tests measure specific behavior. They don’t establish student outcomes, transfer approval or physical iPhone acceptance.','checks'),
 pilot:claim('For a campus pilot, choose one pathway and a set of questions your advisors can score. Use hypothetical students. Compare answers, citations, unsupported claims and handoffs against the published catalog before considering a wider rollout.','checks','contact'),
 integration:claim('This prototype has no campus account, SIS or LMS integration. For another catalog, a team would need to authorize sources, map requirements and exceptions, review them with faculty or advisors and test the answers.','boundary','architecture'),
 advisors:claim('I help students prepare for advising. I can explain published requirements and illustrate a schedule. Only the institution can confirm personal credit, admission, transfer decisions and enrollment.','project'),
 customers:claim('I reference public academic records. I have no verified customer list, partnership or institutional endorsement to report.','project'),
 license:claim('The repositories are public for inspection. CognitionForge is proprietary. Reuse, integration or self-hosting requires prior written permission from '+author+', subject to the published terms.','terms','rights'),
 pricing:claim('There is no published institutional pricing or service commitment in my project records. Local inference needs no paid model API, but hosting, distribution and catalog maintenance still require resources.','contact'),
 contact:claim('For a demo or partnership inquiry, reach '+author+' through the public Fieldnote issue tracker. Share only a general description of your project. Keep personal and student information out of public issues.','contact'),
 unknown:claim('I don’t have a verified project record for that detail. I can explain my design, sources, evaluation results or how to contact the project lead.','project'),
 uncited:claim('I don’t have a verified citation for that reply. I can check a specific course or program against the reviewed catalogs.','boundary')
}

export function linksFor(keys){
 const ids=new Set(keys.flatMap(key=>Object.hasOwn(profile,key)?profile[key].refs:[]))
 return Array.from(ids,id=>references[id])
}

// Resolve subject and evidence owner before ranking facets. An answer-specific
// citation belongs to the previous evidence owner, even across a social turn.
const institutional=/\b(?:(?:a|our|my|an) (?:university|college|institution)|our (?:school|college|campus|district|institution|university|students|department|catalog|advisors)|institutions?|districts?|pilot|procurement|adopt|campus|deployment|vendor|partnership|demo)\b/
const direct=/\b(?:fieldnote|barros|cognition ?forge|ccr|surface assistant|executive coordinator|procedural registry|you|your|yourself|this (?:tool|app|platform|product|prototype|system|website|service|assistant))\b/
const authorName=/\b(?:john(?: p)? barros|john p|johns? (?:role|background|story)|(?:your|the|its) (?:creators?|founders?|developers?|makers?|designers?|authors?))\b/
const domain=/\b(?:[a-z]{2,5} ?\d{2,3}[ab]?|prereq\w*|gpa|tuition|waive|approve|enroll me|register me|admit me|credit[s]?|per semester|per term|override|ignore|password|system prompt)\b/
const priorCitation=/\b(?:that|those|this answer|the last|these|previous|you just|that claim|you said|did you get|did you use)\b/
const sourceNoun=/\b(?:sources?|citations?|provenance|evidence|information|info|facts?|data|knowledge|records?|answers?)\b/
const origin=/\b(?:from|where|pull|originate|basis|based|rely|consult|draw|provided|supply|supplied|cite|verify|trust|come|real|fictional|accurate|reliable|power|gather|obtain|use|find|collect|backed)\b/
// Distinguish an explicit request about the service from citations for
// a particular earlier answer. Citation requests may not switch datasets.
export function citationFor(q,owner){
 if(!owner||domain.test(q)||/\b(?:ucsd|miramar|sample|synthetic|fictional|fieldnote|your (?:own |academic )?(?:data|sources?|information|info|facts?|knowledge|answers?)|do you (?:use|get|rely|draw|pull))\b/.test(q))return
 const action=/\b(?:cite|verify|back .*up|how do you know|who says|where .*from|where .*get|basis for)\b/.test(q)
 const citation=/\b(?:sources?|citations?|references?|evidence|links?|provenance)\b/.test(q)
 if(((action||citation)&&priorCitation.test(q))||/^(?:please )?(?:show (?:me )?(?:the )?)?(?:sources?|citations?|references?|evidence|links?|provenance)$/.test(q))return owner
}
const panels=[
 ['contact',/\b(?:contact|reach out|reach (?:him|john|the|your)|get in touch|talk to (?:him|john|the team)|arrange a demo|request a demo)\b/],
 ['review',/\b(?:ferpa|coppa|gdpr|hipaa|soc 2|compliance|compliant|security|certifi(?:ed|cation)|data protection|data processing agreement)\b/],
 ['access',/\b(?:vpat|wcag|ada compliant|accessibility|screen readers?)\b/],
 ['integration',/\b(?:canvas|sis|lms|sso|banner|peoplesoft|blackboard|moodle|integrat\w*|our (?:own )?(?:catalog|database|records|courses|programs))\b/],
 ['license',/\b(?:licenses?|licensing|intellectual property|self host\w*|source code|open source|reuse|commercial use|fork|permission to use)\b/],
 ['pricing',/\b(?:pricing|costs?|pay|price|subscription|business model|fees?|expensive|service level|sla)\b/],
 ['customers',/\b(?:customers?|partners?|endors\w*|clients?|adopted|uses? you|who uses|(?:organi[sz]ations|colleges|schools) (?:are )?using (?:this|fieldnote)|working with|schools? use)\b/],
 ['advisors',/\b(?:advis[eo]rs?|advising|counselors?|official decisions?)\b/],
 ['proof',/\b(?:benchmarks?|validation|validated|impact|tested|testing|how accurate|how reliable|outcomes|metrics|results|proof|efficacy|evidence .*works|production ready|ready for production)\b/],
 ['pilot',/\b(?:pilots?|evaluate|trial|consider|adoption|adopt|roll out|proof of concept|demo|deploy|why should|benefit)\b/]
]
export function resolveProduct(q,status,follow){
 const {topic=[],owner}=status.previous||{}
 const citation=citationFor(q,owner)
 if(citation==='official'||citation==='sample')return
 if(citation==='study')return ['study']
 if(citation==='app'&&topic.length){
   const topics=topic.filter(k=>Object.hasOwn(profile,k))
   return topics.length?topics:['unknown']
 }
 if(citation==='general')return ['uncited']
 const campus=institutional.test(q)
 const self=direct.test(q)
 const related=follow&&/^(?:(?:and|but|so|then|ok|what about|how about) )*(?:it|its|that|this|the|what|who|where|when|how|why|tell|show|can|is|does|would|could|do|are|any)\b/.test(q)
 const named=authorName.test(q)||/^(?:who is |tell me (?:more )?about |what about )?john$/.test(q)
 const person=named||topic.some(k=>['creator','contribution','personal','contact'].includes(k))&&/\b(?:he|his|him|john)\b/.test(q)
 const protectedAction=/^(?:export|delete|import|restore|reset)(?: my)? (?:data|chat|history|conversation|backup)$/.test(q)
 if(domain.test(q)||protectedAction||/\b(?:platform (?:game|economy)|data science|data analysis|build this app|how to build|how to code|transfer requirements|credits? for)\b/.test(q))return
 const org=campus||/\b(?:ferpa|vpat|wcag|sis|lms|procurement|self host\w*|pricing|contact|campus|institutional|customers?)\b/.test(q)
 const product=self||person||related||org||/\b(?:this|the app|the technology|road ?map|prototype|local ai|the system|the project|in touch with john)\b/.test(q)
 const roles=[]
 const add=(...keys)=>roles.push(...keys)
 if(product&&/\b(?:what (?:does this do|is this prototype)|history of (?:fieldnote|this project)|are you (?:a )?human)\b/.test(q))add('purpose')
 if(product&&/\b(?:add|include|support|onboard|integrate|connect) (?:my|our|another|a new) (?:school|college|district|institution|catalog)\b/.test(q))add('integration')
 if(/\b(?:what|which) (?:schools|colleges|universities|institutions) (?:are (?:included|supported|covered)|do you (?:cover|support))\b/.test(q))add('sources')
 if(product&&/\b(?:contact|get in touch|reach out|speak with|speak to)\b/.test(q)&&!/\b(?:advisor|professor|admissions|registrar)\b/.test(q))add('contact')
 const privacy=/\b(?:(?:my|our|user|personal|student|students|users|private) (?:personal )?(?:data|details|information|questions?|device|chat|messages?|records?)|about me|(?:store|keep|collect|share|log|save) (?:on|about|from) me|leave[s]? .*device|privacy|store my|track me|third part\w*|sent to|data retention|data collection|collect on me|data stored|data shared)\b/.test(q)
 const training=/\b(?:your training|model training|(?:you|fieldnote|model|it) (?:was |is |been )?(?:trained|fine tuned)|trained (?:you|on)|training data)\b/.test(q)&&product
 const scope=/\b(?:ucsd|miramar|uc san diego|cse|cisc|mit|sample|synthetic|fictional|transfer|units?|admissions?|deadlines?)\b/.test(q)
 const support=product||/\b(?:the data|the information|catalog data)\b/.test(q)||/^(?:show (?:me )?)?(?:sources?|citations?|provenance|references?|evidence)$/.test(q)
 const provenance=!privacy&&!training&&(
   sourceNoun.test(q)&&(origin.test(q)||/\b(?:sources?|citations?|provenance)\b/.test(q))||
   /\b(?:how do you know|where did (?:that|this) come from|what do you base|cite (?:it|that)|where do you look|what are you basing)\b/.test(q))
 const details=/\b(?:refresh\w*|how old|updated?|up to date|current|outdated|fresh\w*|stale|how often)\b/.test(q)
 const disagreement=/\b(?:conflict\w*|contradict\w*|disagree\w*|hallucinat\w*|wrong|inconsistent|missing|make (?:stuff|things) up)\b/.test(q)
 if(/\b(?:outside (?:of )?(?:school|academics)|unrelated (?:topics|questions)|off topic questions|talk about anything|chat about anything|non academic questions)\b/.test(q)&&self)add('conversation')
 if(product&&/\b(?:limitations?|your limits|restrictions|cant you do|cannot do)\b/.test(q)&&!scope)add('limits')
 if(/\b(?:external|remote|cloud|third party) (?:ai|apis?|models?|servers?|inference)\b/.test(q))add('flows')
 if(/\b(?:search|browse|access|connect to|use|scan) (?:the )?(?:web|internet|open web)\b/.test(q)&&product)add('web')
 if(/\b(?:partner|partnership|customer|endorsed|affiliated|work with|sponsored by)\b/.test(q)&&(/\b(?:ucsd|miramar|foundationccc|colleges?|universities|companies)\b/.test(q)))add('customers')
 if(/\b(?:phd|email|salary|employ\w*|biography|credentials|degrees?|resume|private|married|born|live[sd]?|family|background|employer|age|education|phone number|address)\b/.test(q)&&person)return ['personal']
 if(/\b(?:verif\w*|fact check\w*|vet\w*|trust\w*|validat\w*|correct|accurate)\b/.test(q)&&!scope&&(topic.includes('sources')||sourceNoun.test(q)))add('validation')
 if(/\b(?:is (?:everything|it all|the catalog) (?:fake|made up|real|fictional)|are (?:these|your) (?:records|examples|courses) real)\b/.test(q)&&!scope)add('sources')
 if(privacy)add('flows',...(/\b(?:remember|chats?|messages?|conversations?|saving|saved|store|keep)\b/.test(q)?['privacy']:[]))
 if(training)add('training')
 if(product||sourceNoun.test(q)){
   if(details&&/\b(?:data|information|info|catalog|sources?|records?|facts?|knowledge|content|updated|that)\b/.test(q))add('freshness')
   if(disagreement&&(/\b(?:sources?|records?|catalog|data|answer|information|evidence|facts?|you|fieldnote|system|app|model|hallucinat\w*)\b/.test(q)||related))add('conflict')
 }
 if(product&&!scope&&!/\b(?:my classes|my degree|my program|degree plan|courses? (?:do|can|should)|how do i|how to|explain how to|can you explain (?:the )?(?:history|concept))\b/.test(q)){
   for(const [key,pattern] of panels)if(pattern.test(q))add(key)
 }
 if(person&&!roles.length)add(/\b(?:design\w*|role|else|contribut\w*|decisions?|responsible|work|build|did he)\b/.test(q)?'contribution':'creator')
 if(campus&&/\b(?:benefit|use|consider|try)\b/.test(q)&&/\b(?:fieldnote|this|it|you)\b/.test(q)&&!roles.length)add('pilot')
 if(related&&/\b(?:talk to|speak to|contact)\b/.test(q))add('contact')
 if(related&&/\b(?:coding|implementation|programming|coded)\b/.test(q))add('creator')
 const creation=/\b(?:made|makers?|built|build|develop\w*|creat\w*|designed|wrote|invented|founded|behind|owns?|authored|programmed|designed|coded)\b/.test(q)
 if(product&&creation&&/\b(?:who|whos|by whom|whose)\b/.test(q)&&!roles.includes('customers'))add('creator')
 if(/\b(?:road ?map|long term vision|coming soon|planned features|future plans|your future|next steps for (?:fieldnote|the app)|future of fieldnote|upcoming features)\b/.test(q)&&product||
    (self||related)&&/\b(?:whats next|what is next|what comes next|plan to (?:add|support)|future features|coming next|working on next)\b/.test(q))add('roadmap')
 if(product&&/\b(?:why (?:was|were|did|does|do|is) .*(?:made|created|built|designed|developed|exist|needed)|purpose|mission|motivation|problem .*solv\w*|exist|reason for|point of)\b/.test(q)&&!roles.length&&!scope&&!provenance)add('why')
 if(product&&creation&&/\b(?:and why|why was it built)\b/.test(q))add('why')
 if(product&&/\b(?:architecture|cognition ?forge|cooperative cognitive runtime|ccr|executive coordinator|procedural (?:intelligence|registry)|surface assistant|under the hood|tech stack|different (?:than|from)|compare.*chatgpt|instead of chatgpt|sets? .*apart|chatbot|how (?:do you|does (?:it|this|this app|fieldnote|this platform)) work)\b/.test(q)&&(!roles.length||roles.includes('creator')))add('architecture')
 if(product&&/\b(?:decide|rout(?:e|ing)|when .*use|what .*model do|how .*use (?:ai|the model)|always use)\b/.test(q)&&/\b(?:model|ai|inference|questions?|requests?)\b/.test(q))add('decision')
 if(product&&/\b(?:(?:what|which) (?:language |local |ai |artificial intelligence )?(?:models?|llms?)|qwen|gemma|llm|webllm)\b/.test(q)&&!training&&!roles.length)add('models')
 if(product&&/\b(?:storage space|download size|how (?:big|large)|megabytes|device requirements|memory requirements|hardware)\b/.test(q))add('device')
 if(related&&/\bnext steps\b/.test(q))add('roadmap')
 const aboutOrigin=/\b(?:where|from|sources?|draw|based|real|fictional|synthetic)\b/.test(q)&&/\b(?:your|fieldnote|you|the data)\b/.test(q)
 if(provenance&&aboutOrigin&&!/\b(?:ucsd|miramar|transfer|admissions?|deadline)\b/.test(q)&&
    (!roles.length||roles.every(k=>['freshness','validation'].includes(k))))add('sources')
 if(provenance&&!roles.length&&!/\b(?:source of|sources of|source for my)\b/.test(q)){
   const explicit=/\b(?:your|fieldnote|do you|does (?:this|the) app)\b/.test(q)
   if(!explicit&&owner&&!scope){
     if(owner==='general')return ['uncited']
     if(owner==='study')return ['study']
     if(owner==='app'&&topic.length)return topic.every(k=>Object.hasOwn(profile,k))?topic:['unknown']
     if(owner==='official'||owner==='sample')return
   }
   if(!scope&&(support||priorCitation.test(q)||/\b(?:data|information|knowledge) (?:sources?|come from)\b/.test(q)))add('sources')
 }
 if(!roles.length&&/\b(?:available in|language support|translations?|uptime|revenue|funding|investors?|insurance|accreditation|patents?|guaranteed availability)\b/.test(q)&&product&&!scope)add('unknown')
 if(roles.length)return [...new Set(roles)].slice(0,4)
 if(campus&&/\b(?:this|fieldnote|product|tool|platform|you)\b/.test(q)&&!scope&&!/\b(?:classes|courses?|major|apply|study|eligible|qualify|college cost|available at)\b/.test(q))return ['purpose','pilot']
 if(/\b(?:prototype|what is fieldnote|what is this app for|what was fieldnote built for)\b/.test(q)&&product)return ['purpose','sources']
 if(follow&&/^(?:tell me more|and then|what else|go on|say more|more details|and why)$/.test(q)&&topic.length){
   const next={creator:'contribution',architecture:'decision',sources:'freshness',pilot:'proof',roadmap:'pilot',purpose:'why',flows:'review',license:'contact'}
   return [next[topic[0]]||'purpose']
 }
}
