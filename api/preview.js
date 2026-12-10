const dns=require('dns').promises;
const priv=ip=>/^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|::1|::|fc|fd|fe80)/i.test(ip);
async function safe(u){const U=new URL(u);if(!/^https?:$/.test(U.protocol))throw new Error('protokol');if(U.port&&!['80','443'].includes(U.port))throw new Error('port');
 const a=await dns.lookup(U.hostname,{all:true});if(!a.length||a.some(x=>priv(x.address)))throw new Error('alamat');return U}
async function get(u,n){const U=await safe(u);const r=await fetch(U.toString(),{redirect:'manual',signal:AbortSignal.timeout(6000),headers:{'User-Agent':'Mozilla/5.0 (compatible; OUTLINEbot/1.0)',Accept:'text/html'}});
 if(r.status>=300&&r.status<400&&r.headers.get('location')&&n<3)return get(new URL(r.headers.get('location'),U).toString(),n+1);
 return{r,U}}
const meta=(h,k)=>{const a=new RegExp('<meta[^>]+(?:property|name)=["\']'+k+'["\'][^>]*content=["\']([^"\']*)["\']','i').exec(h),b=new RegExp('<meta[^>]+content=["\']([^"\']*)["\'][^>]+(?:property|name)=["\']'+k+'["\']','i').exec(h);return(a&&a[1])||(b&&b[1])||''};
const dec=s=>String(s).replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').trim();
module.exports=async(req,res)=>{
 const q=String((req.query||{}).url||'');
 try{new URL(q)}catch(e){return res.status(400).json({error:'URL tidak valid'})}
 try{
  const{r,U}=await get(q,0);if(!r.ok)return res.status(502).json({error:'Situs balas '+r.status});
  if(!/text\/html|xhtml/.test(r.headers.get('content-type')||''))return res.json({t:U.pathname.split('/').pop()||U.hostname,d:'',i:'',s:U.hostname,u:U.toString()});
  const h=(await r.text()).slice(0,300000);
  let i=dec(meta(h,'og:image')||meta(h,'twitter:image'));try{i=i?new URL(i,U).toString():''}catch(e){i=''}
  const t=dec(meta(h,'og:title')||meta(h,'twitter:title')||((/<title[^>]*>([^<]*)<\/title>/i.exec(h)||[])[1])||'');
  res.setHeader('Cache-Control','s-maxage=3600');
  res.json({t:t.slice(0,120),d:dec(meta(h,'og:description')||meta(h,'description')).slice(0,180),i:/^https:\/\//.test(i)?i.slice(0,400):'',s:U.hostname.replace(/^www\./,''),u:U.toString().slice(0,400)});
 }catch(e){res.status(400).json({error:'Tidak bisa ambil preview'})}
};
