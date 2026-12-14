// Creates an isolated laboratory only. No arbitrary paths or remote writes.
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {randomBytes} from 'node:crypto';
import {betterAuth} from 'better-auth';
import {getMigrations} from 'better-auth/db/migration';
import {create} from './profile.mjs';
import {submit,decide} from './matches-local.mjs';
import {processEngine,getRating} from './engine-local.mjs';
const dir=new URL('../../.recap-local/qa06/',import.meta.url);
if(existsSync(dir))throw Error('QA ya existe. No se sobrescribe. Renombrá .recap-local/qa06/ con la API detenida para crear otro laboratorio.');
mkdirSync(dir,{recursive:true,mode:0o700});const secret=randomBytes(48).toString('base64url');writeFileSync(new URL('auth-secret',dir),secret,{mode:0o600,flag:'wx'});
const db=new DatabaseSync(fileURLToPath(new URL('recap.sqlite',dir)));db.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;');
const auth=betterAuth({database:db,baseURL:'http://127.0.0.1:5173',secret,emailAndPassword:{enabled:true,minPasswordLength:10,autoSignIn:false,requireEmailVerification:false},rateLimit:{enabled:false}});
try{const migrations=await getMigrations(auth.options);await migrations.runMigrations();for(const f of ['profile.sql','matches-local.sql','engine-local.sql'])db.exec(readFileSync(new URL(f,import.meta.url),'utf8'));
const names=['Augusto','David','Herman','Santi','Lucia','Mateo','Sofia','Nicolas'];const password='Recap-QA-2026-only!';const people=[];
for(const [i,name] of names.entries()){const email=`qa${i+1}@example.invalid`;const result=await auth.api.signUpEmail({body:{name:name+' QA',email,password}});const uid=result.user.id;db.prepare('UPDATE user SET emailVerified=1 WHERE id=?').run(uid);const p=create(db,uid,{first_name:name,last_name:'QA',birth_date:'1990-01-01',country_iso:'UY',subdivision_iso:'UY-MO',locality_text:'Laboratorio',started_year:2024});people.push({uid,code:p.public_code,email,name});}
const now=Date.now();function game(a,b,score,i,mode){const p=a.concat(b).map(j=>people[j]);const body={mode,format:'traditional11',bestOf:1,teams:[a.map(j=>people[j].code),b.map(j=>people[j].code)],games:[score],playedAt:new Date(now-600000+i*1000).toISOString()};const id=submit(db,p[0].uid,'qa_seed_match_'+i.toString().padStart(4,'0'),body,now).match.id;for(const x of p.slice(1))decide(db,x.uid,id,'accept',now,x.code);}
for(let i=0;i<4;i++)game([0,1],[2,3],i===2?[8,11]:[11,5+i],i,'doubles');for(let i=0;i<3;i++)game([0],[4+i],i===1?[7,11]:[11,8],10+i,'singles');for(let i=0;i<8;i++)game([4,5],[6,7],i%3===0?[8,11]:[11,7],20+i,'doubles');processEngine(db,now);
const a=getRating(db,people[0].uid,people[0].code,'doubles');if(a.n!==4||a.rating!==null)throw Error('QA visibility invariant');writeFileSync(new URL('ready',dir),'QA06 ready\n',{mode:0o600});console.log('QA OK: 8 cuentas ficticias, 15 partidos confirmados y procesados.');for(const p of people)console.log(p.name,p.email,p.code);console.log('Contraseña local compartida (solo QA): '+password);console.log('Augusto: 4 dobles y 3 singles; rating oculto. Registrá el quinto dobles desde la aplicación.');
}finally{db.close();}
