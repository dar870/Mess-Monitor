function sub(){
  un.forEach(u=>u());un=[];ldd={};fxP.clear();
  for(const k of Object.keys(S.c)){
   if(DB)un.push(DB.collection(path(k)).onSnapshot(q=>{const o={};q.docs.forEach(d=>{if(SID.test(d.id))o[d.id]=d.data()});S.c[k]=o;
    if(!(q.metadata&&q.metadata.fromCache))ldd[k]=1;
    if((k=='bazar'||k=='costs')&&ldd.bazar&&ldd.costs){CMP[PFX+S.month]=sum(Object.values(S.c.bazar||{}))+sum(L('costs'));CMPT[PFX+S.month]=Date.now()}
    refresh()},e=>{if(e&&e.code=='permission-denied')dataDenied();else toast('সিঙ্ক সমস্যা')}));
   else{S.c[k]=LS[path(k)]||{};ldd[k]=1}}
  refresh()}
/* ডাটা পড়তে permission-denied: সদস্যপদ গেছে, নাকি সত্যিই Rules সমস্যা — আলাদা করে দেখায় */
let pdBusy=false;
function dataDenied(){
  const rules=()=>{$('#bd').textContent='অনুমতি নেই';toast('অ্যাক্সেস নেই — Firestore Rules যাচাই করুন')};
  if(!FBM)return rules();
  if(!MID||!FS||!ME||pdBusy)return;
  pdBusy=true;
  const gone=()=>{if(MID){toast('আপনি আর এই মেসের সদস্য নন');kick()}};
  FS.collection('messes').doc(MID).get().then(d=>{if(d.exists&&(d.data().roles||{})[ME.uid])rules();else gone()}).catch(e=>{if(e&&e.code=='permission-denied')gone();else rules()}).then(()=>{pdBusy=false})}
let FSIG='';
const fsig=k=>k+'|'+S.month+'|'+(isAdm()?1:0)+'|'+(k=='dep'||k=='bazar'||k=='costs'?L('members').map(m=>m.id+':'+m.name).join(','):'');
function formKeep(){const o={};document.querySelectorAll('#form [id]').forEach(e=>{if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName))o[e.id]={v:e.value,c:e.checked,m:e.dataset.m,u:e.dataset.u}});return o}
function formBack(o){for(const[id,st]of Object.entries(o)){const e=document.getElementById(id);if(!e||!e.closest('#form'))continue;
  if(e.type=='checkbox')e.checked=st.c;else{if(e.tagName=='SELECT'&&![...e.options].some(x=>x.value===st.v))continue;e.value=st.v}
  if(st.m)e.dataset.m=st.m;if(st.u)e.dataset.u=st.u}
  if($('#a1d'))dtSync();spCls()}
let _rt;function refresh(){clearTimeout(_rt);_rt=setTimeout(refreshNow,30)}
let _vh='';
function setView(h,force,anim){
 const v=document.getElementById('view');if(!v)return;
 if(!force&&!anim&&h===_vh)return;
 const sel='.ds,.rp,.sc,table',y=window.scrollY,sl=anim?[]:[...v.querySelectorAll(sel)].map(e=>e.scrollLeft);
 if(!anim)v.style.minHeight=v.offsetHeight+'px';
 v.classList.toggle('fx',!!anim);
 v.innerHTML=h;_vh=h;
 if(!anim){[...v.querySelectorAll(sel)].forEach((e,i)=>{if(sl[i])e.scrollLeft=sl[i]});if(Math.abs(window.scrollY-y)>1)window.scrollTo(0,y);requestAnimationFrame(()=>{v.style.minHeight=''})}}
function refreshNow(){
 syncAdm();fxSync();
 const a=document.activeElement;
 if(!(a&&a.closest&&a.closest('#view')))setView(R(cur,true));
 if(cur!='meals'&&!eid&&!(a&&a.closest&&a.closest('#form'))){const sg=fsig(cur);if(sg!==FSIG){const kp=formKeep();$('#form').innerHTML=form(cur);FSIG=sg;formBack(kp)}}
 if(!(a&&a.id=='mess'))$('#mess').value=mess();msSync();syncLogo()}
var MEDIT=false,_mst;
function msSync(){const i=document.getElementById('mess'),t=document.getElementById('messT');if(i&&t)t.textContent=i.value||i.placeholder||''}
function msRow(){return document.querySelector('.hero .mrow')}
function msTap(ev){const r=msRow();if(!r||MEDIT)return;if(!isAdm())return toast('শুধু অ্যাডমিন মেসের নাম বদলাতে পারেন');r.classList.add('sel');clearTimeout(_mst);_mst=setTimeout(()=>{if(!MEDIT)r.classList.remove('sel')},4000)}
function msEdit(ev){if(ev)ev.stopPropagation();const r=msRow(),i=document.getElementById('mess');if(!r||!i)return;if(!isAdm())return toast('শুধু অ্যাডমিন মেসের নাম বদলাতে পারেন');
 MEDIT=true;clearTimeout(_mst);r.classList.add('sel','ed');i.readOnly=false;i.focus();try{i.setSelectionRange(i.value.length,i.value.length)}catch(e){}}
function msEnd(){MEDIT=false;const r=msRow(),i=document.getElementById('mess');if(r)r.classList.remove('ed','sel');if(i)i.readOnly=true;msSync()}
document.addEventListener('click',e=>{const r=msRow();if(r&&!MEDIT&&r.classList.contains('sel')&&!r.contains(e.target))r.classList.remove('sel')});
function monSync(){const i=document.getElementById('mon'),t=document.getElementById('monT');if(!i||!t)return;let en=false;try{en=LANG=='en'}catch(e){}
 const v=/^\d{4}-\d{2}$/.test(i.value)?i.value:(typeof S!='undefined'&&S.month);if(!v)return;
 try{t.textContent=new Date(v+'-01T00:00:00Z').toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'})}catch(e){t.textContent=v}}
function chM(v){setTimeout(monSync,0);if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(v||'')){$('#mon').value=S.month;return}{eid=null;pend={};S.month=v;negSeen=new Set();for(const q of ['meals','bazar','costs','dep','pay'])S.c[q]={};payReset();sub();$('#form').innerHTML=form(cur);FSIG=fsig(cur)}}

let _cc=null;
function calc(){
 const K=[S.month,MUT,S.c.members,S.c.cfg,S.c.meals,S.c.bazar,S.c.costs,S.c.dep,S.c.pay],np=Object.keys(pend).length;
 if(!np&&_cc&&_cc.k.every((v,i)=>v===K[i]))return _cc.v;
 const v=calc0();if(!np)_cc={k:K,v};return v}
function calc0(){
 const D=dim(),M=L('members'),Bz=L('bazar'),Co=L('costs'),Dp=L('dep'),Py=L('pay'),
 tm=M.reduce((a,m)=>{for(let d=1;d<=D;d++)a+=mv(d,m.id);return a},0),tb=sum(Bz),mb=sum(Bz.filter(x=>x.m)),bt=sum(Co),fo=sum(Co.filter(x=>!x.m)),td=sum(Dp),tc=tb,fb=td-(tb-mb)-fo,rate=tm?tb/tm:0,fz=tm?0:tb/(M.length||1),share=bt/(M.length||1);
 const rows=M.map(m=>{let ml=0;for(let d=1;d<=D;d++)ml+=mv(d,m.id);
  const sh=Co.reduce((a,x)=>a+shOf(x,m,M.length||1,M),0),mc=ml*rate+fz,tot=mc+sh,dp=sum(Dp.filter(x=>x.m==m.id)),bz=sum(Bz.filter(x=>x.m==m.id)),oc=sum(Co.filter(x=>x.m==m.id));
  const bal=dp+bz+oc-tot,gv=sum(Py.filter(x=>x.from==m.id)),got=sum(Py.filter(x=>x.to==m.id));let rem=Math.round((bal+gv-got)*100)/100;if(Math.abs(rem)<0.01)rem=0;
  return{m,ml,mc,share:sh,tot,dp,bz,oc,bal,gv,got,rem}});
 return{D,M,Bz,Co,Dp,Py,tm,tb,mb,fb,fo,bt,td,tc,rate,fz,share,rows}}

const sxs=(ic,h,h2,l,v,sm,tl)=>`<div class="sx"><div class="sx-hero hz" style="--h:${h};--h2:${h2}"><i>${ic}</i><span>${l}</span><b>${v}</b><small>${sm}</small></div>${tl.map((t,i)=>`<div class="sx-t sx-${t[0]}${tl.length%2&&i==tl.length-1?' sx-wide':''}"><i>${t[1]}</i><span>${t[2]}</span><b>${t[3]}</b></div>`).join('')}</div>`;
const sxs2=(...a)=>sxs(...a).replace('class="sx"','class="sx lt"');
const en=(ic,c,t,s,a,ac)=>`<div class="en" style="--c:${c}"><i class="ei">${ic}</i><div class="eb"><b>${t}</b><small>${s}</small></div><div class="er"><b>${a}</b>${ac?`<span class="ea">${ac}</span>`:''}</div></div>`;
const CI={'মুদি (চাল-ডাল-তেল)':['🌾','245,158,11'],'সবজি':['🥬','16,185,129'],'মাছ-মাংস-ডিম':['🐟','244,63,94'],'দুধ-ফল':['🥛','14,165,233']},ci=t=>/ভাড়া/.test(t)?'🏠':/বিদ্যুৎ/.test(t)?'⚡':/গ্যাস/.test(t)?'🔥':/পানি/.test(t)?'💧':/ওয়াই|নেট/.test(t)?'📶':/বুয়া|বেতন/.test(t)?'🧹':'🧾';
function bzUI(C){const l=fl(C.Bz,1),mx=Math.max(0,...C.Bz.map(x=>n(x.amt)));
 return sxs('🛒','180,83,9','217,119,6','মোট বাজার',tk(C.tb),f(C.Bz.length)+'টি এন্ট্রি',[['f','👥','সদস্যরা বাজার করেছেন',tk(C.mb)],['g','🏦','মেস ফান্ড থেকে বাজার',tk(C.tb-C.mb)],['b','💰','মেস ফান্ডে জমা',tk(C.td)],['e','⚖️',fbl(C),fbv(C)]])
 +'<h3>বাজারের তালিকা</h3>'+(bzGroups(l).map(o=>`<div onclick="bzV('${o.k}')" style="cursor:pointer">${en(o.k?'🧑':'🏦',o.k?'16,185,129':'14,165,233',esc(o.k?nm(o.k):'মেস ফান্ড'),f(o.a.length)+'টি বাজার · '+ds(o.a[0].d)+(o.a[0].d!=o.a[o.a.length-1].d?' – '+ds(o.a[o.a.length-1].d):''),tk(o.t),'<button class="x">🧾 ভাউচার</button>')}</div>`).join('')||'<div class="py-empty">🛒<br>এখনো কোনো বাজার নেই</div>')
 +'<h3>খাতওয়ারি ব্যয়</h3>'+bars(CAT.map(c=>[c,sum(C.Bz.filter(x=>x.cat==c))]).filter(x=>x[1]))}
function dpUI(C){const l=fl(C.Dp,1);
 return sxs('💰','3,105,161','14,165,233','মেস ফান্ডে জমা',tk(C.td),f(C.Dp.length)+'টি জমা',[['f','👥','জমাকারী',f(new Set(C.Dp.map(x=>x.m)).size)+' জন'],['c','📊','গড় জমা',tk(C.Dp.length?C.td/C.Dp.length:0)]])
 +'<h3>জমার তালিকা</h3>'+(l.map(x=>en('💰','14,165,233',esc(nm(x.m)),ds(x.d),tk(x.amt),X('dep',x.id,1)[0])).join('')||'<div class="py-empty">💰<br>এখনো কোনো জমা নেই</div>')
 +'<h3>সদস্যভিত্তিক জমা</h3>'+bars(C.rows.map(r=>[r.m.name,r.dp]).filter(x=>x[1]))}
const tbl=(h,r,ft,ed)=>{if(ed){h=[...h,''];if(ft)ft=[...ft,'']}
 return `<table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${r.length?r.map(x=>`<tr>${x.map(c=>`<td>${c}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${h.length}" class="em">কোনো তথ্য নেই</td></tr>`}</tbody>${ft?`<tfoot><tr>${ft.map(c=>`<td>${c}</td>`).join('')}</tr></tfoot>`:''}</table>`};
let DEL_P={};
const X=(k,id,ed)=>{if(!ed)return[];const ar=DEL_P.key===k+'_'+id&&Date.now()<DEL_P.until;return[`${k=='members'?`<button class="x" onclick="dlPdf(['m:${id}'])">PDF</button> `:''}<button class="x" onclick="editE('${k}','${id}')">✎</button> <button class="x"${ar?' data-s="1"':''} onclick="del('${k}','${id}',this)">${ar?'?':'✕'}</button>`]};
const bars=(a)=>{const mx=Math.max(...a.map(x=>Math.abs(x[1])),1);return a.length?a.map(x=>`<div class="bx${x[1]<0?' bn':''}"><span>${esc(x[0])}</span><i style="width:${Math.max(3,Math.abs(x[1])/mx*100)}%"></i><b>${tk(x[1])}</b></div>`).join(''):'<div class="nt">তথ্য নেই</div>'};

const extra=(C,sec,ed,tot)=>{
 const td=today(),inM=td.slice(0,7)==S.month,dN=+td.slice(8,10),tM=inM?C.M.reduce((a,m)=>a+mv(dN,m.id),0):0,tB=inM?sum(C.Bz.filter(x=>x.d==td)):0,
 pay=C.rows.filter(r=>r.bal>=0).reduce((a,r)=>a+r.bal,0),due=C.rows.filter(r=>r.bal<0).reduce((a,r)=>a-r.bal,0),
 top=C.rows.reduce((p,c)=>!p||c.ml>p.ml?c:p,null),tb=C.rows.reduce((p,c)=>!p||c.bz>p.bz?c:p,null),
 rec=[...C.Bz.map(x=>({d:x.d,t:'🛒 '+esc(x.item||x.cat||'বাজার'),w:x.m?nm(x.m):'মেস ফান্ড',a:n(x.amt)})),...C.Co.map(x=>({d:x.d,t:'💡 '+esc(x.name),w:x.m?nm(x.m):'মেস ফান্ড',a:n(x.amt)})),...C.Dp.map(x=>({d:x.d,t:'💰 জমা',w:nm(x.m),a:n(x.amt)}))].sort((a,b)=>(b.d||'').localeCompare(a.d||'')).slice(0,5),
 row=(l,v)=>`<div class="ex"><span>${l}</span><b>${v}</b></div>`;
 const A=sec('আজকের সারাংশ',inM?row('আজকের মোট মিল',f(tM))+row('আজকের বাজার',tk(tB))+row('আজকের তারিখ',ds(td)):'<div class="nt">আজকের তারিখ এই মাসে নয়</div>'),
 B=sec('মিল রেট ও হিসাব এক নজরে',row('মোট বাজার খরচ',tk(C.tb))+row('সদস্যরা বাজার করেছেন',tk(C.mb))+row('মেস ফান্ড থেকে বাজার',tk(C.tb-C.mb))+row(fbl(C),`<span class="${C.fb<0?'neg':'pos'}">${fbv(C)}</span>`)+row('মেস ফান্ডে জমা',tk(C.td))+row('মিল রেট (মোট বাজার ÷ মোট মিল)',tk(C.rate))+row('জনপ্রতি ফিক্সড বিল',tk(C.share))+row('মোট পাবেন',`<span class="pos">${tk(pay)}</span>`)+row('মোট দিবেন',`<span class="neg">${tk(due)}</span>`)+row('জমা − ব্যয়',tk(C.td-tot))),
 H=sec('এই মাসের সেরা',top&&top.ml?row('সর্বোচ্চ মিল',esc(top.m.name)+' · '+f(top.ml)):'<div class="nt">তথ্য নেই</div>'+'')+(tb&&tb.bz?sec('সর্বোচ্চ বাজারকারী',row(esc(tb.m.name),tk(tb.bz))):''),
 Rc=sec('সাম্প্রতিক এন্ট্রি',rec.length?rec.map(r=>row(`${r.t}<small>${ds(r.d)} · ${esc(r.w)}</small>`,tk(r.a))).join(''):'<div class="nt">তথ্য নেই</div>'),
 Q=ed?`<section class="dsec" style="--c:99,102,241"><h3><i>⚡</i>দ্রুত যোগ করুন</h3><div class="qa"><button class="pr" onclick="go('meals')">🍽️ মিল</button><button class="pr" onclick="go('bazar')">🛒 বাজার</button><button class="pr" onclick="go('dep')">💰 জমা</button><button class="pr" onclick="go('costs')">💡 ফিক্সড বিল</button></div></section>`:'';
 return A+B+H+Rc+Q};
