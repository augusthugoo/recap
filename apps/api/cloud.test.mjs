import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createD1, ownD1, searchD1 } from './profile-d1.mjs';
import { sendBrevo } from './mail-brevo.mjs';
const sample={first_name:'Álvaro',last_name:'Pérez',country_iso:'UY',subdivision_iso:'UY-CO',locality_text:'Carmelo',birth_date:'1990-01-01',started_year:2024};
// SQLite-backed simulation of the D1 API. This is NOT a real Workers/D1 test.
function fixture(t){
 const sqlite=new DatabaseSync(':memory:');t.after(()=>sqlite.close());
 sqlite.exec("PRAGMA foreign_keys=ON; CREATE TABLE user(id TEXT PRIMARY KEY); INSERT INTO user VALUES ('a'),('b');");
 sqlite.exec(readFileSync(new URL('./profile.sql',import.meta.url),'utf8'));
 const calls={batch:0,read:0};
 const db={prepare(sql){return {bind(...args){const stmt=sqlite.prepare(sql);return {run:()=>stmt.run(...args),async first(){calls.read++;const row=stmt.get(...args);return row?{...row}:null;},async all(){calls.read++;return {results:stmt.all(...args).map(row=>({...row}))};}};}};},async batch(stmts){calls.batch++;sqlite.exec('BEGIN');try{const out=stmts.map(s=>s.run());sqlite.exec('COMMIT');return out;}catch(e){sqlite.exec('ROLLBACK');throw e;}}};
 return {db,sqlite,calls};
}
test('D1 simulado: un batch, ninguna lectura extra al crear, DTO privado excluido',async t=>{const {db,sqlite,calls}=fixture(t);const p=await createD1(db,'a',sample);assert.equal(calls.batch,1);assert.equal(calls.read,0);assert.deepEqual(await ownD1(db,'a'),p);assert.ok(!('birth_date'in p)&&!('user_id'in p));assert.equal(sqlite.prepare('SELECT birth_date FROM player_private').get().birth_date,sample.birth_date);});
test('D1 simulado: fallo de segunda escritura revierte ambas',async t=>{const {db,sqlite}=fixture(t);sqlite.exec("CREATE TRIGGER fail_private BEFORE INSERT ON player_private BEGIN SELECT RAISE(ABORT,'test'); END;");await assert.rejects(createD1(db,'a',sample));assert.equal(sqlite.prepare('SELECT count(*) n FROM player_profiles').get().n,0);});
test('D1 simulado: duplicados y FK bloqueados',async t=>{const {db,sqlite}=fixture(t);await createD1(db,'a',sample);await assert.rejects(createD1(db,'a',sample),/Ya existe/);await assert.rejects(createD1(db,'missing',sample));assert.equal(sqlite.prepare('SELECT count(*) n FROM player_profiles').get().n,1);});
test('D1 simulado: prefijos y código, sin información privada',async t=>{const {db,calls}=fixture(t);const p=await createD1(db,'a',sample);for(const q of ['alv','pérez',p.public_code])assert.deepEqual(await searchD1(db,q),[p]);const n=calls.read;assert.deepEqual(await searchD1(db,'a'),[]);assert.equal(calls.read,n);assert.deepEqual(await searchD1(db,'%%'),[]);});
test('D1 simulado: deshabilitado no visible',async t=>{const {db,sqlite}=fixture(t);const p=await createD1(db,'a',sample);sqlite.exec("UPDATE player_profiles SET status='disabled'");assert.equal(await ownD1(db,'a'),null);assert.deepEqual(await searchD1(db,p.public_code),[]);assert.deepEqual(await searchD1(db,'alv'),[]);});
const env={RECAP_ORIGIN:'https://recap.invalid',BREVO_API_KEY:'fake-key',BREVO_SENDER_EMAIL:'sender@example.invalid'};
const email={user:{email:'player@example.invalid'},url:'https://recap.invalid/api/auth/verify-email?token=fake'};
test('Brevo simulado: contrato de envío y destinatario',async()=>{let called=0;await sendBrevo(env,email,'verify',async(url,init)=>{called++;assert.equal(url,'https://api.brevo.com/v3/smtp/email');assert.equal(init.headers['api-key'],'fake-key');const body=JSON.parse(init.body);assert.equal(body.to[0].email,email.user.email);assert.ok(body.textContent.includes(email.url));return new Response(null,{status:201});});assert.equal(called,1);});
test('Brevo simulado: rechaza enlaces externos e inseguros',async()=>{const never=()=>assert.fail('No debe enviar');for(const url of ['http://recap.invalid/','https://other.invalid/'])await assert.rejects(sendBrevo(env,{...email,url},'verify',never));});
test('Brevo simulado: no oculta fallos HTTP ni configuración ausente',async()=>{await assert.rejects(sendBrevo(env,email,'reset',async()=>new Response(null,{status:429})),/delivery failed/);await assert.rejects(sendBrevo({...env,BREVO_API_KEY:''},email,'verify',()=>assert.fail('No debe enviar')));});
test('Configuraciones cloud: aisladas y deshabilitadas',()=>{const read=n=>JSON.parse(readFileSync(new URL(n,import.meta.url),'utf8'));const a=read('./wrangler.production.json'),b=read('./wrangler.staging.json');for(const c of [a,b]){assert.equal(c.vars.ENABLE_CLOUD_API,'false');assert.equal(c.workers_dev,false);assert.equal(c.preview_urls,false);assert.equal(c.account_id,'4e1923218739dc04682173b6f52524e9');assert.equal(c.d1_databases[0].binding,'DB');assert.ok(!('BETTER_AUTH_SECRET'in c.vars));}assert.notEqual(a.d1_databases[0].database_id,b.d1_databases[0].database_id);});
