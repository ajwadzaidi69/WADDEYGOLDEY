{
const $=i=>document.getElementById(i),C=window.DASH||{},DEMO=!C.url||!C.key,DAY=86400;
const HAD=2433;        // paras amaran susut (USC): susut terbesar DOT2 2025-2026 pada 8 x 0.01 lot, iaitu 0.80 setiap pip
const SPR=5;           // purata spread yang dianggap tinggi (pip): biasa 3.8 hingga 4.3, EA tolak entry atas 6
const PUTUS=90;        // EA dikira terputus selepas sekian saat tanpa data
const PG=15;           // baris sejarah setiap kali
let L=null,T=[],R=1,show=PG,S='on',cmd=null,msg='',netErr=false;

/* ---- format ---- */
const f=(v,n=2)=>(+v||0).toLocaleString('en-US',{minimumFractionDigits:n,maximumFractionDigits:n}),s=v=>(v>0?'+':v<0?'\u2212':'')+f(Math.abs(v)),k=v=>v>0?'up':v<0?'dn':'';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),pp=(v,u='pip')=>(v>=0?'+':'\u2212')+Math.abs(v).toFixed(0)+' '+u;
const B=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogo','Sep','Okt','Nov','Dis'],d2=n=>String(n).padStart(2,'0'),D=t=>new Date(t*1e3);
const hm=t=>d2(D(t).getHours())+':'+d2(D(t).getMinutes()),dm=t=>D(t).getDate()+' '+B[D(t).getMonth()];
const now=()=>DEMO?L.ts/1e3:Date.now()/1e3,age=()=>DEMO?(S==='off'?840:demoSec):Math.max(0,Date.now()/1e3-L.ts/1e3),off=()=>age()>PUTUS;
const E=(t,o={},x)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const a in o)e.setAttribute(a,o[a]);if(x!=null)e.textContent=x;return e};
const ago=x=>x<90?Math.round(x)+' saat':x<5400?Math.round(x/60)+' minit':x<172800?Math.round(x/3600)+' jam':Math.round(x/86400)+' hari';
let demoSec=4,tk=0;

/* ---- kad ---- */
const fl=()=>(L.tr?+L.tr.pl:0)+(L.tx?+L.tx.pl:0),   // tx = layer trend, berasingan dari layer dot
 from=()=>L.day-(R-1)*DAY,span=()=>T.filter(x=>x[1]>=from());
function status(){
 const o=off();$('app').className=o||netErr?'off':'';$('st').textContent=netErr?'Tiada sambungan internet':o?`EA terputus, ${ago(age())} lalu`:`EA hidup, ${ago(age())} lalu`;
 $('warn').hidden=!(o&&!netErr);if(o)$('warn').innerHTML=`<b>EA terputus sejak ${dm(now()-(DEMO?840:age()))}, ${hm(now()-(DEMO?840:age()))}.</b> Semak PC, internet dan MT5. Trade yang terbuka tidak diurus oleh EA selagi MT5 tertutup.`;
 control();
}
function control(){
 const b=$('auto'),dead=off()||netErr,v=cmd?.k==='auto'?cmd.v:!!L.auto;b.setAttribute('aria-checked',v);b.disabled=dead||!!cmd;
 $('ah').textContent=cmd?.k==='auto'?(cmd.v?'Menghidupkan EA':'Mematikan EA'):L.auto?'EA ON':'EA OFF';
 $('as').textContent=dead?'Tak boleh ditukar sekarang':cmd?.k==='auto'?'Menunggu PC sahkan':L.auto?'EA buka trade bila ada dot':L.tr||L.tx?'Tiada trade baru. Trade berjalan tetap diurus sampai tutup':'Tiada trade baru dibuka';
 const c=$('close'),z=cmd?.k==='close'||L.tr?.c||L.tx?.c;c.hidden=!L.tr&&!L.tx;c.disabled=dead||!!cmd||!!z;c.textContent=z?'MENUTUP...':'TUTUP SEMUA';
 // BUY/SELL dan TUTUP SEMUA bertukar tempat: kunci sekejap supaya jari tidak tertekan butang yang baru muncul
 const has=!!L.tr;if(had!==null&&had!==has){hold=Date.now()+2000;setTimeout(()=>{if(L)control()},2050)}had=has;const h=Date.now()<hold,od=cmd?.k==='buy'||cmd?.k==='sell';
 if(h)c.disabled=true;$('ord').hidden=has||!L.ord;for(const k of['buy','sell']){const x=$(k);x.disabled=dead||!!cmd||h||L.mkt===false;x.textContent=cmd?.k===k?'MEMBUKA...':`${k.toUpperCase()} x${L.ord}`}
 if(od&&!msg)$('cs').textContent='Menunggu EA buka trade';else $('cs').textContent=msg||(L.ord&&!has&&L.mkt===false?'BUY dan SELL boleh ditekan bila pasaran buka.':'');$('cs').style.marginTop=$('cs').textContent?'10px':0;
}
function cards(){
 const cur=esc(L.cur),pip=+L.pip||.1,o=L.tr,c=L.c||[],h=c.length?L.px-c[0][1]:0;
 price();gauge();
 const q=o?pips():h/pip;$('pd').textContent=o?pp(q)+' dari entry':pp(q)+' sejam ini';$('pd').className=k(q);
 $('ps').textContent=(L.mkt===false?'Pasaran tutup. ':'')+`XAUUSD, spread ${f(L.spr,1)} pip`;
 const dot=L.dot||[0,0],need=L.tf===false?2:3,V=[+dot[1],+L.m1,need>2?+L.m5:0],sum=V[0]+V[1]+V[2],dir=Math.sign(sum),sd=v=>v>0?'BUY':v<0?'SELL':'-',nm=['Dot','M1','M5'].slice(0,need),no=nm.filter((_,i)=>!dir||V[i]!==dir);
 // lampu syarat entry: arah majoriti menyala, yang lawan arah itu yang menahan entry
 const info=`<div class="row"><span class="dim">Syarat entry</span><b class="${no.length?'':'ok'}">${dir?`${need-no.length}/${need} ${sd(dir)}${no.length?', tunggu '+no.join(' + '):', masuk pada dot baru'}`:'Belum searah'}</b></div><div class="lamps">${nm.map((n,i)=>`<span class="${dir&&V[i]===dir?'on':V[i]?'no':''}"><i></i>${n} ${sd(V[i])}</span>`).join('')}</div><div class="row"><span class="dim">Dot terakhir</span><b>${dot[0]?sd(dot[1])+', '+hm(+dot[0]):'-'}</b></div>`;
 const X2=L.tx,tx=X2?`<div class="row"><span class="dim">Trend ${X2.d>0?'BUY':'SELL'} x${+X2.n} @ ${f(X2.e,L.dg)}</span><b class="${k(+X2.pl)}">${s(+X2.pl)}</b></div>`:'';
 $('open').innerHTML=o?`<div class="rows" style="margin-top:12px"><div class="row"><span class="dim">Entry</span><b>${f(o.e,L.dg)}</b></div><div class="row"><span class="dim">Stop untung</span><b>${+o.s?f(o.s,L.dg)+', kunci '+pp((o.s-o.e)*o.d/pip):+o.g?'Mula di '+f(o.g,L.dg):'Belum ada'}</b></div>${tx}${info}</div>`
  :`<h2>${X2?'Layer trend sedang berjalan':'Tiada trade'}</h2><div class="rows" style="margin-top:8px">${tx}${info}</div><div class="why"><small>Kenapa EA belum entry?</small><p>${esc(L.why)}</p></div>`;
 const A=span(),day=R===1,net=(day?+L.dn:A.reduce((a,x)=>a+x[4],0))+fl(),w=day?+L.dw:A.filter(x=>x[4]>0).length,l=day?+L.dl:A.length-w;
 $('hl').textContent='Untung '+(day?'hari ini':R+' hari');$('hv').className='big '+k(net);$('hv').textContent=s(net)+' '+L.cur;$('hs').textContent=`${w} menang, ${l} kalah`+(o||X2?`, termasuk trade berjalan`:'');
 // susut 30 hari dari puncak, dibanding dengan paras amaran
 let v=0,pk=0,mx=0;T.forEach(x=>{v+=x[4];pk=Math.max(pk,v);mx=Math.max(mx,pk-v)});v+=fl();pk=Math.max(pk,v);const nowDd=pk-v;mx=Math.max(mx,nowDd);
 const ref=HAD*(+L.pm||.8)/.8,bad=mx>ref,sp=+L.sprA,hi=sp>SPR,part=+L.cap>0?Math.min(1,L.left/L.cap):0;
 $('risk').innerHTML=`<div class="row"><span class="dim">Susut dari puncak hari ini</span><b>${f(L.dd)} ${cur}</b></div>`+(+L.lp?`<div class="row"><span class="dim">Baki had rugi harian ${+L.lp}%</span><b>${f(L.left)} ${cur}</b></div><div class="bar"><i style="width:${part*100}%;${part<.4?'background:var(--dn)':''}"></i></div>`:'')
 +`<div class="row"><span class="dim">Susut terbesar 30 hari</span><b class="${bad?'dn':''}">${f(mx)} ${cur}</b></div><div class="row"><span class="dim">Paras amaran susut</span><b>${f(ref,0)} ${cur}</b></div><div class="row"><span class="dim">Purata spread, ${+L.sprN} entry</span><b class="${hi?'dn':''}">${+L.sprN?f(sp,1)+' pip':'Belum ada'}${hi?', tinggi':''}</b></div>`
 +(bad?`<p class="warn" style="margin-top:12px">Susut dah melepasi paras amaran. Pertimbangkan OFF dulu.</p>`:'');
 $('tc').textContent=A.length+' trade';const Z=A.slice().reverse();
 $('list').innerHTML=Z.slice(0,show).map(x=>`<li><span class="tag ${x[2]<0?'s':''}">${x[2]>0?'BUY':'SELL'}</span><span>${dm(x[1])}, ${hm(x[1])}<br><small>${Math.max(1,Math.round((x[1]-x[0])/60))} minit @ ${f(x[3],L.dg)}</small></span><b class="${k(x[4])}">${s(x[4])}</b></li>`).join('')||'<li style="display:block" class="dim no">Belum ada trade.</li>';
 $('more').hidden=Z.length<=show;document.querySelectorAll('#rng button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.r===R));
}

/* ---- harga berpusing, cahaya latar, meter ---- */
let last=null;
function price(){
 const x=f(L.px,L.dg),el=$('px');el.setAttribute('aria-label','Harga '+x);
 if(el.children.length!==x.length||[...x].some((c,i)=>/\d/.test(c)!==(el.children[i].tagName==='I')))el.innerHTML=[...x].map(c=>/\d/.test(c)?'<i><u>'+[0,1,2,3,4,5,6,7,8,9].map(n=>`<s>${n}</s>`).join('')+'</u></i>':`<span>${c}</span>`).join('');
 [...x].forEach((c,i)=>{const e=el.children[i];if(e.tagName==='I')e.firstChild.style.transform=`translateY(${-c*10}%)`;else e.textContent=c});
 if(last!==null&&L.px!==last){el.className=L.px>last?'fu':'fd';setTimeout(()=>el.className='',160)}last=L.px;
 const q=L.tr?Math.max(-1,Math.min(1,pips()/60)):0;$('gu').style.opacity=q>0?.3+q*.6:L.tr?0:.12;$('gd').style.opacity=q<0?.3-q*.6:0;
}
const pips=()=>(L[L.tr.d>0?'px':'ask']-L.tr.e)*L.tr.d/(+L.pip||.1);
const GA='M30 160A140 140 0 0 1 310 160',GL=Math.PI*140;
function gauge(){
 const g=$('gauge'),o=L.tr;g.style.display=o?'':'none';$('gh').hidden=!o;if(!o)return;
 $('gh').innerHTML=`<h2>${o.d>0?'BUY':'SELL'} x${+o.n} sedang berjalan</h2><small>sejak ${hm(+o.t)}</small>`;
 if(!g.firstChild){const P=(id,st,w,x={})=>E('path',{id,d:GA,fill:'none',stroke:st,'stroke-width':w,...x});
  g.append(P('g0','#1a2438',16),P('g1','#58a6ff',34,{opacity:.16}),P('g2','#58a6ff',16),P('g3','#70d6be',5),E('g',{id:'gt'}),E('g',{id:'needle',style:'transform-origin:170px 160px'}),E('text',{id:'gv',class:'v',x:170,y:138,'text-anchor':'middle'}),E('text',{id:'gp',class:'p',x:170,y:161,'text-anchor':'middle'}),E('text',{id:'gs',x:170,y:188,'text-anchor':'middle'}));
  $('needle').append(E('path',{d:'M44 160L18 153L18 167Z',fill:'#fff'}))}
 const q=pips(),m=[100,200,300,500,1000,2000,5000].find(z=>z>=Math.abs(q)*1.05)||1e4,F=v=>Math.max(0,Math.min(1,(v/m+1)/2)),lock=+o.s?(o.s-o.e)*o.d/L.pip:null,start=+o.g?(o.g-o.e)*o.d/L.pip:null;
 const arc=(id,a,b)=>{const e=$(id),x=Math.min(a,b),w=Math.max(.0001,Math.abs(b-a));e.setAttribute('stroke-dasharray',`${w*GL} ${GL*2}`);e.setAttribute('stroke-dashoffset',-x*GL)},col=q>=0?'#58a6ff':'#f46876';
 arc('g1',.5,F(q));arc('g2',.5,F(q));$('g1').setAttribute('stroke',col);$('g2').setAttribute('stroke',col);$('g3').style.opacity=lock===null?0:1;if(lock!==null)arc('g3',.5,F(lock));
 $('needle').style.transform=`rotate(${F(q)*180}deg)`;
 const G=$('gt');G.replaceChildren();[[-m,'\u2212'+m,0],[0,'Entry',1],start&&start<m*.93?[start,'+'+start.toFixed(0),1]:null,[m,'+'+m,0]].filter(Boolean).forEach(([v,t,k])=>{const a=Math.PI*(1-F(v)),c=Math.cos(a),n=Math.sin(a);if(k)G.append(E('line',{x1:170+c*131,y1:160-n*131,x2:170+c*149,y2:160-n*149,stroke:'#e4eaf4','stroke-width':2}));G.append(k?E('text',{x:170+c*112,y:160-n*112+(v?3:6),'text-anchor':'middle'},t):E('text',{x:170+c*140,y:184,'text-anchor':'middle'},t))});
 $('gv').textContent=s(+o.pl);$('gv').style.fill=col;$('gp').textContent=L.cur+', '+pp(q);$('gs').textContent=lock!==null?'Untung dikunci '+pp(lock):start?'Trailing mula pada '+pp(start):'';
 g.setAttribute('aria-label',`Meter trade, ${pp(q)}, untung ${s(+o.pl)} ${L.cur}`);
}

/* ---- chart ---- */
const nice=(a,b,m=3)=>{const r=(b-a)/m||1,p=10**Math.floor(Math.log10(r)),q=[1,2,5,10].find(z=>z*p>=r)*p,o=[];for(let v=Math.ceil(a/q)*q;v<=b+1e-9;v+=q)o.push(v);return o};
const hook=(g,n,at,put)=>{let i=n-1;const go=m=>{i=Math.max(0,Math.min(n-1,m));g._b=i<n-1?n-1-i:0;put(i)};go(n-1-(g._b||0));g.onpointermove=g.onpointerdown=e=>go(at(e.clientX-g.getBoundingClientRect().left));g.onpointerleave=()=>go(n-1);g.onkeydown=e=>{if(/Arrow(Left|Right)/.test(e.key)){e.preventDefault();go(i+(e.key==='ArrowLeft'?-1:1))}}};
function candles(){
 const g=$('c0'),W=g.clientWidth,H=g.clientHeight,r=62,b=22,c=L.c||[];if(!W||!c.length)return;g.replaceChildren();const n=c.length,st=(W-r)/n,w=Math.max(2,st*.62),o=L.tr,X=i=>st*(i+.5);
 let lo=Math.min(...c.map(x=>x[3])),hi=Math.max(...c.map(x=>x[2]));const g0=hi-lo||1;(L.ma||[]).flat().forEach(v=>{if(v>lo-g0*.3&&v<hi+g0*.3){lo=Math.min(lo,v);hi=Math.max(hi,v)}});
 const ln=o?[[+o.e,o.d>0?'#58a6ff':'#f46876','',(o.d>0?'BUY ':'SELL ')+f(o.e,L.dg)],+o.s?[+o.s,'#70d6be','7 4','Stop '+pp((o.s-o.e)*o.d/L.pip)]:+o.g?[+o.g,'#93a0b8','2 4','Trailing mula']:null].filter(Boolean):[];
 ln.forEach(z=>{if(z[0]>lo-g0*.6&&z[0]<hi+g0*.6){lo=Math.min(lo,z[0]);hi=Math.max(hi,z[0])}});const pad=(hi-lo)*.07;lo-=pad;hi+=pad;const Y=v=>4+(hi-v)/(hi-lo)*(H-b-4),py=Y(L.px);
 nice(lo,hi,4).forEach(v=>{g.append(E('line',{x1:0,x2:W-r,y1:Y(v),y2:Y(v),stroke:'#1b2333'}));if(Math.abs(Y(v)-py)>16)g.append(E('text',{x:W,y:Y(v)+4,'text-anchor':'end'},f(v,1)))});
 [0,Math.floor(n/2),n-1].forEach((i,j)=>g.append(E('text',{x:j===2?W-r:X(i),y:H-3,'text-anchor':['start','middle','end'][j]},hm(c[i][0]))));
 if(o){let a=c.findIndex(x=>x[0]+60>o.t);if(a<0)a=0;const top=Y(hi),bot=Y(lo),y1=Math.max(top,Math.min(bot,Y(+o.e))),y2=Math.max(top,Math.min(bot,py)),col=pips()>=0?'#58a6ff':'#f46876',G=E('linearGradient',{id:'zf',x1:0,x2:0,y1:y2>y1?0:1,y2:y2>y1?1:0});G.append(E('stop',{offset:0,'stop-color':col,'stop-opacity':.03}),E('stop',{offset:1,'stop-color':col,'stop-opacity':.34}));g.append(G,E('rect',{x:X(a)-st/2,y:Math.min(y1,y2),width:W-r-X(a)+st/2,height:Math.abs(y2-y1),fill:'url(#zf)'}))}
 (L.ma||[]).forEach((a,j)=>{const d=a.map((v,i)=>(i?'L':'M')+X(i+n-a.length).toFixed(1)+' '+Y(v).toFixed(1)).join('');if(j)g.append(E('path',{d,fill:'none',stroke:'#ff2a50','stroke-width':11,opacity:.1}),E('path',{d,fill:'none',stroke:'#ff2a50','stroke-width':5,opacity:.24}));g.append(E('path',{d,fill:'none',stroke:j?'#ff2a50':'#7ec8e3','stroke-width':1.5}))});
 c.forEach((x,i)=>{const u=x[4]>=x[1],col=u?'#48b0a4':'#d6606e',a=Y(Math.max(x[1],x[4])),z=Y(Math.min(x[1],x[4]));g.append(E('line',{x1:X(i),x2:X(i),y1:Y(x[2]),y2:Y(x[3]),stroke:col}),E('rect',{x:X(i)-w/2,y:a,width:w,height:Math.max(1,z-a),fill:col}))});
 (L.dots||[]).forEach(d=>{const i=c.findIndex(x=>x[0]===d[0]);if(i>=0)g.append(E('circle',{cx:X(i),cy:Y(d[1]>0?c[i][3]:c[i][2])+(d[1]>0?8:-8),r:3.5,fill:d[1]>0?'#70b6ff':'#f08092'}))});
 ln.forEach(z=>{const y=Math.max(12,Math.min(H-b-2,Y(z[0])));g.append(E('line',{x1:0,x2:W-r,y1:y,y2:y,stroke:z[1],'stroke-width':1.5,'stroke-dasharray':z[2]}),E('text',{x:4,y:y+(y>30?-5:15),style:'fill:'+z[1]+';paint-order:stroke;stroke:#0f1420;stroke-width:4px;font-weight:600'},z[3]))});
 g.append(E('line',{x1:0,x2:W-r,y1:py,y2:py,stroke:'#56647e'}),E('rect',{x:W-r+3,y:py-10,width:r-3,height:20,rx:4,fill:'#33415c'}),E('text',{x:W-3,y:py+4.5,'text-anchor':'end',style:'fill:#fff'},f(L.px,L.dg>2?1:L.dg)));
 if(L.mkt!==false&&!off())g.append(E('circle',{class:'ping',cx:X(n-1),cy:py,r:4,fill:'#fff'}));g.append(E('circle',{cx:X(n-1),cy:py,r:4,fill:'#fff',stroke:'#0f1420','stroke-width':1.5}));
 const h=E('line',{y1:4,y2:H-b,stroke:'#93a0b8','stroke-dasharray':'2 3'});g.append(h);
 hook(g,n,x=>Math.floor(x/st),i=>{const x=c[i];h.setAttribute('x1',X(i));h.setAttribute('x2',X(i));h.setAttribute('opacity',i===n-1?0:1);$('t0').innerHTML=i===n-1?'<b>M1, satu jam terakhir</b>':`<b>${hm(x[0])}</b> buka ${f(x[1],L.dg)}, tinggi ${f(x[2],L.dg)}, rendah ${f(x[3],L.dg)}, tutup ${f(x[4],L.dg)}`});
}
function equity(){
 const g=$('c1'),W=g.clientWidth,H=g.clientHeight,l=50,r=10,b=24,a=from(),e=Math.max(now(),a+60);if(!W)return;g.replaceChildren();let v=+L.bal-T.reduce((x,y)=>x+y[4],0);const P=[];
 T.forEach(x=>{if(x[1]<a)v+=x[4]});P.push([a,v]);span().forEach(x=>{v+=x[4];P.push([x[1],v])});P.push([e,+L.bal+fl()]);
 let lo=Math.min(...P.map(p=>p[1])),hi=Math.max(...P.map(p=>p[1]));const pad=(hi-lo)*.1||10;lo-=pad;hi+=pad;const X=t=>l+(t-a)/(e-a)*(W-l-r),Y=z=>8+(hi-z)/(hi-lo)*(H-b-8);
 nice(lo,hi).forEach(z=>g.append(E('line',{x1:l,x2:W-r,y1:Y(z),y2:Y(z),stroke:'#1b2333'}),E('text',{x:l-8,y:Y(z)+4,'text-anchor':'end'},f(z,0))));
 [0,.5,1].forEach(q=>{const t=a+(e-a)*q;g.append(E('text',{x:X(t),y:H-4,'text-anchor':['start','middle','end'][q*2]},R===1?hm(t):dm(t)))});
 const d=P.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('');g.append(E('path',{d:d+`L${X(e)} ${H-b}L${l} ${H-b}Z`,fill:'#58a6ff',opacity:.1}),E('path',{d,fill:'none',stroke:'#58a6ff','stroke-width':2,'stroke-linejoin':'round'}));
 const h=E('line',{y1:8,y2:H-b,stroke:'#93a0b8'}),c=E('circle',{r:5,fill:'#58a6ff',stroke:'#0f1420','stroke-width':2});g.append(h,c);
 hook(g,P.length,x=>{let m=0;P.forEach((p,j)=>{if(Math.abs(X(p[0])-x)<Math.abs(X(P[m][0])-x))m=j});return m},i=>{const p=P[i],z=i===P.length-1;h.setAttribute('x1',X(p[0]));h.setAttribute('x2',X(p[0]));h.setAttribute('opacity',z?0:1);c.setAttribute('cx',X(p[0]));c.setAttribute('cy',Y(p[1]));$('t1').innerHTML=`<b>${f(p[1])} ${esc(L.cur)}</b> `+(z?(L.tr||L.tx?'termasuk trade berjalan':'sekarang'):`pada ${dm(p[0])}, ${hm(p[0])}`)});
}
let pick=0;
function calendar(){
 const V=i=>{const a=L.day-i*DAY,x=T.filter(q=>q[1]>=a&&q[1]<a+DAY);return i?[x.reduce((u,q)=>u+q[4],0),x.length]:[+L.dn+fl(),+L.dw+ +L.dl+(L.tr?1:0)+(L.tx?1:0)]},A=Array.from({length:30},(_,i)=>V(i)),mx=Math.max(1,...A.map(a=>Math.abs(a[0]))),wd=(D(L.day+DAY/2).getDay()+6)%7,first=28+wd,out=[];
 for(let i=first;i>=wd-6;i--){const v=A[i],t=L.day-i*DAY+DAY/2,ok=i>=0&&i<30,z=ok&&v[1]?v[0]:null,al=z===null?0:.22+.68*Math.sqrt(Math.abs(z)/mx),n=z===null?'':Math.abs(z)>=1000?(z/1000).toFixed(1)+'K':z.toFixed(0);
  out.push(`<button ${ok?`data-i="${i}" aria-pressed="${i===pick}"`:'disabled'} class="${z===null?'':'hv'}" style="${z===null?'':`background:rgb(${z>=0?'38 108 196':'190 48 72'}/${al.toFixed(2)})`}" aria-label="${dm(t)}${z===null?', tiada trade':', '+s(z)}">${D(t).getDate()}<b>${z===null?'&nbsp;':(z>0?'+':'')+n.replace('-','\u2212')}</b></button>`)}
 $('cal').innerHTML=['Is','Se','Ra','Kh','Ju','Sa','Ah'].map(x=>`<small>${x}</small>`).join('')+out.join('');
 const v=A[pick];$('t2').innerHTML=`<b>${s(v[0])} ${esc(L.cur)}</b> pada ${dm(L.day-pick*DAY+DAY/2)}, `+(v[1]?v[1]+' trade':'tiada trade');
}
$('cal').onclick=e=>{const b=e.target.closest('button[data-i]');if(b){pick=+b.dataset.i;calendar()}};
const draw=()=>{if(L){candles();equity()}},all=()=>{document.querySelectorAll('.view').forEach(e=>e.hidden=false);cards();calendar();status();draw()};

/* ---- arahan ke EA ---- */
let wait=0,had=null,hold=0;
const reply=k=>{const r=L.res||'';if(k==='close')return'EA dah terima arahan tutup.';if(k==='auto')return'';if(r.startsWith('TOLAK'))return'Trade tidak dibuka: '+r.slice(7)+'.';return L.tr?`${k.toUpperCase()} x${L.tr.n} dah dibuka.`:'EA dah hantar, tapi trade belum terbuka. Semak MT5.'};
async function send(kind,v){
 if(cmd||off()||netErr)return;msg='';cmd={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),k:kind,v};control();
 if(DEMO){setTimeout(()=>{if(kind==='auto')L.auto=v;else if(kind!=='close'){const d=kind==='buy'?1:-1,e=d>0?L.ask||L.px:L.px;L.tr={t:now(),d,n:L.ord,lot:.08,e,s:0,g:e+d*50*L.pip,pl:0,c:false};L.res=''}else{L.bal+=fl();L.dn+=fl();L.dw++;if(L.tr)T.push([L.tr.t,now(),L.tr.d,L.tr.e,L.tr.pl]);L.tr=L.tx=null;L.why=L.auto?'Menunggu dot baru':'EA OFF: tiada trade baru'}if(!L.auto)L.why='EA OFF: tiada trade baru';cmd=null;msg=kind==='close'?'Semua trade dah ditutup.':reply(kind);all()},1500);return}
 try{await api('cmd','PUT',cmd);wait=Date.now()+45000;nextAt=Date.now()+2500}catch(e){if(kind==='buy'||kind==='sell'){wait=Date.now()+45000;nextAt=Date.now()+2500;return}cmd=null;msg='Arahan tak sampai. Cuba lagi.';control()}   // BUY/SELL: mungkin sudah sampai, jadi tunggu jawapan EA
}
$('auto').onclick=()=>send('auto',!L.auto);$('close').onclick=()=>send('close');for(const k of['buy','sell'])$(k).onclick=()=>{if(!L.tr&&L.mkt!==false&&Date.now()>=hold)send(k)};
$('rng').onclick=e=>{const b=e.target.closest('button');if(b){R=+b.dataset.r;show=PG;all()}};$('more').onclick=()=>{show+=20;cards()};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('app').dataset.tab=b.dataset.t;document.querySelectorAll('#tabs button').forEach(x=>x.setAttribute('aria-pressed',x===b));scrollTo(0,0);draw()};
const fold=o=>{$('app').dataset.cal=o?1:0;$('calb').setAttribute('aria-expanded',!!o)};
{let v=null;try{v=localStorage.getItem('wg-cal')}catch{}fold(v===null?innerWidth>=700:v==='1')}   // handphone: asal berlipat
$('calb').onclick=()=>{const o=$('app').dataset.cal!=='1';fold(o);try{localStorage.setItem('wg-cal',o?1:0)}catch{}};
const ro=new ResizeObserver(draw);ro.observe($('c0'));ro.observe($('c1'));

/* ---- data contoh ---- */
if(DEMO){
 const set=x=>{S=x;const z=JSON.parse(JSON.stringify(window.SAMPLE));L=z.live;L.ord=8;L.pip=L.pip||.1;had=null;T=z.hist.t;cmd=null;msg='';if(S==='no'){L.tr=null;L.why='SELL ditahan: harga dalam zone demand'}all();document.querySelectorAll('#dm button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===S))};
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
function logout(){ref=null;tok='';box='';store.set(null);L=null;hv=null;cmd=null;document.querySelectorAll('.view').forEach(e=>e.hidden=true);$('out').hidden=$('warn').hidden=true;$('login').hidden=false;$('st').textContent='Belum log masuk'}
let nextAt=0;
async function poll(now){
 if(busy||!ref||document.hidden||(now!==true&&Date.now()<nextAt))return;busy=true;
 try{
  const l=await api('live');if(!ref){busy=false;return}   // sudah log keluar semasa menunggu: jangan papar data
  if(!l){box='';$('st').textContent='Menunggu data pertama dari EA'}else{
   if(l.hv!==hv){const h=await api('hist');if(!ref){busy=false;return}if(h){T=(h.t||[]);if(h.hv===l.hv)hv=l.hv}}
   L=l;netErr=false;if(cmd&&L.ack===cmd.id){msg=reply(cmd.k);cmd=null}
   else if(cmd&&Date.now()>wait){const dead=cmd;cmd=null;msg=dead.k==='buy'||dead.k==='sell'?'PC tak jawab. Semak trade di MT5 sebelum tekan lagi.':'PC tak jawab. Arahan dibatalkan.';const id=dead.id;api('cmd').then(c=>{if(c?.id===id)return api('cmd','DELETE')}).catch(()=>{})}
   if(!L.tr&&!L.tx&&msg.startsWith('EA dah terima'))msg='Semua trade dah ditutup.';if(!L.tr&&/^(BUY|SELL)/.test(msg)||(L.tr||L.tx)&&/^(Semua|Trade tidak|EA dah hantar|PC tak)/.test(msg))msg='';all()}
 }catch(e){if(e.message!=='login'&&L){netErr=true;status()}else if(!L&&ref)$('st').textContent='Tak dapat sambung, cuba lagi'}
 busy=false;nextAt=Date.now()+(!L||L.tr||L.tx||cmd||netErr?4000:9000);   // jimat data bila tiada trade
}
if(!DEMO){
 $('login').onsubmit=async e=>{e.preventDefault();$('le').textContent='';try{const r=await get(AUTH+'?key='+encodeURIComponent(C.key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:$('em').value.trim(),password:$('pw').value,returnSecureToken:true})}),j=await r.json();
  if(!r.ok){$('le').textContent=/TOO_MANY/.test(j.error?.message)?'Terlalu banyak cubaan. Tunggu sekejap.':'Email atau kata laluan salah.';return}tok=j.idToken;ref=j.refreshToken;end=Date.now()+3e6;store.set(ref);$('pw').value='';$('login').hidden=true;$('out').hidden=false;$('st').textContent='Menyambung';poll(true)}catch{$('le').textContent='Tiada sambungan internet.'}};
 $('out').onclick=logout;if(ref)$('out').hidden=false;else logout();poll(true);setInterval(()=>{if(L)status();poll()},1000);document.addEventListener('visibilitychange',()=>poll(true));addEventListener('online',()=>poll(true));addEventListener('pageshow',()=>poll(true));
}

/* ---- skrin pembuka ---- */
{const e=$('splash');let seen=false;try{seen=sessionStorage.getItem('wg-s');sessionStorage.setItem('wg-s',1)}catch{}if(seen)e.remove();else setTimeout(()=>{e.className='go';setTimeout(()=>e.remove(),500)},1350)}
}
