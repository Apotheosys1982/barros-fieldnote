// On small contexts, separate a new, self-contained definition request from
// unrelated exchanges. The conversation remains in the host and in the packet.
// Keep history on any sign of reference, overlap, an open task or ambiguity.
const words=s=>s.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]
export function independentStudy(q){
 if(q?.kind!=='study'||q.evidence.length||q.objective||q.pendingQuestion||q.receipt||!q.recent.length)return false
 const [verb,...rest]=words(q.message)
 if(!['define','explain','summarize','describe'].includes(verb)||!rest.length)return false
 if(rest.some(w=>/^(?:this|that|these|those|it|them|they|him|her|he|she|you|me|my|us|our|your|same|again|more|previous|earlier|above|other|last|first|second|next|instead|then|why|how|what|ones)$/.test(w)))return false
 const end=rest.findIndex(w=>['in','with','using','briefly','for'].includes(w))
 const topic=rest.slice(0,end<0?rest.length:end)
 if(!topic.length||topic.includes('one'))return false
 const prior=new Set(q.recent.flatMap(t=>words(t.user+' '+t.assistant)))
 return topic.every(w=>w.length>2&&!prior.has(w))
}
