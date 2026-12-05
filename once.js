module.exports=async(req,res)=>{
 if(req.method!=='POST')return res.status(405).end();
 const S=process.env.SUPABASE_URL,K=process.env.SUPABASE_SERVICE_KEY,tok=(req.headers.authorization||'').slice(7),id=parseInt(req.body&&req.body.id);
 const H={apikey:K,Authorization:'Bearer '+K,'Content-Type':'application/json'};
 if(!id)return res.status(400).json({error:'Bad request'});
 try{
  const u=await fetch(S+'/auth/v1/user',{headers:{apikey:process.env.SUPABASE_ANON_KEY,Authorization:'Bearer '+tok}}).then(r=>r.ok?r.json():null);
  if(!u)return res.status(401).json({error:'Login dulu'});
  const m=(await fetch(S+'/rest/v1/messages?id=eq.'+id+'&select=id,user_id,room_id,once,media_url,kind',{headers:H}).then(r=>r.json()))[0];
  if(!m||!m.once)return res.status(404).json({error:'Media nggak ada'});
  if(m.user_id===u.id)return res.status(403).json({error:'Ini media kirimanmu sendiri'});
  if(m.room_id){const mb=await fetch(S+'/rest/v1/group_members?group_id=eq.'+m.room_id+'&user_id=eq.'+u.id+'&select=user_id',{headers:H}).then(r=>r.json());if(!mb.length)return res.status(403).json({error:'Kamu bukan anggota grup ini'})}
  const ins=await fetch(S+'/rest/v1/message_views',{method:'POST',headers:Object.assign({},H,{Prefer:'resolution=ignore-duplicates,return=representation'}),body:JSON.stringify({message_id:id,user_id:u.id})}).then(r=>r.json());
  if(!Array.isArray(ins)||!ins.length)return res.status(410).json({error:'Media 1x lihat ini sudah pernah dibuka'});
  const sg=await fetch(S+'/storage/v1/object/sign/once/'+m.media_url,{method:'POST',headers:H,body:JSON.stringify({expiresIn:60})}).then(r=>r.json());
  if(!sg.signedURL)return res.status(500).json({error:'Gagal ambil media'});
  res.json({url:S+'/storage/v1'+sg.signedURL,kind:m.kind});
 }catch(e){res.status(500).json({error:'Server error'})}
};
