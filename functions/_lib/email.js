const encoder = new TextEncoder();
const decoder = new TextDecoder();
const b64 = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64 = str => Uint8Array.from(atob(str.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-str.length%4)%4)), c=>c.charCodeAt(0));
const key = env => crypto.subtle.importKey('raw',encoder.encode(env.UNSUBSCRIBE_SIGNING_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
export const configured = env => Boolean(env.RESEND_API_KEY && env.EMAIL_FROM && env.UNSUBSCRIBE_SIGNING_KEY);
export async function makeToken(env,email){
  const payload=b64(encoder.encode(JSON.stringify({email,exp:Math.floor(Date.now()/1000)+604800,purpose:'unsubscribe'})));
  return payload+'.'+b64(new Uint8Array(await crypto.subtle.sign('HMAC',await key(env),encoder.encode(payload))));
}
export async function readToken(env,token){
  if(!env.UNSUBSCRIBE_SIGNING_KEY||typeof token!=='string'||token.length>2048)return null;
  try{if(!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token))return null;const parts=token.split('.');if(parts.length!==2)return null;
    const [p,s]=parts;if(!await crypto.subtle.verify('HMAC',await key(env),unb64(s),encoder.encode(p)))return null;
    const v=JSON.parse(decoder.decode(unb64(p)));if(v.purpose!=='unsubscribe'||typeof v.email!=='string'||v.email.length>254||!Number.isFinite(v.exp)||v.exp<Math.floor(Date.now()/1000))return null;
    return v.email;
  }catch{return null;}
}
export async function sendEmail(env,email,subject,content){
  if(!configured(env))return false;
  try{const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${env.RESEND_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({from:env.EMAIL_FROM,to:[email],subject,text:content})});return r.ok;}catch{return false;}
}
export async function unsubscribeUrl(env,email){return 'https://projecthumanoverride.org/api/unsubscribe?token='+encodeURIComponent(await makeToken(env,email));}
