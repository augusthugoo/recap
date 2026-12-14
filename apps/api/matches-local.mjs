import { createHash, randomUUID } from 'node:crypto';
const DAY=86400000;
const targets={traditional11:11,traditional15:15,rally15:15,rally21:21};
export class MatchError extends Error {constructor(message,status=400){super(message);this.status=status;}}
const fail=(s,status)=>{throw new MatchError(s,status);};
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const codePattern=/^[A-F0-9]{12}$/;
// Exact score ending per scoring_v13.py; no rating math is implemented here.
export function validateMatch(body,now=Date.now(),launch=now-30*DAY){
 if(!body||typeof body!=='object')fail('Datos inválidos.');
 const {mode,format,bestOf,teams,games,playedAt}=body;
 if(!['singles','doubles'].includes(mode)||!Object.hasOwn(targets,format)||![1,3].includes(bestOf))fail('Modalidad o formato inválido.');
 const size=mode==='singles'?1:2;
 if(!Array.isArray(teams)||teams.length!==2||teams.some(t=>!Array.isArray(t)||t.length!==size||t.some(c=>typeof c!=='string'||!codePattern.test(c)))||new Set(teams.flat()).size!==size*2)fail('Elegí jugadores distintos para ambos equipos.');
 if(!Array.isArray(games)||(bestOf===1?games.length!==1:![2,3].includes(games.length)))fail('Cantidad de juegos inválida.');
 const target=targets[format];let wins=[0,0];
 for(const g of games){if(!Array.isArray(g)||g.length!==2||g.some(x=>!Number.isSafeInteger(x)||x<0)||Math.abs(g[0]-g[1])<2||Math.max(...g)!==Math.max(target,Math.min(...g)+2)||wins.some(w=>w===(bestOf===1?1:2)))fail('Marcador imposible o partido ya terminado.');wins[g[0]>g[1]?0:1]++;}
 if(!wins.includes(bestOf===1?1:2))fail('Falta definir el ganador.');
 if(typeof playedAt!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(playedAt))fail('Fecha inválida.');
 const played=Date.parse(playedAt);if(!Number.isFinite(played)||new Date(played).toISOString()!==playedAt||played>now||played<now-30*DAY||played<launch)fail('La fecha debe estar dentro del período habilitado.');
 return {mode,format,bestOf,teams,games,played};
}
function active(db,uid){const p=db.prepare("SELECT id,public_code FROM player_profiles WHERE user_id=? AND status='active'").get(uid);if(!p)fail('Completá tu perfil.',403);return p;}
function tx(db,fn){db.exec('BEGIN IMMEDIATE');try{const r=fn();db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}}
function fingerprint(p){const a=[...p.teams[0]].sort(),b=[...p.teams[1]].sort();const reverse=a.join(',')>b.join(',');return hash([p.mode,p.format,p.bestOf,p.played,reverse?[b,a]:[a,b],reverse?p.games.map(([x,y])=>[y,x]):p.games]);}
function rowFor(db,actor,id,now){
 const m=db.prepare(`SELECT m.*,a.seq,a.at AS accepted_at,d.decision AS my_decision,viewer.public_code AS viewer_code FROM sports_matches m JOIN sports_participants p ON p.match_id=m.id AND p.player_id=? JOIN player_profiles viewer ON viewer.id=p.player_id LEFT JOIN sports_accepted a ON a.match_id=m.id LEFT JOIN sports_decisions d ON d.match_id=m.id AND d.player_id=p.player_id WHERE m.id=?`).get(actor,id);
 if(!m)fail('Partido no disponible.',404);
 const players=db.prepare(`SELECT p.side,p.position,u.public_code,u.first_name,u.last_name,d.decision FROM sports_participants p JOIN player_profiles u ON u.id=p.player_id LEFT JOIN sports_decisions d ON d.match_id=p.match_id AND d.player_id=p.player_id WHERE p.match_id=? ORDER BY p.side,p.position`).all(id);
 const games=db.prepare('SELECT a,b FROM sports_games WHERE match_id=? ORDER BY game_no').all(id).map(g=>[g.a,g.b]);
 const status=m.status==='pending'&&now>=m.expires_at?'expired':m.status;
 return {viewerCode:m.viewer_code,canDecide:status==='pending'&&m.my_decision==null,id:m.id,mode:m.mode,format:m.format,bestOf:m.best_of,playedAt:new Date(m.played_at).toISOString(),createdAt:new Date(m.created_at).toISOString(),expiresAt:new Date(m.expires_at).toISOString(),status,myDecision:m.my_decision,players,games,acceptedSeq:m.seq??null,acceptedAt:m.accepted_at==null?null:new Date(m.accepted_at).toISOString()};
}
export function submit(db,uid,key,body,now=Date.now(),launch=now-30*DAY){
 if(typeof key!=='string'||!/^[a-zA-Z0-9_-]{16,100}$/.test(key))fail('Clave de envío inválida.');
 return tx(db,()=>{
 const actor=active(db,uid);const requestHash=hash(body??null);
 const existing=db.prepare('SELECT hash,match_id FROM sports_submissions WHERE actor=? AND key=?').get(actor.id,key);
 if(existing){if(existing.hash!==requestHash)fail('La clave ya corresponde a otro envío.',409);return {match:rowFor(db,actor.id,existing.match_id,now),replayed:true};}
 const p=validateMatch(body,now,launch);if(!p.teams.flat().includes(actor.public_code))fail('Debés participar en el partido.',403);
 const codes=p.teams.flat();const found=db.prepare(`SELECT id,public_code FROM player_profiles WHERE status='active' AND public_code IN (${codes.map(()=>'?').join(',')})`).all(...codes);if(found.length!==codes.length)fail('Hay jugadores inexistentes o inactivos.');
 const fp=fingerprint(p);db.prepare("UPDATE sports_matches SET status='expired' WHERE fingerprint=? AND status='pending' AND expires_at<=?").run(fp,now);
 if(db.prepare("SELECT 1 FROM sports_matches WHERE fingerprint=? AND status IN ('pending','accepted')").get(fp))fail('Ya existe este partido.',409);
 const id=randomUUID();db.prepare('INSERT INTO sports_matches(id,author_id,mode,format,best_of,played_at,created_at,expires_at,fingerprint) VALUES(?,?,?,?,?,?,?,?,?)').run(id,actor.id,p.mode,p.format,p.bestOf,p.played,now,now+20*DAY,fp);
 const members=new Map(found.map(x=>[x.public_code,x.id]));const ins=db.prepare('INSERT INTO sports_participants VALUES(?,?,?,?)');p.teams.forEach((t,s)=>t.forEach((c,i)=>ins.run(id,members.get(c),s,i)));
 const game=db.prepare('INSERT INTO sports_games VALUES(?,?,?,?)');p.games.forEach(([a,b],i)=>game.run(id,i+1,a,b));
 db.prepare('INSERT INTO sports_submissions VALUES(?,?,?,?)').run(actor.id,key,requestHash,id);db.prepare('INSERT INTO sports_decisions VALUES(?,?,?,?)').run(id,actor.id,'accept',now);
 return {match:rowFor(db,actor.id,id,now),replayed:false};});
}
export function decide(db,uid,id,decision,now=Date.now(),expectedCode){
 if(!['accept','reject'].includes(decision))fail('Decisión inválida.');return tx(db,()=>{const actor=active(db,uid);if(expectedCode!==undefined&&expectedCode!==actor.public_code)fail('La cuenta activa cambió. Recargá la página antes de responder.',409);const m=rowFor(db,actor.id,id,now);if(m.myDecision){if(m.myDecision!==decision)fail('Tu decisión ya fue registrada.',409);return m;}if(m.status!=='pending')fail('El partido ya no admite decisiones.',409);db.prepare('INSERT INTO sports_decisions VALUES(?,?,?,?)').run(id,actor.id,decision,now);return rowFor(db,actor.id,id,now);});
}
export function detail(db,uid,id,now=Date.now()){return rowFor(db,active(db,uid).id,id,now);}
// A single bounded query for list data; details only on demand. No writes on reads.
export function list(db,uid,cursor,now=Date.now()){
 const actor=active(db,uid);let at=Number.MAX_SAFE_INTEGER,id='~';if(cursor){const parts=cursor.split(':');at=Number(parts[0]);id=parts[1];if(parts.length!==2||!Number.isSafeInteger(at)||at<0||!id||!/^[a-f0-9-]{36}$/.test(id))fail('Cursor inválido.');}
 const rows=db.prepare(`SELECT m.id,m.mode,m.format,m.created_at,m.played_at,m.status,m.expires_at,d.decision AS myDecision FROM sports_participants p JOIN sports_matches m ON m.id=p.match_id LEFT JOIN sports_decisions d ON d.match_id=m.id AND d.player_id=p.player_id WHERE p.player_id=? AND (m.created_at<? OR (m.created_at=? AND m.id<?)) ORDER BY m.created_at DESC,m.id DESC LIMIT 21`).all(actor.id,at,at,id);
 const nextCursor=rows.length>20?`${rows[19].created_at}:${rows[19].id}`:null;
 return {items:rows.slice(0,20).map(r=>({id:r.id,mode:r.mode,format:r.format,playedAt:new Date(r.played_at).toISOString(),status:r.status==='pending'&&r.expires_at<=now?'expired':r.status,myDecision:r.myDecision})),nextCursor};
}
export function pendingCount(db,uid,now=Date.now()){const actor=active(db,uid);return db.prepare(`SELECT count(*) AS n FROM sports_participants p JOIN sports_matches m ON m.id=p.match_id WHERE p.player_id=? AND m.status='pending' AND m.expires_at>? AND NOT EXISTS(SELECT 1 FROM sports_decisions d WHERE d.match_id=p.match_id AND d.player_id=p.player_id)`).get(actor.id,now).n;}
