// Generates SQL from the installed pinned Better Auth, never connects to a remote DB.
import { DatabaseSync } from 'node:sqlite';
import { getMigrations } from 'better-auth/db/migration';
import { makeCloudAuth } from './cloud-auth.mjs';
import { readFileSync,mkdirSync,writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
const db=new DatabaseSync(':memory:');
const auth=makeCloudAuth(db,{RECAP_ORIGIN:'https://recap.invalid',BETTER_AUTH_SECRET:randomBytes(48).toString('base64url')},async()=>{throw new Error('No mail in schema generator');});
const migrations=await getMigrations(auth.options);await migrations.runMigrations();
const rows=db.prepare("SELECT name,sql FROM sqlite_schema WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY CASE type WHEN 'table' THEN 0 WHEN 'index' THEN 1 ELSE 2 END,rowid").all();
for(const name of ['user','session','account','verification','rateLimit'])if(!rows.some(r=>r.name===name))throw new Error('Missing auth table: '+name);
const schema=rows.map(r=>r.sql.replace(/;\s*$/,'')+';').join('\n')+'\n'+readFileSync(new URL('./profile.sql',import.meta.url),'utf8');
const test=new DatabaseSync(':memory:');test.exec('PRAGMA foreign_keys=ON;');test.exec(schema);if(test.prepare('PRAGMA foreign_key_check').all().length)throw new Error('Foreign key violation');test.close();db.close();
const dir=new URL('../../.recap-local/v03/',import.meta.url);mkdirSync(dir,{recursive:true,mode:0o700});writeFileSync(new URL('0001_cloud_candidate.sql',dir),schema,{mode:0o600});console.log('SCHEMA CANDIDATE OK:',rows.map(r=>r.name).join(', '));console.log('SQL en .recap-local/v03/0001_cloud_candidate.sql; NO aplicado a Cloudflare.');
