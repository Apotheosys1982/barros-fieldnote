// Resolve live device facts at the turn boundary. Do not ask a model to infer them.
export function deviceFact(q,context){
 const body=q.replace(/^(?:hey |hi |please |(?:could|can|would) you (?:please )?(?:tell me |give me )?|tell me |do you know )+/,'').replace(/ (?:please|right now|for me|on my phone|here|now)$/,'')
 const time=/^(?:what time (?:is it|it is)|(?:whats |what is )?(?:the )?(?:current |local )?time|time check)$/.test(body)
 const date=/^(?:(?:what day|what date|what day of the week) is (?:it|today)|(?:whats |what is )?(?:the )?(?:current |todays )?date(?: today)?)$/.test(body)
 const other=/\b(?:what time is it|what is the time|whats the time|current time|todays date)\b/.test(body)
 if(!time&&!date&&!other)return
 const instant=new Date()
 const opts=date?{weekday:'long',year:'numeric',month:'long',day:'numeric'}:{hour:'numeric',minute:'2-digit'}
 const value=new Intl.DateTimeFormat(undefined,opts).format(instant)
 const text=(other&&!time&&!date?'I can only confirm your device’s local time. ':'')+'Your device shows '+value+'.'
 return {path:'direct',decision:date?'date':'time',text,sources:[],context,inference:'none',
 workspace:{version:1,runtime:'conversation',objectives:['device clock'],evidence:['device clock'],unresolved:[],
 trace:{calls:0,invocations:0,events:[{operation:'device clock',at:instant.toISOString()}],waves:[]}}}
}
