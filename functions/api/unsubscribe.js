import { readToken } from '../_lib/email.js';
const page=(title,body,status=200)=>new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>${title} — Human Override</title><style>body{background:#101619;color:#e7f0f1;font:17px system-ui,sans-serif;margin:0;padding:32px}main{max-width:650px;margin:8vh auto}a{color:#6ee1ed}button{background:#6ee1ed;color:#07171b;padding:14px 20px;font:inherit;font-weight:bold;border:0;cursor:pointer}h1{color:#6ee1ed}</style></head><body><main><p>PROJECT HUMAN OVERRIDE</p><h1>${title}</h1>${body}<p><a href="/privacy.html">Privacy and email preferences</a> · <a href="/">Home</a></p></main></body></html>`,{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"}});
const invalid=()=>page('Link invalid or expired','<p>Please submit a new unsubscribe request on our privacy page.</p>',400);
export async function onRequestGet({request,env}){
  const token=new URL(request.url).searchParams.get('token')||'';
  if(!await readToken(env,token))return invalid();
  // Do not change subscription state when email scanners follow a GET link.
  return page('Confirm unsubscribe',`<p>Confirm that you wish to stop receiving Human Override email updates. This does not cancel recurring contributions.</p><form action="/api/unsubscribe" method="post"><input type="hidden" name="token" value="${token}"><button type="submit">Confirm unsubscribe</button></form>`);
}
export async function onRequestPost({request,env}){
  let token;try{const raw=await request.text();if(raw.length>4096)return invalid();token=new URLSearchParams(raw).get('token')||'';}catch{return invalid();}
  const email=await readToken(env,token);if(!email)return invalid();if(!env.DB)return page('Temporarily unavailable','<p>Please try again later.</p>',503);
  try{await env.DB.batch([
    env.DB.prepare("UPDATE subscribers SET status='unsubscribed', unsubscribed_at=COALESCE(unsubscribed_at,datetime('now')) WHERE email=?").bind(email),
    env.DB.prepare("UPDATE privacy_requests SET status='completed', resolved_at=datetime('now') WHERE email=? AND request_type='unsubscribe' AND status IN ('pending','link_sent')").bind(email)
  ]);return page('Unsubscribed','<p>Your email preference has been recorded. You will no longer receive project updates at this address.</p>');}catch{return page('Unable to complete request','<p>Please try again or submit a privacy request.</p>',503);}
}
