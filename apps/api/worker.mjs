import { makeCloudAuth } from './cloud-auth.mjs';
import { ownD1, createD1, searchD1 } from './profile-d1.mjs';
import { InputError } from './profile-validation.mjs';
const authRoutes=new Map([['/api/auth/sign-up/email','POST'],['/api/auth/sign-in/email','POST'],['/api/auth/sign-out','POST'],['/api/auth/get-session','GET'],['/api/auth/verify-email','GET'],['/api/auth/send-verification-email','POST'],['/api/auth/request-password-reset','POST'],['/api/auth/reset-password','POST'],['/api/auth/reset-password/','POST']]);
function json(data,status=200){return Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
function noStore(r){const h=new Headers(r.headers);h.set('Cache-Control','no-store');h.set('X-Content-Type-Options','nosniff');return new Response(r.body,{status:r.status,headers:h});}
async function bounded(req){if(req.method!=='POST')return req;const reader=req.body?.getReader();if(!reader)return req;let size=0;const chunks=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>32768){await reader.cancel();return null;}chunks.push(value);}return new Request(req.url,{method:req.method,headers:req.headers,body:new Blob(chunks)});}
export default {async fetch(req,env){
 const url=new URL(req.url),path=url.pathname;
 if(env.ENABLE_CLOUD_API!=='true')return json({error:'Cloud API deshabilitada.'},503);
 try{
 const origin=new URL(env.RECAP_ORIGIN);if(origin.protocol!=='https:'||origin.origin!==env.RECAP_ORIGIN||url.origin!==origin.origin||!env.BETTER_AUTH_SECRET||env.BETTER_AUTH_SECRET.length<32||!env.BREVO_API_KEY||!env.BREVO_SENDER_EMAIL)return json({error:'Configuración no disponible.'},503);
 if(path!=='/api'&&!path.startsWith('/api/'))return env.ASSETS.fetch(req);
 if(req.method==='GET'&&path==='/api/health')return json({ok:true,environment:env.RECAP_ENV});
 if(!['GET','HEAD'].includes(req.method)&&req.headers.get('origin')!==origin.origin)return json({error:'Origen no autorizado.'},403);
 if(req.method==='POST'&&!req.headers.get('content-type')?.toLowerCase().startsWith('application/json'))return json({error:'JSON requerido.'},415);
 const limited=await bounded(req);if(!limited)return json({error:'Solicitud demasiado grande.'},413);
 const auth=makeCloudAuth(env.DB,env);
 if(path.startsWith('/api/auth/')){if(authRoutes.get(path)!==req.method&&!(req.method==='GET'&&/^\/api\/auth\/reset-password\/[A-Za-z0-9_-]+$/.test(path)))return json({error:'No disponible.'},404);return noStore(await auth.handler(limited));}
 if(!((path==='/api/profile'&&['GET','POST'].includes(req.method))||(path==='/api/players'&&req.method==='GET')))return json({error:'No disponible.'},404);
 const session=await auth.api.getSession({headers:req.headers});if(!session?.user?.emailVerified)return json({error:'Iniciá sesión con correo verificado.'},401);
 const uid=session.user.id;
 if(path==='/api/profile'&&req.method==='GET')return json({profile:await ownD1(env.DB,uid)});
 if(path==='/api/profile'&&req.method==='POST')return json({profile:await createD1(env.DB,uid,await limited.json())},201);
 if(!await ownD1(env.DB,uid))return json({error:'Completá tu perfil.'},403);
 return json({players:await searchD1(env.DB,url.searchParams.get('q'))});
 }catch(e){if(e instanceof InputError||e instanceof SyntaxError)return json({error:e instanceof InputError?e.message:'JSON inválido.'},400);return json({error:'Error interno.'},500);}
}};
