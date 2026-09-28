const out=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function onRequestPost({request,env}){
 let x;try{x=await request.json()}catch{return out({error:'Invalid JSON'},400)}
 const image=String(x.image||''),question=String(x.question||'What is in this image?').trim().slice(0,450);
 if(!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image)||image.length>3_000_000)return out({error:'Choose a JPEG, PNG, or WebP image under 2 MB'},400);
 if(!env.AI)return out({error:'Image understanding unavailable'},503);
 try{
 const result=await env.AI.run('@cf/moondream/moondream3.1-9B-A2B',{task:'query',image,question,stream:false,reasoning:false,max_tokens:350});
 const answer=typeof result==='string'?result:result?.answer||result?.response||result?.text||result?.result?.answer;
 if(typeof answer!=='string'||!answer.trim())return out({error:'No image answer returned'},503);
 return out({answer:answer.trim().slice(0,2500),source:'AI image interpretation - may be wrong'});
 }catch(e){console.error('vision failed',e?.name||'unknown');return out({error:'Image understanding unavailable; please try a smaller image later'},503)}
}
export function onRequestGet(){return out({error:'Use POST'},405)}
