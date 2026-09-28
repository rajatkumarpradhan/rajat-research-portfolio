const topics=new Set(['AI research','Cloud engineering','Project collaboration','Career conversation','Something else']);
export async function onRequestGet({env}) {return Response.json({ready:env.CONTACT_DELIVERY_VERIFIED==='true'},{headers:{'Cache-Control':'no-store'}})}
export async function onRequestPost({request,env}) {
 if(!env.WEB3FORMS_ACCESS_KEY || env.CONTACT_DELIVERY_VERIFIED!=='true')return Response.json({success:false,error:'Form unavailable'},{status:503});
 if(!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded'))return Response.json({success:false,error:'Invalid content type'},{status:415});
 const fields=await request.formData();if(fields.get('bot-field'))return Response.json({success:true});
 const name=String(fields.get('name')||'').trim().slice(0,100),email=String(fields.get('email')||'').trim().slice(0,200),topic=String(fields.get('topic')||''),message=String(fields.get('message')||'').trim().slice(0,4000);
 if(!name||!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)||!topics.has(topic)||message.length<10)return Response.json({success:false,error:'Please check the fields'},{status:400});
 try{const response=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({access_key:env.WEB3FORMS_ACCESS_KEY,name,email,subject:'Portfolio contact: '+topic,topic,message,from_name:'Rajat portfolio contact form'})});const result=await response.json();if(!response.ok||!result.success)throw Error('Provider rejected submission');return Response.json({success:true})}catch(e){console.error('contact delivery failed');return Response.json({success:false,error:'Delivery unavailable'},{status:502})}
}
