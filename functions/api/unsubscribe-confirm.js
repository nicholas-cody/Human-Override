import {json,parseBody,verifyUnsubscribeToken} from '../_lib/common.js';
export async function onRequestPost({request,env}){
 if(!env.DB||!env.UNSUBSCRIBE_SIGNING_KEY)return json({error:'Automatic unsubscribe is not configured. Please use the privacy request page.'},503);
 const b=await parseBody(request,2500);if(!b)return json({error:'Invalid confirmation.'},400);
 const email=await verifyUnsubscribeToken(env.UNSUBSCRIBE_SIGNING_KEY,b.token);
 if(!email)return json({error:'This link is invalid or expired. Request a new link from the privacy page.'},403);
 try{
   await env.DB.prepare("UPDATE subscribers SET status='unsubscribed', unsubscribed_at=COALESCE(unsubscribed_at,datetime('now')) WHERE email=? AND status='active'").bind(email).run();
   await env.DB.prepare("UPDATE privacy_requests SET status='completed', resolved_at=datetime('now') WHERE email=? AND request_type='unsubscribe' AND status IN ('pending','link_sent')").bind(email).run();
   return json({message:'Your unsubscribe is confirmed. You will no longer receive Human Override updates.'});
 }catch{return json({error:'Unable to update your subscription right now. Please try again.'},503)}
}
