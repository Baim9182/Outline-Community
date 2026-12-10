const E=require('./_env');
const P=[['GROQ_API_KEY','https://api.groq.com/openai/v1/chat/completions','llama-3.3-70b-versatile'],['GEMINI_API_KEY','https://generativelanguage.googleapis.com/v1beta/openai/chat/completions','gemini-2.0-flash'],['OPENROUTER_API_KEY','https://openrouter.ai/api/v1/chat/completions','meta-llama/llama-3.3-70b-instruct:free'],['OPENAI_API_KEY','https://api.openai.com/v1/chat/completions','gpt-4o-mini']];
const hits={};
module.exports=async(req,res)=>{
 if(req.method!=='POST')return res.status(405).end();
 const S=E.S,tok=(req.headers.authorization||'').slice(7);
 try{
  const u=await fetch(S+'/auth/v1/user',{headers:{apikey:E.A,Authorization:'Bearer '+tok}}).then(r=>r.ok?r.json():null);
  if(!u)return res.status(401).json({error:'Login dulu buat pakai AI'});
  const K=E.K;
  const pr=await fetch(S+'/rest/v1/profiles?id=eq.'+u.id+'&select=role,banned',{headers:{apikey:K,Authorization:'Bearer '+K}}).then(r=>r.json());
  if(pr[0]&&pr[0].banned)return res.status(403).json({error:'Akun lu dibanned'});
  const st=await fetch(S+'/rest/v1/settings?id=eq.1&select=flags',{headers:{apikey:K,Authorization:'Bearer '+K}}).then(r=>r.json()).catch(()=>[]);
  if(st[0]&&st[0].flags&&st[0].flags.ai===false&&!(pr[0]&&['founder','developer','admin'].includes(pr[0].role)))return res.status(503).json({error:'Fitur AI lagi dimatiin admin'});
  if(!pr[0]||pr[0].role!=='founder'){const h=(hits[u.id]=(hits[u.id]||[]).filter(t=>Date.now()-t<36e5));if(h.length>=30)return res.status(429).json({error:'Batas 30 chat per jam. Founder tanpa batas.'});h.push(Date.now())}
  const messages=[{role:'system',content:'Kamu asisten OUTLINE. Jawab santai, jelas, bantu coding dan hal umum.'}].concat((req.body.messages||[]).slice(-20));
  for(const [k,url,model] of P){
   if(!E.clean(process.env[k]))continue;
   const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+E.clean(process.env[k])},body:JSON.stringify({model,messages})});
   if(r.status===429||r.status>=500||r.status===401||r.status===402)continue;
   const j=await r.json();const t=j.choices&&j.choices[0]&&j.choices[0].message.content;
   if(t){fetch(E.S+'/rest/v1/rpc/bump_ai',{method:'POST',headers:{apikey:E.K,Authorization:'Bearer '+E.K,'Content-Type':'application/json'},body:JSON.stringify({p_uid:u.id})}).catch(()=>{});return res.json({text:t,model})}
  }
  res.status(503).json({error:'Semua provider AI lagi limit atau key belum diisi'});
 }catch(e){res.status(500).json({error:'Server error'})}
};
