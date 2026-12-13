export async function sendBrevo(env,{user,url},kind,fetcher=fetch){
 if(!env.BREVO_API_KEY||!env.BREVO_SENDER_EMAIL)throw new Error('Email service not configured');
 if(!['verify','reset'].includes(kind))throw new Error('Invalid email type');
 const target=new URL(url);if(target.protocol!=='https:'||target.origin!==new URL(env.RECAP_ORIGIN).origin)throw new Error('Invalid email link');
 const verify=kind==='verify';
 const r=await fetcher('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':env.BREVO_API_KEY,'content-type':'application/json','accept':'application/json'},body:JSON.stringify({sender:{name:'RECAP by HUAU',email:env.BREVO_SENDER_EMAIL},to:[{email:user.email}],subject:verify?'Verificá tu correo de RECAP':'Restablecé tu contraseña de RECAP',textContent:(verify?'Verificá tu correo con este enlace:':'Restablecé tu contraseña con este enlace:')+'\n'+target.href+'\nSi no solicitaste este correo, podés ignorarlo.'})});
 if(!r.ok)throw new Error('Email delivery failed');
}
