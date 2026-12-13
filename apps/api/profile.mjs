import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
export const catalog=JSON.parse(readFileSync(new URL('../web/public/catalog/iso.json',import.meta.url),'utf8'));
const countries=new Map(catalog.map(c=>[c.code,c]));
export class InputError extends Error {}
export const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ');
function text(v,max,required=true){if(typeof v!=='string'||v.trim().length>max||(required&&!v.trim())||/[\u0000-\u001f\u007f]/.test(v))throw new InputError('Revisá los datos del perfil.');return v.trim().replace(/\s+/g,' ');}
export function validate(data,now=new Date()){
 if(!data||typeof data!=='object')throw new InputError('Datos incorrectos.');
 const first_name=text(data.first_name,70),last_name=text(data.last_name,70);
 const country_iso=text(data.country_iso,2), country=countries.get(country_iso);
 if(!country)throw new InputError('Seleccioná un país válido.');
 const subdivision_iso=data.subdivision_iso||null;
 if(country.regions.length? !country.regions.some(r=>r.code===subdivision_iso):subdivision_iso!==null)throw new InputError('Seleccioná una región válida.');
 const locality_text=text(data.locality_text??'',100,false), birth_date=text(data.birth_date,10);
 const d=new Date(birth_date+'T00:00:00Z');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(birth_date)||!Number.isFinite(+d)||d.toISOString().slice(0,10)!==birth_date)throw new InputError('Fecha de nacimiento inválida.');
 const today=now.toISOString().slice(0,10);const age=Number(today.slice(0,4))-d.getUTCFullYear()-(today.slice(5)<birth_date.slice(5)?1:0);
 if(age<18||age>120)throw new InputError('La prueba local es solo para adultos ficticios; política de menores pendiente.');
 const started_year=data.started_year===null||data.started_year===''||data.started_year===undefined?null:Number(data.started_year);
 if(started_year!==null&&(!Number.isInteger(started_year)||started_year<1965||started_year>now.getUTCFullYear()||started_year<d.getUTCFullYear()))throw new InputError('Año de inicio inválido.');
 return {first_name,last_name,country_iso,subdivision_iso,locality_text,birth_date,started_year};
}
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
