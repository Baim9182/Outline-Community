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
M('brat','Brat','https://api.nexray.eu.cc/maker/brat',[['text','Teks','text']]),
M('fakeff','Fake FF','https://apii.nexadev.my.id/fakeff',[['name','Nama','text']]),
M('fakeffduo','Fake Duo FF','https://apii.nexadev.my.id/fakeffduo',[['name','Nama','text']]),
M('fakeig','Fake Story IG','https://api.nexray.eu.cc/maker/fakestory',[['name','Username','text'],['text','Isi story','text']]),
M('iqc','IQC','https://api.nexray.eu.cc/maker/v1/iqc',[['text','Teks','text']]),
M('quotes1','Quotes 1','https://apii.nexadev.my.id/wmp1',[['text','Teks','text'],['name','Nama','text']]),
M('quotes2','Quotes 2','https://apii.nexadev.my.id/wmp2',[['text','Teks','text'],['name','Nama','text']]),
M('ustadz','Tanya Ustadz','https://api-nanzz.my.id/docs/api/maker/tanyaustadz.php',[['text','Pertanyaan','text']]),
M('sertifikat','Sertifikat','https://api.siputzx.my.id/api/canvas/sertifikat-tolol',[['text','Nama','text']]),
M('fakedev','Fake Dev','https://api.ikyyxd.my.id/canvas/fakedev',[['name','Nama','text'],['text','Teks','text']]),
{id:'qr',cat:'Gambar',name:'QR Code',ic:'fa-qrcode',url:'https://quickchart.io/qr',p:[['text','Isi QR','text']],fixed:[['size','400'],['margin','2']],s:{text:'OUTLINE'}},
{id:'removebg',cat:'Gambar',name:'Hapus Background',ic:'fa-eraser',url:'https://api.jerexd.my.id/api/tools/removebg',p:[['url','Gambar','image']],s:{url:IMG}},
{id:'enhancer',cat:'Gambar',name:'Enhancer HD',ic:'fa-star',url:'https://api.synoxcloud.xyz/edit/hd-image',p:[['url','Gambar','image']],s:{url:IMG}},
{id:'img2prompt',cat:'Gambar',name:'Gambar ke Prompt',ic:'fa-image',url:'https://api.ikyyxd.my.id/tools/img2prompt',p:[['url','Gambar','image']],s:{url:IMG}},
{id:'webtozip',cat:'Web',name:'Web ke ZIP',ic:'fa-file-zipper',url:'https://api.nexray.eu.cc/tools/webtozip',p:[['url','Link web','url']],s:{url:'https://example.com'}},
{id:'web2apk',cat:'Web',name:'Web ke APK',ic:'fa-mobile-screen',url:'https://api.synoxcloud.xyz/tools/web2appv2',p:[['url','Link web','url'],['name','Nama app','text']],s:{url:'https://example.com',name:'Contoh'}},
{id:'skiplink',cat:'Web',name:'Skip Link SFL',ic:'fa-forward',url:'https://api.ikyyxd.my.id/tools/skiplink/sfl',p:[['url','Link sfl','url']],s:{url:'https://sfl.gl/abc'}},
{id:'fixerror',cat:'Web',name:'Fix Error',ic:'fa-bug',url:'https://api.ikyyxd.my.id/tools/fixerror',p:[['text','Tempel error / kode','text']],s:{text:'TypeError: x is undefined'}},
{id:'pln',cat:'Informasi',name:'Cek Tagihan PLN',ic:'fa-bolt',url:'https://api.nexray.eu.cc/information/cektagihanpln',p:[['id','ID pelanggan','text']],s:{id:'123456789012'}},
{id:'jadwalbola',cat:'Informasi',name:'Jadwal Bola',ic:'fa-futbol',url:'https://api.nexray.eu.cc/information/jadwalbola',p:[],s:{}},
{id:'jadwalsholat',cat:'Informasi',name:'Jadwal Sholat',ic:'fa-mosque',url:'https://api.nexray.eu.cc/information/jadwalsholat',p:[['kota','Kota','text']],s:{kota:'Jakarta'}},
{id:'niatsholat',cat:'Informasi',name:'Niat Sholat',ic:'fa-book-quran',url:'https://api.ikyyxd.my.id/islamic/niatsholat',p:[['text','Nama sholat (opsional)','text']],s:{}}
];
