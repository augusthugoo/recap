// Local development only. Never deploy this Node entrypoint to Cloudflare.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { betterAuth } from 'better-auth';
import { getMigrations } from 'better-auth/db/migration';
import { create, own, search, InputError } from './profile.mjs';
import { submit, decide, detail, list, pendingCount, MatchError } from './matches-local.mjs';
import {processEngine,getRating,voidStatus,requestVoid,voteVoid,notices,markNotice,pendingVoids,annotateMatches,pendingActions,scopedNotices,assertViewer} from './engine-local.mjs';
const origin='http://127.0.0.1:5173';
const qa=process.env.RECAP_QA==='1';
const dir=new URL(qa?'../../.recap-local/qa06/':'../../.recap-local/v03/',import.meta.url);
if(qa&&!existsSync(new URL('ready',dir)))throw Error('Ejecutá pnpm qa:seed primero; QA incompleto.');
mkdirSync(dir,{recursive:true,mode:0o700});
const secretFile=new URL('auth-secret',dir);
try{writeFileSync(secretFile,randomBytes(48).toString('base64url'),{mode:0o600,flag:'wx'});}catch(e){if(e.code!=='EEXIST')throw e;}
const db=new DatabaseSync(fileURLToPath(new URL('recap.sqlite',dir)));db.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;');
const auth=betterAuth({database:db,baseURL:origin,secret:readFileSync(secretFile,'utf8'),trustedOrigins:[origin],emailAndPassword:{enabled:true,minPasswordLength:10,requireEmailVerification:true},emailVerification:{sendOnSignUp:true,sendOnSignIn:true,sendVerificationEmail:async({url})=>{console.log('\n[SOLO LOCAL] Abrí este enlace de verificación en tu navegador. No compartas el enlace:\n'+url+'\n');}},session:{expiresIn:60*60*24*14,updateAge:60*60*24},rateLimit:{enabled:true}});
const migrations=await getMigrations(auth.options);await migrations.runMigrations();
db.exec(readFileSync(new URL('./profile.sql',import.meta.url),'utf8'));
db.exec(readFileSync(new URL('./matches-local.sql',import.meta.url),'utf8'));
db.exec(readFileSync(new URL('./engine-local.sql',import.meta.url),'utf8'));
let redRunning=false,redDirty=false;
function scheduleRed(){if(!qa)return;redDirty=true;if(redRunning)return;redRunning=true;redDirty=false;
 const venv=fileURLToPath(new URL('../../.recap-local/red-venv/bin/python',import.meta.url));
 const child=spawn(process.env.RECAP_QA_PYTHON||(existsSync(venv)?venv:'python3'),[fileURLToPath(new URL('../../ops/red-local.py',import.meta.url)),'--qa'],{stdio:['ignore','inherit','inherit']});
 child.on('error',()=>console.error('RED QA no disponible: revisá Python y dependencias.'));
 child.on('close',code=>{redRunning=false;if(code!==0)console.error('RED QA pendiente; revisar salida del proceso.');if(redDirty)scheduleRed();});
}
let scheduled=false;function scheduleEngine(){if(scheduled)return;scheduled=true;setImmediate(()=>{scheduled=false;try{const result=processEngine(db);if(qa&&(result.processed>0||!db.prepare("SELECT 1 FROM recap_red_projection WHERE last_seq=(SELECT coalesce(max(seq),0) FROM sports_accepted) AND void_count=(SELECT count(*) FROM sports_voided) AND asof>? LIMIT 1").get(Date.now()-86400000)))scheduleRed();}catch(e){console.error('Motor local pendiente; reiniciá la API para reintentar:',e?.name??'Error');}});}
scheduleEngine();
function json(data,status=200){return Response.json(data,{status,headers:{'Cache-Control':'no-store'}});}
async function route(req){const u=new URL(req.url);const path=u.pathname;
 if(req.method==='GET'&&path==='/api/health')return json({ok:true,environment:'local',database:'sqlite',qa});
 if(!['GET','HEAD','OPTIONS'].includes(req.method)&&req.headers.get('origin')!==origin)return json({error:'Origen no autorizado.'},403);
 if(path==='/api/qa/switch'&&req.method==='POST'){
 if(!qa)return json({error:'No disponible.'},404);
 const body=await req.json();const n=body?.account;if(!Number.isInteger(n)||n<1||n>8)return json({error:'Cuenta QA inválida.'},400);
 const email=`qa${n}@example.invalid`;
 if(!db.prepare("SELECT 1 FROM user u JOIN player_profiles p ON p.user_id=u.id WHERE u.email=? AND u.emailVerified=1 AND p.last_name='QA' AND p.locality_text='Laboratorio' AND p.status='active'").get(email))return json({error:'Cuenta QA no disponible.'},404);
 const headers=new Headers(req.headers);headers.delete('cookie');headers.delete('content-length');headers.set('content-type','application/json');
 const login=new Request(origin+'/api/auth/sign-in/email',{method:'POST',headers,body:JSON.stringify({email,password:'Recap-QA-2026-only!',callbackURL:'/'})});
 const res=await auth.handler(login);const h=new Headers(res.headers);h.set('Cache-Control','no-store');return new Response(res.body,{status:res.status,headers:h});
 }
 if(path.startsWith('/api/auth/')){const res=await auth.handler(req);const h=new Headers(res.headers);h.set('Cache-Control','no-store');return new Response(res.body,{status:res.status,headers:h});}
 const session=await auth.api.getSession({headers:req.headers});if(!session?.user?.emailVerified)return json({error:'Iniciá sesión con correo verificado.'},401);
 const uid=session.user.id;
 if(path==='/api/profile'&&req.method==='GET')return json({profile:own(db,uid)});
 if(path==='/api/profile'&&req.method==='POST'){try{return json({profile:create(db,uid,await req.json())},201);}catch(e){if(e instanceof InputError||e instanceof SyntaxError)return json({error:e instanceof InputError?e.message:'JSON inválido.'},400);throw e;}}
 if(path==='/api/players'&&req.method==='GET'){if(!own(db,uid))return json({error:'Completá tu perfil.'},403);return json({players:search(db,u.searchParams.get('q'))});}
 try {
 if(path==='/api/rating'&&req.method==='GET')return json(getRating(db,uid,u.searchParams.get('code'),u.searchParams.get('mode')));
 if(path==='/api/notices'&&req.method==='GET')return json(scopedNotices(db,uid,u.searchParams.get('viewerCode')??undefined));
 if(path==='/api/matches/actions'&&req.method==='GET')return json(pendingActions(db,uid,u.searchParams.get('viewerCode')??undefined));
 if(path==='/api/notices/read'&&req.method==='POST'){const b=await req.json();if(typeof b.viewerCode!=='string'||typeof b.key!=='string')return json({error:'Datos inválidos.'},400);return json(markNotice(db,uid,b.key,b.viewerCode));}
 const vr=/^\/api\/matches\/([a-f0-9-]{36})\/void$/.exec(path);
 if(vr&&req.method==='GET'){assertViewer(db,uid,u.searchParams.get('viewerCode')??undefined);return json(voidStatus(db,uid,vr[1]));}
 if(vr&&req.method==='POST'){const b=await req.json();if(typeof b.viewerCode!=='string')return json({error:'Identidad inválida.'},400);const r=b.requestId?voteVoid(db,uid,vr[1],b.requestId,b.decision,b.viewerCode):requestVoid(db,uid,vr[1],b.viewerCode);scheduleEngine();return json(r);}
 if(path==='/api/matches'&&req.method==='POST'){const result=submit(db,uid,req.headers.get('idempotency-key'),await req.json());return json(result,result.replayed?200:201);}
 if(path==='/api/matches'&&req.method==='GET'){const viewerCode=assertViewer(db,uid,u.searchParams.get('viewerCode')??undefined);const r=list(db,uid,u.searchParams.get('cursor'));return json({...r,viewerCode,items:annotateMatches(db,r.items)});}
 if(path==='/api/matches/pending-count'&&req.method==='GET')return json({viewerCode:assertViewer(db,uid,u.searchParams.get('viewerCode')??undefined),count:pendingCount(db,uid)+pendingVoids(db,uid)});
 const match=/^\/api\/matches\/([a-f0-9-]{36})(\/decision)?$/.exec(path);
 if(match&&req.method==='GET'&&!match[2])return json({match:annotateMatches(db,[detail(db,uid,match[1])])[0]});
 if(match&&req.method==='POST'&&match[2]){const body=await req.json();if(typeof body?.viewerCode!=='string')return json({error:'Recargá la página antes de responder.'},400);const m=decide(db,uid,match[1],body.decision,Date.now(),body.viewerCode);if(m.status==='accepted')scheduleEngine();return json({match:m});}
 }catch(e){if(e instanceof MatchError||e instanceof SyntaxError)return json({error:e instanceof MatchError?e.message:'JSON inválido.'},e instanceof MatchError?e.status:400);throw e;}
 return json({error:'No disponible.'},404);
}
const server=createServer(async (req,res)=>{try{
 let body=[];let size=0;for await(const b of req){size+=b.length;if(size>32768){res.writeHead(413);res.end();return;}body.push(b);}
 const headers=new Headers();for(let i=0;i<req.rawHeaders.length;i+=2)headers.append(req.rawHeaders[i],req.rawHeaders[i+1]);
 if(!req.url?.startsWith('/api/')||req.url.startsWith('//')){res.writeHead(404);res.end();return;}
 const request=new Request(origin+req.url,{method:req.method,headers,body:['GET','HEAD'].includes(req.method)?undefined:Buffer.concat(body)});
 const response=await route(request);const out=Object.fromEntries(response.headers);delete out['set-cookie'];const cookies=response.headers.getSetCookie();if(cookies.length)out['set-cookie']=cookies;
 res.writeHead(response.status,out);res.end(Buffer.from(await response.arrayBuffer()));
 }catch(e){console.error('Error local:',e?.name??'Error');if(!res.headersSent)res.writeHead(500,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({error:'Error interno de desarrollo.'}));}});
server.listen(8787,'127.0.0.1',()=>console.log('RECAP API local: 127.0.0.1:8787 · '+(qa?'QA aislado':'v03')+' · sin conexión a Cloudflare. Usar cuentas ficticias.'));
