const{get}=require('./_safe');
module.exports=async(req,res)=>{
 const q=String((req.query||{}).url||'');try{new URL(q)}catch(e){return res.status(400).json({error:'Link tidak valid'})}
 try{const{r,U}=await get(q,0,null,{max:5,t:10000});if(!r.ok)return res.status(502).json({error:'Situs balas '+r.status});
  const ct=r.headers.get('content-type')||'';if(!/text|html|xml|json/.test(ct))return res.status(415).json({error:'Bukan halaman teks/HTML'});
  const buf=Buffer.from(await r.arrayBuffer()),cut=buf.length>700000,h=buf.slice(0,700000).toString('utf8'),t=((/<title[^>]*>([^<]*)<\/title>/i.exec(h)||[])[1]||U.hostname).trim().slice(0,120);
  res.json({html:h,title:t,size:buf.length,cut,url:U.toString()});
 }catch(e){res.status(504).json({error:'Gagal mengambil halaman'})}};
