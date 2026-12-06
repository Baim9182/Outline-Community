const E=require('./_env'),T=require('./_tools');
async function isAdmin(req){const tok=(req.headers.authorization||'').slice(7);if(!tok)return false;
 const u=await fetch(E.S+'/auth/v1/user',{headers:{apikey:E.A,Authorization:'Bearer '+tok}}).then(r=>r.ok?r.json():null).catch(()=>null);if(!u)return false;
 const p=await fetch(E.S+'/rest/v1/profiles?id=eq.'+u.id+'&select=role',{headers:{apikey:E.K,Authorization:'Bearer '+E.K}}).then(r=>r.json()).catch(()=>[]);
 return !!p[0]&&['founder','developer','admin'].includes(p[0].role)}
const build=(t,v)=>{const u=new URL(t.url);t.p.forEach(x=>{const k=x[0];if(v[k]!=null&&String(v[k]).length)u.searchParams.set(k,String(v[k]).slice(0,2000))});(t.fixed||[]).forEach(f=>u.searchParams.set(f[0],f[1]));return u.toString()};
module.exports=async(req,res)=>{
 const q=req.query||{};
 if(q.list)return res.json(T.map(t=>({id:t.id,cat:t.cat,name:t.name,ic:t.ic,p:t.p})));
 if(q.health){
  if(!await isAdmin(req))return res.status(403).json({error:'Khusus admin'});
  const out=await Promise.all(T.map(async t=>{const t0=Date.now();try{const r=await fetch(build(t,t.s||{}),{signal:AbortSignal.timeout(8000)});await r.arrayBuffer().catch(()=>0);return{id:t.id,name:t.name,code:r.status,ms:Date.now()-t0,state:r.status<400?'ok':r.status<500?'reachable':'down'}}catch(e){return{id:t.id,name:t.name,code:0,ms:Date.now()-t0,state:'down'}}}));
  return res.json(out)}
 const t=T.find(x=>x.id===q.id);if(!t)return res.status(404).json({error:'Tool nggak ada'});
 try{
  const r=await fetch(build(t,q),{signal:AbortSignal.timeout(28000)}),ct=r.headers.get('content-type')||'';
  if(!r.ok){let m='';try{m=(await r.text()).slice(0,200)}catch(e){}return res.status(502).json({error:'Layanan balas '+r.status,detail:m})}
  if(/^(image|video|audio)\//.test(ct)||/octet-stream|zip|android/.test(ct)){const b=Buffer.from(await r.arrayBuffer());if(b.length>3.2*1048576)return res.status(413).json({error:'Hasil terlalu besar buat dikirim lewat server'});return res.json({type:'file',mime:ct.split(';')[0],data:b.toString('base64')})}
  const tx=await r.text();try{return res.json({type:'json',data:JSON.parse(tx)})}catch(e){return res.json({type:'text',data:tx.slice(0,5000)})}
 }catch(e){res.status(504).json({error:'Layanan nggak merespons'})}
};
