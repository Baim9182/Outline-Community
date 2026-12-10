const dns=require('dns').promises;
const priv=ip=>/^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|::1|::|fc|fd|fe80)/i.test(ip);
async function safe(u){const U=new URL(u);if(!/^https?:$/.test(U.protocol))throw new Error('protokol');if(U.port&&!['80','443'].includes(U.port))throw new Error('port');const a=await dns.lookup(U.hostname,{all:true});if(!a.length||a.some(x=>priv(x.address)))throw new Error('alamat ditolak');return U}
const UA='Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36';
async function get(u,n,hops,opt){opt=opt||{};const U=await safe(u);const r=await fetch(U.toString(),{redirect:'manual',signal:AbortSignal.timeout(opt.t||7000),headers:{'User-Agent':UA,Accept:opt.accept||'text/html,*/*'}});
 if(hops)hops.push({u:U.toString(),c:r.status});
 if(r.status>=300&&r.status<400&&r.headers.get('location')&&n<(opt.max||6))return get(new URL(r.headers.get('location'),U).toString(),n+1,hops,opt);
 return{r,U}}
module.exports={safe,get,priv,UA};
