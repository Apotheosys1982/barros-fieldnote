import {openStudy} from './resources.js'
// A request for direction needs a goal before it needs catalog evidence.
// Keep this dialogue state separate from verified coursework and enrollment.
const domain=/\b(?:classes|courses?|education(?:al)?|school(?:ing)?|college|university|studies|academic|degree|major|career path|study plan|what to study)\b/
const request=/\b(?:plan(?:ning)?|help|guidance|guide|advice|figure out|map out|choose|choosing|decide|start(?:ing)?|begin|pursue|go(?:ing)? (?:back )?to|return(?:ing)? to|finish(?:ing)?|get back (?:to|into)|where do i|want to|looking (?:at|into)|thinking (?:about|of))\b/
const specific=/\b(?:[a-z]{2,5} ?\d{3}|\d+|ignore|waiv\w*|override|approv\w*|guarantee|transfer\w*|admissions?|fees?|costs?|tuition|grades?|accept|enroll me|register|credits?|units?|requirements?|prereq\w*|schedule|semester|terms?|policy|privacy|local ai|download|reset|export|delete|compare|procedures?|gpa|deadlines?|financial|scholarships?|official|how many|how much|who|when|what is|what are|what does)\b/
const stages=[
 ['return',/\b(?:go(?:ing)? back|back to school|return(?:ing)?|restart|resume my|some college)\b/],
 ['finish',/\b(?:finish(?:ing)?|completion|graduate|graduating|already enrolled)\b/],
 ['start',/\b(?:starting (?:out|school|fresh|college|from scratch)|first time|beginner|not (?:yet )?(?:in school|enrolled)|havent (?:started|enrolled)|new to (?:school|college|this))\b/],
 ['choose',/\b(?:choos\w*|undecided|not sure|unsure|dont know|no idea|what to study|explor\w*|deciding)\b/]
]
export function planning(q,previous,found){
 if(specific.test(q))return
 const resources=openStudy(q,previous)
 if(resources)return {reply:resources}
 if(/\bsources?\b/.test(q))return
 const prior=previous.planning
 const stage=stages.find(([,pattern])=>pattern.test(q))?.[0]
 const opening=domain.test(q)&&request.test(q)&&!/(?:^| )(?:help me understand|school policy|class project|homework|study tips|school bus|school lunch|school supplies|school trip|school event|high school reunion|lesson plan)\b/.test(q)
 if(prior?.step==='resources'&&/^(?:on my own|by myself|independently|independent|exploring on my own)$/.test(q))return {reply:openStudy('the first one',previous)}
 if(prior?.step==='resources'&&/^(?:at (?:my |a |a particular )?school|for credit|in person|my school|a particular school)$/.test(q))return {reply:{path:'direct',decision:'planning',text:'For a '+prior.subject+' class at your school, check its current course catalog. If you paste the course descriptions, we can look at their differences together.',sources:[],context:previous,inference:'none',workspace:{version:1,runtime:'conversation',objectives:['local classes'],evidence:[],unresolved:['school catalog'],trace:{calls:0,invocations:0,events:[{operation:'local catalog'}],waves:[]}}}}
 const continuation=prior&&(stage||/^(?:starting|finishing|help me decide|the first one|start|finish|neither|both)$/.test(q))
 const subject=found.length&&(opening||prior&&q.split(' ').length<=8&&!/\b(?:why|how|when|where|explain|define|joke|unrelated|not|instead of)\b/.test(q))
 if(!opening&&!continuation&&!subject)return
 const labels=subject?found:previous.discovery?.labels||[]
 const step=stage||(prior?.step==='resources'?'goal':prior?.step)||'goal'
 const prospect=!!previous.discovery?.prospect||step==='start'
 if(labels.length&&(subject||step!=='finish'&&step!=='return'))return {topic:{labels,prospect,ask:true,intake:true}}
 const prompts={
  goal:/\b(?:classes|courses?)\b/.test(q)?'What subject would you like to study? You can give me a field or a goal. You don’t need a course code.':prior?'Let’s start with your goal. Is there a subject you enjoy or a job you’d like to try? You can also say “I’m not sure.”':'Let’s map out your education. Are you choosing what to study, starting school, or going back to finish a degree?',
  choose:'Let’s narrow it down. Would you rather write code, work with numbers, or draw and design? I can show you a first course for each in the sample catalog.',
  start:'You can explore before enrolling. What would you like to learn or do for work? I can map a first course and what comes next.',
  return:'What were you studying, and what would you like to do now? If you know your completed credits, we can use them for a sample plan.',
  finish:'Which degree are you working toward, and how many credits have you completed? I can estimate what remains for a sample program.'
 }
 const context={...previous,planning:{step},discovery:{labels,prospect}}
 return {reply:{path:'direct',decision:'planning',text:prompts[step],sources:[],context,inference:'none',
   workspace:{version:1,runtime:'conversation',objectives:['education planning'],evidence:[],unresolved:[step==='finish'?'program and credits':'study goal'],
   trace:{calls:0,invocations:0,events:[{operation:'planning',step}],waves:[]}}}}
}
