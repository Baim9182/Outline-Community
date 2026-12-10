const{get}=require('./_safe');
const meta=(h,k)=>{const a=new RegExp('<meta[^>]+(?:property|name)=["\']'+k+'["\'][^>]*content=["\']([^"\']*)["\']','i').exec(h),b=new RegExp('<meta[^>]+content=["\']([^"\']*)["\'][^>]+(?:property|name)=["\']'+k+'["\']','i').exec(h);return(a&&a[1])||(b&&b[1])||''};
const dec=s=>String(s).replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\\u002F/g,'/').replace(/\\\//g,'/').trim();
module.exports=async(req,res)=>{
 const q=String((req.query||{}).url||'');let U;try{U=new URL(q)}catch(e){return res.status(400).json({error:'Link tidak valid'})}
 if(!/(^|\.)(pinterest\.[a-z.]+|pin\.it)$/i.test(U.hostname))return res.status(400).json({error:'Bukan link Pinterest'});
 try{const{r}=await get(q,0,null,{max:5,t:9000});if(!r.ok)return res.status(502).json({error:'Pinterest balas '+r.status});const h=(await r.text()).slice(0,900000);
  const vid=(/"contentUrl"\s*:\s*"(https:[^"]+?\.mp4[^"]*)"/.exec(h)||/"url"\s*:\s*"(https:[^"]+?\.mp4)"/.exec(h)||[])[1];
  let img=meta(h,'og:image');const title=dec(meta(h,'og:title')||'Pin Pinterest').slice(0,140),desc=dec(meta(h,'og:description')).slice(0,200);
  if(!vid&&!img)return res.status(404).json({error:'Pin nggak ketemu atau privat'});
  img=dec(img);res.json({title,desc,image:img,original:img.replace(/\/(\d+x|\d+x\d+)\//,'/originals/'),video:vid?dec(vid):''});
 }catch(e){res.status(504).json({error:'Gagal mengambil pin'})}};
