const E=require('./_env');
module.exports=async(req,res)=>{
 if(req.method!=='POST')return res.status(405).end();
 const tok=(req.headers.authorization||'').slice(7),b=req.body||{},H={apikey:E.K,Authorization:'Bearer '+E.K,'Content-Type':'application/json'};
 try{
  const u=await fetch(E.S+'/auth/v1/user',{headers:{apikey:E.A,Authorization:'Bearer '+tok}}).then(r=>r.ok?r.json():null);
  if(!u)return res.status(401).json({error:'Login dulu'});
  const g=async id=>(await fetch(E.S+'/rest/v1/profiles?id=eq.'+id+'&select=role,is_primary',{headers:H}).then(r=>r.json()))[0],me=await g(u.id);
  if(!me||me.role!=='founder')return res.status(403).json({error:'Khusus founder'});
  if(b.action==='delete_user'){
   if(!/^[0-9a-f-]{36}$/.test(b.target||''))return res.status(400).json({error:'Target tidak valid'});
   const t=await g(b.target);if(!t)return res.status(404).json({error:'User nggak ketemu'});
   if(t.is_primary||b.target===u.id)return res.status(403).json({error:'Akun ini nggak bisa dihapus'});
   if(t.role==='founder'&&!me.is_primary)return res.status(403).json({error:'Cuma founder utama yang bisa hapus founder'});
   const r=await fetch(E.S+'/auth/v1/admin/users/'+b.target,{method:'DELETE',headers:H});
   return r.ok?res.json({ok:1}):res.status(500).json({error:'Gagal hapus'});
  }
  res.status(400).json({error:'Aksi tidak dikenal'});
 }catch(e){res.status(500).json({error:'Server error'})}
};
