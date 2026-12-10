const IMG='https://upload.wikimedia.org/wikipedia/commons/4/47/PNG_transparency_demonstration_1.png';
const U=(id,name,url,label,s,cat,ic)=>({id,cat:cat||'Downloader',name,ic:ic||'fa-download',url,p:[['url',label,'url']],s:{url:s}});
const TT='https://www.tiktok.com/@tiktok/video/7106594312292453675',IG='https://www.instagram.com/p/C0000000000/',YT='https://www.youtube.com/watch?v=dQw4w9WgXcQ',PN='https://pin.it/1a2b3c';
const M=(id,name,url,p)=>({id,cat:'Maker',name,ic:'fa-wand-magic-sparkles',url,p,s:{text:'Halo',name:'OUTLINE'}});
module.exports=[
U('tiktok','TikTok','https://api.nexray.eu.cc/downloader/tiktok','Link TikTok',TT),
U('instagram','Instagram','https://api.nexray.eu.cc/downloader/instagram','Link Instagram',IG),
U('youtube','YouTube MP4','https://api.nexray.eu.cc/downloader/ytmp4','Link YouTube',YT),
U('pinterest','Pinterest','https://api-faa.my.id/faa/pin-down','Link Pinterest',PN),
U('aio','Semua (AIO)','https://api-faa.my.id/faa/aio','Link apa saja',TT),
{id:'qr',cat:'Gambar',name:'QR Code',ic:'fa-qrcode',url:'https://quickchart.io/qr',p:[['text','Isi QR','text']],fixed:[['size','400'],['margin','2']],s:{text:'OUTLINE'}},
{id:'img2prompt',cat:'Gambar',name:'Gambar ke Prompt',ic:'fa-image',url:'https://api.ikyyxd.my.id/tools/img2prompt',p:[['url','Gambar','image']],s:{url:IMG}},
{id:'webtozip',cat:'Web',name:'Web ke ZIP',ic:'fa-file-zipper',url:'https://api.nexray.eu.cc/tools/webtozip',p:[['url','Link web','url']],s:{url:'https://example.com'}},
{id:'web2apk',cat:'Web',name:'Web ke APK',ic:'fa-mobile-screen',url:'https://api.synoxcloud.xyz/tools/web2appv2',p:[['url','Link web','url'],['name','Nama app','text']],s:{url:'https://example.com',name:'Contoh'}},
{id:'jadwalbola',cat:'Informasi',name:'Jadwal Bola',ic:'fa-futbol',url:'https://api.nexray.eu.cc/information/jadwalbola',p:[],s:{}},
{id:'jadwalsholat',cat:'Informasi',name:'Jadwal Sholat',ic:'fa-mosque',url:'https://api.nexray.eu.cc/information/jadwalsholat',p:[['kota','Kota','text']],s:{kota:'Jakarta'}},
{id:'niatsholat',cat:'Informasi',name:'Niat Sholat',ic:'fa-book-quran',url:'https://api.ikyyxd.my.id/islamic/niatsholat',p:[['text','Nama sholat (opsional)','text']],s:{}}
];
