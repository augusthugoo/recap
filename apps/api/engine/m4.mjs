// M4 v30 port, full packed symmetric covariance. Never round internal state.
import {readFileSync} from 'node:fs';
import {estimate} from './confidence.mjs';
const params=JSON.parse(readFileSync(new URL('./m4-params.json',import.meta.url),'utf8'));
const weights={traditional11:1,traditional15:1,rally21:.9,rally15:.8};
const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
const idx=(i,j)=>{if(i>j)[i,j]=[j,i];return j*(j+1)/2+i;}; // column-packed, append-only player growth
export class Filter {
 constructor(noise,state){this.noise=noise;this.mu=state?.mu??[];this.c=state?.c??[];this.count=state?.count??[];}
 add(){const n=this.mu.length;this.mu.push(3.5);this.count.push(0);for(let i=0;i<n;i++)this.c.push(0);this.c.push(.65**2);}
 get(i,j){return this.c[idx(i,j)];}
 update(m){const ids=[...m.a,...m.b],k=m.a.length,h=ids.map((_,i)=>i<k?1/k:-1/k),p=params[m.format];if(!p||!weights[m.format])throw Error('Unknown scoring format');
 const n=this.mu.length;for(const i of ids)this.c[idx(i,i)]+=this.noise;
 const gap=avg(m.a.map(i=>this.mu[i]))-avg(m.b.map(i=>this.mu[i]));const t=Math.tanh(gap/p.width),d=p.amp/p.width*(1-t*t),pred=p.amp*t;
 const winner=m.games.filter(([a,b])=>a>b).length>m.games.length/2;
 const obs=Math.max(-1.25,Math.min(1.25,avg(m.games.map(([a,b])=>1.15*Math.tanh(.60*Math.log((a+.7)/(b+.7))/1.15)))+(winner?.07:-.07)));
 const ph=Array.from({length:n},(_,i)=>ids.reduce((s,j,l)=>s+this.get(i,j)*h[l],0));
 const prior=ids.reduce((s,i,l)=>s+h[l]*ph[i],0),weight=weights[m.format]*(m.origin==='tournament'?1.25:1),den=Math.max(1e-12,d*d*prior+p.residual_var*(m.games.length>1?.68:1)/weight);
 const raw=ids.map(i=>ph[i]*d*(obs-pred)/den),delta=ids.map((i,l)=>{const cap=.16+.22*Math.min(1,Math.sqrt(Math.max(0,this.get(i,i)))/.65);return cap*Math.tanh(raw[l]/cap);});
 const f=Math.min(1,delta.reduce((s,x)=>s+Math.abs(x),0)/Math.max(1e-12,raw.reduce((s,x)=>s+Math.abs(x),0)))*d*d;
 for(let j=0;j<n;j++)for(let i=0;i<=j;i++)this.c[idx(i,j)]-=f*ph[i]*ph[j]/den;
 ids.forEach((i,l)=>{this.mu[i]+=delta[l];this.count[i]++;});return {innovation:obs-pred,winner};
 }
 dump(){return {mu:this.mu,c:this.c,count:this.count};}
}
const add=(o,k)=>{o[k]=(o[k]??0)+1;};
const effective=o=>{const a=Object.values(o),n=a.reduce((s,x)=>s+x,0);return n?n*n/a.reduce((s,x)=>s+x*x,0):0;};
const top=o=>{const a=Object.values(o);return a.length?Math.max(...a)/a.reduce((s,x)=>s+x,0):0;};
export class ModeEngine {
 constructor(mode,s){this.mode=mode;this.ids=s?.ids??[];this.index=new Map(this.ids.map((id,i)=>[id,i]));this.models=(mode==='doubles'?[.0007,.012,.004]:[.0007]).map((noise,i)=>new Filter(noise,s?.models[i]));this.stats=s?.stats??[];}
 ensure(id){if(!this.index.has(id)){this.index.set(id,this.ids.length);this.ids.push(id);this.models.forEach(m=>m.add());this.stats.push({p:{},o:{},signed:[],abs:[],last:0,wins:0});}return this.index.get(id);}
 apply(event){const a=event.a.map(id=>this.ensure(id)),b=event.b.map(id=>this.ensure(id)),m={...event,a,b},main=this.models[0],before=[...main.mu],out=main.update(m);for(const model of this.models.slice(1))model.update(m);
 for(const [team,other,sign] of [[a,b,1],[b,a,-1]])for(const i of team){const s=this.stats[i];for(const j of team)if(j!==i)add(s.p,j);for(const j of other)add(s.o,j);s.signed.push(sign*out.innovation);s.abs.push(Math.abs(out.innovation));if(s.signed.length>20){s.signed.shift();s.abs.shift();}s.last=Math.max(s.last,event.playedAt);s.wins+=Number((sign===1)===out.winner);}
 return [...a,...b].map(i=>({id:this.ids[i],before:before[i],after:main.mu[i],count:main.count[i]}));}
 features(i,asof){const [main,fast,medium]=this.models,s=this.stats[i],sd=Math.sqrt(Math.max(0,main.get(i,i))),gap=fast.mu[i]-main.mu[i];return {n:main.count[i],sd,fast_signed_gap:gap,fast_gap:Math.abs(gap),medium_gap:Math.abs(medium.mu[i]-main.mu[i]),residual_signed_mean:avg(s.signed),residual_abs_last5:avg(s.abs.slice(-5)),residual_abs_mean:avg(s.abs),unique_partners:Object.keys(s.p).length,unique_opponents:Object.keys(s.o).length,eff_partners:effective(s.p),eff_opponents:effective(s.o),top_partner_share:top(s.p),top_opponent_share:top(s.o),partner_correlation:Math.max(0,...Object.keys(s.p).map(j=>Math.abs(main.get(i,+j)/Math.sqrt(main.get(i,i)*main.get(+j,+j))))),days_inactive:Math.max(0,(asof-s.last)/86400000)};}
 projection(i,asof){const main=this.models[0],n=main.count[i];return {id:this.ids[i],n,mu:main.mu[i],confidence:this.mode==='doubles'&&n>=5?estimate(this.features(i,asof)).confidence:null,wins:this.stats[i].wins,last:this.stats[i].last};}
 dump(){return {ids:this.ids,models:this.models.map(m=>m.dump()),stats:this.stats};}
}
