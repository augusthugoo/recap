import test from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import {readFileSync} from 'node:fs';import {validate,create,own,search,normalize} from './profile.mjs';
const sample={first_name:'Álvaro',last_name:'Pérez',country_iso:'UY',subdivision_iso:'UY-CO',locality_text:'Carmelo',birth_date:'1990-01-01',started_year:2024};
function db(){let d=new DatabaseSync(':memory:');d.exec('PRAGMA foreign_keys=ON;CREATE TABLE user(id TEXT PRIMARY KEY);INSERT INTO user VALUES (\'a\'),(\'b\');');d.exec(readFileSync(new URL('./profile.sql',import.meta.url),'utf8'));return d;}
test('normalización',()=>assert.equal(normalize('  ÁLVARO   Pérez '),'alvaro perez'));
test('región válida',()=>assert.equal(validate(sample).subdivision_iso,'UY-CO'));
test('región de otro país',()=>assert.throws(()=>validate({...sample,subdivision_iso:'AR-B'})));
test('fecha inválida',()=>assert.throws(()=>validate({...sample,birth_date:'1990-02-31'})));
test('menor bloqueado en laboratorio',()=>assert.throws(()=>validate({...sample,birth_date:'2020-01-01'})));
test('perfil persistido y PII excluida',()=>{let d=db();let p=create(d,'a',sample);assert.deepEqual(own(d,'a'),p);assert.ok(!('birth_date'in p)&&!('user_id'in p));assert.equal(d.prepare('SELECT birth_date FROM player_private').get().birth_date,'1990-01-01');d.close();});
test('duplicado de cuenta bloqueado',()=>{let d=db();create(d,'a',sample);assert.throws(()=>create(d,'a',sample));assert.equal(d.prepare('SELECT count(*) n FROM player_profiles').get().n,1);d.close();});
test('búsqueda por nombre, apellido y código',()=>{let d=db();let p=create(d,'a',sample);for(let q of ['alv','pérez',p.public_code])assert.equal(search(d,q)[0].public_code,p.public_code);assert.equal(search(d,'a').length,0);assert.equal(search(d,'%%').length,0);d.close();});
test('FK y rollback',()=>{let d=db();assert.throws(()=>create(d,'inexistente',sample));assert.equal(d.prepare('SELECT count(*) n FROM player_profiles').get().n,0);d.close();});
test('perfil deshabilitado no visible',()=>{let d=db();create(d,'a',sample);d.exec("UPDATE player_profiles SET status='disabled'");assert.equal(own(d,'a'),null);assert.equal(search(d,'alv').length,0);d.close();});
