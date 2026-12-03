import {json} from '../_lib/common.js';
const safe=u=>{try{const x=new URL(String(u||''));return x.protocol==='https:'&&!x.username&&!x.password&&String(u).length<=2000?x.href:''}catch{return ''}};
export async function onRequestGet({env}){return json({fallbackUrl:safe(env.GOFUNDME_URL||env.SUPPORT_URL),links:{'10':safe(env.SUPPORT_URL_10),'25':safe(env.SUPPORT_URL_25),'50':safe(env.SUPPORT_URL_50),'100':safe(env.SUPPORT_URL_100),'other':safe(env.SUPPORT_URL_OTHER)}})}
