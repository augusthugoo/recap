import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

type Mode = 'dobles' | 'singles';
type Tab = 'Mi RECAP' | 'Jugadores' | 'Registrar' | 'Partidos';
const players = [
  { name: 'Martín Rodríguez', city: 'Montevideo', rating: '4.250' },
  { name: 'Sofía Fernández', city: 'Maldonado', rating: '3.875' },
  { name: 'Lucía Martínez', city: 'Colonia', rating: null },
];
const tabs: Tab[] = ['Mi RECAP','Jugadores','Registrar','Partidos'];
function App(){
 const [entered,enter]=useState(false); const [tab,setTab]=useState<Tab>('Mi RECAP');
 const [mode,setMode]=useState<Mode>('dobles'); const [q,setQ]=useState('');
 const [selected,select]=useState<(typeof players)[number]|null>(null);
 const [settings,setSettings]=useState(false);
 const [notice,setNotice]=useState(true);
 function go(t:Tab){enter(true);setTab(t);select(null);setSettings(false);}
 return <main><header><img src="/brand/RECAPLOGOWHITE.svg" alt="RECAP"/><span className="label">DESARROLLO LOCAL</span>{entered&&<button onClick={()=>{setSettings(!settings);select(null)}} aria-label="Ajustes">⚙</button>}</header>
 {!entered?<section className="hero"><p className="label">RATING DE PICKLEBALL</p><h1>Tu juego.<br/>Tu evolución.<br/><em>Tu RECAP.</em></h1><p>Registrá tus partidos, descubrí tu nivel y seguí tu evolución.</p><button className="primary" onClick={()=>go('Registrar')}>Registrar un partido · demo</button><button onClick={()=>go('Mi RECAP')}>Abrir perfil de demostración</button><p className="muted">Sin cuentas reales ni acceso a Cloudflare.</p><article><h2>Cada partido cuenta</h2><p>Rating, Confiabilidad y RED: tres perspectivas de tu evolución deportiva.</p></article></section>:
 <section className="content">{settings?<><h2>Ajustes</h2><p>Cuenta, idioma, privacidad y ayuda se conectarán al backend en la siguiente entrega.</p><button onClick={()=>{enter(false);setSettings(false)}}>Salir de la demostración</button></>:
 selected?<><button onClick={()=>select(null)}>← Jugadores</button><h2>{selected.name}</h2><p>{selected.city}, Uruguay</p><article><p className="label">Rating de dobles</p><strong className="score">{selected.rating??'Sin rating'}</strong></article></>:
 tab==='Mi RECAP'?<><h2>Jugador de prueba</h2><p className="muted">Uruguay · RECAP DEMO</p>{notice&&<article className="notice"><b>Tenés un partido por confirmar</b><button onClick={()=>go('Partidos')}>Ver</button></article>}<div className="switch">{(['dobles','singles'] as Mode[]).map(m=><button key={m} className={m===mode?'active':''} onClick={()=>setMode(m)}>{m}</button>)}</div><article><p className="label">RECAP RATING · {mode}</p><strong className="score">{mode==='dobles'?'4.125':'4.210'}</strong><svg viewBox="0 0 300 70" role="img" aria-label="Evolución ficticia"><path d="M0 65 L35 50 L70 55 L105 34 L140 44 L175 25 L210 30 L245 12 L300 4" fill="none" stroke="#AAFF00" strokeWidth="2.5"/></svg><div className="stats"><div><p className="muted">Confiabilidad</p><b>{mode==='dobles'?'94%':'En validación'}</b></div><div><p className="muted">RED</p><b>8.4 / 10</b></div></div></article><h3>Últimos partidos</h3><article>11–7 / 11–9 <span className="lime">Victoria · demo</span></article></>:
 tab==='Jugadores'?<><h2>Jugadores</h2><input aria-label="Buscar jugadores" value={q} onChange={e=>setQ(e.target.value)} placeholder="Nombre o apellido"/>{q.trim().length<2?<p className="muted">Escribí al menos dos caracteres.</p>:players.filter(p=>p.name.toLocaleLowerCase().includes(q.toLocaleLowerCase())).map(p=><button className="player" key={p.name} onClick={()=>select(p)}>{p.name}<small>{p.city} · {p.rating??'Sin rating'}</small></button>)}</>:
 tab==='Registrar'?<><h2>Registrar partido</h2><p>El formulario definitivo se implementará con los contratos de validación aprobados.</p><div className="switch">{(['dobles','singles'] as Mode[]).map(m=><button key={m} className={m===mode?'active':''} onClick={()=>setMode(m)}>{m}</button>)}</div><article>Vista de desarrollo. No se guardan partidos reales.</article></>:
 <><h2>Partidos</h2>{notice?<article><h3>Partido de demostración</h3><p>11–7 / 11–9</p><div className="switch"><button onClick={()=>setNotice(false)}>Rechazar · demo</button><button className="primary" onClick={()=>setNotice(false)}>Aceptar · demo</button></div></article>:<p>No quedan avisos pendientes en esta demostración.</p>}</>}
 </section>}
 {entered&&<nav>{tabs.map(t=><button className={tab===t&&!settings?'active':''} onClick={()=>go(t)} key={t}>{t}</button>)}</nav>}<footer>Datos ficticios · Sin autenticación real</footer></main>
}
createRoot(document.getElementById('root')!).render(<App/>);
