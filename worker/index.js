import {answerGuide} from './guide.js';
export default {
  async fetch(request, env) {
    const url=new URL(request.url);
    if(url.pathname==='/api/guide') {
      if(request.method!=='POST') return Response.json({error:'Use POST'},{status:405});
      return answerGuide(request,env);
    }
    if(url.pathname.startsWith('/api/')) return Response.json({error:'Not found'},{status:404});
    return env.ASSETS.fetch(request);
  }
};
