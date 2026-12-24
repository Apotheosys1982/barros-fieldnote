import {requireColdTest} from './model-session.mjs'
import gateway from '../netlify/functions/ucsd-cse.mjs'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {extname} from 'node:path'
const policies=Array.from(readFileSync('netlify.toml','utf8').matchAll(/Content-Security-Policy="([^"]+)"/g),r=>r[1])
export async function serve(port=Number(process.env.FIELD_PORT||4197),mode="cached"){
 const cold=mode==="cold"&&port===requireColdTest()
 const rules=cold||mode==="manual"?policies:policies.map(s=>s.replace(/connect-src [^;]+/,"connect-src 'self'"))
 const server=createServer(async(req,res)=>{
   if(req.url.split('?')[0]==='/.netlify/functions/ucsd-cse'){
     const r=await gateway(new Request('http://localhost'+req.url,{method:req.method}))
     res.writeHead(r.status,Object.fromEntries(r.headers)).end(await r.text())
     return
   }
   const path=req.url==='/'?'/index.html':req.url
   if(!/^\/(wasm\/)?[\w.-]+$/.test(path)){res.writeHead(404).end();return}
   try{
     const body=readFileSync('dist'+path)
     const type={'.png':'image/png','.webmanifest':'application/manifest+json','.ico':'image/x-icon','.css':'text/css','.js':'text/javascript','.wasm':'application/wasm','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2'}[extname(path)]||'text/plain'
     res.writeHead(200,{'Content-Type':type,'Content-Security-Policy':rules[path.endsWith('phone-worker.js')?2:Number(path.endsWith('worker.js'))],'Referrer-Policy':'no-referrer','Cache-Control':'no-cache'}).end(body)
   }catch{res.writeHead(404).end()}
 })
 await new Promise(ok=>server.listen(port,'127.0.0.1',ok))
 return {server,url:'http://127.0.0.1:'+server.address().port+'/'}
}
if(process.argv[1]?.endsWith('/serve.mjs'))console.log((await serve(undefined,'manual')).url)
