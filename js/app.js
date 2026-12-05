if(!window.supabase||!/^https?:\/\//.test((window.CFG||{}).url||'')||!(window.CFG||{}).anon){document.body.insertAdjacentHTML('beforeend','<div class="cfgerr">Supabase belum terhubung. Isi SUPABASE_URL dan SUPABASE_ANON_KEY di Vercel (Settings, Environment Variables), lalu Redeploy.</div>');throw new Error('CFG kosong')}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sb=supabase.createClient(CFG.url,CFG.anon);
const RL={founder:['fa-crown','#ffd24a'],developer:['fa-code','#4fc3f7'],admin:['fa-shield-halved','#ff6b6b'],staff:['fa-user-gear','#66e08a']};
const STAFF=['founder','developer','admin','staff'],ADM=['founder','developer','admin'];
let me=null,prof=null,ai=[],vc=null,FL={};
const dn=p=>p?(p.display_name||p.username):'?';
const bdg=r=>RL[r]?` <i class="fa-solid ${RL[r][0]}" style="color:${RL[r][1]}" title="${r}"></i>`:'';
const tm=d=>new Date(d).toTimeString().slice(0,5);
const say=t=>{const e=document.createElement('div');e.textContent=t;e.className='toast';document.body.appendChild(e);setTimeout(()=>e.remove(),2800)};
const needLogin=()=>{if(me)return false;say('Login dulu di tab Profil');tab('profil');return true};

/* home */
$('#ht').innerHTML='OUTLINE'.split('').map((c,i)=>`<span style="--i:${i}">${c}</span>`).join('');
$('#mq').innerHTML=('<span>CHAT<i class="fa-solid fa-anchor"></i>SOCIAL<i class="fa-solid fa-anchor"></i>AI<i class="fa-solid fa-anchor"></i>TOOLS<i class="fa-solid fa-anchor"></i>SHARE<i class="fa-solid fa-anchor"></i>VOICE<i class="fa-solid fa-anchor"></i></span>').repeat(8);
const HW=['Nongkrong.','Ngoding.','Berbagi.','Berlayar.','Ngobrol.'];let hwi=0;
setInterval(()=>{if(document.hidden)return;const e=$('#hw');e.classList.remove('sw');void e.offsetWidth;hwi=(hwi+1)%HW.length;e.textContent=HW[hwi];e.classList.add('sw')},2600);
async function stats(){const c=async t=>(await sb.from(t).select('*',{count:'exact',head:true})).count||0;[['s1','profiles'],['s2','messages'],['s3','posts']].forEach(async([id,t])=>{const n=await c(t),e=$('#'+id),t0=performance.now();const f=now=>{const p=Math.min(1,(now-t0)/1200),q=1-Math.pow(1-p,3);e.textContent=Math.round(n*q);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}
async function homeFeed(){const[p,s,k]=await Promise.all([sb.from('posts').select('id,body,img,profiles(username,display_name,role)').order('id',{ascending:false}).limit(4),sb.from('shares').select('id,kind,title,profiles(username,display_name)').order('id',{ascending:false}).limit(4),sb.from('profiles').select('username,display_name,role').in('role',STAFF).limit(12)]);
$('#hf').innerHTML=(p.data||[]).map(x=>`<div class="fi"><div class="av s">${esc(dn(x.profiles)[0].toUpperCase())}</div><div><b>${esc(dn(x.profiles))}${bdg(x.profiles&&x.profiles.role)}</b><p>${esc((x.body||'[gambar]').slice(0,90))}</p></div></div>`).join('')||'<div class="empty">Belum ada post. Jadi yang pertama!</div>';
$('#hs').innerHTML=(s.data||[]).map(x=>`<div class="fi"><div class="av s"><i class="fa-solid ${x.kind==='apk'?'fa-box-archive':'fa-scroll'}"></i></div><div><b>${esc(x.title)}</b><p>${x.kind==='apk'?'APK/File':'Prompt'} oleh ${esc(dn(x.profiles))}</p></div></div>`).join('')||'<div class="empty">Belum ada yang dibagikan.</div>';
$('#hk').innerHTML=(k.data||[]).map(x=>`<div class="cw"><div class="av">${esc(dn(x)[0].toUpperCase())}</div>${esc(dn(x).slice(0,10))}${bdg(x.role)}</div>`).join('')||'<div class="empty">Belum ada kru.</div>'}
$('#home').onclick=e=>{const g=e.target.closest('[data-go]');if(!g)return;const k=g.dataset.go;if(V[k])V[k]();else tab(k)};
$('#hb').onclick=()=>tab('profil');
$('#pf').onchange=()=>say('Gambar dipilih');

/* tab + side */
function navInd(t){const bs=$$('#nav button').filter(b=>b.style.display!=='none'),cur=t||(($('.tab.on')||{}).id),i=Math.max(0,bs.findIndex(b=>b.dataset.t===cur)),n=$('#nav');n.style.setProperty('--n',bs.length||1);n.style.setProperty('--i',i)}
function tab(t){$$('.tab').forEach(e=>e.classList.toggle('on',e.id===t));$$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));navInd(t);if(t==='profil')renderProfil();if(t==='social')loadPosts();if(t==='chat')loadChat();if(t==='home')homeFeed();const el=$('#'+t);if(el&&t!=='chat'&&t!=='ai')el.scrollTop=0}
$('#nav').onclick=e=>{const b=e.target.closest('button');if(b)tab(b.dataset.t)};
const sideToggle=v=>$('#drawer').classList.toggle('on',!!v);
$('#menu').onclick=()=>sideToggle(true);$('#dbk').onclick=()=>sideToggle(false);
addEventListener('keydown',e=>{if(e.key==='Escape'){sideToggle(false);$('#sheet').classList.remove('on')}});
let tx=null,ty=null;addEventListener('touchstart',e=>{const t=e.touches[0];tx=t.clientX;ty=t.clientY},{passive:true});
addEventListener('touchend',e=>{if(tx===null)return;const t=e.changedTouches[0],dx=t.clientX-tx,dy=t.clientY-ty,open=$('#drawer').classList.contains('on');
if(!open&&tx<24&&dx>60&&Math.abs(dy)<50)sideToggle(true);else if(open&&dx<-60&&Math.abs(dy)<60)sideToggle(false);else if(!open&&ty<64&&dy>80&&Math.abs(dx)<50)sideToggle(true);tx=null},{passive:true});
function sheet(title,html,after){const s=$('#sheet');s.innerHTML=`<div class="sh"><button class="ib" id="xs" aria-label="Kembali"><i class="fa-solid fa-chevron-left"></i></button><h2>${title}</h2></div>${html}`;s.scrollTop=0;s.classList.add('on');$('#xs').onclick=()=>s.classList.remove('on');sideToggle(false);after&&after()}
const DI=[['Jelajah',[['tools','fa-screwdriver-wrench','Tools','Downloader dan utilitas'],['apk','fa-box-archive','Share APK / File','Bagi file ke kru'],['prompt','fa-scroll','Share Prompt','Kumpulan prompt']]],['Komunitas',[['struktur','fa-sitemap','Struktur','Kru dan staff'],['saran','fa-bug','Saran / Bug','Lapor ke admin'],['donasi','fa-heart','Donasi','Dukung OUTLINE'],['dev','fa-code','Developer','Tentang pembuat']]]];
function buildSide(){const secs=DI.map(s=>[s[0],s[1].filter(i=>!(i[0]==='tools'&&FL.tools===false)&&!(['apk','prompt'].includes(i[0])&&FL.share===false))]).filter(s=>s[1].length);
if(prof&&ADM.includes(prof.role))secs.push(['Panel',[['admin','fa-lock','Admin','Dashboard dan kontrol']]]);let n=0;
$('#dp').innerHTML=`<div class="dh"><div class="logo"><i class="fa-solid fa-ship"></i><span>${esc($('#logo span').textContent)}</span></div><button class="ib" id="dx" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
<div class="du" id="du">${prof?`<div class="av">${esc(dn(prof)[0].toUpperCase())}</div><div><b>${esc(dn(prof))}${bdg(prof.role)}</b><small>@${esc(prof.username)}</small></div>`:'<div class="av"><i class="fa-solid fa-user"></i></div><div><b>Tamu</b><small>Ketuk buat masuk</small></div>'}</div>
${secs.map(s=>`<div class="dl">${s[0]}</div>${s[1].map(i=>`<button class="di" data-v="${i[0]}" style="--n:${n++}"><i class="fa-solid ${i[1]}"></i><span><b>${i[2]}</b><small>${i[3]}</small></span><i class="fa-solid fa-chevron-right c"></i></button>`).join('')}`).join('')}
<div class="df">${prof?`<button class="di out" id="lo2" style="--n:${n}"><i class="fa-solid fa-right-from-bracket"></i><span><b>Keluar</b></span></button>`:''}<small>OUTLINE v1.2</small></div>`}
$('#dp').onclick=async e=>{if(e.target.closest('#dx'))return sideToggle(false);if(e.target.closest('#du')){sideToggle(false);return tab('profil')}const b=e.target.closest('.di');if(!b)return;if(b.id==='lo2'){await sb.auth.signOut();await loadMe();sideToggle(false);renderProfil();return}if(V[b.dataset.v])V[b.dataset.v]()};

/* auth + profil */
async function loadMe(){const{data}=await sb.auth.getSession();me=data.session?data.session.user:null;prof=null;if(me){prof=(await sb.from('profiles').select('*').eq('id',me.id).single()).data}
$('#hb').innerHTML=prof?`${esc(dn(prof))}`:'Masuk';buildSide();checkMaint();ping();loadGroups()}
async function renderProfil(){const t=$('#profil');
if(!me){t.innerHTML=`<div class="card"><h3>Masuk atau Daftar</h3><input id="ad" placeholder="Nama tampilan (buat daftar)" maxlength="24"><input id="au" placeholder="username (huruf kecil, angka, _)" maxlength="16"><input id="ap" type="password" placeholder="password min 8 karakter"><div class="row"><button class="btn" id="li">Masuk</button><button class="btn o" id="re">Daftar</button></div><small id="am2" style="color:var(--mu)"></small></div>`;
const go=async reg=>{const u=$('#au').value.trim().toLowerCase(),p=$('#ap').value;if(!/^[a-z0-9_]{3,16}$/.test(u))return $('#am2').textContent='Username 3-16 karakter: huruf kecil, angka, _';if(p.length<8)return $('#am2').textContent='Password minimal 8 karakter';if(reg&&$('#ad').value.trim()&&$('#ad').value.trim().length<2)return $('#am2').textContent='Nama tampilan minimal 2 huruf';
$('#am2').textContent='Memproses...';const em=u+'@outline.app';const r=reg?await sb.auth.signUp({email:em,password:p,options:{data:{username:u,display_name:($('#ad').value.trim()||u).slice(0,24)}}}):await sb.auth.signInWithPassword({email:em,password:p});
if(r.error)return $('#am2').textContent=(r.error.message.includes('already')||r.error.message.includes('Database'))?'Username sudah dipakai':r.error.message.includes('Invalid')?'Username atau password salah':r.error.message;
await loadMe();renderProfil();say(reg?'Akun dibuat':'Berhasil masuk')};$('#li').onclick=()=>go(0);$('#re').onclick=()=>go(1);if(FL.register===false)$('#re').style.display='none';return}
if(!prof)return;const days=Math.max(1,Math.ceil((Date.now()-new Date(prof.created_at))/864e5));
const[m,p]=await Promise.all([sb.from('messages').select('*',{count:'exact',head:true}).eq('user_id',me.id),sb.from('posts').select('*',{count:'exact',head:true}).eq('user_id',me.id)]);
t.innerHTML=`<div class="card" style="text-align:center"><div class="av big">${esc((dn(prof)||'?')[0].toUpperCase())}</div><h2 style="font-size:26px">${esc(dn(prof))}${bdg(prof.role)}</h2><p style="color:var(--mu)">@${esc(prof.username)} &middot; ${esc(prof.role)} &middot; hari ke-${days}</p><input id="dnm" maxlength="24" value="${esc(prof.display_name||'')}" placeholder="Nama tampilan"><textarea id="bio" maxlength="120" rows="2" placeholder="Bio">${esc(prof.bio)}</textarea><button class="btn" id="sv">Simpan</button></div>
<div class="stats"><div class="card"><b>${days}</b>Hari</div><div class="card"><b>${m.count||0}</b>Chat</div><div class="card"><b>${p.count||0}</b>Post</div></div><button class="btn o" id="lo">Keluar</button>`;
$('#sv').onclick=async()=>{const d=$('#dnm').value.trim();await sb.from('profiles').update({bio:$('#bio').value,display_name:d.length>=2?d:prof.display_name}).eq('id',me.id);await loadMe();say('Tersimpan')};
$('#lo').onclick=async()=>{await sb.auth.signOut();await loadMe();renderProfil()}}

/* chat */
let room=null,groups=[],rp=null,rec=null;const MSG={},seen=JSON.parse(localStorage.getItem('seen1')||'[]');
const SEL='*,profiles(username,display_name,role)';
const STK=[['gg','GG','fa-gamepad'],['mantap','MANTAP','fa-thumbs-up'],['siap','SIAP','fa-anchor'],['wkwk','WKWK','fa-face-laugh'],['semangat','SEMANGAT','fa-fire'],['oke','OKE','fa-circle-check'],['makasih','MAKASIH','fa-heart'],['mabar','MABAR','fa-people-group'],['keren','KEREN','fa-crown'],['awas','AWAS','fa-skull-crossbones'],['sedih','SEDIH','fa-face-sad-tear'],['bye','BYE','fa-hand']];
const stkEl=k=>{const s=STK.find(x=>x[0]===k)||STK[0];return `<div class="stk"><i class="fa-solid ${s[2]}"></i><span>${s[1]}</span></div>`};
const KL={image:'Foto',video:'Video',audio:'VN',sticker:'Stiker'};
const msgEl=m=>{MSG[m.id]=m;const mine=me&&m.user_id===me.id,can=me&&(mine||(prof&&ADM.includes(prof.role)));let c='';
if(m.kind==='sticker')c=stkEl(m.body);
else if(m.once)c=mine?`<small>${KL[m.kind]} 1x lihat terkirim</small>`:(seen.includes(m.id)?'<small>Sudah dibuka</small>':`<button class="btn o" data-o="${m.id}" data-k="${m.kind}" style="margin-top:4px">Buka ${KL[m.kind]} (1x lihat)</button>`);
else if(m.kind==='image')c=`<img src="${esc(m.media_url)}" class="mi" data-z="${esc(m.media_url)}" loading="lazy" alt="">`;
else if(m.kind==='video')c=`<video src="${esc(m.media_url)}" controls preload="metadata" class="mi"></video>`;
else if(m.kind==='audio')c=`<audio src="${esc(m.media_url)}" controls preload="metadata" style="width:220px;max-width:100%;margin-top:4px"></audio>`;
return `<div class="m ${mine?'me':''}" data-id="${m.id}"><b>${esc(dn(m.profiles))}</b>${bdg(m.profiles&&m.profiles.role)}<small>${tm(m.created_at)}</small>${can?`<i class="fa-solid fa-trash" data-x="${m.id}" style="float:right;opacity:.6;padding:2px 4px"></i>`:''}${m.reply?`<div class="rq">${esc(m.reply.n)}: ${esc(m.reply.t)}</div>`:''}${c}${m.body&&m.kind!=='sticker'?`<div>${esc(m.body)}</div>`:''}</div>`};
function addMsg(m){if($('#cm [data-id="'+m.id+'"]'))return;const c=$('#cm');c.insertAdjacentHTML('beforeend',msgEl(m));c.scrollTop=1e9}
async function loadChat(){let q=sb.from('messages').select(SEL);q=room?q.eq('room_id',room):q.is('room_id',null);const{data}=await q.order('id',{ascending:false}).limit(50);$('#cm').innerHTML=(data||[]).reverse().map(msgEl).join('');$('#cm').scrollTop=1e9}
async function loadGroups(){groups=me?((await sb.from('group_members').select('groups(id,name,owner)').eq('user_id',me.id)).data||[]).map(x=>x.groups).filter(Boolean):[];if(room&&!groups.find(g=>g.id===room))room=null;renderRooms()}
function renderRooms(){$('#rooms').innerHTML=`<button class="btn ${room===null?'':'o'}" data-r="">Publik</button>`+groups.map(g=>`<button class="btn ${room===g.id?'':'o'}" data-r="${g.id}">${esc(g.name)}</button>`).join('')+`<button class="btn o" data-r="new">+ Grup</button>`+(room?`<button class="btn o" data-r="info"><i class="fa-solid fa-gear"></i></button>`:'')}
$('#rooms').onclick=e=>{const b=e.target.closest('button');if(!b)return;const r=b.dataset.r;if(r==='new')return newGroup();if(r==='info')return groupInfo();room=r?+r:null;renderRooms();loadChat()};
async function sendMsg(o){if(needLogin())return;const row=Object.assign({user_id:me.id,body:'',kind:'text',room_id:room},o);if(rp)row.reply={n:rp.n,t:rp.t};
const{data,error}=await sb.from('messages').insert(row).select(SEL).single();if(error)return say('Gagal kirim: '+error.message);rp=null;$('#rp').style.display='none';addMsg(data)}
$('#cs').onclick=()=>{const b=$('#ci').value.trim();if(!b)return;$('#ci').value='';sendMsg({body:b})};
$('#ci').onkeydown=e=>{if(e.key==='Enter')$('#cs').click()};
async function upMedia(f,once){if(f.size>25*1048576)throw new Error('Maksimal 25 MB');const n=me.id+'/'+Date.now()+'-'+f.name.replace(/[^\w.]/g,'_'),bk=once?'once':'files',r=await sb.storage.from(bk).upload(n,f,{contentType:f.type.split(';')[0]});if(r.error)throw r.error;return once?n:sb.storage.from(bk).getPublicUrl(n).data.publicUrl}
function pop(items){const o=$('.pop');if(o)o.remove();const d=document.createElement('div');d.className='pop card';d.innerHTML=items.map((x,i)=>`<button class="btn o" data-i="${i}" style="display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px;padding:8px 2px"><i class="fa-solid ${x[1]}"></i>${x[0]}</button>`).join('');d.onclick=e=>{const b=e.target.closest('button');if(b){d.remove();items[+b.dataset.i][2]()}};document.body.appendChild(d);setTimeout(()=>document.addEventListener('click',function f(e){if(!d.contains(e.target)){d.remove();document.removeEventListener('click',f)}}),0)}
let fm=null;const pick=(kind,once)=>{if(needLogin())return;fm={kind,once};$('#fi').accept=kind+'/*';$('#fi').click()};
$('#ca').onclick=()=>pop([['Foto','fa-image',()=>pick('image',0)],['Foto 1x','fa-eye',()=>pick('image',1)],['Video','fa-video',()=>pick('video',0)],['Video 1x','fa-eye-slash',()=>pick('video',1)]]);
$('#ck').onclick=()=>pop(STK.map(s=>[s[1],s[2],()=>sendMsg({kind:'sticker',body:s[0]})]));
$('#fi').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f||!fm)return;const{kind,once}=fm;say('Mengunggah...');try{sendMsg({kind,once:!!once,media_url:await upMedia(f,once)})}catch(x){say('Gagal: '+(x.message||'error'))}};
$('#cr').onclick=async()=>{if(rec){rec.stop();return}if(needLogin())return;if(!navigator.mediaDevices||!window.MediaRecorder)return say('Browser nggak dukung rekam suara');let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){return say('Izin mikrofon ditolak')}
const mt=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t))||'',mr=new MediaRecorder(st,mt?{mimeType:mt}:{}),ch=[],t0=Date.now(),b=$('#cr');let iv;
mr.ondataavailable=e=>e.data.size&&ch.push(e.data);
mr.onstop=async()=>{clearInterval(iv);st.getTracks().forEach(t=>t.stop());rec=null;b.innerHTML='<i class="fa-solid fa-microphone"></i>';b.classList.add('o');if(Date.now()-t0<800)return say('VN terlalu pendek');const type=(mr.mimeType||'audio/webm').split(';')[0],f=new File(ch,'vn.'+(type.includes('mp4')?'m4a':'webm'),{type});try{say('Mengirim VN...');sendMsg({kind:'audio',media_url:await upMedia(f)})}catch(e){say('Gagal: '+(e.message||'error'))}};
mr.start();rec={stop:()=>mr.stop()};b.classList.remove('o');iv=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);b.textContent=s+'s';if(s>=120&&rec)rec.stop()},500)};
function viewer(url,kind,note){const v=document.createElement('div');v.className='vw';v.innerHTML=(kind==='video'?`<video src="${esc(url)}" controls autoplay playsinline></video>`:`<img src="${esc(url)}" alt="">`)+(note?`<small>${note}</small>`:'')+'<button class="btn">Tutup</button>';v.querySelector('button').onclick=()=>v.remove();document.body.appendChild(v)}
async function openOnce(id,kind,btn){btn.disabled=true;try{const tok=(await sb.auth.getSession()).data.session.access_token,r=await fetch('/api/once',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({id})}),j=await r.json();
if(r.ok||r.status===410){seen.push(id);localStorage.setItem('seen1',JSON.stringify(seen.slice(-300)));btn.outerHTML='<small>Sudah dibuka</small>'}else btn.disabled=false;
if(!r.ok)return say(j.error||'Gagal');viewer(j.url,j.kind,'Hanya bisa dilihat sekali')}catch(e){say('Gagal buka');btn.disabled=false}}
$('#cm').onclick=async e=>{const d=e.target.dataset;if(d.x){await sb.from('messages').delete().eq('id',d.x);e.target.closest('.m').remove();return}if(d.o)return openOnce(+d.o,d.k,e.target);if(d.z)return viewer(d.z,'image');if(e.target.closest('video,audio,button'))return;
const el=e.target.closest('.m'),m=el&&MSG[el.dataset.id];if(m){rp={id:m.id,n:dn(m.profiles),t:(m.body||KL[m.kind]||'Pesan').slice(0,60)};$('#rp').style.display='';$('#rp').innerHTML='Membalas '+esc(rp.n)+': '+esc(rp.t)+' <b style="float:right">x</b>'}};
$('#rp').onclick=()=>{rp=null;$('#rp').style.display='none'};
function newGroup(){if(needLogin())return;sheet('Grup baru','<div class="card"><input id="gn" maxlength="30" placeholder="Nama grup"><button class="btn" id="gb">Buat</button></div>',()=>{$('#gb').onclick=async()=>{const n=$('#gn').value.trim();if(n.length<2)return say('Nama minimal 2 huruf');const r=await sb.rpc('create_group',{p_name:n});if(r.error)return say(r.error.message);$('#sheet').classList.remove('on');await loadGroups();room=r.data;renderRooms();loadChat();say('Grup dibuat')}})}
async function groupInfo(){const g=groups.find(x=>x.id===room);if(!g)return;const{data}=await sb.from('group_members').select('user_id,profiles(username,display_name,role)').eq('group_id',room),own=g.owner===me.id,st=prof&&ADM.includes(prof.role),L=data||[];
sheet(esc(g.name),`<div class="card"><h3>Anggota (${L.length})</h3>${L.map(x=>`<p style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span>${esc(dn(x.profiles))}${bdg(x.profiles&&x.profiles.role)}${x.user_id===g.owner?' <small>(pemilik)</small>':''}</span>${own&&x.user_id!==me.id?`<button class="btn o" data-k="${x.user_id}" style="padding:3px 10px">Keluarkan</button>`:''}</p>`).join('')}</div>${own?'<div class="card"><input id="gu" placeholder="Username yang mau ditambah"><button class="btn" id="ga">Tambah</button></div>':''}<div class="row"><button class="btn o" id="gl">Keluar grup</button>${own||st?'<button class="btn o" id="gd">Hapus grup</button>':''}</div>`,()=>{
const done=async m=>{$('#sheet').classList.remove('on');await loadGroups();loadChat();say(m)};
$('#ga')&&($('#ga').onclick=async()=>{const r=await sb.rpc('add_member',{p_group:room,p_username:$('#gu').value});say(r.error?r.error.message:'Anggota ditambah');if(!r.error)groupInfo()});
$('#sheet').onclick=async e=>{const k=e.target.dataset.k;if(k){await sb.from('group_members').delete().eq('group_id',room).eq('user_id',k);groupInfo()}};
$('#gl').onclick=async()=>{if(!confirm('Keluar dari grup ini?'))return;await sb.from('group_members').delete().eq('group_id',room).eq('user_id',me.id);room=null;done('Kamu keluar grup')};
$('#gd')&&($('#gd').onclick=async()=>{if(!confirm('Hapus grup untuk semua anggota?'))return;await sb.from('groups').delete().eq('id',room);room=null;done('Grup dihapus')})})}
sb.channel('m').on('postgres_changes',{event:'INSERT',schema:'public',table:'messages'},async p=>{const r=p.new;if((r.room_id||null)!==(room||null)||$('#cm [data-id="'+r.id+'"]'))return;const{data}=await sb.from('messages').select(SEL).eq('id',r.id).single();if(data)addMsg(data)}).subscribe();

/* voice (WebRTC, sinyal lewat Supabase broadcast) */
$('#cv').onclick=async()=>{if(vc){vc.leave();return}if(needLogin())return;if(!navigator.mediaDevices)return say('Browser nggak dukung mic');
let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){return say('Izin mikrofon ditolak')}
const id=me.id,peers={},ch=sb.channel('voice-'+(room||'pub'));const send=(to,d)=>ch.send({type:'broadcast',event:'sig',payload:Object.assign({from:id,to},d)});
const mk=pid=>{const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});st.getTracks().forEach(t=>pc.addTrack(t,st));pc.onicecandidate=e=>e.candidate&&send(pid,{c:e.candidate});
pc.ontrack=e=>{let a=document.getElementById('a'+pid);if(!a){a=document.createElement('audio');a.id='a'+pid;a.autoplay=true;document.body.appendChild(a)}a.srcObject=e.streams[0]};peers[pid]=pc;return pc};
const offer=async pid=>{const pc=peers[pid]||mk(pid);await pc.setLocalDescription(await pc.createOffer());send(pid,{o:pc.localDescription})};
ch.on('broadcast',{event:'sig'},async({payload:p})=>{if(p.from===id||(p.to&&p.to!=='all'&&p.to!==id))return;
if(p.hi){if(id>p.from)offer(p.from);else if(p.hi===1)send(p.from,{hi:2});return}
if(p.bye){if(peers[p.from]){peers[p.from].close();delete peers[p.from];const a=document.getElementById('a'+p.from);a&&a.remove()}return}
let pc=peers[p.from];try{if(p.o){pc=pc||mk(p.from);await pc.setRemoteDescription(p.o);await pc.setLocalDescription(await pc.createAnswer());send(p.from,{a:pc.localDescription})}else if(p.a&&pc)await pc.setRemoteDescription(p.a);else if(p.c&&pc&&pc.remoteDescription)await pc.addIceCandidate(p.c)}catch(e){}});
ch.subscribe(s=>{if(s==='SUBSCRIBED')send('all',{hi:1})});
vc={leave(){send('all',{bye:1});Object.values(peers).forEach(p=>p.close());st.getTracks().forEach(t=>t.stop());$$('audio[id^=a]').forEach(a=>a.remove());sb.removeChannel(ch);vc=null;$('#cv').classList.add('o');say('Keluar dari voice')}};$('#cv').classList.remove('o');say('Masuk voice chat')};

/* social */
async function loadPosts(){const{data}=await sb.from('posts').select('*,profiles(username,display_name,role)').order('id',{ascending:false}).limit(40);
$('#pl').innerHTML=(data||[]).map(p=>`<div class="card post"><b>${esc(dn(p.profiles))}</b>${bdg(p.profiles&&p.profiles.role)}<small style="color:var(--mu)"> ${new Date(p.created_at).toLocaleDateString()}</small><p>${esc(p.body)}</p>${p.img?`<img src="${esc(p.img)}" loading="lazy" alt="">`:''}${me&&(p.user_id===me.id||(prof&&ADM.includes(prof.role)))?`<button class="btn o" data-d="${p.id}" style="margin-top:6px">Hapus</button>`:''}</div>`).join('')||'<div class="card">Belum ada post.</div>'}
$('#pl').onclick=async e=>{const d=e.target.dataset.d;if(d){await sb.from('posts').delete().eq('id',d);loadPosts()}};
async function upload(f){const n=me.id+'/'+Date.now()+'-'+f.name.replace(/[^\w.]/g,'_');const r=await sb.storage.from('files').upload(n,f);if(r.error)throw r.error;return sb.storage.from('files').getPublicUrl(n).data.publicUrl}
$('#pp').onclick=async()=>{if(needLogin())return;const b=$('#pt').value.trim(),f=$('#pf').files[0];if(!b&&!f)return;$('#pp').disabled=true;try{const img=f?await upload(f):null;const r=await sb.from('posts').insert({user_id:me.id,body:b,img});if(r.error)throw r.error;$('#pt').value='';$('#pf').value='';loadPosts()}catch(e){say('Gagal: '+(e.message||'error'))}$('#pp').disabled=false};
sb.channel('p').on('postgres_changes',{event:'INSERT',schema:'public',table:'posts'},()=>{if($('#social').classList.contains('on'))loadPosts()}).subscribe();

/* AI */
const AIS=['Jelasin cara kerja async/await','Bikin fungsi debounce di JS','Ide nama tim gaming','Cara beresin error CORS'];
function md(t){return String(t).split('```').map((p,i)=>i%2?`<pre><code>${esc(p.replace(/^\w*\n/,''))}</code></pre>`:esc(p).replace(/`([^`\n]+)`/g,'<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')).join('')}
function aiEmpty(){$('#am').innerHTML=`<div class="aie"><i class="fa-solid fa-wand-magic-sparkles"></i><h2>Mau nanya apa hari ini?</h2><div class="chips">${AIS.map(s=>`<button class="chip" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>`}
function aiAdd(r,t){const e=$('#am .aie');if(e)e.remove();$('#am').insertAdjacentHTML('beforeend',`<div class="ab ${r==='user'?'u':'a'}">${r==='user'?esc(t):md(t)}</div>`);$('#am').scrollTop=1e9}
$('#am').onclick=e=>{const q=e.target.dataset.q;if(q){$('#ai_i').value=q;$('#as').click()}};
$('#as').onclick=async()=>{if(needLogin())return;const q=$('#ai_i').value.trim();if(!q)return;$('#ai_i').value='';ai.push({role:'user',content:q});aiAdd('user',q);
$('#am').insertAdjacentHTML('beforeend','<div class="ab a" id="ty"><span class="dots"><i></i><i></i><i></i></span></div>');$('#am').scrollTop=1e9;
try{const tok=(await sb.auth.getSession()).data.session.access_token,r=await fetch('/api/ai',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({messages:ai})}),j=await r.json();$('#ty')&&$('#ty').remove();if(!r.ok)throw new Error(j.error||'Gagal');ai.push({role:'assistant',content:j.text});aiAdd('a',j.text)}catch(e){$('#ty')&&$('#ty').remove();aiAdd('a','Error: '+e.message)}};
$('#ai_i').onkeydown=e=>{if(e.key==='Enter')$('#as').click()};
aiEmpty();

/* sidebar views */
function shares(kind){return async()=>{const{data}=await sb.from('shares').select('*,profiles(username)').eq('kind',kind).order('id',{ascending:false}).limit(40);return(data||[]).map(s=>`<div class="card"><b>${esc(s.title)}</b><small style="color:var(--mu)"> oleh ${esc(dn(s.profiles))}</small>${s.body?`<pre style="white-space:pre-wrap;margin-top:6px;font-family:inherit">${esc(s.body)}</pre>`:''}${s.url?`<p><a href="${esc(s.url)}" target="_blank" rel="noopener">Download</a></p>`:''}</div>`).join('')||'<div class="card">Masih kosong.</div>'}}
const V={
tools(){sheet('Tools',`<div class="card"><h3>Downloader</h3><select id="ds"><option value="tiktok">TikTok</option><option value="instagram">Instagram</option><option value="youtube">YouTube</option><option value="pinterest">Pinterest</option><option value="aio">Semua (AIO)</option></select><input id="du" placeholder="Tempel link di sini"><button class="btn" id="dg">Ambil</button><div id="do" style="margin-top:10px"></div></div>`,()=>{$('#dg').onclick=async()=>{const o=$('#do');o.textContent='Mengambil...';try{const r=await fetch('/api/dl?site='+$('#ds').value+'&url='+encodeURIComponent($('#du').value.trim()));const j=await r.json();if(!r.ok)throw new Error(j.error||'Gagal');const u=[...new Set((JSON.stringify(j).match(/https?:[^"\\]+/g)||[]))];o.innerHTML=u.length?u.map((x,i)=>`<p><a href="${esc(x)}" target="_blank" rel="noopener">Link ${i+1}</a></p>`).join(''):'Nggak ada link media ditemukan'}catch(e){o.textContent='Gagal: '+e.message}}})},
apk(){share('apk','Share APK/File',true)},prompt(){share('prompt','Share Prompt',false)},
saran(){sheet('Saran / Bug',`<div class="card"><textarea id="sg" rows="4" maxlength="500" placeholder="Tulis saran atau bug..."></textarea><button class="btn" id="sgb">Kirim</button></div>`,()=>{$('#sgb').onclick=async()=>{const b=$('#sg').value.trim();if(!b)return;const r=await sb.from('suggestions').insert({user_id:me?me.id:null,body:b});say(r.error?'Gagal kirim':'Terkirim ke admin');if(!r.error)$('#sheet').classList.remove('on')}})},
donasi(){sheet('Donasi','<div class="card">Dukung OUTLINE biar terus update. Isi info donasi kamu di js/app.js bagian V.donasi.</div>')},
dev(){sheet('Developer','<div class="card">OUTLINE dibuat sama tim developer. Edit teks ini di js/app.js bagian V.dev.</div>')},
async struktur(){const{data}=await sb.from('profiles').select('username,display_name,role').in('role',STAFF);const o={founder:0,developer:1,admin:2,staff:3};sheet('Struktur',(data||[]).sort((a,b)=>o[a.role]-o[b.role]).map(p=>`<div class="card">${esc(dn(p))}${bdg(p.role)} <small style="color:var(--mu)">${p.role}</small></div>`).join('')||'<div class="card">Belum ada.</div>')},
};
V.admin=()=>adminPanel();
function share(kind,title,file){sheet(title,`<div class="card"><input id="st" placeholder="Judul" maxlength="80">${file?'<input type="file" id="sf">':'<textarea id="sb2" rows="4" placeholder="Isi prompt"></textarea>'}<button class="btn" id="ssb">Bagikan</button></div><div id="sl">Memuat...</div>`,async()=>{
$('#sl').innerHTML=await shares(kind)();$('#ssb').onclick=async()=>{if(needLogin())return;const t=$('#st').value.trim();if(!t)return say('Isi judul dulu');try{let url=null,body=null;if(file){const f=$('#sf').files[0];if(!f)return say('Pilih file dulu');url=await upload(f)}else body=$('#sb2').value.trim();const r=await sb.from('shares').insert({user_id:me.id,kind,title:t,url,body});if(r.error)throw r.error;say('Terbagikan');share(kind,title,file)}catch(e){say('Gagal: '+(e.message||'error'))}}})}

/* maintenance */
function showMaint(m,prev){$('#mm').textContent=m;$('#mx').style.display=prev?'':'none';$('#maint').classList.add('on')}
$('#mx').onclick=()=>$('#maint').classList.remove('on');
async function checkMaint(){const s=(await sb.from('settings').select('*').eq('id',1).single()).data;if(!s)return;applySettings(s);
if(prof&&prof.banned){$('#mt').textContent='Akun lu dibanned';$('#mm').innerHTML=esc(prof.ban_reason||'Hubungi admin.')+'<br><br><button class="btn" id="bx">Keluar akun</button>';$('#mx').style.display='none';$('#maint').classList.add('on');$('#bx').onclick=async()=>{await sb.auth.signOut();location.reload()};return}
$('#mt').textContent='Lagi maintenance';const staff=prof&&STAFF.includes(prof.role);if(s.maintenance&&!staff)showMaint(s.message);else if($('#mx').style.display==='none')$('#maint').classList.remove('on')}
setInterval(()=>{if(!document.hidden)checkMaint()},20000);

const PRE=['#e9b54f','#c77dff','#ff4d6d','#00ff6a','#ffd21a','#ff7a1a','#ff4fc8'];
function theme(h){if(!/^#[0-9a-f]{6}$/i.test(h||''))return;const n=parseInt(h.slice(1),16),c=[n>>16&255,n>>8&255,n&255],mx=(t,k)=>'#'+c.map(v=>Math.round(v+(t-v)*k).toString(16).padStart(2,'0')).join(''),r=document.documentElement.style;r.setProperty('--g',h);r.setProperty('--g2',mx(255,.4));r.setProperty('--g3',mx(0,.35));r.setProperty('--bd','rgba('+c+',.32)')}
function applySettings(s){theme(s.accent);const nm=s.site_name||'OUTLINE';document.title=nm;$('#logo span').textContent=nm;FL=prof&&ADM.includes(prof.role)?{}:(s.flags||{});
$$('#nav button').forEach(b=>b.style.display=FL[b.dataset.t]===false?'none':'');navInd();$('#cv').style.display=FL.voice===false?'none':'';const cur=$('.tab.on');if(cur&&FL[cur.id]===false)tab('home');
const an=$('#ann');if(an){an.style.display=s.announce?'':'none';an.textContent=s.announce||''}buildSide()}

const vid=(()=>{let v=localStorage.getItem('vid');if(!v){v=(crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2)+Date.now());localStorage.setItem('vid',v)}return v})();
async function ping(){if(document.hidden)return;try{const u=navigator.userAgentData;let h={};try{h=u&&u.getHighEntropyValues?await u.getHighEntropyValues(['model','platformVersion']):{}}catch(e){}
await sb.rpc('ping',{p_uid:vid,p_dev:{model:h.model||(navigator.userAgent.match(/;\s*([^;)]+?)\s+Build/)||[])[1]||'-',android:h.platformVersion||'-',platform:u?u.platform:navigator.platform,cores:navigator.hardwareConcurrency||0,ram:(navigator.deviceMemory||0)+' GB',layar:screen.width+'x'+screen.height,bahasa:navigator.language,zona:Intl.DateTimeFormat().resolvedOptions().timeZone}})}catch(e){}}
setInterval(ping,60000);
/* ADMIN */
function adminPanel(){sheet('Admin','<div class="row" id="at"></div><div id="ab"></div>',()=>{const T={dash:['Dashboard',aDash],users:['User',aUsers],site:['Situs',aSite],inbox:['Saran',aInbox],groups:['Grup',aGroups]};
$('#at').innerHTML=Object.keys(T).map(k=>`<button data-k="${k}" class="btn o" style="flex:1;padding:8px 2px">${T[k][0]}</button>`).join('');
const go=k=>{$$('#at button').forEach(b=>b.className=b.dataset.k===k?'btn':'btn o');T[k][1]($('#ab'))};$('#at').onclick=e=>{if(e.target.dataset.k)go(e.target.dataset.k)};go('dash')})}
async function aDash(el){el.innerHTML='Memuat...';let tk;const run=async()=>{if(!document.body.contains(el)||!$('#sheet').classList.contains('on')||!$('#ab')||$('#ab')!==el)return clearInterval(tk);
const{data:d,error}=await sb.rpc('admin_stats');if(error)return el.textContent='Gagal: '+error.message+' (sudah jalanin schema_v2.sql?)';const mx=Math.max(1,...d.days.map(x=>x.n)),st=(l)=>`<div class="stats">${l.map(x=>`<div class="card"><b>${x[1]}</b>${x[0]}</div>`).join('')}</div>`;
el.innerHTML=st([['Total akun',d.accounts],['Online (semua)',d.online_now],['Pengunjung hari ini',d.today]])+st([['Akun online',d.acc_online],['Akun offline',d.accounts-d.acc_online],['Banned',d.banned]])+st([['Chat hari ini',d.msg_today],['Total post',d.posts],['Staff+',Object.keys(d.roles).filter(r=>r!=='user').reduce((s,r)=>s+d.roles[r],0)]])+
`<div class="card"><h3>Pengunjung 7 hari</h3><div style="display:flex;gap:6px;align-items:flex-end;height:120px">${d.days.map(x=>`<div style="flex:1;text-align:center"><div style="height:${Math.round(x.n/mx*80)+4}px;background:linear-gradient(var(--g2),var(--g3));border-radius:5px 5px 0 0;transition:height .6s"></div><small>${x.n}</small><br><small style="color:var(--mu)">${x.day.slice(8)}</small></div>`).join('')}</div></div><div class="card"><h3>Role</h3>${Object.keys(d.roles).map(r=>`<p>${r}${bdg(r)}: ${d.roles[r]}</p>`).join('')}</div><small style="color:var(--mu)">Auto refresh 15 detik. Online = aktif 2 menit terakhir.</small>`};
tk=setInterval(run,15000);run()}
async function aUsers(el){el.innerHTML='<input id="uq" placeholder="Cari username / nama"><div id="ul"></div>';const my=prof.role,mp=prof.is_primary,opts=my==='founder'?['user','staff','admin','developer','founder']:my==='developer'?['user','staff','admin']:['user','staff'];
const load=async()=>{const{data,error}=await sb.rpc('admin_users',{q:$('#uq').value.trim()});if(error)return $('#ul').textContent=error.message;
$('#ul').innerHTML=data.map(u=>{const on=u.last_seen&&Date.now()-new Date(u.last_seen)<12e4,can=!u.is_primary&&u.id!==me.id&&(my==='founder'?(u.role!=='founder'||mp):my==='developer'?!['founder','developer'].includes(u.role):['user','staff'].includes(u.role)),d=u.dev||{};
return `<div class="card"><b>${esc(u.display_name||u.username)}</b>${bdg(u.role)} <small style="color:var(--mu)">@${esc(u.username)}${u.is_primary?' &middot; founder utama':''}</small> <span style="color:${on?'#4ade80':'#6b7280'}">&bull; ${on?'online':'offline'}</span>${u.banned?`<div style="color:#ff6b6b">Banned: ${esc(u.ban_reason||'-')}</div>`:''}<details><summary>Info perangkat</summary><div style="font-size:12px;color:var(--mu)">${Object.keys(d).map(k=>k+': '+esc(d[k])).join('<br>')||'Belum ada data'}</div></details>${can?`<div class="row" style="margin-top:8px"><select data-r="${u.id}" style="margin:0">${opts.map(o=>`<option ${o===u.role?'selected':''}>${o}</option>`).join('')}</select><button class="btn" data-s="${u.id}">Set</button><button class="btn o" data-b="${u.id}" data-f="${u.banned?0:1}">${u.banned?'Unban':'Ban'}</button></div>`:''}</div>`}).join('')||'Nggak ada'};
let t;$('#uq').oninput=()=>{clearTimeout(t);t=setTimeout(load,350)};
$('#ul').onclick=async e=>{const s=e.target.dataset;let r;if(s.s)r=await sb.rpc('set_role',{p_target:s.s,p_role:$('select[data-r="'+s.s+'"]').value});else if(s.b){let why=null;if(s.f==='1'){why=prompt('Alasan ban?');if(why===null)return}r=await sb.rpc('ban_user',{p_target:s.b,p_flag:s.f==='1',p_reason:why})}else return;say(r.error?r.error.message:'Beres');load()};load()}
async function aSite(el){const s=(await sb.from('settings').select('*').eq('id',1).single()).data||{},fl=s.flags||{},F=[['chat','Chat'],['voice','Voice chat'],['social','Social'],['ai','AI'],['tools','Tools'],['share','Share APK/Prompt'],['register','Pendaftaran akun baru']];
el.innerHTML=`<div class="card"><h3>Tampilan</h3><input id="sn" maxlength="20" value="${esc(s.site_name)}" placeholder="Nama web"><div class="row" style="align-items:center"><input type="color" id="sc" value="${esc(s.accent||'#e9b54f')}" style="width:60px;padding:2px"><div style="display:flex;gap:8px;flex-wrap:wrap">${PRE.map(c=>`<button data-c="${c}" style="background:${c};width:26px;height:26px;border-radius:50%;border:2px solid #fff4"></button>`).join('')}</div></div><textarea id="an" rows="2" maxlength="200" placeholder="Pengumuman di Home (kosong = sembunyi)">${esc(s.announce)}</textarea></div>
<div class="card"><h3>Fitur (admin tetap bisa akses)</h3>${F.map(f=>`<label style="display:flex;justify-content:space-between;padding:6px 0"><span>${f[1]}</span><input type="checkbox" data-f="${f[0]}" ${fl[f[0]]===false?'':'checked'} style="width:auto;margin:0"></label>`).join('')}</div>
<div class="card"><h3>Maintenance</h3><label style="display:flex;justify-content:space-between;padding:6px 0"><span>Aktif</span><input type="checkbox" id="mt1" ${s.maintenance?'checked':''} style="width:auto;margin:0"></label><textarea id="mmsg" rows="2" maxlength="200">${esc(s.message)}</textarea><button class="btn o" id="mprev">Preview popup</button></div><button class="btn" id="ssv" style="width:100%">Simpan semua</button>`;
el.onclick=e=>{const c=e.target.dataset.c;if(c){$('#sc').value=c;theme(c)}};$('#sc').oninput=()=>theme($('#sc').value);
$('#mprev').onclick=()=>{$('#mt').textContent='Lagi maintenance';showMaint($('#mmsg').value,true)};
$('#ssv').onclick=async()=>{const f={};$$('#ab [data-f]').forEach(c=>f[c.dataset.f]=c.checked);const r=await sb.from('settings').update({site_name:$('#sn').value.trim()||'OUTLINE',accent:$('#sc').value,announce:$('#an').value.trim(),flags:f,maintenance:$('#mt1').checked,message:$('#mmsg').value}).eq('id',1);say(r.error?r.error.message:'Tersimpan, langsung aktif');checkMaint()}}
async function aGroups(el){const{data,error}=await sb.from('groups').select('id,name,created_at,profiles(username,display_name)').order('id',{ascending:false});el.innerHTML=error?error.message:(data||[]).map(g=>`<div class="card"><b>${esc(g.name)}</b> <small style="color:var(--mu)">oleh ${esc(dn(g.profiles))}</small><button class="btn o" data-g="${g.id}" style="float:right;padding:4px 10px">Hapus</button></div>`).join('')||'Belum ada grup';el.onclick=async e=>{const g=e.target.dataset.g;if(g&&confirm('Hapus grup ini?')){const r=await sb.from('groups').delete().eq('id',g);say(r.error?r.error.message:'Grup dihapus');aGroups(el)}}}
async function aInbox(el){const{data,error}=await sb.from('suggestions').select('*').order('id',{ascending:false}).limit(50);el.innerHTML=error?error.message:(data||[]).map(x=>`<div class="card"><p>${esc(x.body)}</p><small style="color:var(--mu)">${new Date(x.created_at).toLocaleString()}</small><button class="btn o" data-d="${x.id}" style="float:right;padding:4px 10px">Hapus</button></div>`).join('')||'Kosong';el.onclick=async e=>{const d=e.target.dataset.d;if(d){await sb.from('suggestions').delete().eq('id',d);aInbox(el)}}}
sb.auth.onAuthStateChange(()=>{});
loadMe();stats();homeFeed();
