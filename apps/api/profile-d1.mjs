import { validate, normalize, InputError } from './profile-validation.mjs';
const fields='public_code,first_name,last_name,country_iso,subdivision_iso,locality_text,started_year';
export async function ownD1(db,uid){return await db.prepare(`SELECT ${fields} FROM player_profiles WHERE user_id=? AND status='active'`).bind(uid).first()||null;}
export async function createD1(db,uid,body){
 const p=validate(body),id=crypto.randomUUID(),code=crypto.randomUUID().replaceAll('-','').slice(0,12).toUpperCase();
 const first=db.prepare('INSERT INTO player_profiles(id,user_id,public_code,first_name,last_name,search_name,search_last,country_iso,subdivision_iso,locality_text,locality_key,started_year,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,uid,code,p.first_name,p.last_name,normalize(p.first_name+' '+p.last_name),normalize(p.last_name+' '+p.first_name),p.country_iso,p.subdivision_iso,p.locality_text,normalize(p.locality_text),p.started_year,new Date().toISOString());
 const second=db.prepare('INSERT INTO player_private(player_id,birth_date) VALUES(?,?)').bind(id,p.birth_date);
 try{await db.batch([first,second]);}catch(e){if(await db.prepare('SELECT 1 AS found FROM player_profiles WHERE user_id=?').bind(uid).first())throw new InputError('Ya existe un perfil para esta cuenta.');throw e;}
 // Public DTO from successfully committed inputs: no redundant post-write read.
 return {public_code:code,first_name:p.first_name,last_name:p.last_name,country_iso:p.country_iso,subdivision_iso:p.subdivision_iso,locality_text:p.locality_text,started_year:p.started_year};
}
export async function searchD1(db,raw){
 const q=normalize(raw??'');if(q.length<2||q.length>100)return [];
 if(/^[a-f0-9]{12}$/i.test(q)){const row=await db.prepare(`SELECT ${fields} FROM player_profiles WHERE public_code=? AND status='active'`).bind(q.toUpperCase()).first();if(row)return [row];}
 const pattern=q.replace(/[\\%_]/g,'\\$&')+'%';
 const rows=(await db.prepare(`SELECT ${fields} FROM player_profiles WHERE status='active' AND search_name LIKE ? ESCAPE '\\' ORDER BY search_name,id LIMIT 20`).bind(pattern).all()).results;
 const extra=rows.length<20?(await db.prepare(`SELECT ${fields} FROM player_profiles WHERE status='active' AND search_last LIKE ? ESCAPE '\\' ORDER BY search_last,id LIMIT 20`).bind(pattern).all()).results:[];
 return [...new Map([...rows,...extra].map(row=>[row.public_code,row])).values()].slice(0,20);
}
