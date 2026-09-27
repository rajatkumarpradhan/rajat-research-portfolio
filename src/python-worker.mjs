const pyModule=import(/* @vite-ignore */ 'https://cdn.jsdelivr.net/pyodide/v0.28.1/full/pyodide.mjs');
let ready;
self.onmessage=async event=>{
 const {code,id}=event.data;const output=[];
 try{
  ready??=pyModule.then(({loadPyodide})=>loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.28.1/full/'}));
  self.postMessage({id,status:'loading'});
  const py=await ready;py.setStdout({batched:text=>output.push(text)});py.setStderr({batched:text=>output.push('stderr: '+text)});
  const result=await py.runPythonAsync(code);if(result!==undefined&&result!==null)output.push(String(result));
  self.postMessage({id,status:'done',output:output.join('\n').slice(0,50000)||'(No output. Use print() to show a result.)'});
 }catch(error){self.postMessage({id,status:'error',output:(output.join('\n')+'\n'+String(error)).slice(0,50000)})}
};
