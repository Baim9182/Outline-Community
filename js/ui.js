/* OUTLINE UI: laut hidup, loading, ripple. Berdiri sendiri (tidak butuh Supabase). */
(function(){
'use strict';
const $=id=>document.getElementById(id),rnd=Math.random;
const c=$('sea'),x=c.getContext('2d');
let W=0,H=0,D=1,hz=0,stars=[],pts=[],shoot=null,nextShoot=5,lite=false,lastT=0,slow=0;
function mkp(init){return{x:rnd()*W,y:init?hz+rnd()*(H-hz):H+8,s:rnd()*2+.6,v:rnd()*.4+.15,p:rnd()*6.28}}
function rs(){D=lite?1:Math.min(window.devicePixelRatio||1,1.25);W=c.width=Math.round(innerWidth*D);H=c.height=Math.round(innerHeight*D);hz=H*.58;
stars=[];for(let i=0;i<Math.min(140,Math.round(innerWidth/3));i++)stars.push([rnd()*W,rnd()*hz*.92,rnd()*1.4+.4,rnd()*6.28]);
pts=[];for(let i=0;i<34;i++)pts.push(mkp(true))}
addEventListener('resize',rs);rs();
function phase(){const d=new Date(),h=d.getHours()+d.getMinutes()/60;if(h>=5&&h<7)return'dawn';if(h>=7&&h<16.5)return'day';if(h>=16.5&&h<18.5)return'dusk';return'night'}
const PAL={night:{sky:['#030818','#0a2347','#1b5878'],sea:['#0d4a63','#021525'],w:['34,122,140','14,88,112','8,60,88','5,42,66']},
day:{sky:['#2a78cc','#63b3ee','#f3dcb0'],sea:['#1fa3c4','#075a7c'],w:['60,190,210','30,150,190','20,120,170','12,90,140']},
dawn:{sky:['#2a2a5a','#d4748a','#ffd2a0'],sea:['#4a7a9a','#0a2a44'],w:['120,170,200','70,130,170','40,100,150','22,70,110']},
dusk:{sky:['#2a1450','#b8406a','#ffb066'],sea:['#6b3a5a','#1a0f2a'],w:['150,100,130','100,70,110','60,50,95','34,30,70']}};
const WV=[{o:-6,a:7,f:.0105,s:.9,al:.55},{o:6,a:9,f:.0082,s:-.7,al:.75},{o:22,a:10,f:.0125,s:1.1,al:.88},{o:44,a:12,f:.0068,s:-.55,al:1}];
const wy=(i,X,t)=>{const w=WV[i];return(w.o+Math.sin(X/D*w.f+t*w.s)*w.a+Math.sin(X/D*w.f*2.3+t*w.s*1.7+i)*w.a*.35)*D};
function layer(i,t,P,stroke){const w=WV[i];x.beginPath();x.moveTo(0,H);for(let X=0;X<=W+10*D;X+=10*D)x.lineTo(X,hz+wy(i,X,t));x.lineTo(W,H);x.closePath();x.fillStyle='rgba('+P.w[i]+','+w.al+')';x.fill();
if(stroke){x.beginPath();for(let X=0;X<=W+10*D;X+=10*D){const Y=hz+wy(i,X,t);X?x.lineTo(X,Y):x.moveTo(X,Y)}x.strokeStyle='rgba(200,245,240,.22)';x.lineWidth=D;x.stroke()}}
function ship(px,py,sc,t,tilt,al){x.save();x.translate(px,py);x.rotate(tilt);x.scale(sc,sc);x.globalAlpha=al;
x.strokeStyle='rgba(225,205,165,.35)';x.lineWidth=.6;x.beginPath();x.moveTo(0,-104);x.lineTo(-58,-4);x.moveTo(0,-104);x.lineTo(62,-6);x.moveTo(36,-84);x.lineTo(62,-6);x.stroke();
x.fillStyle='#2a170a';x.fillRect(-2,-104,4,104);x.fillRect(34,-84,3,84);x.fillRect(-40,-72,3,72);
const w=Math.sin(t*1.7)*3;
const sail=(sx,y0,y1,wd)=>{const g=x.createLinearGradient(sx,0,sx+wd,0);g.addColorStop(0,'#cdbd96');g.addColorStop(1,'#fff6df');x.fillStyle=g;x.beginPath();x.moveTo(sx,y0);x.quadraticCurveTo(sx+wd+w,(y0+y1)/2,sx,y1);x.closePath();x.fill()};
sail(2,-100,-52,36);sail(2,-48,-8,30);sail(37,-80,-40,26);sail(37,-36,-8,22);sail(-37,-68,-32,24);sail(-37,-28,-6,20);
x.fillStyle='#0c0c14';x.beginPath();x.moveTo(2,-108);x.quadraticCurveTo(14+w,-112,26+w*1.5,-106);x.quadraticCurveTo(14+w,-102,2,-100);x.closePath();x.fill();
const hg=x.createLinearGradient(0,-4,0,28);hg.addColorStop(0,'#6a4426');hg.addColorStop(1,'#26150a');x.fillStyle=hg;
x.beginPath();x.moveTo(-62,-2);x.lineTo(64,-2);x.quadraticCurveTo(54,26,28,28);x.lineTo(-32,28);x.quadraticCurveTo(-56,24,-62,-2);x.closePath();x.fill();
x.fillStyle='#e9b54f';x.fillRect(-62,-4,126,3);x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=.7;x.beginPath();x.moveTo(-56,8);x.lineTo(58,8);x.moveTo(-48,17);x.lineTo(48,17);x.stroke();
x.fillStyle='#4a2e17';x.fillRect(-62,-20,26,18);x.fillStyle='#ffd27a';[-56,-48,-40].forEach(q=>{x.beginPath();x.arc(q,-12,2,0,7);x.fill()});
x.strokeStyle='#26150a';x.lineWidth=2.4;x.beginPath();x.moveTo(62,-3);x.lineTo(84,-14);x.stroke();
x.globalAlpha=al*(.3+.2*Math.sin(t*2));x.fillStyle='#fff';x.beginPath();x.ellipse(0,24,76,5,0,0,7);x.fill();x.restore()}
function f(ms){requestAnimationFrame(f);if(document.hidden)return;const gap=ms-lastT;if(gap<(lite?46:30))return;const _sh=document.getElementById('sheet');if(_sh&&_sh.classList.contains('on'))return;lastT=ms;if(gap>60&&gap<500)slow++;else slow=Math.max(0,slow-.2);if(!lite&&slow>25){lite=true;document.body.classList.add('lite');rs()}const t=ms/1000,ph=phase(),P=PAL[ph],night=ph==='night';
const sg=x.createLinearGradient(0,0,0,hz);sg.addColorStop(0,P.sky[0]);sg.addColorStop(.6,P.sky[1]);sg.addColorStop(1,P.sky[2]);x.fillStyle=sg;x.fillRect(0,0,W,hz+2);
if(night){for(const s of stars){x.globalAlpha=.35+.65*Math.abs(Math.sin(t*1.3+s[3]));x.fillStyle='#fff';x.fillRect(s[0],s[1],s[2]*D,s[2]*D)}x.globalAlpha=1;
const mr=Math.max(18,Math.min(30,innerWidth/14))*D,mx=W*.78,my=H*.13,g=x.createRadialGradient(mx,my,mr*.5,mx,my,mr*4);g.addColorStop(0,'rgba(255,236,170,.35)');g.addColorStop(1,'rgba(255,236,170,0)');x.fillStyle=g;x.fillRect(mx-mr*4,my-mr*4,mr*8,mr*8);x.fillStyle='#f4e7b8';x.beginPath();x.arc(mx,my,mr,0,7);x.fill();
if(t>nextShoot&&!shoot){shoot={x:rnd()*W*.6+W*.1,y:rnd()*hz*.25,t:t};nextShoot=t+7+rnd()*6}
if(shoot){const q=(t-shoot.t)/1.2;if(q>1)shoot=null;else{const X=shoot.x+q*W*.35,Y=shoot.y+q*H*.16;x.strokeStyle='rgba(255,255,255,'+(1-q)+')';x.lineWidth=1.6*D;x.beginPath();x.moveTo(X,Y);x.lineTo(X-60*D,Y-26*D);x.stroke()}}}
else{const sx=ph==='day'?W*.25:ph==='dawn'?W*.2:W*.75,sy=ph==='day'?H*.15:hz*.78,sr=Math.max(20,Math.min(34,innerWidth/12))*D,g=x.createRadialGradient(sx,sy,sr*.4,sx,sy,sr*5);g.addColorStop(0,'rgba(255,225,140,.55)');g.addColorStop(1,'rgba(255,200,110,0)');x.fillStyle=g;x.fillRect(sx-sr*5,sy-sr*5,sr*10,sr*10);x.fillStyle='#fff3b0';x.beginPath();x.arc(sx,sy,sr,0,7);x.fill()}
for(let i=0;i<4;i++){const cx=((t*(5+i*3)+i*260)%(innerWidth+420)-210)*D,cy=H*(.08+i*.075);x.fillStyle=night?'rgba(150,180,215,.10)':'rgba(255,255,255,.5)';
for(const[a,b,r]of[[0,0,46],[34,-6,34],[-32,4,30]]){x.beginPath();x.ellipse(cx+a*D,cy+b*D,r*D,r*.34*D,0,0,7);x.fill()}}
if(!night){x.strokeStyle='rgba(30,40,60,.65)';x.lineWidth=1.6*D;x.lineCap='round';for(let i=0;i<2;i++){const gx=((t*(22+i*9)+i*240)%(innerWidth+120)-60)*D,gy=H*(.2+i*.06)+Math.sin(t*.8+i)*8*D,fl=Math.sin(t*7+i*2),s=9*D;x.beginPath();x.moveTo(gx-s,gy);x.quadraticCurveTo(gx-s/2,gy-s*.6*fl,gx,gy);x.quadraticCurveTo(gx+s/2,gy-s*.6*fl,gx+s,gy);x.stroke()}}
const ix=W*.1;x.fillStyle=night?'rgba(3,12,24,.9)':'rgba(24,52,64,.65)';x.beginPath();x.moveTo(ix-70*D,hz+2);x.quadraticCurveTo(ix-40*D,hz-24*D,ix-8*D,hz-20*D);x.quadraticCurveTo(ix+20*D,hz-34*D,ix+70*D,hz+2);x.closePath();x.fill();x.fillRect(ix+8*D,hz-58*D,8*D,40*D);
if(night&&Math.sin(t*2.2)>0){const g=x.createRadialGradient(ix+12*D,hz-60*D,0,ix+12*D,hz-60*D,26*D);g.addColorStop(0,'rgba(255,233,168,.95)');g.addColorStop(1,'rgba(255,233,168,0)');x.fillStyle=g;x.fillRect(ix-20*D,hz-92*D,64*D,64*D)}
const bg=x.createLinearGradient(0,hz-40*D,0,hz+30*D);bg.addColorStop(0,'rgba(190,220,230,0)');bg.addColorStop(.5,'rgba(190,220,230,.14)');bg.addColorStop(1,'rgba(190,220,230,0)');x.fillStyle=bg;x.fillRect(0,hz-40*D,W,70*D);
const wg=x.createLinearGradient(0,hz,0,H);wg.addColorStop(0,P.sea[0]);wg.addColorStop(1,P.sea[1]);x.fillStyle=wg;x.fillRect(0,hz,W,H-hz);
const bx=((t*7+300)%(innerWidth+300)-150)*D;ship(bx,hz-2*D+wy(0,bx,t)*.5,.34*D,t+2,0,.75);
layer(0,t,P,true);
const sc=Math.min(H*.17,W*.34)/108,sx2=((t*16)%(innerWidth+360)-180)*D,sy=hz+wy(1,sx2,t)-4*sc,tilt=Math.atan2(wy(1,sx2+30*D,t)-wy(1,sx2-30*D,t),60*D)*.8;
ship(sx2,sy,sc,t,tilt,1);
layer(1,t,P,true);layer(2,t,P,true);layer(3,t,P,false);
if(night){const mx=W*.78;for(let i=0;i<15;i++){const y=hz+i*(H-hz)/20,wd=(40-i*1.8)*D,al=.34*(1-i/15);x.fillStyle='rgba(255,236,170,'+al+')';x.fillRect(mx-wd/2+Math.sin(t*2+i)*8*D,y,wd,2*D)}}
if(!lite)for(const p of pts){p.y-=p.v*D;p.x+=Math.sin(t+p.p)*.15*D;if(p.y<hz)Object.assign(p,mkp(false));x.globalAlpha=Math.max(0,.25+.5*Math.sin(t*2+p.p));x.fillStyle='#9fe9df';x.beginPath();x.arc(p.x,p.y,p.s*D*.8,0,7);x.fill()}
x.globalAlpha=1;if(!night){x.fillStyle='rgba(2,12,28,.32)';x.fillRect(0,0,W,H)}}
requestAnimationFrame(f);

/* loading */
const gate=$('gate');
if(gate){const gt=gate.querySelector('.gt');gt.innerHTML='OUTLINE'.split('').map((ch,i)=>'<span style="--i:'+i+'">'+ch+'</span>').join('');
const bar=$('gb'),pc=$('gp'),st=$('gs'),M=[[0,'MENGANGKAT JANGKAR'],[25,'MENGISI MERIAM'],[50,'MENGATUR LAYAR'],[75,'MENCARI PULAU HARTA'],[95,'SIAP BERLAYAR']];
let done=false,lt=0,lm='';const t0=performance.now(),DUR=3800;
const end=()=>{if(done)return;done=true;gate.classList.add('out');document.body.classList.add('ready');setTimeout(()=>gate.remove(),1500)};
const tick=n=>{if(done)return;const p=Math.min(1,(n-t0)/DUR),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,q=Math.round(e*100);bar.style.transform='scaleX('+e+')';pc.textContent=q+'%';let m=M[0][1];for(const k of M)if(q>=k[0])m=k[1];if(m!==lm){lm=m;st.textContent=m}if(p<1)requestAnimationFrame(tick);else setTimeout(end,350)};
requestAnimationFrame(tick);
gate.addEventListener('dblclick',end);gate.addEventListener('touchend',()=>{const n=Date.now();if(n-lt<350)end();lt=n});
setTimeout(end,9000)}else document.body.classList.add('ready');

/* ripple */
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.btn,.di,.fc,.chip,#nav button,.ib,.pill');if(!b)return;const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*2,d=document.createElement('span');d.className='rp';d.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';b.appendChild(d);setTimeout(()=>d.remove(),650)},{passive:true});
})();
