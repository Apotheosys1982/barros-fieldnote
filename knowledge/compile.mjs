import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
export function compile(raw){
  const data=JSON.parse(raw)
  const {courses,programs,sources,edition,kind,intents,answers,capabilities}=data
  assert(kind==='fictional'&&/^FN-S\d+$/.test(edition))
  const provenance=data.provenance
  const {effectiveFrom,effectiveThrough,scenarioDate,reviewedAt}=provenance
  assert(Date.parse(effectiveFrom)<=Date.parse(scenarioDate)&&Date.parse(scenarioDate)<=Date.parse(effectiveThrough))
  assert(Number.isFinite(Date.parse(reviewedAt))&&provenance.retrievedAt===null)
  const safe=s=>typeof s==='string'&&s.length>0&&s.length<280&&!/[<>\n{}]|https?:|ignore previous/i.test(s)
  const index={},degrees={},aliases={},pairs={}
  for(const [id,title,units,needs,topic,source] of courses){
    assert(/^[A-Z]{2,4}\d{3}$/.test(id)&&safe(title)&&safe(topic)&&Number.isInteger(units)&&units>0)
    assert(['C','X'].includes(source)&&sources[source]&&(needs===null||Array.isArray(needs)))
    const rows=index[id]??=[]
    assert(!rows.some(r=>r.source===source))
    rows.push({id,title,units,needs,topic,source})
  }
  function walk(id,path=[]){
    assert(index[id]&&!path.includes(id),'Missing or cyclic prerequisite '+id)
    for(const row of index[id])for(const key of row.needs||[])walk(key,[...path,id])
  }
  for(const id of Object.keys(index))walk(id)
  for(const p of programs){
    assert(!degrees[p.id]&&safe(p.title)&&safe(p.focus)&&p.source==='P')
    assert(Object.values(p.blocks).every(n=>Number.isInteger(n)&&n>=0))
    assert.equal(Object.values(p.blocks).reduce((a,b)=>a+b,0),p.total)
    assert(p.alternatives.length===2&&new Set(p.alternatives).size===2)
    for(const id of p.alternatives){assert(index[id]?.length===1&&id.startsWith(p.id));pairs[id]=p.alternatives}
    for(const name of p.aliases){assert(safe(name)&&!aliases[name]);aliases[name]=p.id}
    degrees[p.id]=p
  }
  const terms={}
  for(const [intent,words] of Object.entries(intents)){
    assert(capabilities[intent])
    for(const term of words){assert(safe(term));(terms[term]??=[]).push(intent)}
  }
  for(const value of [...Object.values(answers),...Object.values(capabilities),...Object.values(sources)])assert(safe(value))
  const topics={}
  for(const [id,words] of Object.entries(data.topics)){
    assert(index[id]?.length===1&&/^[a-z ]+$/.test(words))
    topics[id]=words.split(' ')
  }
  return {edition,kind,provenance,topics,degrees,aliases,pairs,index,terms,answers,capabilities,sources,
    sha256:createHash('sha256').update(raw).digest('hex')}
}
export function buildPack(){
  const pack=compile(fs.readFileSync('knowledge/catalog.json','utf8'))
  fs.writeFileSync('knowledge/compiled.json',JSON.stringify(pack,null,2)+'\n')
  const {edition,kind,sources,sha256}=pack
  fs.writeFileSync('knowledge/provenance.json',JSON.stringify({edition,kind,sources,sha256,provenance:pack.provenance,
    authority:'Author-created scenario only. No institution, student or transfer authority.',
    records:[...Object.values(pack.degrees),...Object.values(pack.index).flat()].map(({id,source})=>({id,source}))},null,2)+'\n')
}
