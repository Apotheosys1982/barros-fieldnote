import {buildPack} from './knowledge/compile.mjs'
import {build} from 'esbuild'
import {execFileSync} from 'node:child_process'
import * as fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {pack,pathways} from '@barros/cooperative-runtime/fieldnote'
const {manifest:sdManifest,records}=JSON.parse(fs.readFileSync('knowledge/sandiego/catalog.json'))
assert.equal(createHash('sha256').update(JSON.stringify(records)).digest('hex'),sdManifest.recordsSHA256)
assert.equal(Object.keys(records).length,sdManifest.validation.records)
buildPack()
for(const [file,data] of [['compiled',pack],['pathways',pathways]]){
  assert.deepEqual(JSON.parse(fs.readFileSync('knowledge/'+file+'.json')),data,
    'Catalog mismatch. Requalify the exact CognitionForge domain package before building.')
}
fs.rmSync('dist',{force:true,recursive:true})
fs.cpSync('static','dist',{recursive:true})
// Offline checkouts and preview origins must never fetch production browser assets.
if(process.env.CONTEXT!=='production' && process.env.BARROS_PUBLIC!=='1'){
 const local=fs.readFileSync('dist/index.html','utf8').replaceAll('href="https://barros-fieldnote.netlify.app/barros-','href="/barros-').replace('href="https://barros-fieldnote.netlify.app/app.webmanifest','href="/app.webmanifest')
 fs.writeFileSync('dist/index.html',local)
 const file='dist/app.webmanifest'
 fs.writeFileSync(file,fs.readFileSync(file,'utf8').replaceAll('https://barros-fieldnote.netlify.app/barros-','/barros-'))
}
for(const key of ['worker','phone-worker','app'])await build({entryPoints:['src/'+key+'.js'],bundle:true,outfile:'dist/'+key+'.js',minify:true})
for(const [name,font] of [['sans','plus-jakarta-sans'],['serif','playfair-display']]){
 const root='node_modules/@fontsource-variable/'+font
 fs.copyFileSync(root+'/files/'+font+'-latin-wght-normal.woff2','dist/'+name+'.woff2')
 fs.copyFileSync(root+'/LICENSE','dist/'+name+'-license.txt')
}
// Only the integrity-pinned application bundle may run in the page.
const integrity='sha256-'+createHash('sha256').update(fs.readFileSync('dist/app.js')).digest('base64')
const manifest=file=>JSON.parse(fs.readFileSync(file+'/package.json'))
const app=manifest('.'), core=manifest('node_modules/@barros/cooperative-runtime')
const artifact=app.dependencies[core.name].slice(5)
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const lock=JSON.parse(fs.readFileSync('package-lock.json','utf8')).packages['node_modules/'+core.name]
assert.equal(lock.version,core.version,'Runtime version mismatch')
assert.equal(lock.resolved,'file:'+artifact,'Runtime archive mismatch')
assert.equal(lock.integrity,'sha512-'+createHash('sha512').update(fs.readFileSync(artifact)).digest('base64'),'Runtime digest mismatch')
let commit='archive'
try{commit=execFileSync('git',['rev-parse','--verify','HEAD'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()}catch{}
const version={application:app.version,runtime:core.version,revision:commit,packageSHA256:digest(fs.readFileSync(artifact)),appSHA256:digest(fs.readFileSync('dist/app.js'))}
fs.writeFileSync('dist/version.json',JSON.stringify(version)+'\n')
const label='Fieldnote '+app.version+' · CognitionForge '+core.version+' · '+commit.slice(0,10)
const page=fs.readFileSync('dist/index.html','utf8').replace('__BUILD__',label).replace('<script defer',`<meta http-equiv="Content-Security-Policy" content="script-src '${integrity}'; worker-src 'self'"><script integrity="${integrity}" defer`)
fs.writeFileSync('dist/index.html',page)
fs.copyFileSync('dist/app.js','dist/phone.js')
fs.writeFileSync('dist/phone.html',page.replace('/app.js','/phone.js'))
// An rc.7 offline shell can still control the first navigation after deployment.
// Give this entry point and both sides of the new worker protocol fresh paths.
// An old cache-first shell can control an initial navigation even when the
// model is already on disk. Use a coherent entry and worker pair for rc.13.
for(const file of ['worker','phone-worker'])fs.copyFileSync('dist/'+file+'.js','dist/open-'+file+'.js')
fs.copyFileSync('dist/app.js','dist/open.js')
fs.copyFileSync('dist/style.css','dist/open.css')
fs.writeFileSync('dist/open.html',page.replace('/app.js','/open.js').replace('/style.css','/open.css'))
for(const file of ['app','worker','phone-worker'])fs.copyFileSync('dist/'+file+'.js','dist/chat-'+file+'.js')
fs.writeFileSync('dist/chat.html',page.replace('/app.js','/chat-app.js'))
// Avoid stale presentation assets on the first visit from an older shell.
fs.copyFileSync('dist/app.js','dist/talk.js')
fs.copyFileSync('dist/style.css','dist/talk.css')
fs.writeFileSync('dist/talk.html',page.replace('/app.js','/talk.js').replace('/style.css','/talk.css'))
fs.copyFileSync('dist/app.js','dist/start.js')
fs.copyFileSync('dist/style.css','dist/start.css')
fs.writeFileSync('dist/start.html',page.replace('/app.js','/start.js').replace('/style.css','/start.css'))
fs.copyFileSync('node_modules/@wllama/wllama/esm/wasm/wllama.wasm','dist/native.wasm')
fs.copyFileSync('node_modules/@wllama/wllama-compat/wasm/wllama.wasm','dist/compat.wasm')
fs.copyFileSync('node_modules/@wllama/wllama/LICENCE','dist/wllama-license.txt')
fs.copyFileSync('node_modules/@noble/hashes/LICENSE','dist/hashes-license.txt')
const files=fs.readdirSync('dist').map(x=>'/'+x)

const optional=Object.fromEntries(files.filter(f=>f.endsWith('worker.js')||f.endsWith('.wasm')).map(f=>[f,digest(fs.readFileSync('dist'+f))]))
const sha=createHash('sha256').update(fs.readFileSync('src/sw.js')).update(JSON.stringify(optional))
for(const f of files)sha.update(fs.readFileSync('dist'+f))
fs.writeFileSync('dist/sw.js','const VERSION="'+sha.digest('hex').slice(0,14)+'",FILES='+JSON.stringify(files)+',OPTIONAL='+JSON.stringify(optional)+';\n'+fs.readFileSync('src/sw.js'))
