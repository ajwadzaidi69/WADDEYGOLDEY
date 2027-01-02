{
const $=i=>document.getElementById(i),C=window.DASH||{},DEMO=!C.url||!C.key,DAY=86400;
const HAD=3500;   // paras amaran susut (USC) pada 8 x 0.01 lot (0.80 setiap pip), ikut susut terbesar dalam kajian halus 2025-2026 (3,227 hingga 3,563). Dinaikkan ikut lot
const SPR=5;           // purata spread yang dianggap tinggi (pip): biasa 3.8 hingga 4.3, EA tolak entry atas 6
const PUTUS=90;        // EA dikira terputus selepas sekian saat tanpa data
const PG=15;           // baris sejarah setiap kali
let L=null,T=[],O=[],Fi='all',R=1,show=PG,S='on',cmd=null,msg='',netErr=false;

/* ---- format ---- */
const f=(v,n=2)=>(+v||0).toLocaleString('en-US',{minimumFractionDigits:n,maximumFractionDigits:n}),r2=v=>Math.round((+v||0)*100)/100,s=v=>{v=r2(v);return(v>0?'+':v<0?'\u2212':'')+f(Math.abs(v))},k=v=>{v=r2(v);return v>0?'up':v<0?'dn':''};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),pp=(v,u='pip')=>(v>=0?'+':'\u2212')+Math.abs(v).toFixed(0)+' '+u;
const B=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogo','Sep','Okt','Nov','Dis'],d2=n=>String(n).padStart(2,'0'),D=t=>new Date(t*1e3);
const hm=t=>d2(D(t).getHours())+':'+d2(D(t).getMinutes()),dm=t=>D(t).getDate()+' '+B[D(t).getMonth()];
const now=()=>DEMO?L.ts/1e3:Date.now()/1e3,age=()=>DEMO?(S==='off'?840:demoSec):Math.max(0,Date.now()/1e3-L.ts/1e3),off=()=>age()>PUTUS;
const E=(t,o={},x)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const a in o)e.setAttribute(a,o[a]);if(x!=null)e.textContent=x;return e};
const ago=x=>x<90?Math.round(x)+' saat':x<5400?Math.round(x/60)+' minit':x<172800?Math.round(x/3600)+' jam':Math.round(x/86400)+' hari';
let demoSec=4,tk=0;

// sebab EA tutup trade: nombor dari EA, ratus = nilai setting
const WHY={1:'MA M1 berpusing',2:'gagal tembus # kali',3:'harga lawan # pip',4:'sasaran untung dicapai',5:'kena stop untung',6:'dot lawan keluar',7:'trade mati',8:'pasaran hampir rehat',9:'ditutup dari panel MT5',10:'ditutup dari dashboard',11:'cukup # jam',12:'harga melonjak, untung diambil',13:'tamat masa sweep',20:'kena SL',21:'kena TP',22:'ditutup sendiri di MT5',23:'margin tak cukup'},why=x=>(WHY[x[5]===20&&x[4]>0?5:x[5]%100]||'').replace('#',Math.floor(x[5]/100));

/* ---- kad ---- */
const PO=()=>[L.tr,L.tx,L.tb,L.tw].filter(Boolean),any=()=>L.tr||L.tx||L.tb||L.tw,GN=['','Trend ','Lantunan ','Manual ','Sweep '],MN=()=>L.mn||[],mfl=()=>MN().reduce((a,o)=>a+ +o.pl,0),rec=()=>Array.isArray(L.mn)||L.eq!==undefined,bs=d=>d>0?'BUY':'SELL',gi=o=>o===L.tw?4:o===L.tb?2:o===L.tx?1:0,   // tr = layer dot, tx = layer trend, tb = layer lantunan, tw = layer sweep (jenis 4 dalam sejarah)
 fl=()=>PO().reduce((a,o)=>a+ +o.pl,0),
 EAT=()=>T.filter(x=>x[6]!==3),from=()=>L.day-(R-1)*DAY,spanAll=()=>T.filter(x=>x[1]>=from()),span=()=>spanAll().filter(x=>x[6]!==3);   // jenis 3 = trade manual pengguna, dikira berasingan dari EA
function status(){
 const o=off();$('app').className=o||netErr?'off':'';$('st').textContent=netErr?'Tiada sambungan internet':o?`EA terputus, ${ago(age())} lalu`:`EA hidup, ${ago(age())} lalu`;
 $('warn').hidden=!(o&&!netErr);if(o)$('warn').innerHTML=`<b>EA terputus sejak ${dm(now()-(DEMO?840:age()))}, ${hm(now()-(DEMO?840:age()))}.</b> Semak PC, internet dan MT5. Trade yang terbuka tidak diurus oleh EA selagi MT5 tertutup.`;
 control();
}
function control(){
 const b=$('auto'),dead=off()||netErr,v=cmd?.k==='auto'?cmd.v:!!L.auto;b.setAttribute('aria-checked',v);b.disabled=dead||!!cmd;
 $('ah').textContent=cmd?.k==='auto'?(cmd.v?'Menghidupkan EA':'Mematikan EA'):L.auto?'EA ON':'EA OFF';
 $('as').textContent=dead?'Tak boleh ditukar sekarang':cmd?.k==='auto'?'Menunggu PC sahkan':L.auto?'EA buka trade bila ada dot':any()?'Tiada trade baru. Trade berjalan tetap diurus sampai tutup':'Tiada trade baru dibuka';
 const c=$('close'),c2=$('close2'),z=cmd?.k==='close'||PO().some(o=>o.c);c.hidden=!any();c.disabled=dead||!!cmd||!!z;c.textContent=z?'MENUTUP...':MN().length?'TUTUP SEMUA TRADE EA':'TUTUP SEMUA';
 if(had2!==null&&had2!==!!any()){hold2=Date.now()+2000;setTimeout(()=>{if(L)control()},2050)}had2=!!any();   // butang atas baru muncul: kunci 2 saat
 // BUY/SELL dan TUTUP SEMUA bertukar tempat: kunci sekejap supaya jari tidak tertekan butang yang baru muncul
 const has=!!L.tr;if(had!==null&&had!==has){hold=Date.now()+2000;setTimeout(()=>{if(L)control()},2050)}had=has;const h=Date.now()<hold,od=cmd?.k==='buy'||cmd?.k==='sell';
 if(h)c.disabled=true;c2.hidden=c.hidden;c2.textContent=c.textContent;c2.disabled=c.disabled||Date.now()<hold2;$('ord').hidden=has||!L.ord;for(const k of['buy','sell']){const x=$(k);x.disabled=dead||!!cmd||h||L.mkt===false;x.textContent=cmd?.k===k?'MEMBUKA...':`${k.toUpperCase()} x${L.ord}`}
 if(od&&!msg)$('cs').textContent='Menunggu EA buka trade';else $('cs').textContent=msg||(L.ord&&!has&&L.mkt===false?'BUY dan SELL boleh ditekan bila pasaran buka.':'');$('cs').style.marginTop=$('cs').textContent?'10px':0;
}
// harga sasaran TUTUP SEMUA (InpBasketPip) untuk layer dot: dari layer pertama atau harga purata, sama seperti EA
const goal=()=>{const o=L.tr;return o&&L.bp&&+L.bp[0]>0&&!+o.s?(+L.bp[1]?+o.f:+o.e)+o.d*L.bp[0]*(+L.pip||.1):0};
function cards(){
 const cur=esc(L.cur),pip=+L.pip||.1,o=L.tr,c=L.c||[],h=c.length?L.px-c[0][1]:0;
 merge();price();gauge();
 const all=allPos(),q=all?all.q:h/pip;$('pd').textContent=all?pp(q)+(all.n>1?' purata semua layer':' dari entry'):pp(q)+' sejam ini';$('pd').className=k(q);
 $('ps').textContent=(L.mkt===false?'Pasaran tutup. ':'')+`XAUUSD, spread ${f(L.spr,1)} pip`;$('zd').textContent=near();$('zd').hidden=!near();
 const dot=L.dot||[0,0],need=L.tf===false?2:3,V=[+dot[1],+L.m1,need>2?+L.m5:0],sum=V[0]+V[1]+V[2],dir=Math.sign(sum),sd=v=>v>0?'BUY':v<0?'SELL':'-',nm=['Dot','M1','M5'].slice(0,need),no=nm.filter((_,i)=>!dir||V[i]!==dir);
 // lampu syarat entry: arah majoriti menyala, yang lawan arah itu yang menahan entry
 const info=`<div class="row"><span class="dim">Syarat entry</span><b class="${no.length?'':'ok'}">${dir?`${need-no.length}/${need} ${sd(dir)}${no.length?', tunggu '+no.join(' + '):', '+esc(L.rd||'masuk pada dot baru')}`:'Belum searah'}</b></div><div class="lamps">${nm.map((n,i)=>`<span class="${dir&&V[i]===dir?'on':V[i]?'no':''}"><i></i>${n} ${sd(V[i])}</span>`).join('')}</div><div class="row"><span class="dim">Dot terakhir</span><b>${dot[0]?sd(dot[1])+', '+hm(+dot[0]):'-'}</b></div>`+m5Row(pip)+swRow(pip);
 const lagi2=(z,en)=>{const v=(z.tp-L[(z.d>0)!==!!en?'px':'ask'])*z.d/pip;return v>0?'lagi '+f(v,0)+' pip':'dah sampai'};
 const X2=L.tx||L.tb||L.tw,tx=PO().filter(z=>z!==o).map(z=>`<div class="row"><span class="dim">${GN[gi(z)]}${z.d>0?'BUY':'SELL'} x${+z.n} @ ${f(z.e,L.dg)}</span><b class="${k(+z.pl)}">${s(+z.pl)}</b></div>`+(+z.tp?`<div class="row"><span class="dim">Sasaran ${GN[gi(z)].toLowerCase()}</span><b>${f(z.tp,L.dg)}, ${lagi2(z)}</b></div>`:'')+(z===L.tb&&L.ba&&+L.ba[0]>0&&+z.f&&!+z.ad?`<div class="row"><span class="dim">Tambah ${+L.ba[0]} layer pada +${f(L.ba[1],0)}</span><b>${f(+z.f+z.d*L.ba[1]*pip,L.dg)}, ${lagi2({tp:+z.f+z.d*L.ba[1]*pip,d:z.d},1)}</b></div>`:'')).join('');
 const g0=goal(),tgt=(g0?`<div class="row"><span class="dim">Sasaran dot +${f(L.bp[0],0)}</span><b>${f(g0,L.dg)}, ${lagi2({tp:g0,d:o.d})}</b></div>`:'');
 // EA sedang menunggu harga undur sebelum tutup rugi (v6.16): [mula, minit, pip]
 const wt=o&&Array.isArray(o.wt)?`<div class="row"><span class="dim">Tunggu undur ${f(o.wt[2],0)} pip</span><b>paling lewat ${hm(+o.wt[0]+o.wt[1]*60)}</b></div>`:'';
 $('open').innerHTML=o?`<div class="rows" style="margin-top:12px"><div class="row"><span class="dim">Dot ${o.d>0?'BUY':'SELL'} x${+o.n} @ ${f(o.e,L.dg)}</span><b class="${k(+o.pl)}">${s(+o.pl)}</b></div>${wt}${tgt}${tx}${L.how&&!+o.s&&!+o.g?`<div class="row"><span class="dim">Tutup bila</span><b>${esc(L.how).split(' | ').join('<br>')}</b></div>`:`<div class="row"><span class="dim">Stop untung</span><b>${+o.s?f(o.s,L.dg)+', kunci '+pp((o.s-o.e)*o.d/pip):+o.g?'Mula di '+f(o.g,L.dg):'Belum ada'}</b></div>`}${info}</div>`
  :`${X2?'':`<h2>${MN().length?'EA tiada trade':'Tiada trade'}</h2>`}<div class="rows" style="margin-top:8px">${tx}${info}</div><div class="why"><small>${X2?'Kenapa layer dot belum entry?':'Kenapa EA belum entry?'}</small><p>${esc(L.why)}</p></div>`;
 $('man').innerHTML=MN().map(z=>`<div class="row"><span class="dim">Manual ${bs(z.d)} x${+z.n} @ ${f(z.e,L.dg)}</span><b class="${k(+z.pl)}">${s(+z.pl)}</b></div>`).join('');$('man').hidden=!MN().length;tri();
 const A=span(),day=R===1,net=(day?+L.dn:A.reduce((a,x)=>a+x[4],0))+fl(),w=day?+L.dw:A.filter(x=>x[4]>0).length,l=day?+L.dl:A.length-w;
 $('hl').textContent='Untung EA '+(day?'hari ini':R+' hari');$('hv').className='big '+k(net);$('hv').textContent=s(net)+' '+L.cur;$('hs').textContent=`${w} menang, ${l} kalah`+(any()?`, ${PO().length} berjalan`:'');mix(net);kaji(net);
 // susut 30 hari dari puncak, dibanding dengan paras amaran
 let v=0,pk=0,mx=0;EAT().forEach(x=>{v+=x[4];pk=Math.max(pk,v);mx=Math.max(mx,pk-v)});v+=fl();pk=Math.max(pk,v);const nowDd=pk-v;mx=Math.max(mx,nowDd,+L.dd||0);   // susut hari ini termasuk trade berjalan, jadi susut 30 hari tak boleh lebih kecil
 const ref=HAD*(+L.pm||.8)/.8,bad=mx>ref,sp=+L.sprA,hi=sp>SPR,part=+L.cap>0?Math.min(1,L.left/L.cap):0;
 $('risk').innerHTML=`<div class="row"><span class="dim">Susut dari puncak hari ini</span><b>${f(L.dd)} ${cur}</b></div>`+(+L.lp?`<div class="row"><span class="dim">Baki had rugi harian ${+L.lp}%${rec()&&(MN().length||T.some(x=>x[6]===3&&x[1]>=L.day))?'<br><small>termasuk trade manual</small>':''}</span><b>${f(L.left)} ${cur}</b></div><div class="bar"><i style="width:${part*100}%;${part<.4?'background:var(--dn)':''}"></i></div>`:'')
 +`<div class="row"><span class="dim">Susut terbesar 30 hari</span><b class="${bad?'dn':''}">${f(mx)} ${cur}</b></div><div class="row"><span class="dim">Paras amaran susut</span><b>${f(ref,0)} ${cur}</b></div><div class="row"><span class="dim">Purata spread, ${+L.sprN||0} entry</span><b class="${hi?'dn':''}">${+L.sprN?f(sp,1)+' pip':'Belum ada'}${hi?', tinggi':''}</b></div>`
 +(bad?`<p class="warn" style="margin-top:12px">Susut dah melepasi paras amaran. Pertimbangkan OFF dulu.</p>`:'');
 seen();const Z=spanAll().filter(x=>Fi==='all'||(Fi==='man')===(x[6]===3)).reverse();$('tc').textContent=Z.length+' trade';$('fil').hidden=!rec();document.querySelectorAll('#fil button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===Fi));$('copy').hidden=Fi!=='man'||!Z.length;
 const m0=(merge(),M[0]?.[0][0]??1e12),LT=letAll(),sc=A.map(x=>LT[lk(x)]).filter(x=>x?.t);$('vs').hidden=!sc.length;$('vs').innerHTML=`Tutup sendiri lawan biar EA tutup: <b>waddey ${sc.filter(x=>x.win>0).length}, EA ${sc.filter(x=>x.win<0).length}</b>`;$('list').innerHTML=Z.slice(0,show).map(x=>`<li${x[0]>=m0?` data-k="${key(x)}"`:''}><span class="tag ${x[2]<0?'s':''}">${x[2]>0?'BUY':'SELL'}</span><span>${dm(x[1])}, ${hm(x[1])}<br><small>${Math.max(1,Math.round((x[1]-x[0])/60))} minit @ ${f(x[3],L.dg)}${x[6]?', '+GN[x[6]].trim().toLowerCase():''}${x[7]?` x${+x[7]}, lot ${f(x[8])}`:''}${why(x)?'<br>'+why(x):''}${x[6]===3?'<br><span class="let">'+masuk(x)+tahap(x).map(q=>'<br>'+q).join('')+'</span>':''}${LT[lk(x)]?'<br><span class="let">'+letTxt(LT[lk(x)])+'</span>':''}</small>${x[0]>=m0?'<button class="go">Tengok di chart \u203a</button>':''}</span><b class="${k(x[4])}">${s(x[4])}</b></li>`).join('')||'<li style="display:block" class="dim no">Belum ada trade.</li>';
 $('set').hidden=!L.set;$('set').textContent=L.set?`EA v${L.v}. ${L.set}.`:'';$('more').hidden=Z.length<=show;document.querySelectorAll('#rng button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.r===R));
}

// keadaan masa trade manual dibuka, dikira oleh EA: RSI(8) tiga timeframe, kedudukan M5 dan garisan hijau/merah
const keadaan=e=>Array.isArray(e)?`RSI M1 ${f(e[0],0)}, M3 ${f(e[1],0)}, M5 ${f(e[2],0)}`:'RSI tiada',
 // setiap kali tambah layer (EA v6.11): masa, harga, bilangan dan RSI ketika itu
 tahap=x=>Array.isArray(x[11])&&x[11].length>1?x[11].map((q,i)=>`${i?'Tambah':'Masuk'} ${hm(q[0])} @ ${f(q[1],L.dg)} x${+q[2]}, ${keadaan(q[4])}`):[],
 masuk=x=>{const e=x[10];return Array.isArray(e)?`Masa masuk: RSI M1 ${f(e[0],0)}, M3 ${f(e[1],0)}, M5 ${f(e[2],0)}. Kedudukan M5 ${f(e[3],0)}, hijau ${e[4]?'atas':'bawah'} merah`:'RSI masa masuk tiada'};
// sweep pasaran buka (EA v6.18): L.sw = [masa, arah, harga, SL, TP] hari ini, [] = belum ada; L.wl = bilangan layer sweep
const swRow=pip=>{if(!Array.isArray(L.sw))return'';const[t,d,e,sl,tp]=L.sw;if(!d)return`<div class="row"><span class="dim">Sweep pagi</span><b>Belum ada hari ini</b></div>`;
 return`<div class="row"><span class="dim">Sweep pagi<br><small>${hm(t)}${+L.wl?'':', amaran sahaja'}</small></span><b>${bs(d)} @ ${f(e,L.dg)}<br><small>SL ${f(sl,L.dg)}, TP ${f(tp,L.dg)} (+${f(Math.abs(tp-e)/pip,0)} pip)</small></b></div>`};
// julat untung EA dalam kajian halus 2025-2026 pada 8 x 0.01 lot: [hari, paling rendah, 10%, tengah, 90%, paling tinggi], dipilih ikut setting EA
const KJ={lama:[[1,-921,-296,1,424,2281],[3,-1167,-386,71,704,2031],[7,-1572,-573,170,914,4066],[14,-1645,-583,303,1529,5737],[30,-2372,-590,741,2419,6589]],
 asas:[[1,-1528,-376,5,597,4797],[3,-1363,-410,101,984,5362],[7,-1967,-564,210,1442,7379],[14,-2326,-606,426,2262,8959],[30,-1876,-330,1056,4618,11112]],
 baru:[[1,-1528,-390,9,624,4901],[3,-1696,-450,130,1005,5570],[7,-2039,-561,253,1390,7720],[14,-2612,-601,511,2353,9583],[30,-1877,-150,1208,4896,11742]]};
function kaji(net){
 const A=EAT(),a=A.length?Math.min(...A.map(x=>x[1])):0,n=Math.max(1,Math.min(R,a?Math.ceil((L.day+DAY-a)/DAY):1)),K=KJ[L.bp&&+L.bp[0]>0?'lama':+L.bl>=12?'baru':'asas'],j=Math.max(1,K.findIndex(x=>x[0]>=n)),p=K[j-1],q=K[j],w=(n-p[0])/(q[0]-p[0]),z=(+L.pm||.8)/.8,[lo,l,m,h]=[1,2,3,4].map(i=>(p[i]+(q[i]-p[i])*w)*z);
 const st=net<lo?['dn','Lebih teruk daripada semua dalam kajian. Pertimbangkan balik ke v6.11.']:net<l?['dn','Bawah biasa. Pernah berlaku dalam kajian, pantau dulu.']:net>h?['up','Atas biasa.']:['ok','Normal, dalam julat biasa.'];
 const x0=Math.min(l,net)-(h-l)*.12,x1=Math.max(h,net)+(h-l)*.12,X=v=>((v-x0)/(x1-x0)*100).toFixed(1)+'%';
 $('kaji').innerHTML=`<div class="row"><h2>Sebenar lawan kajian</h2><small>${n<R?n+' hari data':R===1?'hari ini':R+' hari'}</small></div><p class="${st[0]}" style="margin:8px 0 12px;font-weight:600">${st[1]}</p><div class="kj" role="img" aria-label="Untung ${s(net)}, julat biasa ${s(l)} hingga ${s(h)}"><i style="left:${X(l)};width:calc(${X(h)} - ${X(l)})"></i><u style="left:${X(net)}" class="${net<l?'dn':''}"></u></div><div class="rows" style="margin-top:12px"><div class="row"><span class="dim">Untung EA sekarang</span><b class="${k(net)}">${s(net)}</b></div><div class="row"><span class="dim">Julat biasa</span><b>${s(l)} hingga ${s(h)}</b></div></div><p class="tip" style="margin:10px 0 0">8 daripada 10 tempoh dalam kajian 2025-2026 jatuh dalam julat ini, ikut setting dan lot sekarang. Trade yang waddey tutup sendiri boleh ubah angka.</p>`;
}
// untung ikut jenis layer, trade berjalan termasuk
function mix(net){
 const A=spanAll(),G=[['Layer dot',L.tr?[L.tr]:[]],['Layer trend',L.tx?[L.tx]:[]],['Layer lantunan',L.tb?[L.tb]:[]],['Manual',MN()],['Layer sweep',L.tw?[L.tw]:[]]],V=G.map(([n,p],g)=>{const x=A.filter(y=>(y[6]||0)===g);return{n,w:x.filter(y=>y[4]>0).length,c:x.length,p:p.length,v:x.reduce((a,y)=>a+y[4],0)+p.reduce((a,o)=>a+ +o.pl,0)}});
 V[0].v+=net-V[0].v-V[1].v-V[2].v-V[4].v;   // layer yang ditutup sebahagian sudah masuk untung EA tetapi belum masuk sejarah
 const row=v=>`<div class="row"><span>${v.n}<br><small>${v.c||v.p?`${v.w} menang, ${v.c-v.w} kalah${v.p?`, ${v.p} berjalan`:''}`:'tiada trade'}</small></span><b class="${k(v.v)}">${s(v.v)}</b></div>`;
 $('mix').innerHTML=V.slice(0,3).filter((v,i)=>i!==2||v.c||v.p||+L.bl).map(row).join('')+(V[4].c||V[4].p||+L.wl?row(V[4]):'')+(rec()?row(V[3])+`<div class="row tot"><span>Jumlah semua</span><b class="${k(net+V[3].v)}">${s(net+V[3].v)} ${esc(L.cur)}</b></div>`:'<p class="tip" style="margin:12px 0 0">Untung trade manual akan keluar selepas EA v6.10 dipasang.</p>');
}
// syarat LAYER LANTUNAN: RSI(8) M1, M3 dan M5 serentak di hujung, kemudian hijau potong merah di M5 dalam 30 minit. Sama seperti BounceSignal dalam EA
function rsi3(){
 const n=M?.length||0,B=+L.br||15;if(n<300)return null;const a=[0,1,2].map(k=>({z:60*(2*k+1),b:Math.floor(M[0][0][0]/(60*(2*k+1))),u:0,d:0,p:M[0][0][4],c:M[0][0][4]})),h=[];let low=-999,high=-999,was=0,r=[],i=0;
 for(;i<n;i++){const[t,,,,c]=M[i][0];r=a.map((x,k)=>{const e=Math.floor(t/x.z);if(e!==x.b){const y=x.c-x.p;x.u+=(Math.max(y,0)-x.u)/8;x.d+=(Math.max(-y,0)-x.d)/8;x.p=x.c;x.b=e;if(k===2)h.push(x.c)}x.c=c;const y=c-x.p,u=x.u+(Math.max(y,0)-x.u)/8,d=x.d+(Math.max(-y,0)-x.d)/8;return u+d>0?100*u/(u+d):50});
  if(i===n-1)break;   // candle semasa belum tutup: untuk bacaan RSI sahaja
  const q=h.slice(-10),g=c-(q.reduce((a,v)=>a+v,0)+c)/11;if(Math.max(...r)<=B)low=i;if(Math.min(...r)>=100-B)high=i;
  if(h.length>=10){if(i-low<=30&&g>0&&was<=0)low=-999;if(i-high<=30&&g<0&&was>=0)high=-999}was=g}
 const L0=30-(n-2-low),H0=30-(n-2-high);return{r,B,arm:L0>0||H0>0?(low>high?{d:1,m:L0}:{d:-1,m:H0}):null}}
function tri(){
 const x=rsi3();$('tri').hidden=!x;if(!x)return;const z=x.r.map(v=>v<=x.B?1:v>=100-x.B?-1:0),nm=['M1','M3','M5'],up=z.filter(v=>v>0).length,dn=z.filter(v=>v<0).length;
 $('tl').innerHTML=nm.map((n,i)=>`<span class="${z[i]>0?'on':z[i]<0?'hot':''}"><i></i>${n} ${f(x.r[i],0)}</span>`).join('');
 const d=up===3?1:dn===3?-1:x.arm?.d||0;$('tt').textContent=d?`Lantunan ${bs(d)} dekat: tunggu hijau potong ${d>0?'naik':'turun'} merah di M5${up===3||dn===3?'':`, tinggal ${x.arm.m} minit`}`:up||dn?`${Math.max(up,dn)}/3 di ${up>=dn?'bawah '+x.B:'atas '+(100-x.B)}, belum serentak`:`Tunggu ketiga-tiga ${x.B} ke bawah, atau ${100-x.B} ke atas`;
}

/* ---- harga berpusing, cahaya latar, meter ---- */
// berapa jauh MA M5 (60 lawan 250, candle tertutup, sama seperti EA) dari bertukar arah. Hanya bila M5 menahan M1
function m5Gap(){
 if(!M?.length||L.tf===false)return null;const b=[];M.forEach(([c])=>{const q=Math.floor(c[0]/300);if(b.length&&b[b.length-1][0]===q)b[b.length-1][1]=c[4];else b.push([q,c[4]])});b.pop();
 const n=b.length;if(n<256)return null;const g=e=>{let x=0,y=0;for(let i=e-250;i<e;i++){y+=b[i][1];if(i>=e-60)x+=b[i][1]}return x/60-y/250},now=g(n),d=now>0?1:-1;if(d!==+L.m5)return null;   // tak sepadan dengan EA (contoh MA lain): jangan papar
 let x=0,y=0,at=0;for(let i=n-250;i<n;i++){y+=b[i][1];if(i>=n-60)x+=b[i][1]}for(let k=1;k<=144&&!at;k++){x+=+L.px-(k<=60?b[n-61+k][1]:+L.px);y+=+L.px-b[n-251+k][1];if((x/60-y/250)*d<=0)at=(b[n-1][0]+1+k)*300}
 return{d,gap:Math.abs(now),near:Math.abs(now)<Math.abs(g(n-6)),at}}
const m5Row=pip=>{if(!+L.m1||!+L.m5||+L.m1===+L.m5)return'';const x=m5Gap();return x?`<div class="row"><span class="dim">M5 ke ${bs(-x.d)}</span><b>lagi ${f(x.gap/pip,0)} pip, makin ${x.near?'dekat':'jauh'}${L.mkt===false?'':`<br><small>${x.at?'Kalau harga kekal: sekitar '+hm(x.at):'Kalau harga kekal: lebih 12 jam'}</small>`}</b></div>`:''};
let last=null;
function price(){
 const x=f(L.px,L.dg),el=$('px');el.setAttribute('aria-label','Harga '+x);
 if(el.children.length!==x.length||[...x].some((c,i)=>/\d/.test(c)!==(el.children[i].tagName==='I')))el.innerHTML=[...x].map(c=>/\d/.test(c)?'<i><u>'+[0,1,2,3,4,5,6,7,8,9].map(n=>`<s>${n}</s>`).join('')+'</u></i>':`<span>${c}</span>`).join('');
 [...x].forEach((c,i)=>{const e=el.children[i];if(e.tagName==='I')e.firstChild.style.transform=`translateY(${-c*10}%)`;else e.textContent=c});
 if(last!==null&&L.px!==last){el.className=L.px>last?'fu':'fd';setTimeout(()=>el.className='',160)}last=L.px;
 const al=allPos(),q=al?Math.max(-1,Math.min(1,al.q/60)):0;$('gu').style.opacity=q>0?.3+q*.6:al?0:.12;$('gd').style.opacity=q<0?.3-q*.6:0;
}
const pips=()=>(L[L.tr.d>0?'px':'ask']-L.tr.e)*L.tr.d/(+L.pip||.1);
// semua layer EA (dot + trend + lantunan) sebagai satu: untung dijumlah, pip dipurata ikut bilangan layer. Sama seperti angka panel MT5
const allPos=()=>{const A=PO();if(!A.length)return null;const n=A.reduce((a,o)=>a+ +o.n,0);return{A,n,pl:A.reduce((a,o)=>a+ +o.pl,0),t:Math.min(...A.map(o=>+o.t||1e12)),q:A.reduce((a,o)=>a+(L[o.d>0?'px':'ask']-o.e)*o.d/(+L.pip||.1)*o.n,0)/n}};
const GA='M30 160A140 140 0 0 1 310 160',GL=Math.PI*140;
function gauge(){
 const g=$('gauge'),P=allPos(),o=L.tr;g.style.display=P?'':'none';$('gh').hidden=!P;if(!P)return;
 $('gh').innerHTML=`<h2>${P.A.map(z=>GN[gi(z)]+(z.d>0?'BUY':'SELL')+' x'+ +z.n).join(' + ')}</h2><small>sejak ${hm(P.t)}</small>`;
 if(!g.firstChild){const Pa=(id,st,w,x={})=>E('path',{id,d:GA,fill:'none',stroke:st,'stroke-width':w,...x});
  g.append(Pa('g0','#1a2438',16),Pa('g1','#58a6ff',34,{opacity:.16}),Pa('g2','#58a6ff',16),Pa('g3','#70d6be',5),E('g',{id:'gt'}),E('g',{id:'needle',style:'transform-origin:170px 160px'}),E('text',{id:'gv',class:'v',x:170,y:138,'text-anchor':'middle'}),E('text',{id:'gp',class:'p',x:170,y:161,'text-anchor':'middle'}),E('text',{id:'gs',x:170,y:188,'text-anchor':'middle'}));
  $('needle').append(E('path',{d:'M44 160L18 153L18 167Z',fill:'#fff'}))}
 const q=P.q,solo=o&&!L.tx&&!L.tb&&!L.tw,m=[100,200,300,500,1000,2000,5000].find(z=>z>=Math.abs(q)*1.05)||1e4,F=v=>Math.max(0,Math.min(1,(v/m+1)/2)),lock=solo&&+o.s?(o.s-o.e)*o.d/L.pip:null,start=solo&&+o.g?(o.g-o.e)*o.d/L.pip:null;
 const arc=(id,a,b)=>{const e=$(id),x=Math.min(a,b),w=Math.max(.0001,Math.abs(b-a));e.setAttribute('stroke-dasharray',`${w*GL} ${GL*2}`);e.setAttribute('stroke-dashoffset',-x*GL)},col=q>=0?'#58a6ff':'#f46876';
 arc('g1',.5,F(q));arc('g2',.5,F(q));$('g1').setAttribute('stroke',col);$('g2').setAttribute('stroke',col);$('g3').style.opacity=lock===null?0:1;if(lock!==null)arc('g3',.5,F(lock));
 $('needle').style.transform=`rotate(${F(q)*180}deg)`;
 const G=$('gt');G.replaceChildren();[[-m,'\u2212'+m,0],[0,'Entry',1],start&&start<m*.93?[start,'+'+start.toFixed(0),1]:null,[m,'+'+m,0]].filter(Boolean).forEach(([v,t,k])=>{const a=Math.PI*(1-F(v)),c=Math.cos(a),n=Math.sin(a);if(k)G.append(E('line',{x1:170+c*131,y1:160-n*131,x2:170+c*149,y2:160-n*149,stroke:'#e4eaf4','stroke-width':2}));G.append(k?E('text',{x:170+c*112,y:160-n*112+(v?3:6),'text-anchor':'middle'},t):E('text',{x:170+c*140,y:184,'text-anchor':'middle'},t))});
 $('gv').textContent=s(P.pl);$('gv').style.fill=col;$('gp').textContent=L.cur+', '+(P.n>1?'purata ':'')+pp(q);$('gs').textContent=lock!==null?'Untung dikunci '+pp(lock):start?'Trailing mula pada '+pp(start):'';
 g.setAttribute('aria-label',`Meter trade, ${pp(q)}, untung ${s(P.pl)} ${L.cur}`);
}

/* ---- chart ---- */
const nice=(a,b,m=3)=>{const r=(b-a)/m||1,p=10**Math.floor(Math.log10(r)),q=[1,2,5,10].find(z=>z*p>=r)*p,o=[];for(let v=Math.ceil(a/q)*q;v<=b+1e-9&&o.length<20;v+=q)o.push(v);return o};
const hook=(g,n,at,put)=>{let i=n-1;const go=m=>{i=Math.max(0,Math.min(n-1,m));g._b=i<n-1?n-1-i:0;put(i)};go(n-1-(g._b||0));g.onpointermove=g.onpointerdown=e=>go(at(e.clientX-g.getBoundingClientRect().left));g.onpointerleave=()=>go(n-1);g.onkeydown=e=>{if(/Arrow(Left|Right)/.test(e.key)){e.preventDefault();go(i+(e.key==='ArrowLeft'?-1:1))}}};
// 24 jam: DY = data sehari dari EA, back = berapa candle ke belakang. Chart menunjukkan WIN candle pada satu masa
// WIN = ruang candle yang kelihatan (zoom). back = candle di sebelah kanan yang tersembunyi; negatif = ruang kosong di depan harga semasa
const KD=1440,ZMIN=20,ZMAX=240,home=()=>-Math.floor(WIN/2),lim=b=>Math.max(home(),Math.min(Math.max(0,M.length-WIN),b));
let WIN=60;try{const z=+localStorage.getItem('wg-zoom');if(z>=ZMIN&&z<=ZMAX)WIN=Math.round(z)}catch{}
let DY=null,back=home(),cur=-1,lastT=0,M=null,run=0;
function merge(){
 const m=new Map(),c=L.c||[],put=(c,a,b)=>c.forEach((x,i)=>{const q=i-c.length;m.set(x[0],[x,a?.[a.length+q]??null,b?.[b.length+q]??null])});
 if(DY&&c.length&&DY.c.length&&DY.c[DY.c.length-1][0]>=c[0][0]-60)put(DY.c,DY.ma?.[0],DY.ma?.[1]);   // hanya jika bersambung dengan data live
 put(c,L.ma?.[0],L.ma?.[1]);M=[...m.values()].sort((a,b)=>a[0][0]-b[0][0]).slice(-KD);
 const dt=new Map();[...(DY?.dots||[]),...(L.dots||[])].forEach(x=>dt.set(x[0],x[1]));M.dots=dt;
 const t=M.length?M[M.length-1][0][0]:0;if(back!==home()&&lastT&&t>lastT)back+=M.filter(x=>x[0][0]>lastT).length;lastT=t;back=lim(back);
}
const jump=b=>{const n=lim(Math.round(b));if(n===back)return false;back=n;cur=-1;paint();return true};
// zoom: candle di bawah jari kekal di tempatnya; jika sedang melihat harga semasa, ia kekal di tengah
function zoom(w,x){
 const g=$('c0'),pw=g.clientWidth-62,now=back===home(),i=M.length-back-WIN+x/pw*WIN;w=Math.max(ZMIN,Math.min(ZMAX,Math.round(w)));if(w===WIN)return;
 WIN=w;back=now?home():lim(Math.round(M.length-(i-x/pw*w)-w));cur=-1;try{localStorage.setItem('wg-zoom',w)}catch{}paint();
}
// EA kalau dibiarkan: ulang peraturan tutup layer dot pada candle M1 tertutup selepas pengguna tutup sendiri.
// Q = [[t,o,h,l,c],maLaju,maPerlahan]. Pulangkan {t, p (harga bid), w (sebab)} atau null jika belum tutup
// U = peraturan EA v6.13 ke atas: real (gagal tembus tepat), ru [kali ATR, pip] (melonjak), so [pip, minit] (tunggu undur), sp = spread
function letRun(Q,x,N,pip,B,U={}){   // B = [sasaran TUTUP SEMUA dalam pip, 1 = kira dari layer pertama]
 const e0=B&&+B[0]&&+B[1]?Q.find(q=>q[0][0]+60>x[0])?.[0][1]??x[3]:x[3],[ru,rp]=U.ru||[0,0],[so,sm]=U.so||[0,0];
 const d=x[2],z=[-1,1].map(()=>({lv:-1e9,b:-1e5,n:0,a:false,f:false})),K=60,sp=d<0?+U.sp||0:0,TR=[];let atr=0,al=null,sT=0,sL=0,rs=0;
 for(let i=0;i<Q.length-1;i++){const[t,op,H,Lo,cl]=Q[i][0],pc=i?Q[i-1][0][4]:cl,tr=Math.max(H,pc)-Math.min(Lo,pc),nx=Q[i+1][0],r100=TR.length>=100?rs/100:0;
  z.forEach((F,q)=>{const s=q?1:-1,h=s>0?H:-Lo,l=s>0?Lo:-H;let tc=false;F.f=false;if(i<200)return;
   if(i-F.b>120){let at=0;F.lv=-1e9;for(let k=0;k<K;k++){const b=Q[i-K+k][0],v=s>0?b[2]:-b[3];if(v>F.lv){F.lv=v;at=k}}F.b=i-K+at;F.n=1;F.a=false;for(let k=at;k<K;k++){const b=Q[i-K+k][0];if(F.lv-(s>0?b[3]:-b[2])>=3*atr)F.a=true}}
   if(h>F.lv+atr){F.lv=h;F.b=i;F.n=1;F.a=false}else if(F.a&&h>=F.lv-atr){F.n++;tc=true;F.a=false;F.lv=Math.max(F.lv,h)}
   if(!F.a&&F.lv-(U.real&&tc?s*cl:l)>=3*atr){F.a=true;F.f=F.n>=N}});
  atr=i<100?(atr*i+tr)/(i+1):atr+(tr-atr)/100;TR.push(tr);rs+=tr;if(TR.length>100)rs-=TR.shift();
  const m=Q[i][1]===null||Q[i][2]===null?0:Math.sign(Q[i][1]-Q[i][2]);
  if(nx[0]>x[0]-60){if(al===null)al=m!==-d;if(m===d)al=true}
  if(t>=x[1]){
   if(((d>0?Lo:H)+sp-x[3])*d<=-500*pip)return{t,p:x[3]-d*500*pip-sp,w:3};
   const hit=[];if(B&&+B[0])hit.push([e0+d*B[0]*pip-sp,4]);
   if(ru&&r100&&i>1){const pr=[i-1,i-2].map(j=>Q[j][0][d>0?3:2]),first=d>0?cl>=op:cl<op,ex=[...pr,op,...(first?[d>0?Lo:H]:[])],ba=d>0?Math.min(...ex):Math.max(...ex),A=ba+d*ru*r100,P=e0+d*rp*pip-sp;hit.push([d>0?Math.max(A,P):Math.min(A,P),12])}
   hit.sort((a,b)=>(a[0]-b[0])*d);if(hit.length&&((d>0?H:Lo)-hit[0][0])*d>=0)return{t,p:d>0?Math.max(op,hit[0][0]):Math.min(op,hit[0][0]),w:hit[0][1]}}
  let wait=false;if(m!==-d)sT=0;else if(so&&al!==false&&nx[0]>x[0]){const g=(nx[1]+sp-x[3])*d/pip;if(!sT){sT=nx[0];sL=g}sL=Math.min(sL,g);wait=g<0&&g-sL<so&&nx[0]-sT<sm*60}
  if(nx[0]<=x[1])continue;
  if(nx[0]-t>1800)return{t:t+60,p:cl,w:8};
  if(N>0&&z[d>0?1:0].f&&m===d)return{t:nx[0],p:nx[1],w:2};
  if(m===-d&&al!==false&&!wait)return{t:nx[0],p:nx[1],w:1}}
 return null}
// ingat bilangan layer semasa trade terbuka, dan simpan hasil "kalau dibiarkan" kerana candle hanya ada 24 jam
const mem=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k))||{};localStorage.setItem(k,JSON.stringify(v))}catch{return{}}};
const MAN=[9,10,22],lk=x=>x[0]+'_'+x[1];
function seen(){const o=L.tr;if(DEMO||!o)return;const b=mem('wg-n'),n=+o.n;if(b[o.t]!==n){b[o.t]=n;const z=Object.keys(b).sort((a,c)=>a-c);while(z.length>60)delete b[z.shift()];mem('wg-n',b)}}
function letAll(){
 const b=mem('wg-let'),nb=mem('wg-n'),out={},pip=+L.pip||.1,N=+(/gagal tembus (\d+)/i.exec(L.set||'')?.[1]||0),u=+L.ord?+L.pm/+L.ord:0,keep={};let ch=false;
 const st=L.set||'',two=q=>{const z=q.exec(st);return z?[+z[1],+z[2]]:null},U={real:/gagal tembus \d+ tepat/i.test(st),ru:two(/melonjak ([\d.]+) \/ \+([\d.]+) pip/i),so:two(/tunggu undur ([\d.]+) pip \/ (\d+) minit/i),sp:(+L.sprA||+L.spr||0)*pip};
 const cost=x=>x[2]<0?(+L.sprA||+L.spr||0)*pip:0,mk=(x,z)=>{const n=nb[Object.keys(nb).find(t=>Math.abs(t-x[0])<=120)]||0,q=(z.p+cost(x)-x[3])*x[2]/pip;return{t:z.t,w:z.w,p:z.p,q,v:n&&u?q*n*u:null}};
 T.forEach(x=>{if(x[6]||!MAN.includes(x[5]%100))return;const id=lk(x);if(b[id]){out[id]=keep[id]=b[id];return}
  const i=M.findIndex(q=>q[0][0]+60>x[1]);if(i<330)return;const z=letRun(M,x,N,pip,L.bp,U),m=M[i][0],o=mk(x,z||{t:0,p:L.px,w:0}),d=(o.p-(m[2]+m[3])/2)*x[2];
  o.win=o.v!==null?Math.sign(x[4]-o.v):Math.abs(d)<=(m[2]-m[3])/2?0:-Math.sign(d);out[id]=o;if(z){keep[id]=o;ch=true}});
 if(ch&&!DEMO)mem('wg-let',keep);return out}
const letTxt=o=>{const a=o.v!==null?s(o.v)+' '+esc(L.cur):pp(o.q);return o.t?`Kalau dibiarkan: ${a}, tutup ${hm(o.t)} (${WHY[o.w].replace('#',o.w===3?500:/gagal tembus (\d+)/i.exec(L.set||'')?.[1]||'')})`:`Kalau dibiarkan, setakat ini: ${a}`};
// panel macam chart phone: hijau = harga tutup M5, merah = MA 11 M5, dikira dari candle M1. RSI(8) cara Wilder, sama seperti MT5
function rsi5(){
 const b=[];M.forEach((x,i)=>{const k=Math.floor(x[0][0]/300);if(b.length&&b[b.length-1].k===k){b[b.length-1].c=x[0][4];b[b.length-1].j=i}else b.push({k,c:x[0][4],i,j:i})});
 let u=0,d=0,m=0;b.forEach((x,n)=>{m+=x.c;if(n>=11)m-=b[n-11].c;if(n>=10)x.m=m/11;if(!n)return;const v=x.c-b[n-1].c,a=Math.max(v,0),z=Math.max(-v,0);if(n<=8){u+=a/8;d+=z/8}else{u=(u*7+a)/8;d=(d*7+z)/8}if(n>=40)x.v=u+d?100*u/(u+d):50});return b}
function near(){const Z=L.z||[],pip=+L.pip||.1,px=+L.px,inn=Z.find(z=>px<=z[1]&&px>=z[2]);if(!Z.length)return'';
 const up=Z.filter(z=>z[3]<0&&z[2]>px).map(z=>z[2]-px),dn=Z.filter(z=>z[3]>0&&z[1]<px).map(z=>px-z[1]),a=[];
 if(inn)a.push('Harga dalam zone '+(inn[3]>0?'BUY':'SELL'));if(up.length)a.push('Zone SELL '+f(Math.min(...up)/pip,0)+' pip di atas');if(dn.length)a.push('Zone BUY '+f(Math.min(...dn)/pip,0)+' pip di bawah');return a.join(', ')}
const GH=50;   // bilangan candle M5 dalam panel, tidak ikut zoom chart atas
function rsiPaint(X,from0,n,W,r){
 const g=$('r0'),H=g.clientHeight,b=rsi5(),a0=Math.max(0,from0),hj=b.findIndex(x=>x.j>=a0+n-1),V=b.slice(Math.max(10,hj-GH+1),hj+1),ada=V.length>=20;g.style.display=$('rt').style.display=ada?'':'none';if(!ada){g._at=null;return}g.replaceChildren();
 const all=V.flatMap(x=>[x.c,x.m]),lo=Math.min(...all),hi=Math.max(...all),K=v=>hi>lo?(v-lo)/(hi-lo)*100:50,B=H-20,Y=v=>6+(100-v)/100*(B-12),st=(W-r)/GH,x0=GH-V.length,Q=i=>st*(x0+i+.5);
 g.append(E('rect',{x:0,y:0,width:W-r,height:B,fill:'#0a0e17',rx:6}));[80,20].forEach(v=>g.append(E('line',{x1:0,x2:W-r,y1:Y(v),y2:Y(v),stroke:'#4a5876','stroke-dasharray':'4 4'}),E('text',{x:W,y:Y(v)+4,'text-anchor':'end'},v)));
 [0,Math.floor(V.length/2),V.length-1].forEach((k,i)=>g.append(E('text',{x:i===2?W-r-8:i?Q(k):Q(k)-st/2,y:H-3,'text-anchor':['start','middle','end'][i]},hm(V[k].k*300))));
 [['m','#e8503f'],['c','#86bd45']].forEach(([q,col])=>g.append(E('path',{d:V.map((x,i)=>(i?'L':'M')+Q(i).toFixed(1)+' '+Y(K(x[q])).toFixed(1)).join(''),fill:'none',stroke:col,'stroke-width':2,'stroke-linejoin':'round'})));
 const h=E('line',{y1:0,y2:B,stroke:'#93a0b8','stroke-dasharray':'2 3',opacity:0});g.append(h);
 g._at=(i,on)=>{let e=on?V.findIndex(z=>i+a0>=z.i&&i+a0<=z.j):V.length-1;h.setAttribute('opacity',on&&e>=0?1:0);if(e<0)e=V.length-1;else if(on){h.setAttribute('x1',Q(e));h.setAttribute('x2',Q(e))}
  const x=V[e],up=x.c>=x.m;let t=e;while(t>0&&(V[t-1].c>=V[t-1].m)===up)t--;const pos=K(x.c);
  $('rt').innerHTML=`M5: <b class="gr">hijau</b> ${up?'atas':'bawah'} <b class="rd">merah</b>${t>0?' sejak '+hm(V[t].k*300):''}<br>Kedudukan <b>${f(pos,0)}</b>${pos<=20?' (dekat bawah)':pos>=80?' (dekat atas)':''}${x.v!==undefined?`, RSI(8) <b>${f(x.v,1)}</b>`:''}`}}
function candles(){merge();paint()}
function paint(){
 const g=$('c0'),W=g.clientWidth,H=g.clientHeight,r=62,b=22;if(!W||!M?.length)return;g.replaceChildren();const live=back<=0,from0=M.length-back-WIN,lead=Math.max(0,-from0),V=M.slice(Math.max(0,from0),Math.min(M.length,M.length-back)),c=V.map(x=>x[0]),n=c.length,st=(W-r)/WIN,w=Math.max(1,st*.62),o=live?L.tr:null,X=i=>st*(i+lead+.5),end=X(n-1)+st/2,dr=Math.max(1.6,Math.min(3.5,st*.75)),t0=c[0][0],t1=c[n-1][0]+60,at=t=>{let i=c.findIndex(x=>x[0]+60>t);return i<0?n-1:i};
 const ma=[1,2].map(q=>V.map(x=>x[q]));
 let lo=Math.min(...c.map(x=>x[3])),hi=Math.max(...c.map(x=>x[2]));const g0=hi-lo||1;ma.flat().forEach(v=>{if(v!==null&&v>lo-g0*.3&&v<hi+g0*.3){lo=Math.min(lo,v);hi=Math.max(hi,v)}});
 const ln=o?[[+o.e,o.d>0?'#58a6ff':'#f46876','',(o.d>0?'BUY ':'SELL ')+f(o.e,L.dg)],+o.s?[+o.s,'#70d6be','7 4','Stop '+pp((o.s-o.e)*o.d/L.pip)]:+o.g?[+o.g,'#93a0b8','2 4','Trailing mula']:null].filter(Boolean):[],gl=o?goal():0;
 ln.forEach(z=>{if(z[0]>lo-g0*.6&&z[0]<hi+g0*.6){lo=Math.min(lo,z[0]);hi=Math.max(hi,z[0])}});const g1=hi-lo;(live?L.z||[]:[]).forEach(z=>{if(z[2]<=hi+g1*.35&&z[1]>=lo-g1*.35){lo=Math.min(lo,z[2]);hi=Math.max(hi,z[1])}});if(gl&&gl>lo-g0*.6&&gl<hi+g0*.6){lo=Math.min(lo,gl);hi=Math.max(hi,gl);ln.push([gl,'#70d6be','7 4','Sasaran +'+f(L.bp[0],0)])}const pad=(hi-lo)*.07;lo-=pad;hi+=pad;const Y=v=>4+(hi-v)/(hi-lo)*(H-b-4),cl=y=>Math.max(4,Math.min(H-b,y)),py=cl(Y(L.px)),see=live||(L.px>lo&&L.px<hi);
 // zone: bayang sahaja
 (L.z||[]).forEach(z=>{if(z[0]>=t1||z[1]<lo||z[2]>hi)return;const x=z[0]<=t0?0:X(at(z[0]))-st/2,y=cl(Y(z[1])),e=cl(Y(z[2])),col=z[3]>0?'#4aa3f0':'#f0708a',k=z[3]>0?z[1]:z[2];g.append(E('rect',{x,y,width:W-r-x,height:Math.max(1,e-y),fill:col,opacity:.085}));if(k>lo&&k<hi)g.append(E('line',{x1:x,x2:W-r,y1:Y(k),y2:Y(k),stroke:col,opacity:.24}))});
 nice(lo,hi,4).forEach(v=>{g.append(E('line',{x1:0,x2:W-r,y1:Y(v),y2:Y(v),stroke:'#1b2333'}));if(Y(v)<H-b-8&&(!see||Math.abs(Y(v)-py)>16))g.append(E('text',{x:W,y:Y(v)+4,'text-anchor':'end'},f(v,1)))});
 [0,Math.floor(WIN/2)-(live?1:0),WIN-1].forEach((k,j)=>{const i=k-lead;if(i>=0)g.append(E('text',{x:j===2?W-r-8:X(i),y:H-3,'text-anchor':['start','middle','end'][j]},hm(i<n?c[i][0]:c[n-1][0]+60*(i-n+1))))});
 if(o){let a=c.findIndex(x=>x[0]+60>o.t);if(a<0)a=0;const top=Y(hi),bot=Y(lo),y1=Math.max(top,Math.min(bot,Y(+o.e))),y2=Math.max(top,Math.min(bot,py)),col=pips()>=0?'#58a6ff':'#f46876',G=E('linearGradient',{id:'zf',x1:0,x2:0,y1:y2>y1?0:1,y2:y2>y1?1:0});G.append(E('stop',{offset:0,'stop-color':col,'stop-opacity':.03}),E('stop',{offset:1,'stop-color':col,'stop-opacity':.34}));g.append(G,E('rect',{x:X(a)-st/2,y:Math.min(y1,y2),width:end-X(a)+st/2,height:Math.abs(y2-y1),fill:'url(#zf)'}))}
 ma.forEach((a,j)=>{let p=true;const d=a.map((v,i)=>{if(v===null){p=true;return''}const q=(p?'M':'L')+X(i).toFixed(1)+' '+cl(Y(v)).toFixed(1);p=v<lo||v>hi;return p&&q[0]==='M'?'':q}).join('').replace(/^L/,'M');if(!d)return;if(j)g.append(E('path',{d,fill:'none',stroke:'#ff2a50','stroke-width':11,opacity:.1}),E('path',{d,fill:'none',stroke:'#ff2a50','stroke-width':5,opacity:.24}));g.append(E('path',{d,fill:'none',stroke:j?'#ff2a50':'#7ec8e3','stroke-width':1.5}))});
 c.forEach((x,i)=>{const u=x[4]>=x[1],col=u?'#48b0a4':'#d6606e',a=Y(Math.max(x[1],x[4])),z=Y(Math.min(x[1],x[4]));g.append(E('line',{x1:X(i),x2:X(i),y1:Y(x[2]),y2:Y(x[3]),stroke:col}),E('rect',{x:X(i)-w/2,y:a,width:w,height:Math.max(1,z-a),fill:col}))});
 c.forEach((x,i)=>{const d=M.dots.get(x[0]);if(d)g.append(E('circle',{cx:X(i),cy:Y(d>0?x[3]:x[2])+(d>0?1:-1)*(dr+4.5),r:dr,fill:d>0?'#70b6ff':'#f08092'}))});
 // entry EA: segi tiga kecil = masuk, titik berlubang = tutup. Garisan hanya untuk entry yang dipilih, butirannya di bawah chart
 trades().forEach(x=>{if(x[1]<t0||x[0]>=t1)return;const on=key(x)===sel,inn=x[0]>=t0,out=x[1]<t1,i=inn?at(x[0]):0,j=out?at(x[1]):n-1,k=x[2]>0?1:-1,a=X(i),y0=cl(Y(x[3])),col=x[6]===3?'#70d6be':k>0?'#58a6ff':'#f46876',ec=out?c[j][4]:x[3],y1=cl(Y(ec));
  if(on){const e=X(j)+(out?0:st/2);g.append(E('rect',{x:inn?a:0,y:4,width:Math.max(2,e-(inn?a:0)),height:H-b-4,fill:col,opacity:.07}),E('line',{x1:inn?a:0,x2:e,y1:y0,y2:y0,stroke:col,'stroke-width':1,opacity:.8}))}
  if(out)g.append(E('circle',{cx:X(j),cy:y1,r:on?4:3,fill:'#0f1420',stroke:x[4]>=0?'#8cc4ff':'#ff8c99','stroke-width':1.8}));
  if(inn){const q=on?6.5:5;g.append(E('path',{d:`M${a} ${y0-q*k}L${a+q} ${y0+q*.8*k}L${a-q} ${y0+q*.8*k}Z`,fill:col,stroke:'#fff','stroke-width':1.3,'stroke-linejoin':'round'}))}});
 // harga di luar chart: tulisan dan anak panah sahaja, supaya garisan tidak nampak pada harga yang salah. Tulisan yang rapat dijarakkan
 const used=[];ln.sort((a,b)=>b[0]-a[0]).forEach(z=>{const up=z[0]>hi,dw=z[0]<lo,y=Y(z[0]);if(up||dw)z[3]=(up?'\u2191 ':'\u2193 ')+z[3];let ty=up?16:dw?H-b-6:y+(y>30?-5:15);for(let n=0;n<4&&used.some(u=>Math.abs(u-ty)<16);n++)ty=Math.max(...used)+16;if(ty>H-b-2){ty=H-b-6;while(used.some(u=>Math.abs(u-ty)<16))ty-=16}used.push(ty);if(!up&&!dw)g.append(E('line',{x1:0,x2:W-r,y1:y,y2:y,stroke:z[1],'stroke-width':1.5,'stroke-dasharray':z[2]}));g.append(E('text',{x:4,y:ty,style:'fill:'+z[1]+';paint-order:stroke;stroke:#0f1420;stroke-width:4px;font-weight:600'},z[3]))});
 if(see)g.append(E('line',{x1:0,x2:W-r,y1:py,y2:py,stroke:'#56647e'}),E('rect',{x:W-r+3,y:py-10,width:r-3,height:20,rx:4,fill:'#33415c'}),E('text',{x:W-3,y:py+4.5,'text-anchor':'end',style:'fill:#fff'},f(L.px,L.dg>2?1:L.dg)));
 if(live){if(L.mkt!==false&&!off())g.append(E('circle',{class:'ping',cx:X(n-1),cy:py,r:4,fill:'#fff'}));g.append(E('circle',{cx:X(n-1),cy:py,r:4,fill:'#fff',stroke:'#0f1420','stroke-width':1.5}))}
 const h=E('line',{y1:4,y2:H-b,stroke:'#93a0b8','stroke-dasharray':'2 3'});g.append(h);
 const day=dm(c[0][0])===dm(now())?'':dm(c[0][0])+', ';
 rsiPaint(X,from0,n,W,r);g._st=st;g._n=n;g._l=lead;g._put=i=>{cur=i;const x=c[i];$('r0')._at?.(i,!!x);h.setAttribute('opacity',x?1:0);if(x){h.setAttribute('x1',X(i));h.setAttribute('x2',X(i))}$('t0').innerHTML=x?`<b>${hm(x[0])}</b> buka ${f(x[1],L.dg)}, tinggi ${f(x[2],L.dg)}, rendah ${f(x[3],L.dg)}, tutup ${f(x[4],L.dg)}`:back===home()?`<b>M1, ${n} candle terakhir</b>`:`<b>${day}${hm(c[0][0])} \u2013 ${hm(c[n-1][0])}</b>`};g._put(cur<n?cur:-1);
 $('nowb').hidden=back===home();$('zi').disabled=WIN<=ZMIN;$('zo').disabled=WIN>=ZMAX;strip();
}
// baris bawah chart: lompat dari satu entry EA ke entry lain
let sel='';const key=x=>x[0]+'_'+x[2]+'_'+(x[6]||0);
function trades(){const a=T.filter(x=>x[1]>(M?.[0]?.[0][0]??0));for(const o of PO())a.push([+o.t,1e12,+o.d,+o.e,+o.pl,0,gi(o)]);for(const o of MN())a.push([+o.t,1e12,+o.d,+o.e,+o.pl,0,3]);return a.sort((x,y)=>x[0]-y[0])}
const list=()=>trades().filter(x=>x[0]>=M[0][0][0]);
function strip(){
 const A=list(),i=A.findIndex(x=>key(x)===sel),x=A[i];$('ent').hidden=!A.length;$('pvb').disabled=i===0;$('nxb').disabled=i<0;
 $('en').innerHTML=x?`<b class="${x[2]>0?'up':'dn'}">${x[2]>0?'BUY':'SELL'}</b> ${hm(x[0])}${x[1]<1e12?' \u2013 '+hm(x[1]):', masih buka'} <b class="${k(x[4])}">${s(x[4])}</b><small>${['Layer dot','Layer trend','Layer lantunan','Manual','Layer sweep'][x[6]||0]}${why(x)?', '+why(x):''} (${i+1}/${A.length})</small>`:`${A.length} entry ${M.length>60?'dalam 24 jam':'sejam ini'}<small>Tekan \u2039 untuk tengok satu-satu</small>`;
}
function goTo(x){const m=M.findIndex(q=>q[0][0]+60>x[0]);cancelAnimationFrame(run);cur=-1;sel=key(x);back=lim(M.length-m-WIN+Math.round(WIN*.2));paint()}
function pick1(d){const A=list(),i=A.findIndex(x=>key(x)===sel),n=i<0?(d<0?A.length-1:-1):i+d;cancelAnimationFrame(run);cur=-1;if(n<0||n>=A.length){sel='';back=home();paint();return}
 goTo(A[n])}
{const g=$('c0');let p=null;const pos=e=>Math.floor((e.clientX-g.getBoundingClientRect().left)/g._st)-g._l,tip=e=>{const i=pos(e);if(g._put)g._put(i>=0&&i<g._n?i:-1)};
 const F=new Map(),gap=()=>{const[a,b]=[...F.values()];return Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1]))},cx=()=>{const[a,b]=[...F.values()];return(a[0]+b[0])/2-g.getBoundingClientRect().left};let z0=null;
 const step=k=>{cancelAnimationFrame(run);if(M)zoom(WIN*k,(g.clientWidth-62)/2)};$('zi').onclick=()=>step(1/1.4);$('zo').onclick=()=>step(1.4);
 g.addEventListener('wheel',e=>{if(!M||!e.ctrlKey)return;e.preventDefault();cancelAnimationFrame(run);zoom(WIN*Math.exp(Math.max(-60,Math.min(60,e.deltaY))/300)+(e.deltaY>0?.5:-.5),e.clientX-g.getBoundingClientRect().left)},{passive:false});
 for(const t of['touchstart','touchmove'])g.addEventListener(t,e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});g.addEventListener('gesturestart',e=>e.preventDefault());
 g.onpointerdown=e=>{if(!M)return;cancelAnimationFrame(run);F.set(e.pointerId,[e.clientX,e.clientY]);if(F.size>1){p=null;z0=F.size===2?{d:gap(),w:WIN}:null;try{g.setPointerCapture(e.pointerId)}catch{}return}z0=null;p={x:e.clientX,b:back,mv:false,v:0,lx:e.clientX,lt:e.timeStamp};try{g.setPointerCapture(e.pointerId)}catch{}};
 g.onpointermove=e=>{if(F.has(e.pointerId))F.set(e.pointerId,[e.clientX,e.clientY]);if(z0&&F.size===2){zoom(z0.w*z0.d/gap(),cx());return}if(!p){if(e.pointerType==='mouse')tip(e);return}const dx=e.clientX-p.x;if(!p.mv&&Math.abs(dx)<7)return;p.mv=true;const dt=e.timeStamp-p.lt;if(dt>0){p.v=.6*p.v+.4*(e.clientX-p.lx)/dt;p.lx=e.clientX;p.lt=e.timeStamp}jump(p.b+dx/g._st)};
 g.onpointerup=e=>{F.delete(e.pointerId);z0=null;const z=p;p=null;if(!z)return;if(!z.mv){const i=pos(e);const t=(i>=0&&i<g._n?M[Math.max(0,M.length-back-WIN)+i][0][0]:NaN),hit=trades().find(x=>Math.abs(x[0]-t-30)<=90||Math.abs(x[1]-t-30)<=90);if(hit&&key(hit)!==sel&&hit[0]<M[0][0][0]){tip(e);return}if(hit){sel=key(hit)===sel?'':key(hit);cur=-1;paint();return}if(cur===i)g._put(-1);else tip(e);return}
  let v=e.timeStamp-z.lt>80?0:z.v,x=back,t=performance.now();const go=n=>{const d=Math.min(40,n-t);t=n;x+=v*d/g._st;v*=Math.exp(-d/320);jump(x);if(Math.abs(v)>.03&&x>home()&&x<M.length-WIN)run=requestAnimationFrame(go)};if(Math.abs(v)>.1&&!matchMedia('(prefers-reduced-motion:reduce)').matches)run=requestAnimationFrame(go)};
 g.onpointercancel=e=>{F.delete(e.pointerId);z0=null;p=null};g.onpointerleave=e=>{if(!p&&e.pointerType==='mouse'&&g._put)g._put(-1)};
 g.onkeydown=e=>{const k={ArrowLeft:5,ArrowRight:-5,PageUp:WIN,PageDown:-WIN,Home:1e5,End:-1e5}[e.key];if((e.key==='+'||e.key==='='||e.key==='-')&&M){e.preventDefault();step(e.key==='-'?1.4:1/1.4);return}if(k&&M){e.preventDefault();cancelAnimationFrame(run);jump(back+k)}};
 $('pvb').onclick=()=>pick1(-1);$('nxb').onclick=()=>pick1(1);
 $('nowb').onclick=()=>{cancelAnimationFrame(run);sel='';if(!jump(home()))paint()}}
function equity(){
 const g=$('c1'),W=g.clientWidth,H=g.clientHeight,l=50,r=10,b=24,a=from(),e=Math.max(now(),a+60);if(!W)return;g.replaceChildren();const all=rec(),Q=all?[...T.map(x=>[x[1],x[4]]),...O].sort((x,y)=>x[0]-y[0]):T.map(x=>[x[1],x[4]]),end=all?+L.eq:+L.bal+fl();let v=+L.bal-Q.reduce((x,y)=>x+y[1],0);const P=[];   // O = deposit dan trade lain
 Q.forEach(x=>{if(x[0]<a)v+=x[1]});P.push([a,v]);Q.forEach(x=>{if(x[0]>=a){v+=x[1];P.push([x[0],v])}});P.push([e,end]);
 let lo=Math.min(...P.map(p=>p[1])),hi=Math.max(...P.map(p=>p[1]));const pad=Math.max((hi-lo)*.1,2);lo-=pad;hi+=pad;const X=t=>l+(t-a)/(e-a)*(W-l-r),Y=z=>8+(hi-z)/(hi-lo)*(H-b-8);
 nice(lo,hi).forEach(z=>g.append(E('line',{x1:l,x2:W-r,y1:Y(z),y2:Y(z),stroke:'#1b2333'}),E('text',{x:l-8,y:Y(z)+4,'text-anchor':'end'},f(z,0))));
 [0,.5,1].forEach(q=>{const t=a+(e-a)*q;g.append(E('text',{x:X(t),y:H-4,'text-anchor':['start','middle','end'][q*2]},R===1?hm(t):dm(t)))});
 const d=P.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('');g.append(E('path',{d:d+`L${X(e)} ${H-b}L${l} ${H-b}Z`,fill:'#58a6ff',opacity:.1}),E('path',{d,fill:'none',stroke:'#58a6ff','stroke-width':2,'stroke-linejoin':'round'}));
 const h=E('line',{y1:8,y2:H-b,stroke:'#93a0b8'}),c=E('circle',{r:5,fill:'#58a6ff',stroke:'#0f1420','stroke-width':2});g.append(h,c);
 hook(g,P.length,x=>{let m=0;P.forEach((p,j)=>{if(Math.abs(X(p[0])-x)<Math.abs(X(P[m][0])-x))m=j});return m},i=>{const p=P[i],z=i===P.length-1;h.setAttribute('x1',X(p[0]));h.setAttribute('x2',X(p[0]));h.setAttribute('opacity',z?0:1);c.setAttribute('cx',X(p[0]));c.setAttribute('cy',Y(p[1]));$('t1').innerHTML=`<b>${f(p[1])} ${esc(L.cur)}</b> `+(z?(any()||MN().length?'termasuk trade berjalan':'sekarang')+(rec()?'':'. Trade manual belum dikira, perlu EA v6.10'):`pada ${dm(p[0])}, ${hm(p[0])}`)});
}
let pick=0;
function calendar(){
 const V=i=>{const a=L.day-i*DAY,x=EAT().filter(q=>q[1]>=a&&q[1]<a+DAY);return i?[x.reduce((u,q)=>u+q[4],0),x.length]:[+L.dn+fl(),+L.dw+ +L.dl+PO().length]},A=Array.from({length:30},(_,i)=>V(i)),mx=Math.max(1,...A.map(a=>Math.abs(a[0]))),wd=(D(L.day+DAY/2).getDay()+6)%7,first=28+wd,out=[];
 for(let i=first;i>=wd-6;i--){const v=A[i],t=L.day-i*DAY+DAY/2,ok=i>=0&&i<30,z=ok&&v[1]?v[0]:null,al=z===null?0:.22+.68*Math.sqrt(Math.abs(z)/mx),n=z===null?'':Math.abs(z)>=1000?(z/1000).toFixed(Math.abs(z)>=9950?0:1)+'K':z.toFixed(0);
  out.push(`<button ${ok?`data-i="${i}" aria-pressed="${i===pick}"`:'disabled'} class="${z===null?'':'hv'}" style="${z===null?'':`background:rgb(${z>=0?'38 108 196':'190 48 72'}/${al.toFixed(2)})`}" aria-label="${dm(t)}${z===null?', tiada trade':', '+s(z)}">${D(t).getDate()}<b>${z===null?'&nbsp;':(z>0?'+':'')+n.replace('-','\u2212')}</b></button>`)}
 $('cal').innerHTML=['Is','Se','Ra','Kh','Ju','Sa','Ah'].map(x=>`<small>${x}</small>`).join('')+out.join('');
 const v=A[pick];$('t2').innerHTML=`<b>${s(v[0])} ${esc(L.cur)}</b> pada ${dm(L.day-pick*DAY+DAY/2)}, `+(v[1]?v[1]+' trade':'tiada trade')+(()=>{const a=L.day-pick*DAY,x=T.filter(q=>q[6]===3&&q[1]>=a&&q[1]<a+DAY),m=x.reduce((u,q)=>u+q[4],0)+(pick?0:mfl());return x.length||(!pick&&MN().length)?`. Manual <b>${s(m)}</b>`:''})();
}
$('cal').onclick=e=>{const b=e.target.closest('button[data-i]');if(b){pick=+b.dataset.i;calendar()}};
const draw=()=>{if(L){candles();equity()}},all=()=>{document.querySelectorAll('.view').forEach(e=>e.hidden=false);cards();calendar();status();draw()};

/* ---- arahan ke EA ---- */
let wait=0,had=null,hold=0,had2=null,hold2=0;
const reply=k=>{const r=L.res||'';if(k==='close')return'EA dah terima arahan tutup.';if(k==='auto')return'';if(r.startsWith('TOLAK'))return'Trade tidak dibuka: '+r.slice(7)+'.';return L.tr?`${k.toUpperCase()} x${L.tr.n} dah dibuka.`:'EA dah hantar, tapi trade belum terbuka. Semak MT5.'};
async function send(kind,v){
 if(cmd||off()||netErr)return;msg='';cmd={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),k:kind,v};control();
 if(DEMO){setTimeout(()=>{if(kind==='auto')L.auto=v;else if(kind!=='close'){const d=kind==='buy'?1:-1,e=d>0?L.ask||L.px:L.px;L.tr={t:now(),d,n:L.ord,lot:.08,e,s:0,g:e+d*50*L.pip,pl:0,c:false};L.res=''}else{L.bal+=fl();L.dn+=fl();L.dw++;if(L.tr)T.push([L.tr.t,now(),L.tr.d,L.tr.e,L.tr.pl]);L.tr=L.tx=L.tb=L.tw=null;L.why=L.auto?'Menunggu dot baru':'EA OFF: tiada trade baru'}if(!L.auto)L.why='EA OFF: tiada trade baru';cmd=null;msg=kind==='close'?'Semua trade dah ditutup.':reply(kind);all()},1500);return}
 try{await api('cmd','PUT',cmd);wait=Date.now()+45000;nextAt=Date.now()+2500}catch(e){if(kind==='buy'||kind==='sell'){wait=Date.now()+45000;nextAt=Date.now()+2500;return}cmd=null;msg='Arahan tak sampai. Cuba lagi.';control()}   // BUY/SELL: mungkin sudah sampai, jadi tunggu jawapan EA
}
$('auto').onclick=()=>send('auto',!L.auto);$('close').onclick=$('close2').onclick=()=>send('close');for(const k of['buy','sell'])$(k).onclick=()=>{if(!L.tr&&L.mkt!==false&&Date.now()>=hold)send(k)};
$('rng').onclick=e=>{const b=e.target.closest('button');if(b){R=+b.dataset.r;show=PG;all()}};$('more').onclick=()=>{show+=20;cards()};
const tab=t=>{$('app').dataset.tab=t;document.querySelectorAll('#tabs button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.t===t));scrollTo(0,0);draw()};
$('list').onclick=e=>{const q=e.target.closest('.go')?.closest('li').dataset.k,x=q&&list().find(z=>key(z)===q);if(x){tab('main');goTo(x);$('a-chart').scrollIntoView({block:'start'})}};
$('fil').onclick=e=>{const b=e.target.closest('button');if(b){Fi=b.dataset.f;show=PG;cards()}};
// salin rekod manual sebagai teks, untuk dihantar dan dikaji. Tiada nombor akaun atau baki
const recText=()=>['Rekod trade manual waddey, '+(R===1?'hari ini':R+' hari'),...spanAll().filter(x=>x[6]===3).map(x=>`${dm(x[0])} ${hm(x[0])}-${hm(x[1])} | ${bs(x[2])} x${+x[7]} lot ${f(x[8])} | layer pertama ${f(x[9],L.dg)} purata ${f(x[3],L.dg)} | ${s(x[4])} ${L.cur} | ${why(x)} | ${masuk(x)}${tahap(x).map(q=>'\n   '+q).join('')}`)].join('\n');
$('copy').onclick=async()=>{const t=recText();let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove()}$('copy').textContent=ok?'Dah disalin. Tampal dalam chat':'Tak dapat salin';setTimeout(()=>$('copy').textContent='Salin rekod manual',2500)};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)tab(b.dataset.t)};
const fold=o=>{$('app').dataset.cal=o?1:0;$('calb').setAttribute('aria-expanded',!!o)};
{let v=null;try{v=localStorage.getItem('wg-cal')}catch{}fold(v===null?innerWidth>=700:v==='1')}   // handphone: asal berlipat
$('calb').onclick=()=>{const o=$('app').dataset.cal!=='1';fold(o);try{localStorage.setItem('wg-cal',o?1:0)}catch{}};
const ro=new ResizeObserver(draw);ro.observe($('c0'));ro.observe($('c1'));

/* ---- data contoh ---- */
if(DEMO){
 const set=x=>{S=x;const z=JSON.parse(JSON.stringify(window.SAMPLE));L=z.live;DY=z.day||null;back=home();sel='';lastT=0;L.ord=8;L.pip=L.pip||.1;had=had2=null;T=z.hist.t;O=z.hist.o||[];cmd=null;msg='';if(S==='no'){L.tr=null;L.why='SELL ditahan: harga dalam zone demand'}all();document.querySelectorAll('#dm button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===S))};
 $('demo').hidden=$('pv').hidden=false;$('dm').onclick=e=>{const b=e.target.closest('button');if(b){set(b.dataset.s);scrollTo({top:0})}};set('on');setInterval(()=>{demoSec=demoSec>=5?1:demoSec+1;if(demoSec===1&&S!=='off'&&!cmd&&!document.hidden){const c=L.c[L.c.length-1],d=[-.42,.31,-.66,.87,-.25,-.93,.58,.74,-.37,.49,-.8,.44][tk++%12];L.px=+(L.px+d).toFixed(2);L.ask=+(L.ask+d).toFixed(2);c[4]=L.px;c[2]=Math.max(c[2],L.px);c[3]=Math.min(c[3],L.px);if(L.tr)L.tr.pl=+(pips()*L.pm).toFixed(2);all()}else status()},1000);
}

/* ---- Firebase melalui REST ---- */
const AUTH=C.auth||'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword',TOK=C.token||'https://securetoken.googleapis.com/v1/token',KEY='wg-refresh';
let tok='',end=0,hv=null,busy=false,box='';const store={get(){try{return localStorage.getItem(KEY)}catch{return null}},set(v){try{v?localStorage.setItem(KEY,v):localStorage.removeItem(KEY)}catch{}}};let ref=store.get();
// permintaan yang tergantung dihentikan selepas 12 saat supaya kemas kini tidak terhenti
async function get(url,o={}){const a=new AbortController(),t=setTimeout(()=>a.abort(),12000);try{return await fetch(url,{...o,signal:a.signal,cache:'no-store'})}finally{clearTimeout(t)}}
async function fresh(){
 if(tok&&Date.now()<end)return;const r=await get(TOK+'?key='+encodeURIComponent(C.key),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(ref)});
 if(r.status===400||r.status===401||r.status===403){logout();throw Error('login')}if(!r.ok)throw Error('net');const j=await r.json();tok=j.id_token;ref=j.refresh_token;store.set(ref);end=Date.now()+3e6;
}
async function call(path,method='GET',body){
 await fresh();const r=await get(`${C.url.replace(/\/+$/,'')}/waddey${path}auth=${encodeURIComponent(tok)}`,{method,body:body?JSON.stringify(body):undefined});if(r.status===401){tok='';throw Error('auth')}if(!r.ok)throw Error('net');return r.json();
}
// data EA berada dalam /waddey/<kunci EA>/. Kalau ada lebih daripada satu kunci, guna yang paling baru
async function find(){
 const ks=Object.keys(await call('.json?shallow=true&')||{});let best=0;
 for(const k of ks){const t=ks.length>1?+await call(`/${encodeURIComponent(k)}/live/ts.json?`)||0:1;if(t>best){best=t;box=k}}
}
async function api(node,method,body){
 if(!box)await find();if(!box)return null;return call(`/${encodeURIComponent(box)}/${node}.json?`,method,body);
}
function logout(){ref=null;tok='';box='';store.set(null);L=null;T=[];O=[];DY=null;dv=0;back=home();sel='';lastT=0;hv=null;cmd=null;document.querySelectorAll('.view').forEach(e=>e.hidden=true);$('out').hidden=$('warn').hidden=true;$('login').hidden=false;$('st').textContent='Belum log masuk'}
let nextAt=0,dv=0,dTry=0;
async function poll(now){
 if(busy||!ref||document.hidden||(now!==true&&Date.now()<nextAt))return;busy=true;
 try{
  const l=await api('live');if(!ref){busy=false;return}   // sudah log keluar semasa menunggu: jangan papar data
  if(!l){box='';$('st').textContent='Menunggu data pertama dari EA'}else{
   if(l.hv!==hv){const h=await api('hist');if(!ref){busy=false;return}if(h){T=(h.t||[]);O=(h.o||[]);if(h.hv===l.hv)hv=l.hv}}
   if(l.dv&&l.dv!==dv&&Date.now()>dTry){dTry=Date.now()+20000;try{const y=await api('day');if(!ref){busy=false;return}if(y&&y.c){DY=y;dv=l.dv}}catch(e){if(e.message==='login')throw e}}   // chart 24 jam
   L=l;netErr=false;if(cmd&&L.ack===cmd.id){msg=reply(cmd.k);cmd=null}
   else if(cmd&&Date.now()>wait){const dead=cmd;cmd=null;msg=dead.k==='buy'||dead.k==='sell'?'PC tak jawab. Semak trade di MT5 sebelum tekan lagi.':'PC tak jawab. Arahan dibatalkan.';const id=dead.id;api('cmd').then(c=>{if(c?.id===id)return api('cmd','DELETE')}).catch(()=>{})}
   if(!any()&&msg.startsWith('EA dah terima'))msg='Semua trade dah ditutup.';if(!L.tr&&/^(BUY|SELL)/.test(msg)||any()&&/^(Semua|Trade tidak|EA dah hantar|PC tak)/.test(msg))msg='';all()}
 }catch(e){if(e.message!=='login'&&L){netErr=true;status()}else if(!L&&ref)$('st').textContent='Tak dapat sambung, cuba lagi'}
 busy=false;nextAt=Date.now()+(!L||any()||MN().length||cmd||netErr?4000:9000);   // jimat data bila tiada trade
}
if(!DEMO){
 $('login').onsubmit=async e=>{e.preventDefault();$('le').textContent='';try{const r=await get(AUTH+'?key='+encodeURIComponent(C.key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:$('em').value.trim(),password:$('pw').value,returnSecureToken:true})}),j=await r.json();
  if(!r.ok){$('le').textContent=/TOO_MANY/.test(j.error?.message)?'Terlalu banyak cubaan. Tunggu sekejap.':'Email atau kata laluan salah.';return}tok=j.idToken;ref=j.refreshToken;end=Date.now()+3e6;store.set(ref);$('pw').value='';$('login').hidden=true;$('out').hidden=false;$('st').textContent='Menyambung';poll(true)}catch{$('le').textContent='Tiada sambungan internet.'}};
 $('out').onclick=logout;if(ref)$('out').hidden=false;else logout();poll(true);setInterval(()=>{if(L)status();poll()},1000);document.addEventListener('visibilitychange',()=>poll(true));addEventListener('online',()=>poll(true));addEventListener('pageshow',()=>poll(true));
}

/* ---- skrin pembuka ---- */
{const e=$('splash');let seen=false;try{seen=sessionStorage.getItem('wg-s');sessionStorage.setItem('wg-s',1)}catch{}if(seen)e.remove();else setTimeout(()=>{e.className='go';setTimeout(()=>e.remove(),500)},1350)}
}
