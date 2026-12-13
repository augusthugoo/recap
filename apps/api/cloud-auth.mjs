import { betterAuth } from 'better-auth';
import { sendBrevo } from './mail-brevo.mjs';
export function makeCloudAuth(db,env,send=sendBrevo){
 const origin=new URL(env.RECAP_ORIGIN).origin;
 return betterAuth({database:db,baseURL:origin,secret:env.BETTER_AUTH_SECRET,trustedOrigins:[origin],emailAndPassword:{enabled:true,minPasswordLength:10,maxPasswordLength:128,requireEmailVerification:true,revokeSessionsOnPasswordReset:true,sendResetPassword:async(data)=>send(env,data,'reset')},emailVerification:{sendOnSignUp:true,sendOnSignIn:true,sendVerificationEmail:async(data)=>send(env,data,'verify')},session:{expiresIn:60*60*24*14,updateAge:60*60*24},rateLimit:{enabled:true,storage:'database',window:60,max:30},advanced:{useSecureCookies:true,ipAddress:{ipAddressHeaders:['cf-connecting-ip']}}});
}
