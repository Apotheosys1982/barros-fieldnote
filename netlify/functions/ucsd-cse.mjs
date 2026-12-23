import data from '../../knowledge/sandiego/catalog.json' with {type:'json'}
import {createHash} from 'node:crypto'
const {sources,lookup}=data.manifest
const send=(status,data={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
async function documentFor(id,read,signal){
  const source=sources.find(s=>s.id===id)
  const r=await read(source.url,{signal,redirect:'error',credentials:'omit'})
  if(!r.ok||!/^text\/html\b/i.test(r.headers.get('content-type')))throw Error('Source unavailable')
  let size=0
  const decoder=new TextDecoder('utf-8',{fatal:true})
  let body=''
  for await(const part of r.body){
    if((size+=part.length)>300000)throw Error('Oversized')
    body+=decoder.decode(part,{stream:true})
  }
  return body+decoder.decode()
}
export async function lookupCourse(req,read=fetch){
  if(req.method!=='GET'||req.body)return send(405)
  const {search}=new URL(req.url)
  const code=search.match(/^\?course=([1-9]\d{2}[AB]?)$/)?.[1]
  const identifier='CSE '+code
  if(!Object.hasOwn(lookup,identifier))return send(400)
  const signal=AbortSignal.timeout(5500)
  try{
    const edition=await documentFor('edition',read,signal)
    if(!edition.includes('<title>2026-27 Catalog Interim Update: Fall</title>'))return send(409)
    const html=await documentFor('courses',read,signal)
    const rows=Array.from(html.matchAll(/<p class="course-name">([^<\n]+?)<\/p>|<p class="course-name">([^<\n]+?)<strong>/g),
      m=>m[1]||m[2]).filter(t=>t.startsWith(identifier+'. '))
    if(rows.length!==1)return send(409)
    const parsed=rows[0].match(/^CSE \w+\. (.+?) \((\d)\)(?:&#160;)?$/)
    if(!parsed)return send(409)
    const value={identifier,title:parsed[1],units:Number(parsed[2]),basis:'quarter'}
    if(createHash('sha256').update(JSON.stringify(value)).digest('hex')!==lookup[identifier])return send(409)
    return send(200,{key:identifier,source:'courses',retrievedAt:new Date().toISOString(),value})
  }catch{return send(503)}
}
export default request=>lookupCourse(request)
