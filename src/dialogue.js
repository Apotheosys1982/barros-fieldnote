// All free-text inference receives a serializable, versioned dialogue snapshot.
// Tool and academic decision prompts continue through the narrow legacy path.
const safe=s=>s.replaceAll('<','‹').replaceAll('>','›')

// Assign roles here. No content from users or generated text can set a role.
export function messagesFor(payload,phone=false){
 if(payload.version!==1||!['chat','study','application'].includes(payload.kind)||!Array.isArray(payload.recent)||
    payload.recent.length>4||typeof payload.message!=='string')throw Error('Invalid conversation')
 const host=payload.application
 const identity=host?host.identity+' '+host.capabilities+' '+host.scope+' '+(host.creator||'')+' '+host.localAI:'You are Fieldnote, a study assistant.'
 const purpose=payload.kind==='application'
   ? 'You are Fieldnote by BARROS. Explain your app in your own words. Use only the supplied product facts. '+host.summary
   : identity+' '+(payload.kind==='study'&&!payload.evidence.length
   ? 'Answer the study question briefly and accurately. If unsure, say so. Do not invent school policies.'
   : 'Help with everyday, creative and unrelated topics too. Follow the current topic without forcing a return to school. Never invent product facts, sources or affiliations. Use the user’s own details and latest corrections. Never invent missing details. Reply briefly in plain text. Do not claim actions or make school decisions.')
 const messages=[{role:'system',content:safe(purpose)}]
 for(const pair of payload.recent){
   messages.push({role:'user',content:safe(pair.user)},{role:'assistant',content:safe(pair.assistant)})
 }
 const focus=payload.objective&&!payload.recent.some(t=>t.assistant.includes(payload.objective))
   ?'Context for this conversation: '+safe(payload.objective)+'\n':''
 const pending=payload.pendingQuestion&&!payload.recent.at(-1)?.assistant.endsWith(payload.pendingQuestion)
   ?'Previous question from the assistant: '+safe(payload.pendingQuestion)+'\n':''
 const metadata=payload.objective&&payload.receipt&&payload.recent.every(t=>!t.assistant.startsWith(payload.receipt.summary))
   ?'Earlier guide result (context only): '+safe(payload.receipt.summary)+'\n':''
 const context=payload.objective?[...payload.preferences,...payload.constraints].join(', '):''
 const hints=context?'Background: '+safe(context)+'\n':''
 const quotes=payload.evidence.map(e=>safe(e.quote))
 const evidence=quotes.length?'My earlier statements: '+JSON.stringify(quotes)+'\nUse those facts to answer my question: ':''
 const request=focus+metadata+hints+pending+evidence+safe(payload.message)
 // Resolve references before generation. Give the small model a short,
 // self-contained writing task, separate from quoted user or history text.
 if(payload.kind==='application'){
   const facts=safe(host.summary)
   const task=host.task==='analogy'?'Use a familiar comparison, such as a guidebook or map.':'Use the requested style.'
   messages.push({role:'user',content:request+'\n'+task+' Explain this in one sentence, including the name and catalog: '+facts})
 }else{
   // Only controller-derived fields are rendered. Do not replay rejected
   // model output or turn a user's text into a system instruction.
   const hints=[]
   if(payload.repair)hints.push('Give one new, specific answer. Do not repeat the question or explain your choice.')
   if(payload.format){
     const {item,words,replacement}=payload.format
     hints.push('Return only the '+item+' in exactly '+words+' words. No explanation.')
     if(replacement)hints.push('Include the word '+safe(replacement.to)+' instead of '+safe(replacement.from)+'.')
   }
   messages.push({role:'user',content:[request,...hints].join('\n')})
 }
 return messages
}
