const M={tiktok:'https://api.nexray.eu.cc/downloader/tiktok',instagram:'https://api.nexray.eu.cc/downloader/instagram',youtube:'https://api.nexray.eu.cc/downloader/ytmp4',pinterest:'https://api-faa.my.id/faa/pin-down',aio:'https://api-faa.my.id/faa/aio'};
module.exports=async(req,res)=>{
 const{site,url}=req.query;
 if(!M[site]||!/^https?:\/\//i.test(url||''))return res.status(400).json({error:'Link atau situs tidak valid'});
 try{
  const r=await fetch(M[site]+'?url='+encodeURIComponent(url),{signal:AbortSignal.timeout(25000)});
  const t=await r.text();let j;try{j=JSON.parse(t)}catch(e){return res.status(502).json({error:'Downloader balas format aneh'})}
  res.status(r.ok?200:502).json(j);
 }catch(e){res.status(504).json({error:'Layanan downloader nggak merespons'})}
};
