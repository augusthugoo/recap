import {readFileSync} from 'node:fs';
const read=f=>JSON.parse(readFileSync(new URL(f,import.meta.url),'utf8'));
const model=read('confidence_model.json'); const sigmoid=x=>1/(1+Math.exp(-x));
export function estimate(h,m=model){
 if(h.n<5)return {rating_visible:false,confidence:null};
 const d={...h,logn:Math.log1p(h.n),logcontacts:Math.log1p(h.unique_opponents),logpartners:Math.log1p(h.unique_partners),logeopp:Math.log1p(h.eff_opponents),logepart:Math.log1p(h.eff_partners),inactive:Math.min(h.days_inactive,90),sd_scale:h.sd*1.495};
 for(const k of ['fast_signed_gap','residual_signed_mean']){d[k+'_positive']=Math.max(0,h[k]);d[k+'_negative']=Math.max(0,-h[k]);}
 d.drift_evidence=d.drift_up=d.fast_signed_gap_positive*d.residual_signed_mean_positive;d.drift_down=d.fast_signed_gap_negative*d.residual_signed_mean_negative;d.drift_coherent=Math.min(d.fast_signed_gap_positive/.12,2)*Math.min(d.residual_signed_mean_positive/.10,2);d.gap_abs=Math.abs(h.fast_signed_gap);d.resid_abs=Math.abs(h.residual_signed_mean);
 let z=m.baseline;const vals=m.features.map(k=>d[k]);if(vals.some(v=>!Number.isFinite(v)))throw Error('invalid features');
 for(const t of m.trees){let i=0;while(!t[i][5]){const [f,threshold,l,r]=t[i];i=vals[f]<=threshold?l:r;}z+=t[i][4];}
 const raw=Math.min(1-1e-5,Math.max(1e-5,sigmoid(z)));const old=sigmoid(m.old_coef*Math.log(raw/(1-raw))+m.old_intercept);d.logit24=Math.log(old/(1-old));
 const risk=sigmoid(m.drift_features.reduce((v,k,i)=>v+(d[k]-m.mean[i])/m.scale[i]*m.coef[i],m.intercept));
 return {rating_visible:true,confidence:Math.round((1-risk)*10000)/100,synthetic_risk_error_over_0_35:Math.round(risk*1e5)/1e5};
}
