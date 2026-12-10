const{get,safe}=require('./_safe'),E=require('./_env');
const TYPES=[['sfl','Shortlink SFL',/(^|\.)sfl\.gl$/i],['linkvertise','Linkvertise',/linkvertise\.com$|link-to\.net$|direct-link\.net$|link-center\.net$|link-target\.net$|up-to-down\.net$/i],['lootlinks','Loot-Link',/loot-?links?\.(com|co)$|lootdest\.(com|org)$|loot-link\.com$|lootlinks\.co$/i],['workink','Work.ink',/(^|\.)work\.ink$/i],['link4m','Link4m',/(^|\.)link4m\.(com|co)$/i],['rekonise','Rekonise',/(^|\.)rekonise\.(com|fi)$/i],['sub2unlock','Sub2Unlock',/sub2unlock\.(com|net|io)$/i],['adlink','Ad-Link',/ouo\.(io|press)$|adfoc\.us$|shrinkme\.|shrinkearn\.|exe\.(io|app)$|fc\.lc$|cuty\.io$|za\.gl$|gplinks\.|droplink\.|shareus\.|ay\.live$|bc\.vc$/i],['short','Shortlink',/bit\.ly$|tinyurl\.com$|is\.gd$|cutt\.ly$|t\.ly$|rb\.gy$|shorturl\.at$|s\.id$|t\.co$|goo\.gl$|ow\.ly$|v\.gd$|tiny\.cc$/i]];
const detect=h=>{for(const t of TYPES)if(t[2].test(h))return{id:t[0],name:t[1]};return{id:'redirect',name:'URL Redirect'}};
const pickUrl=o=>{let f='';const w=(x,k)=>{if(f)return;if(typeof x==='string'){if(/^https?:\/\//.test(x)&&/url|link|result|dest|target|bypass|redirect/i.test(k||''))f=x}else if(x&&typeof x==='object')for(const kk in x)w(x[kk],kk)};w(o,'');return f};
module.exports=async(req,res)=>{
 const q=String((req.query||{}).url||'');let U;try{U=new URL(q);await safe(q)}catch(e){return res.status(400).json({error:'Link tidak valid'})}
 const type=detect(U.hostname),hops=[];
 try{
  try{const{U:fin}=await get(q,0,hops,{max:10,t:8000});if(fin&&fin.hostname!==U.hostname&&detect(fin.hostname).id==='redirect'&&hops.length>1)return res.json({ok:true,type,method:'Ikuti redirect',url:fin.toString(),hops})}catch(e){}
  if(type.id==='sfl'){try{const r=await fetch('https://api.ikyyxd.my.id/tools/skiplink/sfl?url='+encodeURIComponent(q),{signal:AbortSignal.timeout(15000)}),j=await r.json().catch(()=>null),u=j&&pickUrl(j);if(u)return res.json({ok:true,type,method:'API SFL',url:u,hops})}catch(e){}}
  const ext=E.pick('BYPASS_API_URL');
  if(ext&&ext.includes('{url}')){try{const r=await fetch(ext.replace('{url}',encodeURIComponent(q)),{signal:AbortSignal.timeout(20000)}),t=await r.text();let u='';try{u=pickUrl(JSON.parse(t))}catch(e){if(/^https?:\/\//.test(t.trim()))u=t.trim()}if(u)return res.json({ok:true,type,method:'API bypass',url:u,hops})}catch(e){}}
  const last=hops.length?hops[hops.length-1].u:q;
  res.json({ok:false,type,hops,url:'',msg:type.id==='redirect'||type.id==='short'?'Link ini nggak mengarah ke tujuan lain (sudah final atau diblokir).':type.name+' memakai halaman iklan/captcha yang nggak bisa dilewati lewat redirect biasa. Admin bisa pasang layanan bypass lewat variabel BYPASS_API_URL (isi alamat API dengan {url}).',last})
 }catch(e){res.status(504).json({error:'Gagal memproses link'})}};
