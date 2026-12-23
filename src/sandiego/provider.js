import data from '../../knowledge/sandiego/catalog.json' with {type:'json'}
import {KnowledgeProviderInterface,checksum} from '@barros/cooperative-runtime'
export const {manifest,records}=data
export const cacheName='fn-public-sdcs-'+manifest.version
const url=k=>location.origin+'/public-evidence/'+encodeURIComponent(k)
const disk={
 async get(k){return (await (await caches.open(cacheName)).match(url(k)))?.json()},
 async set(k,v){await (await caches.open(cacheName)).put(url(k),Response.json(v))}
}
const verified=checksum(records).then(h=>h===manifest.recordsSHA256)
export function providers({cache=globalThis.caches?disk:new Map(),now,read=fetch}={}){
 return new KnowledgeProviderInterface({cache,now}).register({
  provider:'sdcs',revision:manifest.version,sources:manifest.sources,ttlMs:90*86400000,
  capabilities:[
   {id:'review',mode:'local',description:'Reviewed program and course records',keys:Object.keys(records),sources:['major','courses','miramar','prep']},
   {id:'heading',mode:'remote',description:'Check UCSD course title and units',keys:Object.keys(manifest.lookup),sources:['courses']}
  ],
  async read({key,capability,signal}){
    if(capability==='review')return records[key]
    const r=await read('/.netlify/functions/ucsd-cse?course='+key.split(' ')[1],
      {credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal})
    if(!r.ok)throw Object.assign(Error('Lookup incomplete'),{code:r.status===409?'conflict':'unavailable'})
    const text=await r.text()
    if(text.length>1000)throw Object.assign(Error('Invalid'),{code:'invalid'})
    return JSON.parse(text)
  },
  normalize:raw=>[raw],
  async validate(r,c){
   if(c==='review')return await verified&&JSON.stringify(r)===JSON.stringify(records[r.key])
   return Object.keys(r).sort().join()==='key,retrievedAt,source,value'&&await checksum(r.value)===manifest.lookup[r.key]
  }
 })
}
