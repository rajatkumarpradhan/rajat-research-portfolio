import React,{useEffect,useRef,useState} from 'react';
import CodeMirror from '@uiw/react-codemirror';
import {java} from '@codemirror/lang-java';
const key='rajat-code-lab-java-v1';
const starter='public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello from Java!");\n    for (int i = 1; i <= 3; i++) {\n      System.out.println("Step " + i);\n    }\n  }\n}';
let loadPromise:Promise<void>|null=null;
function loadCheerpJ(){return loadPromise??=new Promise<void>((resolve,reject)=>{const script=document.createElement('script');script.src='https://cjrtnc.leaningtech.com/4.3/loader.js';script.onload=()=>resolve();script.onerror=()=>reject(new Error('Java runtime could not load'));document.head.appendChild(script)})}
async function loadToolsJar(){
 const direct=await fetch('/tools.jar',{signal:AbortSignal.timeout(20000)});
 if(direct.ok)return new Uint8Array(await direct.arrayBuffer());
 const manifestResponse=await fetch('/tools-parts/manifest.json',{signal:AbortSignal.timeout(20000)});
 if(!manifestResponse.ok)throw Error('Java compiler JAR unavailable');
 const manifest=await manifestResponse.json() as {parts?:string[]};
 if(!Array.isArray(manifest.parts)||manifest.parts.length===0)throw Error('Java compiler JAR unavailable');
 const chunks:Uint8Array[]=[];
 let total=0;
 for(const part of manifest.parts){
  if(!/^part-\d{2}$/.test(part))throw Error('Java compiler JAR unavailable');
  const response=await fetch('/tools-parts/'+part,{signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw Error('Java compiler JAR unavailable');
  const chunk=new Uint8Array(await response.arrayBuffer());
  chunks.push(chunk);total+=chunk.length;
 }
 const joined=new Uint8Array(total);let offset=0;
 for(const chunk of chunks){joined.set(chunk,offset);offset+=chunk.length}
 return joined;
}
export function JavaLab(){
 const [code,setCode]=useState(()=>localStorage.getItem(key)||starter);const [output,setOutput]=useState('Press Run Java to compile and run the sample in your browser. First load may take a minute.');const [busy,setBusy]=useState(false);const [ready,setReady]=useState(false);const display=useRef<HTMLDivElement>(null);const consoleRef=useRef<HTMLPreElement>(null);
 useEffect(()=>{try{localStorage.setItem(key,code)}catch{}},[code]);
 const run=async()=>{if(busy)return;setBusy(true);setOutput('Loading Java runtime...');try{await loadCheerpJ();const cj=window as any;if(!ready){await cj.cheerpjInit({status:'none'});cj.cheerpjCreateDisplay(-1,-1,display.current);setReady(true)}if(consoleRef.current)consoleRef.current.textContent='';cj.cheerpjAddStringFile('/str/Main.java',new TextEncoder().encode(code));setOutput('Loading Java compiler...');cj.cheerpjAddStringFile('/str/tools.jar',await loadToolsJar());setOutput('Compiling Main.java...');const path='/str/tools.jar:/files/';const compiled=await cj.cheerpjRunMain('com.sun.tools.javac.Main',path,'/str/Main.java','-d','/files/','-Xlint');if(compiled!==0){setOutput(`Compilation failed (exit ${compiled}). See compiler output below.`);return}setOutput('Running Main...');const result=await cj.cheerpjRunMain('Main',path);setOutput(`Java finished (exit ${result}).`)}catch(error){setOutput(`Java could not run: ${String(error)}`)}finally{setBusy(false)}};
 return <div className="java-lab"><div className="lab-toolbar"><strong>Main.java</strong><button className="lab-run" disabled={busy} onClick={run}>{busy?'Compiling / running...':'▶ Run Java'}</button></div><div className="lab-layout"><div className="lab-editor"><CodeMirror value={code} height="320px" theme="dark" extensions={[java()]} onChange={setCode}/></div><div className="java-output"><strong>OUTPUT</strong><p>{output}</p><pre id="console" ref={consoleRef}/><div ref={display} className="java-display"/></div></div><p className="lab-footnote">Java is compiled and executed in your browser by CheerpJ with an OpenJDK compiler. This is not a server runtime; background processes, unrestricted networking and arbitrary packages are not supported. A long or infinite program may require reloading this page.</p></div>
}
