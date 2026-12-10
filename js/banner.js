/* Banner WELCOME 2D animasi (badai, kapal, petir, ombak, emblem sirkuit). Berdiri sendiri. */
(function(){
const cv=document.getElementById('bnr');if(!cv)return;const x=cv.getContext('2d');
const LW=800,LH=264,rnd=Math.random;let k=1,vis=true,last=0,bolt=null,nextBolt=2,spray=[];
function rs(){const D=Math.min(window.devicePixelRatio||1,1.5),w=cv.clientWidth||340;cv.width=Math.round(w*D);cv.height=Math.round(w*D*LH/LW);k=cv.width/LW}
if(window.ResizeObserver)new ResizeObserver(rs).observe(cv);rs();
if(window.IntersectionObserver)new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(cv);
const GOLD='#d9b45c',CREAM='#efe6c8',INK='#0c1a24';
function anchor(cx,cy,s,t){x.save();x.translate(cx,cy);x.rotate(Math.sin(t*1.4)*.08);x.scale(s,s);x.strokeStyle=GOLD;x.lineWidth=2.6;x.lineCap='round';x.beginPath();x.arc(0,-9,3,0,7);x.moveTo(0,-6);x.lineTo(0,10);x.moveTo(-5,-2);x.lineTo(5,-2);x.moveTo(-9,4);x.quadraticCurveTo(-8,11,0,11);x.quadraticCurveTo(8,11,9,4);x.stroke();x.restore()}
function corner(t){x.strokeStyle=GOLD;x.lineWidth=3;x.lineCap='round';x.lineJoin='round';x.globalAlpha=.75+.25*Math.sin(t*2);x.beginPath();x.moveTo(8,40);x.lineTo(8,8);x.lineTo(40,8);x.moveTo(16,16);x.lineTo(36,36);x.moveTo(36,36);x.lineTo(36,27);x.moveTo(36,36);x.lineTo(27,36);x.stroke();x.globalAlpha=1}
function ship(px,py,s,t){x.save();x.translate(px,py);x.rotate(Math.sin(t*1.1)*.05);x.scale(s,s);
x.strokeStyle='rgba(239,230,200,.55)';x.lineWidth=.7;x.beginPath();x.moveTo(0,-96);x.lineTo(-56,-2);x.moveTo(0,-96);x.lineTo(58,-4);x.stroke();
x.fillStyle='#1c333d';x.fillRect(-2,-98,4,98);x.fillRect(32,-78,3,78);x.fillRect(-40,-68,3,68);
const w=Math.sin(t*1.8)*3.5,sail=(sx,y0,y1,wd,c)=>{x.fillStyle=c;x.strokeStyle='rgba(239,230,200,.7)';x.lineWidth=.8;x.beginPath();x.moveTo(sx,y0);x.quadraticCurveTo(sx+wd+w,(y0+y1)/2,sx,y1);x.closePath();x.fill();x.stroke()};
sail(2,-94,-50,34,'#6a8c90');sail(2,-46,-8,30,'#5d8085');sail(35,-74,-38,24,'#648a8e');sail(35,-34,-8,20,'#587c82');sail(-37,-64,-30,22,'#5d8085');sail(-37,-26,-6,18,'#4f7378');
x.fillStyle='#10202a';x.beginPath();x.moveTo(2,-102);x.quadraticCurveTo(14+w,-106,24+w*1.4,-100);x.quadraticCurveTo(14+w,-96,2,-94);x.fill();
x.fillStyle='#223c47';x.strokeStyle='rgba(239,230,200,.6)';x.lineWidth=1;x.beginPath();x.moveTo(-60,-2);x.lineTo(62,-2);x.quadraticCurveTo(52,24,26,26);x.lineTo(-30,26);x.quadraticCurveTo(-54,22,-60,-2);x.closePath();x.fill();x.stroke();
x.fillStyle='#d9b45c';x.beginPath();x.moveTo(60,-6);x.lineTo(76,-16);x.lineTo(66,-2);x.fill();x.restore()}
function hat(cx,cy,t){x.save();x.translate(cx,cy+Math.sin(t*1.6)*2.5);x.rotate(Math.sin(t*1.1)*.03);
x.fillStyle='#2b3f49';x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.moveTo(-66,6);x.quadraticCurveTo(-40,-34,0,-30);x.quadraticCurveTo(40,-34,66,6);x.quadraticCurveTo(0,26,-66,6);x.closePath();x.fill();x.stroke();
x.strokeStyle=GOLD;x.lineWidth=1.6;x.beginPath();x.moveTo(-60,8);x.quadraticCurveTo(0,26,60,8);x.stroke();
x.fillStyle=CREAM;x.beginPath();x.arc(0,-8,8.5,0,7);x.fill();x.fillRect(-4,-2,8,6);x.fillStyle=INK;x.beginPath();x.arc(-3,-9,2,0,7);x.arc(3,-9,2,0,7);x.fill();
x.strokeStyle=CREAM;x.lineWidth=2.4;x.beginPath();x.moveTo(-14,-16);x.lineTo(14,2);x.moveTo(14,-16);x.lineTo(-14,2);x.stroke();x.restore()}
function emblem(cx,cy,t){hat(cx,cy-56,t);
const g=x.createRadialGradient(cx,cy,10,cx,cy,70);g.addColorStop(0,'rgba(217,180,92,'+(.14+.1*Math.sin(t*2.2))+')');g.addColorStop(1,'rgba(217,180,92,0)');x.fillStyle=g;x.fillRect(cx-72,cy-72,144,144);
x.fillStyle='#9d7f3f';x.strokeStyle=INK;x.lineWidth=3.5;x.beginPath();x.arc(cx,cy,56,0,7);x.fill();x.stroke();
x.strokeStyle='rgba(12,26,36,.55)';x.lineWidth=1.6;x.beginPath();x.moveTo(cx-34,cy-44);x.lineTo(cx-24,cy-30);x.lineTo(cx-34,cy-18);x.moveTo(cx+30,cy-46);x.lineTo(cx+22,cy-32);x.stroke();
x.fillStyle='#0f2430';x.beginPath();x.arc(cx,cy,40,0,7);x.fill();
x.save();x.beginPath();x.arc(cx,cy,38,0,7);x.clip();x.strokeStyle=GOLD;x.lineWidth=2.2;x.lineJoin='round';x.setLineDash([7,5]);x.lineDashOffset=-t*24;
x.beginPath();x.moveTo(cx-34,cy);x.lineTo(cx-18,cy);x.lineTo(cx-8,cy-14);x.lineTo(cx+10,cy-14);x.lineTo(cx+18,cy-24);x.lineTo(cx+36,cy-24);
x.moveTo(cx-8,cy-14);x.lineTo(cx-8,cy-32);x.moveTo(cx-18,cy);x.lineTo(cx-8,cy+14);x.lineTo(cx+14,cy+14);x.lineTo(cx+22,cy+26);x.lineTo(cx+36,cy+26);
x.moveTo(cx+14,cy+14);x.lineTo(cx+14,cy+2);x.lineTo(cx+30,cy+2);x.moveTo(cx+10,cy-14);x.lineTo(cx+10,cy-4);x.stroke();x.setLineDash([]);
x.fillStyle=CREAM;[[cx-18,cy],[cx-8,cy-14],[cx+10,cy-14],[cx+14,cy+14],[cx+30,cy+2],[cx+36,cy-24]].forEach((p,i)=>{x.globalAlpha=.5+.5*Math.abs(Math.sin(t*2+i));x.beginPath();x.arc(p[0],p[1],2.6,0,7);x.fill()});x.globalAlpha=1;x.restore();
x.fillStyle=CREAM;x.beginPath();x.arc(cx+66,cy+34,7,0,7);x.fill();x.fillStyle=INK;x.beginPath();x.arc(cx+64,cy+33,1.6,0,7);x.arc(cx+68,cy+33,1.6,0,7);x.fill()}
function word(str,cx,y,font,sp,t,wave){x.font=font;x.textBaseline='alphabetic';const ws=[...str].map(c=>x.measureText(c).width+sp),tot=ws.reduce((a,b)=>a+b,0);let px=cx-tot/2;
[...str].forEach((c,i)=>{const dy=wave?Math.sin(t*2.2+i*.55)*2.6:0;x.lineJoin='round';x.lineWidth=7;x.strokeStyle=INK;x.strokeText(c,px,y+dy);const g=x.createLinearGradient(0,y-46+dy,0,y+6+dy);g.addColorStop(0,'#f2d98e');g.addColorStop(.55,'#d4ad55');g.addColorStop(1,'#a8822f');x.fillStyle=g;x.fillText(c,px,y+dy);px+=ws[i]})}
function sub(str,cx,y,font,lw,col){x.font=font;x.textAlign='center';x.lineJoin='round';x.lineWidth=lw;x.strokeStyle=INK;x.strokeText(str,cx,y);x.fillStyle=col;x.fillText(str,cx,y);x.textAlign='left'}
function frame(ms){requestAnimationFrame(frame);if(!vis||document.hidden||ms-last<33)return;const h=document.getElementById('home'),sh=document.getElementById('sheet');if(!h||!h.classList.contains('on')||(sh&&sh.classList.contains('on')))return;last=ms;const t=ms/1000;
x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,LW,LH);
let g=x.createLinearGradient(0,0,0,LH);g.addColorStop(0,'#0d1b25');g.addColorStop(.5,'#2c5663');g.addColorStop(1,'#1f4350');x.fillStyle=g;x.fillRect(0,0,LW,LH);
if(t>nextBolt){const pts=[[120+rnd()*560,0]];while(pts[pts.length-1][1]<130){const p=pts[pts.length-1];pts.push([p[0]+(rnd()-.5)*46,p[1]+16+rnd()*18])}bolt={pts,t0:t};nextBolt=t+3+rnd()*4}
let fl=0;if(bolt){const dt=t-bolt.t0;if(dt>.4)bolt=null;else{fl=Math.max(0,1-dt/.4)*((dt%.14)<.07?1:.45)}}
for(let i=0;i<5;i++){const cx=((t*(5+i*2)+i*210)%1000)-120,cy=14+i*13;x.fillStyle='rgba('+(16+fl*60|0)+','+(30+fl*70|0)+','+(40+fl*80|0)+','+(.92-i*.1)+')';for(const[a,b,r]of[[0,0,92],[70,10,70],[-66,8,60]]){x.beginPath();x.ellipse(cx+a,cy+b,r,r*.36,0,0,7);x.fill()}}
if(fl>0){x.fillStyle='rgba(225,240,255,'+(.16*fl)+')';x.fillRect(0,0,LW,LH);x.strokeStyle='rgba(239,230,200,'+fl+')';x.lineWidth=2.2;x.lineJoin='round';x.beginPath();bolt.pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();x.lineWidth=6;x.globalAlpha=.25*fl;x.stroke();x.globalAlpha=1}
const wave=(o,a,f,s,col,foam)=>{x.beginPath();x.moveTo(0,LH);for(let X=0;X<=LW;X+=8){const bump=a*1.7*Math.exp(-Math.pow((X-715)/70,2))*(.75+.25*Math.sin(t*1.5));const Y=o+Math.sin(X*f+t*s)*a+Math.sin(X*f*2.1+t*s*1.6)*a*.4-bump;x.lineTo(X,Y)}x.lineTo(LW,LH);x.closePath();x.fillStyle=col;x.fill();
if(foam){x.strokeStyle=CREAM;x.lineWidth=2;x.setLineDash([14,9]);x.lineDashOffset=-t*18*Math.sign(s);x.beginPath();for(let X=0;X<=LW;X+=8){const bump=a*1.7*Math.exp(-Math.pow((X-715)/70,2))*(.75+.25*Math.sin(t*1.5));const Y=o+Math.sin(X*f+t*s)*a+Math.sin(X*f*2.1+t*s*1.6)*a*.4-bump;X?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke();x.setLineDash([])}};
wave(158,5,.018,.9,'#2a5360',false);
ship(110,170+Math.sin(t*1.3)*3,1.1,t);
wave(172,7,.022,-1.1,'#1d4350',true);wave(194,9,.016,1.3,'#16394a',true);wave(222,10,.012,-.8,'#102c3b',true);
if(rnd()<.5&&spray.length<16)spray.push({x:690+rnd()*50,y:140+rnd()*10,vx:(rnd()-.3)*.8,vy:-(1+rnd()*1.6),l:1});
for(let i=spray.length-1;i>=0;i--){const p=spray[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.05;p.l-=.025;if(p.l<=0){spray.splice(i,1);continue}x.globalAlpha=p.l;x.fillStyle=CREAM;x.beginPath();x.arc(p.x,p.y,1.6,0,7);x.fill()}x.globalAlpha=1;
emblem(705,118,t);
x.textAlign='left';word('WELCOME',392,108,'400 68px Bungee,Sora,Impact,sans-serif',3,t,true);
sub('OUTLINE COMMUNITY',392,150,'800 27px Sora,sans-serif',5,GOLD);
sub('[ CODING MODDED & CRACKED ]',392,178,'700 15px Sora,sans-serif',4,'#e6d9b0');
anchor(212,172,1,t);anchor(572,172,1,t+1);
corner(t);x.save();x.translate(LW,0);x.scale(-1,1);corner(t);x.restore();x.save();x.translate(0,LH);x.scale(1,-1);corner(t);x.restore();x.save();x.translate(LW,LH);x.scale(-1,-1);corner(t);x.restore();
const v=x.createRadialGradient(LW/2,LH/2,LH*.45,LW/2,LH/2,LW*.62);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,8,14,.5)');x.fillStyle=v;x.fillRect(0,0,LW,LH)}
requestAnimationFrame(frame);
})();
