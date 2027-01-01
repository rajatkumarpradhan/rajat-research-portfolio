import React, {useState, useEffect, useRef} from 'react';
import CodeMirror from '@uiw/react-codemirror';
import {html as htmlLang} from '@codemirror/lang-html';
import {css as cssLang} from '@codemirror/lang-css';
import {javascript as jsLang} from '@codemirror/lang-javascript';
import JSZip from 'jszip';
import {PythonLab} from './PythonLab';
import {JavaLab} from './JavaLab';
import {Robot} from './Robot';

type FileKey='index.html'|'style.css'|'script.js';
type Files=Record<FileKey,string>;
const storageKey='rajat-code-lab-v1';
const starter:Files={
 'index.html':'<main class="card">\n  <span class="eyebrow">YOUR FIRST PROJECT</span>\n  <h1>Hello, builder 👋</h1>\n  <p>Edit HTML, CSS and JavaScript. Then press Run to see it here.</p>\n  <button id="hello">Click me</button>\n</main>',
 'style.css':'* { box-sizing: border-box; }\nbody { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #0c0a08; color: #f6f0e6; font-family: Georgia, serif; }\n.card { max-width: 500px; padding: 32px; margin: 18px; background: #16130f; border: 1px solid #d4b483; border-radius: 18px; box-shadow: 0 20px 50px #0008; }\n.eyebrow { color: #d4b483; font-size: 11px; letter-spacing: .18em; font-family: system-ui, sans-serif; }\nh1 { font-size: 32px; }\nbutton { background: #ead9b8; color: #1a140c; border: 0; border-radius: 999px; padding: 12px 18px; cursor: pointer; }',
 'script.js':'const button = document.querySelector("#hello");\nbutton.addEventListener("click", () => {\n  button.textContent = "It works! 🎉";\n  console.log("Your project is running.");\n});'
};
const keys:FileKey[]=['index.html','style.css','script.js'];
const escapeTag=(value:string,tag:string)=>value.replace(new RegExp(`</${tag}`, 'gi'),`<\\/${tag}`);
function makePage(f:Files,token:string){
 const bridge=`(()=>{const token=${JSON.stringify(token)};const emit=(kind,value)=>parent.postMessage({rajatCodeLab:token,kind,value},'*');['log','warn','error'].forEach(kind=>{const original=console[kind];console[kind]=(...args)=>{emit(kind,args.map(v=>typeof v==='object'?JSON.stringify(v):String(v)).join(' '));original.apply(console,args)}});window.addEventListener('error',event=>emit('error',event.message));window.addEventListener('unhandledrejection',event=>emit('error',String(event.reason)));})();`;
 return '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+escapeTag(f['style.css'],'style')+'</style></head><body>'+f['index.html']+'<script>'+bridge.replace(/<\/script/gi,'<\\/script')+'</script><script>'+escapeTag(f['script.js'],'script')+'</script></body></html>';
}
export function CodeLab(){
 const [mode,setMode]=useState<'web'|'python'|'java'>('web');
 const [files,setFiles]=useState<Files>(()=>{try{const saved=JSON.parse(localStorage.getItem(storageKey)||'null');return saved&&keys.every(k=>typeof saved[k]==='string')?saved:starter}catch{return starter}});
 const [active,setActive]=useState<FileKey>('index.html');const [output,setOutput]=useState('');const [logs,setLogs]=useState<string[]>([]);const [runId,setRunId]=useState(0);const [saving,setSaving]=useState('Saved in this browser');const frame=useRef<HTMLIFrameElement>(null);const token=useRef('');
 useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(files));setSaving('Saved in this browser')}catch{setSaving('Browser storage unavailable')}} ,[files]);
 useEffect(()=>{const listener=(e:MessageEvent)=>{if(e.source!==frame.current?.contentWindow||e.data?.rajatCodeLab!==token.current)return;if(['log','warn','error'].includes(e.data.kind))setLogs(prev=>[...prev.slice(-29),`${e.data.kind}: ${String(e.data.value).slice(0,1000)}`])};window.addEventListener('message',listener);return()=>window.removeEventListener('message',listener)},[]);
 const run=()=>{token.current=Math.random().toString(36).slice(2)+Date.now().toString(36);setLogs([]);setOutput(makePage(files,token.current));setRunId(n=>n+1)};
 useEffect(()=>{run()},[]);
 const download=async()=>{const zip=new JSZip();keys.forEach(k=>zip.file(k,files[k]));const blob=await zip.generateAsync({type:'blob'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='my-web-project.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)};
 return <section id="code-lab" className="section code-lab-section reveal"><div className="section-kicker"><span>03 / CREATE WITH CODE</span><span>BROWSER WORKSPACE</span></div><div className="lab-heading"><div><h2>Build it <em>here.</em></h2><p>Write and run web projects, Python, or Java right on this page. Your drafts stay in this browser unless you export them.</p><span className="lab-status">● {saving}</span></div><Robot/></div>
  <div className="lab-mode" role="tablist" aria-label="Choose language"><button role="tab" aria-selected={mode==='web'} onClick={()=>setMode('web')}>Web project (HTML/CSS/JS)</button><button role="tab" aria-selected={mode==='python'} onClick={()=>setMode('python')}>Python</button><button role="tab" aria-selected={mode==='java'} onClick={()=>setMode('java')}>Java</button></div>{mode==='python'?<PythonLab/>:mode==='java'?<JavaLab/>:<><div className="lab-toolbar"><div className="lab-files" role="tablist" aria-label="Project files">{keys.map(k=><button role="tab" aria-selected={active===k} key={k} onClick={()=>setActive(k)}>{k}</button>)}</div><div className="lab-actions"><button onClick={run} className="lab-run">▶ Run project</button><button onClick={download}>↓ Export ZIP</button><button onClick={()=>{if(window.confirm('Replace your saved project with the starter files?')){setFiles({...starter});setActive('index.html');setLogs([])}}}>Reset</button></div></div>
  <div className="lab-layout"><div className="lab-editor" role="tabpanel" aria-label={`Editing ${active}`}><CodeMirror value={files[active]} height="385px" theme="dark" extensions={[active==='index.html'?htmlLang():active==='style.css'?cssLang():jsLang()]} onChange={text=>{setFiles(prev=>({...prev,[active]:text}));setSaving('Saving...')}} basicSetup={{lineNumbers:true,foldGutter:true,highlightActiveLine:true}}/></div><div className="lab-result"><div className="lab-preview-title">LIVE PREVIEW <span>Sandboxed in your browser</span></div><iframe key={runId} ref={frame} title="Code Lab project preview" sandbox="allow-scripts" srcDoc={output}/><div className="lab-console" aria-live="polite"><strong>Console</strong><div>{logs.length?logs.map((x,i)=><div key={i}>{x}</div>):<span>Run your project to see logs and errors.</span>}</div></div></div></div><p className="lab-footnote">This web-project preview runs HTML, CSS and browser JavaScript. The Python tab runs in a separate browser worker. This is not a cloud VS Code server and does not run backend code, C++ or package installs. Java and Python run in their own browser tabs with separate limits. Preview is isolated from this site's account. Your project saves only on this device; export a ZIP to keep a copy. Do not paste secrets into code.</p></>}</section>
}
