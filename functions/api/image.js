export async function onRequestPost({request,env}){
 let input;try{input=await request.json()}catch{return Response.json({error:'Invalid JSON'},{status:400})}
 const prompt=String(input.prompt||'').trim().slice(0,500);
 if(prompt.length<3)return Response.json({error:'Describe an image in a few words'},{status:400});
 if(!env.AI)return Response.json({error:'Image generation is unavailable'},{status:503});
 try{const result=await env.AI.run('@cf/black-forest-labs/flux-1-schnell',{prompt,steps:4});if(!result?.image)return Response.json({error:'Image generation returned no image'},{status:503});return Response.json({image:'data:image/jpeg;base64,'+result.image},{headers:{'Cache-Control':'no-store'}})}catch(e){console.error('image generation failed',e?.name||'unknown');return Response.json({error:'Image generation unavailable or daily allowance reached'},{status:503})}
}
export function onRequestGet(){return Response.json({error:'Use POST'},{status:405})}
