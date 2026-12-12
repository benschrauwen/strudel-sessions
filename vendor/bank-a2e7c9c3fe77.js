// Compile the shipped JavaScript at startup. No server, Python or external files.
const synthBank=(()=>{
  const text=document.getElementById('voice-bank').textContent
  const sources=PatchTools.splitBank(text), definitions={}, controls={}
  for(const [name,source] of Object.entries(sources)){
    const patch=PatchTools.compile(name,source)
    definitions[name]=patch.bytes
    controls[name]=patch.keys
  }

  // Each edit gets its own worker, a time budget and no references to the
  // audio host. A failed patch never reaches the running synthesis engine.
  const workerProgram=document.getElementById('patch-compiler').textContent+
    '\n;self.onmessage=({data})=>{try{'+
    'const patch=PatchTools.compile(...data);self.postMessage({patch},[patch.bytes.buffer])'+
    '}catch(e){self.postMessage({error:e.message||String(e)})}};self.postMessage({ready:true});'
  function compile(name,source){
    if(!Object.hasOwn(sources,name))throw Error('Choose an existing synth first.')
    const args=[name,source,controls[name]]
    const local=()=>PatchTools.compile(...args)
    if(typeof Worker!=='function')return Promise.resolve().then(local)
    return new Promise((resolve,reject)=>{
      let worker,url,ready=false,finished=false
      const finish=(handler,value)=>{
        if(finished)return
        finished=true
        clearTimeout(timer)
        worker?.terminate()
        if(url)URL.revokeObjectURL(url)
        handler(value)
      }
      const fallback=()=>finish(resolve,Promise.resolve().then(local))
      const timer=setTimeout(()=>finish(reject,Error('Compilation timed out. Check your loops.')),2500)
      try{
        url=URL.createObjectURL(new Blob([workerProgram],{type:'text/javascript'}))
        worker=new Worker(url)
        worker.onmessage=({data})=>{
          if(data.ready&&!ready){ready=true;worker.postMessage(args);return}
          if(data.error)finish(reject,Error(data.error))
          else if(data.patch?.bytes instanceof Uint8Array)finish(resolve,data.patch)
          else finish(reject,Error('The compiler did not return a synth.'))
        }
        worker.onerror=e=>{
          e.preventDefault()
          if(!ready)fallback()
          else finish(reject,Error(e.message||'Unable to compile the synth.'))
        }
      }catch{fallback()}
    })
  }
  return {definitions,sources,compile}
})()
const definitions=synthBank.definitions
