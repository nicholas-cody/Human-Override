import {json,normalizeEmail,parseBody,checkTurnstile,createUnsubscribeToken,sendEmail} from '../_lib/common.js';
export async function onRequestPost({request,env}){
  if(!env.DB||!env.TURNSTILE_SECRET_KEY)return json({error:'Privacy requests are temporarily unavailable.'},503);
  const b=await parseBody(request);if(!b)return json({error:'Invalid request.'},400);
  if(typeof b.website==='string'&&b.website.trim())return json({message:'Your request has been received.'});
  const email=normalizeEmail(b.email),type=b.requestType;
  if(!email||!['unsubscribe','delete','access'].includes(type))return json({error:'Please enter a valid email and request type.'},400);
  if(!(await checkTurnstile(request,env,b.turnstileToken,'privacy')))return json({error:'Security check failed. Please try again.'},403);
  try{
    const recent=await env.DB.prepare("SELECT COUNT(*) AS total FROM privacy_requests WHERE email=? AND created_at >= datetime('now','-10 minutes')").bind(email).first();
    if((recent?.total||0)>0)return json({message:'Your request has been received. Please check your email if confirmation is enabled.'});
    const record=await env.DB.prepare("INSERT INTO privacy_requests(email,request_type,status,created_at) VALUES (?,?,'pending',datetime('now'))").bind(email,type).run();
    let sent=false;
    if(type==='unsubscribe'&&env.RESEND_API_KEY&&env.EMAIL_FROM&&env.UNSUBSCRIBE_SIGNING_KEY){
      const token=await createUnsubscribeToken(env.UNSUBSCRIBE_SIGNING_KEY,email);
      const origin=new URL(request.url).origin;
      const link=origin+'/unsubscribe.html?token='+encodeURIComponent(token);
      sent=await sendEmail(env,email,'Confirm your Human Override unsubscribe',
        'You or someone using this address requested to stop Human Override updates.\n\nTo confirm, open this link (valid for 7 days):\n'+link+'\n\nIf this was not you, you can ignore this email.');
      if(sent)await env.DB.prepare("UPDATE privacy_requests SET status='link_sent' WHERE id=?").bind(record.meta.last_row_id).run();
    }
  }catch{return json({error:'Unable to save this request right now. Please try again later.'},503)}
  return json({message:'Your request has been recorded. If email confirmation is enabled, check your inbox for a verification link. Otherwise the request will be reviewed manually.'});
}
