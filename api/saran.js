const E=require('./_env');const hits={};
module.exports=async(req,res)=>{
 if(req.method!=='POST')return res.status(405).end();
 const b=String((req.body&&req.body.body)||'').trim().slice(0,500);const CATS=['bug','laporan','scam','saran','vip','lainnya'],cat=CATS.includes(req.body&&req.body.cat)?req.body.cat:'saran',img=/^https:\/\/[^\s]{8,380}$/.test(String((req.body&&req.body.img)||''))?req.body.img:null;if(!b)return res.status(400).json({error:'Kosong'});
 const ip=String(req.headers['x-forwarded-for']||'x').split(',')[0],h=(hits[ip]=(hits[ip]||[]).filter(t=>Date.now()-t<36e5));
 if(h.length>=8)return res.status(429).json({error:'Kebanyakan, coba lagi nanti'});h.push(Date.now());
 let uid=null,name='Tamu';const tok=(req.headers.authorization||'').slice(7);
 try{
  if(tok){const u=await fetch(E.S+'/auth/v1/user',{headers:{apikey:E.A,Authorization:'Bearer '+tok}}).then(r=>r.ok?r.json():null);if(u){uid=u.id;name=(u.user_metadata&&(u.user_metadata.display_name||u.user_metadata.username))||'User'}}
  const r=await fetch(E.S+'/rest/v1/suggestions',{method:'POST',headers:{apikey:E.K,Authorization:'Bearer '+E.K,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({user_id:uid,body:b,cat,img})});
  if(!r.ok)return res.status(500).json({error:'Gagal simpan'});
  const wh=E.pick('DISCORD_WEBHOOK_URL');
  if(/^https:\/\/(discord|discordapp)\.com\/api\/webhooks\//.test(wh))await fetch(wh,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'OUTLINE Saran',embeds:[{title:'['+cat.toUpperCase()+'] dari '+name,description:b,image:img?{url:img}:undefined,footer:{text:'OUTLINE'}}]})}).catch(()=>{});
  res.json({ok:1});
 }catch(e){res.status(500).json({error:'Server error'})}
};
