// Test infrastructure only. Never install these hooks in the public app.
export function modelPort(env=process.env){
 const port=Number(env.FIELD_MODEL_PORT??51577)
 if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Use a stable FIELD_MODEL_PORT, never a random port for inference.')
 return port
}
export function requireColdTest(env=process.env){
 if(env.FIELD_COLD_TEST!=='allow-download-and-removal')throw Error('Cold benchmark disabled. Use npm run test:local or npm run reviewer:live. Download and removal need separate operator approval.')
 const port=Number(env.FIELD_PORT)
 if(!Number.isInteger(port)||port<1024||port>65535||port===modelPort(env)||port===modelPort({})||port===4197)
   throw Error('Use a separate, fixed FIELD_PORT for destructive cold-start tests.')
 return port
}
export async function cacheOnly(ctx){
 await ctx.addInitScript(()=>{
   const post=Worker.prototype.postMessage
   Worker.prototype.postMessage=function(message,...args){
     return post.call(this,message?.type==='load'?{...message,allow:false}:message,...args)
   }
 })
 await ctx.route(/^https:\/\/([^/]+\.)?(huggingface\.co|hf\.co|raw\.githubusercontent\.com)\//i,route=>route.abort())
}
