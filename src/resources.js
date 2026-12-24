// Reviewed public course descriptions. These records never enter degree math.
export const readings=[
 {id:'7.01SC',subject:'biology',tags:['biology','bio','genetics','biochemistry','molecular biology'],title:'Fundamentals of Biology',
  term:'Fall 2011',topic:'Start here for independent study of molecules, cells and inheritance.',
  slug:'7-01sc-fundamentals-of-biology-fall-2011'},
 {id:'7.016',subject:'biology',tags:['biology','bio','genetics','biochemistry','molecular biology'],title:'Introductory Biology',
  term:'Fall 2018',topic:'Explore how genes and proteins work, with examples from human health.',
  slug:'7-016-introductory-biology-fall-2018'},
 {id:'5.111SC',subject:'chemistry',tags:['chemistry','chem','chemical science'],title:'Principles of Chemical Science',
  term:'Fall 2014',topic:'Explore atoms, chemical bonds and how molecules react.',
  slug:'5-111sc-principles-of-chemical-science-fall-2014'}
].map(r=>({...r,url:'https://ocw.mit.edu/courses/'+r.slug+'/'}))

export function openStudy(q,previous){
 const matches=readings.filter(r=>r.tags.some(tag=>(' '+q+' ').includes(' '+tag+' ')))
 const prior=previous.planning?.subject
 const follow=prior&&/^(?:(?:what|which) (?:are my |are the )?(?:other |related )?(?:courses?|classes|subjects|options|resources|ones)\b.*|what about that|show (?:me )?(?:those|sources|the courses)|sources|where (?:do|should|can) i (?:start|begin)|independent study|self study|tell me more|both|the first one|the second one|which one.*|more)$/.test(q)
 const request=/\b(?:classes|class|courses?|studying|study|learn\w*|interested|im into|i am into|explore|thinking about|plan\w*|curious about|what about|how about|major|resources?)\b/.test(q)
 if(!follow&&(!matches.length||!(request||matches.some(m=>m.tags.includes(q)))))return
 if(!matches.length&&/\b(?:in|about|for|at|on)\b/.test(q))return
 const items=matches.length?matches:readings.filter(r=>r.subject===prior)
 if(!items.length)return
 const subject=[...new Set(items.map(r=>r.subject))].join(' and ')
 const selected=follow&&/^the (first|second) one$/.test(q)?[items[q.includes('first')?0:1]].filter(Boolean):items
 if(!selected.length)return
 const sources=selected.map(x=>x.id)
 const context={...previous,planning:{step:'resources',subject},discovery:{labels:[],prospect:!!previous.discovery?.prospect}}
 const text='For '+subject+', I have '+selected.length+' MIT OpenCourseWare '+(selected.length===1?'course':'courses')+' for self-study.\n\n'+
 selected.map(x=>x.title+' ('+x.id+', '+x.term+') — '+x.topic).join('\n\n')+
 '\n\nThese are archived materials. Fieldnote’s sample degree catalog has no '+subject+' classes for credit. Are you exploring on your own or looking for a class at a particular school?'
 return {path:'retrieve',decision:'resources',text,sources,context,inference:'none',
  workspace:{version:1,runtime:'open-study',objectives:['course discovery'],evidence:sources,unresolved:['local availability'],
  trace:{calls:0,invocations:0,events:[{operation:'open-study',subject}],waves:[]}}}
}
