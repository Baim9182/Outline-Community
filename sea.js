(function(){
const c=document.getElementById('sea'),x=c.getContext('2d');let W,H,D=Math.min(devicePixelRatio||1,1.5),st=[];
function rs(){W=c.width=innerWidth*D;H=c.height=innerHeight*D;st=Array.from({length:70},()=>[Math.random()*W,Math.random()*H*.55,Math.random()*1.4+.4,Math.random()*6])}
addEventListener('resize',rs);rs();
const h=new Date().getHours(),night=h<5||h>=18;
function ship(px,py,s,t){x.save();x.translate(px,py+Math.sin(t*1.6)*4*D);x.rotate(Math.sin(t*1.2)*.04);x.scale(s,s);
x.fillStyle='#26150a';x.fillRect(-2,-100,4,100);x.fillRect(32,-80,3,80);x.fillRect(-38,-70,3,70);
const sl=Math.sin(t*2)*4;x.fillStyle='#f4e8c6';
[[0,-96,34,-40],[0,-36,28,-6],[35,-76,26,-30],[-35,-66,24,-24]].forEach(a=>{x.beginPath();x.moveTo(a[0],a[1]);x.quadraticCurveTo(a[0]+a[2]+sl,(a[1]+a[3])/2,a[0],a[3]);x.fill()});
x.fillStyle='#0b0b12';x.beginPath();x.moveTo(2,-100);x.lineTo(24+sl/2,-95);x.lineTo(2,-90);x.fill();
x.fillStyle='#5a3718';x.beginPath();x.moveTo(-60,0);x.lineTo(60,0);x.quadraticCurveTo(50,28,26,30);x.lineTo(-30,30);x.quadraticCurveTo(-54,26,-60,0);x.fill();
x.fillStyle='#e9b54f';x.fillRect(-60,-2,120,3);x.restore()}
function f(ms){if(document.hidden){requestAnimationFrame(f);return}const t=ms/1000,hz=H*.62;
let g=x.createLinearGradient(0,0,0,hz);if(night){g.addColorStop(0,'#040b1d');g.addColorStop(1,'#154b68')}else{g.addColorStop(0,'#2f8fe0');g.addColorStop(1,'#f6d9a0')}
x.fillStyle=g;x.fillRect(0,0,W,hz);
if(night){st.forEach(s=>{x.globalAlpha=.4+.6*Math.abs(Math.sin(t+s[3]));x.fillStyle='#fff';x.fillRect(s[0],s[1],s[2]*D,s[2]*D)});x.globalAlpha=1;x.fillStyle='#f4e7b8';x.beginPath();x.arc(W*.8,H*.12,26*D,0,7);x.fill()}
else{x.fillStyle='#fff3b0';x.beginPath();x.arc(W*.2,H*.14,30*D,0,7);x.fill()}
x.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<3;i++){const cx=((t*8*(i+1)+i*300)%(W/D+200))*D-100*D;x.beginPath();x.ellipse(cx,H*(.1+i*.09),60*D,14*D,0,0,7);x.fill()}
ship(((t*22)%(W/D+260)-130)*D,hz-8*D,.9*D,t);
const L=[['#227a8c',0,.5],['#0e5870',10,.8],['#052a42',24,1]];
L.forEach((l,i)=>{x.fillStyle=l[0];x.globalAlpha=l[2];x.beginPath();x.moveTo(0,H);for(let X=0;X<=W;X+=12*D)x.lineTo(X,hz+l[1]*D+Math.sin(X/(70*D)+t*(1+i*.6)*(i%2?-1:1))*(6-i)*D);x.lineTo(W,H);x.fill()});x.globalAlpha=1;
requestAnimationFrame(f)}
requestAnimationFrame(f)})();
