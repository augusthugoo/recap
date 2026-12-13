import { randomUUID } from 'node:crypto';
import { validate, normalize, InputError } from './profile-validation.mjs';
export { catalog, validate, normalize, InputError } from './profile-validation.mjs';
const fields='public_code,first_name,last_name,country_iso,subdivision_iso,locality_text,started_year';
export function own(db,userId){return db.prepare(`SELECT ${fields} FROM player_profiles WHERE user_id=? AND status='active'`).get(userId)||null;}
export function create(db,userId,body){const p=validate(body);const id=randomUUID(),code=randomUUID().replaceAll('-','').slice(0,12).toUpperCase();
 db.exec('BEGIN IMMEDIATE');try{
 if(db.prepare('SELECT 1 FROM player_profiles WHERE user_id=?').get(userId))throw new InputError('Ya existe un perfil para esta cuenta.');
 db.prepare('INSERT INTO player_profiles(id,user_id,public_code,first_name,last_name,search_name,search_last,country_iso,subdivision_iso,locality_text,locality_key,started_year,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)').run(id,userId,code,p.first_name,p.last_name,normalize(p.first_name+' '+p.last_name),normalize(p.last_name+' '+p.first_name),p.country_iso,p.subdivision_iso,p.locality_text,normalize(p.locality_text),p.started_year,new Date().toISOString());
 db.prepare('INSERT INTO player_private(player_id,birth_date) VALUES(?,?)').run(id,p.birth_date);db.exec('COMMIT');return own(db,userId);
 }catch(e){db.exec('ROLLBACK');throw e;}}
export function search(db,raw){const q=normalize(raw??'');if(q.length<2||q.length>100)return [];const escaped=q.replace(/[\\%_]/g,'\\$&')+'%';
 if(/^[a-f0-9]{12}$/i.test(q)){const row=db.prepare(`SELECT ${fields} FROM player_profiles WHERE public_code=? AND status='active'`).get(q.toUpperCase());if(row)return [row];}
 const rows=db.prepare(`SELECT ${fields} FROM player_profiles WHERE status='active' AND search_name LIKE ? ESCAPE '\\' ORDER BY search_name,id LIMIT 20`).all(escaped);
 const extra=rows.length<20?db.prepare(`SELECT ${fields} FROM player_profiles WHERE status='active' AND search_last LIKE ? ESCAPE '\\' ORDER BY search_last,id LIMIT 20`).all(escaped):[];
 return [...new Map([...rows,...extra].map(r=>[r.public_code,r])).values()].slice(0,20);
}
