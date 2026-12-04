import { configured, sendEmail, unsubscribeUrl } from '../_lib/email.js';
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
const message='Request received. If email verification is available, check your inbox. Otherwise the request will be reviewed.';
export async function onRequestPost({request,env}){
  if(!env.DB||!env.TURNSTILE_SECRET_KEY)return reply({error:'Privacy requests are temporarily unavailable.'},503);
  if(!(request.headers.get('content-type')||'').toLowerCase().startsWith('application/json'))return reply({error:'Unsupported request format.'},415);
  let body;try{const raw=await request.text();if(raw.length>4096)return reply({error:'Request too large.'},413);body=JSON.parse(raw);if(!body||typeof body!=='object'||Array.isArray(body))throw Error();}catch{return reply({error:'Invalid request.'},400);}
  if(typeof body.website==='string'&&body.website.trim())return reply({message});
  const email=typeof body.email==='string'?body.email.trim().toLowerCase():'';
  const type=body.requestType;
  if(email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||!['unsubscribe','access','delete'].includes(type))return reply({error:'Enter a valid email and request type.'},400);
  const token=body.turnstileToken;if(typeof token!=='string'||!token||token.length>2048)return reply({error:'Please complete security verification.'},403);
  try{const r=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret:env.TURNSTILE_SECRET_KEY,response:token,remoteip:request.headers.get('CF-Connecting-IP')||undefined})});if(!r.ok)return reply({error:'Verification unavailable.'},503);const v=await r.json();if(!v.success||v.action!=='privacy'||v.hostname?.toLowerCase()!==new URL(request.url).hostname.toLowerCase())return reply({error:'Security verification failed. Try again.'},403);}catch{return reply({error:'Verification unavailable.'},503);}
  try{
    const result=await env.DB.prepare("INSERT INTO privacy_requests(email,request_type,status,created_at) VALUES (?,?,'pending',datetime('now'))").bind(email,type).run();
    if(type==='unsubscribe'&&configured(env)){
      try{const link=await unsubscribeUrl(env,email);const sent=await sendEmail(env,email,'Confirm your Human Override unsubscribe request',`To stop receiving project updates, open this link and confirm your request within seven days:\n${link}\nIf you did not request this, you can ignore this message.`);if(sent&&result.meta?.last_row_id!=null)await env.DB.prepare("UPDATE privacy_requests SET status='link_sent' WHERE id=? AND status='pending'").bind(result.meta.last_row_id).run();}catch{/* Preserve pending request for manual review. */}
    }
    return reply({message});
  }catch{return reply({error:'Unable to save your request right now.'},503);}
}
