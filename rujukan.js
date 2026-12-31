// Kad rujukan pasaran: DXY, emas dan makro. Formula sama dengan Waddey Signal Zone. Bacaan sahaja, tidak menyentuh EA.
{
const box=document.getElementById('a-ref'),app=document.getElementById('app');
const EP=['wss://api.derivws.com/trading/v1/options/ws/public','wss://ws.derivws.com/websockets/v3?app_id=1089'],MK='https://ajwadzaidi69.github.io/WADDEYFX/signalzone/makro.json';
const PAIRS=[['frxEURUSD',-1,.576,'EUR/USD'],['frxUSDJPY',1,.136,'USD/JPY'],['frxGBPUSD',-1,.119,'GBP/USD'],['frxUSDCAD',1,.091,'USD/CAD'],['frxUSDCHF',1,.036,'USD/CHF'],['frxAUDUSD',-1,.042,'AUD/USD']];
const BULL='var(--rg)',BEAR='var(--rr)',MUT='var(--rm)',KEY='wg-rujukan',EVERY=300;
let fold=false;try{fold=localStorage.getItem('wg-reflipat')==='1'}catch{}
let D={},open={},busy=false,next=0;try{D=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const sec=()=>Date.now()/1e3,ema=(a,l)=>{const k=2/(l+1);let e=a[0];return a.map(v=>e=v*k+e*(1-k))},trend=a=>{const n=a.length-1,x=ema(a,20),y=ema(a,50);return x[n]>y[n]&&x[n]>x[n-3]?1:x[n]<y[n]&&x[n]<x[n-3]?-1:0};

/* ---- ambil data ---- */
function connect(url){return new Promise((ok,no)=>{const s=new WebSocket(url),W=new Map();let id=0;const t=setTimeout(()=>{s.close();no(Error('lambat'))},10000);
 const end=()=>{clearTimeout(t);no(Error('putus'));W.forEach(p=>p[1](Error('putus')));W.clear()};s.onerror=s.onclose=end;
 s.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}const p=W.get(m.req_id);if(!p)return;W.delete(m.req_id);m.error?p[1](Error(m.error.code)):p[0](m)};
 s.onopen=()=>{clearTimeout(t);ok({close:()=>s.close(),ask:o=>new Promise((a,b)=>{if(s.readyState!==1)return b(Error('putus'));const i=++id;W.set(i,[a,b]);setTimeout(()=>{if(W.delete(i))b(Error('lambat'))},12000);s.send(JSON.stringify({...o,req_id:i}))})})}})}
// Deriv kerap menjawab ralat secara rawak: ulang simbol yang gagal sahaja, simpan yang sudah berjaya untuk cubaan seterusnya
const got=new Map();
async function candles(ws,y,count,min){const g=got.get(y);if(g&&sec()-g.at<240)return g.c;let err;for(let n=0;n<12;n++){try{const c=((await ws.ask({ticks_history:y,end:'latest',style:'candles',granularity:3600,count,adjust_start_time:1})).candles||[]).map(b=>({t:+b.epoch,h:+b.high,l:+b.low,c:+b.close}));if(c.length>=min){got.set(y,{at:sec(),c});return c}err=Error('kurang')}catch(e){err=e;if(e.message==='putus')break}await new Promise(r=>setTimeout(r,Math.min(1500,300*(n+1))))}throw err}
function usdOf(C){   // indeks dolar anggaran dari 6 pasangan
 const M=C.map(c=>new Map(c.map(b=>[b.t,b.c]))),ts=C[0].map(b=>b.t).filter(t=>M.every(m=>m.has(t)));if(ts.length<60)throw Error('kurang');const W=PAIRS.reduce((a,p)=>a+p[2],0);
 const x=ts.map(t=>PAIRS.reduce((a,p,i)=>a+p[1]*p[2]*Math.log(M[i].get(t)),0)/W),n=x.length-1,ch=b=>(Math.exp(x[n]-x[Math.max(0,n-b)])-1)*100;
 return{h1:ch(1),h4:ch(4),d1:ch(24),w1:ch(120),tr:trend(x),at:sec(),pairs:C.map((c,i)=>{const m=c.length-1,r=(c[m].c/c[Math.max(0,m-24)].c-1)*100;return{n:PAIRS[i][3],r,u:r*PAIRS[i][1]}})}}
function goldOf(x,ag){
 const m=x.length-1,ch=b=>(x[m].c/x[Math.max(0,m-b)].c-1)*100,a=x.slice(-24),w=x.slice(-120),hi=Math.max(...a.map(b=>b.h)),lo=Math.min(...a.map(b=>b.l)),h5=Math.max(...w.map(b=>b.h)),l5=Math.min(...w.map(b=>b.l)),k=ag?ag.length-1:0;
 return{h1:ch(1),h4:ch(4),d1:ch(24),w1:ch(120),tr:trend(x.map(b=>Math.log(b.c))),hi,lo,h5,l5,pos5:(x[m].c-l5)/((h5-l5)||1)*100,ag24:k>=24?(ag[k].c/ag[k-24].c-1)*100:null,at:sec()}}
async function load(){
 if(busy||box.hidden||document.hidden||app.dataset.tab!=='main'||sec()<next)return;busy=true;next=sec()+15;let ws=null,ok=true;
 const macro=(async()=>{const r=await fetch(MK,{cache:'no-store'});if(!r.ok)throw 0;const m=await r.json();if(m&&(m.yield||m.cot))D.makro=m})().catch(()=>{ok=false});
 try{for(const u of EP){try{ws=await connect(u);break}catch{}}if(!ws)throw 0;
  const res=await Promise.allSettled([Promise.all(PAIRS.map(p=>candles(ws,p[0],150,60))).then(c=>{D.usd=usdOf(c)}),(async()=>{const x=await candles(ws,'frxXAUUSD',150,60);D.gold=goldOf(x,await candles(ws,'frxXAGUSD',30,25).catch(()=>null))})()]);
  if(res.some(r=>r.status==='rejected'))ok=false}catch{ok=false}finally{ws?.close()}
 await macro;next=sec()+(ok?EVERY:15);if(ok)got.clear();try{localStorage.setItem(KEY,JSON.stringify(D))}catch{}busy=false;draw()}

/* ---- papar ---- */
const pc=v=>(Math.abs(v)<.005?'':v>0?'+':'')+(Math.abs(v)<.005?0:v).toFixed(2)+'%',clamp=v=>Math.max(-1,Math.min(1,v)),nf=v=>Number(v).toLocaleString('en-US'),px=v=>v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const old=o=>{if(sec()-o.at<1200)return'';const d=new Date(o.at*1e3);return' · data '+(sec()-o.at>72e3?d.getDate()+'/'+(d.getMonth()+1)+' ':'')+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const two=(k,v,c='')=>`<div><span>${k}</span><b${c?` style="color:${c}"`:''}>${v}</b></div>`,tone=v=>v>0?BULL:v<0?BEAR:'';
const more=(id,t)=>`<button type="button" data-o="${id}" aria-expanded="${!!open[id]}">${t} <i>${open[id]?'▴':'▾'}</i></button>`,wait=n=>`<div class="r1"><span class="rk">${n}</span><span class="rk">Memuatkan</span></div>`;
const row=(id,nm,lab,col,pos,bar,g,tc,msg,btn,det)=>`<div class="r1"><span class="rk">${nm}</span><b class="rl" style="color:${col}">${lab}</b><div class="rbar ${bar}"><span style="left:${50+pos*50}%"></span></div><b class="rv" style="color:${col}">${pc(g.d1)}</b><span class="rk">24j</span></div><div class="r2"><span>1j <b>${pc(g.h1)}</b></span><span>4j <b>${pc(g.h4)}</b></span><span>5h <b>${pc(g.w1)}</b></span><span>Trend <b style="color:${tc}">${g.tr>0?'▲':g.tr<0?'▼':'–'}</b></span>${more(id,btn)}</div><div class="r3">${msg}${old(g)}</div>${open[id]?`<div class="rd2 ${id}">${det}</div>`:''}`;
const usdS=()=>D.usd?D.usd.d1*.7+D.usd.h4*.3:0;
function dUsd(){const u=D.usd;if(!u)return wait('DXY');const v=usdS(),l=v>=.25?2:v>=.08?1:v<=-.25?-2:v<=-.08?-1:0,g=D.gold,odd=g&&Math.abs(u.d1)>=.1&&Math.abs(g.d1)>=.2&&Math.sign(g.d1)===Math.sign(u.d1)?' · ⚠️ emas searah USD':'';
 return row('usd','DXY',['LEMAH','SEDIKIT LEMAH','NEUTRAL','SEDIKIT KUAT','KUAT'][l+2],l>0?BEAR:l<0?BULL:MUT,clamp(v/.5),'',u,tone(-u.tr),(l>=1?'Menekan emas sekarang':l<=-1?'Menyokong emas sekarang':'USD tenang')+odd,'Pasangan',u.pairs.map(p=>two(p.n,pc(p.r),tone(-p.u))).join(''))}
function dGold(){const g=D.gold;if(!g)return wait('EMAS');const v=g.d1*.7+g.h4*.3,l=v>=.8?2:v>=.3?1:v<=-.8?-2:v<=-.3?-1:0,s=usdS();
 const a=D.usd&&Math.abs(s)>=.08&&l?(Math.sign(s)!==Math.sign(l)?' · ✓ selari USD':' · ⚠️ searah USD'):'',b=g.ag24!==null&&l&&Math.abs(g.ag24)>=.3?(Math.sign(g.ag24)===Math.sign(l)?' · ✓ perak searah':' · ⚠️ perak lawan arah'):'';
 return row('gold','EMAS',['LEMAH','SEDIKIT LEMAH','NEUTRAL','SEDIKIT KUAT','KUAT'][l+2],l>0?BULL:l<0?BEAR:MUT,clamp(v/1.6),'g',g,tone(g.tr),(l>=1?'Momentum 24j naik':l<=-1?'Momentum 24j turun':'Emas mendatar')+a+b,'Butiran',
  two('Tinggi 24j',px(g.hi))+two('Rendah 24j',px(g.lo))+two('Julat 24j',nf(Math.round((g.hi-g.lo)/.1))+' pip')+two('Tinggi 5h',px(g.h5))+two('Rendah 5h',px(g.l5))+two('Dalam julat 5h',Math.round(g.pos5)+'%')+(g.ag24!==null?two('Perak 24j',pc(g.ag24),tone(g.ag24)):''))}
function dMac(){const m=D.makro;if(!m)return wait('MAKRO')+`<div class="r3 end"><span></span>${FB}</div>`;const y=m.yield,c=m.cot,sg=(v,n)=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(n),B=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogo','Sep','Okt','Nov','Dis'],dt=d=>+String(d).slice(8,10)+' '+(B[+String(d).slice(5,7)-1]||''),age=d=>(Date.now()-Date.parse(d+'T00:00:00Z'))/864e5,fresh=y&&age(y.d)<=8;
 const l=!fresh?0:y.c20>=.1?1:y.c20<=-.1?-1:0,bp=c?c.l/(c.l+c.s)*100:0,chg=v=>(v>0?'+':v<0?'−':'')+nf(Math.abs(Math.round(v)));
 return`<div class="r1"><span class="rk">MAKRO</span><b class="rl" style="color:var(--ry)">${fresh?['YIELD TURUN','YIELD MENDATAR','YIELD NAIK'][l+1]:'DATA LAMA'}</b><span class="rs"></span>${y?`<b class="rv">${y.v.toFixed(2)}%</b><span class="rk">${dt(y.d)}</span>`:''}</div><div class="r2">${y?`<span>5h <b>${sg(y.c5,2)}</b></span><span>20h <b>${sg(y.c20,2)}</b></span>`:''}${c?`<span>COT BUY <b>${bp.toFixed(0)}%</b> (${c.pct>=90?'sesak BUY':c.pct<=10?'paling sedikit BUY':'biasa'})</span>`:''}${more('mak','Butiran')}</div>${c?`<div class="rcot" role="img" aria-label="COT: BUY ${bp.toFixed(0)}%, SELL ${(100-bp).toFixed(0)}%"><i style="width:${bp}%"></i></div>`:''}<div class="r3 end"><span>${!fresh?'Real yield belum dikemas kini':l>0?'Biasanya menekan emas':l<0?'Biasanya menyokong emas':'Kesan pada emas neutral'} · bukan signal</span>${FB}</div>${open.mak&&c?`<div class="rd2 mak">${two('BUY',nf(c.l))+two('SELL',nf(c.s))+two('BUY minggu ini',chg(c.dl))+two('SELL minggu ini',chg(c.ds))+two('Aras 3 tahun',(+c.pct)+'%')+two('Laporan COT',dt(c.d)+(age(c.d)<=15?'':' · lama'))}</div>`:''}`}
const FB='<button type="button" data-lipat="1">Lipat <i>▴</i></button>',LV=['lemah','sedikit lemah','neutral','sedikit kuat','kuat'];
function line(){   // satu baris bila dilipat
 const u=D.usd,g=D.gold,y=D.makro?.yield,v=usdS(),a=v>=.25?2:v>=.08?1:v<=-.25?-2:v<=-.08?-1:0,w=g?g.d1*.7+g.h4*.3:0,b=w>=.8?2:w>=.3?1:w<=-.8?-2:w<=-.3?-1:0,c=y&&(Date.now()-Date.parse(y.d+'T00:00:00Z'))/864e5<=8?(y.c20>=.1?'naik':y.c20<=-.1?'turun':'mendatar'):'lama';
 const p=(n,t,col)=>`<u>${n} <b style="color:${col}">${t}</b></u>`;return`<span>${[p('DXY',u?LV[a+2]:'...',a>0?BEAR:a<0?BULL:MUT),p('EMAS',g?LV[b+2]:'...',b>0?BULL:b<0?BEAR:MUT),p('YIELD',y?c:'...','var(--ry)')].join(' · ')}</span><i>▾</i>`}
function draw(){const F=document.getElementById('ref-fold');F.hidden=!fold;F.setAttribute('aria-expanded',!fold);if(fold)F.innerHTML=line();for(const i of['usd','gold','mak'])document.getElementById('ref-'+i).hidden=fold;if(fold)return;for(const[i,f]of[['usd',dUsd],['gold',dGold],['mak',dMac]]){let h;try{h=f()}catch{h=wait({usd:'DXY',gold:'EMAS',mak:'MAKRO'}[i])}document.getElementById('ref-'+i).innerHTML=h}}
box.onclick=e=>{if(e.target.closest('#ref-fold,[data-lipat]')){fold=!fold;try{localStorage.setItem('wg-reflipat',fold?1:0)}catch{}draw();return}const b=e.target.closest('button[data-o]');if(b){const i=b.dataset.o;open[i]=!open[i];draw();box.querySelector(`[data-o="${i}"]`)?.focus({preventScroll:true})}};
draw();load();setInterval(load,2000);setInterval(()=>{if(!document.hidden&&!box.hidden)draw()},60000);document.addEventListener('visibilitychange',load);
}
