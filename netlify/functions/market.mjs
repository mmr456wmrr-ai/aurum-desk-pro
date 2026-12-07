import {timingSafeEqual} from 'node:crypto';
const out=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export default async req=>{
if(req.method!=='GET')return out({error:'Method'},405);
const token=process.env.AURUM_ACCESS_TOKEN||'', auth=req.headers.get('authorization')||'';
const expected='Bearer '+token;
if(token.length<24||Buffer.byteLength(auth)!==Buffer.byteLength(expected)||!timingSafeEqual(Buffer.from(auth),Buffer.from(expected)))return out({error:'Unauthorized'},401);
const key=process.env.GOLD_DASH_TOKEN;if(!key)return out({error:'Missing upstream token'},503);
try{const r=await fetch('https://bepo-gold-vision-pro.netlify.app/.netlify/functions/market',{headers:{Authorization:'Bearer '+key},signal:AbortSignal.timeout(8000)});if(!r.ok)return out({error:'Upstream unavailable'},502);const x=await r.json();return out({data:x.data,stale:x.stale!==false||!x.data||Date.now()-Number(x.data.received)>90000});}catch{return out({error:'Upstream unavailable'},502)}
};