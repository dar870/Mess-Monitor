
const FB=window.MESS_FIREBASE||{apiKey:''};
const $=s=>document.querySelector(s);
const P=[['dash','ড্যাশবোর্ড'],['members','সদস্য'],['meals','মিল'],['bazar','বাজার'],['costs','ফিক্সড বিল'],['dep','জমা'],['sum','হিসাব']];
const T=Object.fromEntries(P),CAT=['মুদি (চাল-ডাল-তেল)','সবজি','মাছ-মাংস-ডিম','দুধ-ফল','অন্যান্য'];
const isoL=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString()};
const S={month:isoL().slice(0,7),c:{members:{},cfg:{},bazar:{},costs:{},dep:{},meals:{},pay:{}}};
let cur='dash',DB=null,un=[],LS={},flt='';
try{LS=JSON.parse(localStorage.getItem('messL'))||{}}catch(e){}
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SID=/^[A-Za-z0-9_-]{1,64}$/,sid=s=>SID.test(s)?s:'',MRE=/^\d{4}-(0[1-9]|1[0-2])$/;
const n=v=>parseFloat(v)||0,f=v=>n(v).toLocaleString('bn-BD',{maximumFractionDigits:2}),sum=a=>a.reduce((s,x)=>s+n(x.amt),0);
const tk=v=>(n(v)<0?'-':'')+'৳'+f(Math.abs(n(v)));
let PFX='';const path=k=>PFX+((k=='members'||k=='cfg')?k:k+'_'+S.month);
const LR=k=>Object.entries(S.c[k]||{}).filter(([id])=>SID.test(id)).map(([id,v])=>{const o={...(v&&typeof v=='object'?v:{}),id};for(const f of ['m','from','to'])if(f in o&&o[f]!==''&&!(typeof o[f]=='string'&&SID.test(o[f])))o[f]='';if(o.d!=null&&!/^\d{4}-\d{2}-\d{2}/.test(String(o.d)))o.d='';return o}).sort((a,b)=>(a.d||'').localeCompare(b.d||'')||(a.t||0)-(b.t||0));
const nm=id=>(S.c.members[id]||{}).name||'—';
/* ===== মাসভিত্তিক সদস্য: কোন সদস্য কোন মাসে সক্রিয় (per = সক্রিয় সময়ের তালিকা) =====
   per নেই = আগের ডাটা, সবসময় সক্রিয়। {a:শুরুর মাস, b:শেষ মাস} — b খালি মানে চলমান।
   কোনো মাসে সদস্য বাদ দিলে শুধু per বদলায়; সেই মাসের বাইরের কোনো মাসের হিসাব বদলায় না। */
const pvM=m=>{const[y,k]=m.split('-').map(Number),d=new Date(Date.UTC(y,k-2,1));return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')};
const nxM=m=>{const[y,k]=m.split('-').map(Number),d=new Date(Date.UTC(y,k,1));return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')};
const MP=m=>{const p=m&&m.per;return Array.isArray(p)?p.filter(x=>x&&typeof x=='object').map(x=>({a:String(x.a||''),b:String(x.b||'')})):[{a:'',b:''}]};
const inP=(m,mo)=>MP(m).some(x=>(!x.a||x.a<=mo)&&(!x.b||x.b>=mo));
const nrmP=p=>{p=p.filter(x=>!(x.a&&x.b&&x.b<x.a)).sort((x,y)=>(x.a||'').localeCompare(y.a||''));const o=[];for(const x of p){const l=o[o.length-1];if(l&&(l.b===''||x.a<=nxM(l.b))){if(l.b!==''&&(x.b===''||x.b>l.b))l.b=x.b}else o.push({a:x.a,b:x.b})}return o};
const cutP=(p,mo,all)=>{const e=pvM(mo),o=[];p.forEach(x=>{const cv=(!x.a||x.a<=mo)&&(!x.b||x.b>=mo);if(!cv){o.push(x);return}
 if(!x.a||x.a<=e)o.push({a:x.a,b:e});
 if(!all&&(x.b===''||x.b>mo))o.push({a:nxM(mo),b:x.b})});return nrmP(o)};
const mL=s=>{const p=String(s).split('-');return p.length<2?s:bd(p[1])+'/'+bd(p[0],4)};
const perTxt=m=>{const p=MP(m);return p.length?'সক্রিয় ছিলেন: '+p.map(x=>(x.a?mL(x.a):'শুরু থেকে')+' – '+(x.b?mL(x.b):'এখন পর্যন্ত')).join(', '):'কোনো মাসে সক্রিয় নন'};
let _uc=null,MUT=0;
/* এই মাসে যাদের কোনো এন্ট্রি (মিল/জমা/বাজার/খরচ/লেনদেন) আছে — তারা এই মাসের হিসাবে সবসময় থাকবে */
function usedIds(){
 const K=[S.month,MUT,S.c.meals,S.c.dep,S.c.bazar,S.c.costs,S.c.pay,S.c.cfg];
 if(_uc&&_uc.k.every((v,i)=>v===K[i]))return _uc.s;
 const s=new Set(),a=id=>{if(id&&typeof id=='string')s.add(id)};
 for(const[k,x]of Object.entries(S.c.meals||{}))if(n(x&&x.v)>0)a(k.slice(k.indexOf('_')+1));
 for(const x of Object.values(S.c.dep||{}))a(x&&x.m);
 for(const x of Object.values(S.c.bazar||{}))a(x&&x.m);
 for(const x of Object.values(S.c.costs||{})){if(!x)continue;a(x.m);if(x.sp&&typeof x.sp=='object')for(const[i,v]of Object.entries(x.sp))if(n(v)>0)a(i)}
 for(const x of Object.values(S.c.pay||{})){if(!x)continue;a(x.from);a(x.to)}
  for(const x of fxVirt()){a(x.m);if(x.sp&&typeof x.sp=='object')for(const[i,v]of Object.entries(x.sp))if(n(v)>0)a(i)}
 _uc={k:K,s};return s}
const mAct=m=>inP(m,S.month)||usedIds().has(m.id);
const L=k=>{const a=LR(k);return k=='members'?a.filter(mAct):k=='costs'?a.concat(fxVirt()).sort((p,q)=>(p.d||'').localeCompare(q.d||'')||(p.t||0)-(q.t||0)):a};

let pend={};const mv=(d,id)=>{const k=d+'_'+id;return k in pend?pend[k]:n((S.c.meals[k]||{}).v)};
const dim=()=>{const[y,m]=S.month.split('-').map(Number);return new Date(y,m,0).getDate()};
const mN=()=>{try{return new Date(S.month+'-01').toLocaleDateString('bn-BD',{month:'long',year:'numeric',timeZone:'UTC'})}catch(e){return S.month}};
const bd=(v,l)=>new Intl.NumberFormat('bn-BD',{useGrouping:false,minimumIntegerDigits:l||2}).format(+v),ds=d=>{if(!d)return'';const p=String(d).slice(0,10).split('-');return p.length<3?'':bd(p[2])+'/'+bd(p[1])+'/'+bd(p[0],4)};
const today=()=>isoL().slice(0,10),uid=()=>{const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',r=crypto.getRandomValues(new Uint8Array(20));return Array.from(r,x=>A[x%62]).join('')};
const toast=t=>{const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(e._t);e._t=setTimeout(()=>e.style.display='none',2800)};
const fl=(a,ed)=>{if(!ed||!flt)return a;const q=flt.toLowerCase();return a.filter(x=>[x.name,x.item,x.note,x.cat,x.ph,x.room,x.m?nm(x.m):''].join(' ').toLowerCase().includes(q))};
const mess=()=>(S.c.cfg.main||{}).mess||'আমাদের মেস';
/* ===== ফিক্সড বিল: একবার যোগ করলে প্রতি মাসে নিজে থেকে যোগ হয় =====
   টেমপ্লেট থাকে cfg/fixed ডকুমেন্টে (শুধু অ্যাডমিন বদলাতে পারে): {b:{id:{v:[{a:শুরুর মাস,name,amt,m,note,sp,mn}],e:শেষ মাস,sk:{মাস:true}}}}
   প্রতি মাসে টেমপ্লেট থেকে ওই মাসের costs-এ 'fx_<id>' নামে সাধারণ এন্ট্রি তৈরি হয়, তাই হিসাব/PDF/CSV/ব্যাকআপ আগের মতোই চলে। */
let ldd={};
const FXB=()=>((S.c.cfg||{}).fixed||{}).b||{};
const fxMin=x=>{const a=(Array.isArray(x&&x.v)?x.v:[]).map(q=>q&&q.a).filter(Boolean).sort();return a[0]||''};
const fxVer=(x,mo)=>{const v=(Array.isArray(x&&x.v)?x.v:[]).filter(q=>q&&q.a&&q.a<=mo).sort((p,q)=>p.a.localeCompare(q.a));return v.length?v[v.length-1]:null};
const fxOn=(x,mo)=>{const a=fxMin(x);return !!a&&a<=mo&&(!x.e||x.e>=mo)&&!(x.sk&&x.sk[mo])};
function fxSave(b,id){
  if(id&&FBM&&DB&&typeof firebase!='undefined'){
   const x=b[id],ref=DB.collection(path('cfg')).doc('fixed');
   S.c.cfg.fixed={...(S.c.cfg.fixed||{}),b};MUT++;
   logAct('edit','cfg','ফিক্সড বিলের তালিকা');autoDrive();
   (x?ref.set({b:{[id]:x}},{merge:true}):ref.update({['b.'+id]:firebase.firestore.FieldValue.delete()})).catch(()=>toast('সেভ হয়নি: এডিট অনুমতি নেই'));
   return}
  put('cfg','fixed',{b})}
const fxPack=o=>{const v={a:S.month,name:o.name,amt:o.amt,m:o.m||'',note:o.note||''};if(o.sp){v.sp=o.sp;v.mn=o.mn||{}}return v};
function fxNew(bid,o){const b={...FXB()};b[bid]={t:Date.now(),v:[fxPack(o)],e:'',sk:{}};fxSave(b,bid)}
function fxSetVer(id,o){const b={...FXB()},x=b[id];if(!x)return;const v=(x.v||[]).filter(q=>q.a!==S.month);v.push(fxPack(o));v.sort((p,q)=>p.a.localeCompare(q.a));b[id]={...x,v};fxSave(b,id)}
const vWait=()=>toast('ফিক্সড বিল সিঙ্ক হচ্ছে — অনলাইনে এসে একটু পরে এডিট করুন');
/* টেমপ্লেট থেকে এই মাসের ফিক্সড বিল, যার আলাদা ডকুমেন্ট এখনো নেই (অফলাইন/সিঙ্কের আগে) — শুধু দেখানো ও হিসাবের জন্য, সেভ হয় না */
function fxVirt(mo,have){mo=mo||S.month;have=have||S.c.costs||{};const out=[];
  if(!mo||mo>nxM(today().slice(0,7)))return out;
  for(const[id,x]of Object.entries(FXB())){
   if(!SID.test(id)||!x||!fxOn(x,mo))continue;const cid='fx_'+id;if(have[cid])continue;
   const v=fxVer(x,mo);if(!v||n(v.amt)<=0)continue;
   out.push({id:cid,t:x.t||0,d:mo+'-01',name:v.name||'ফিক্সড বিল',m:(v.m&&SID.test(v.m))?v.m:'',note:v.note||'',amt:String(v.amt),fx:id,virt:1,...(v.sp?{sp:v.sp,mn:v.mn||{}}:{})})}
  return out}
let fxP=new Set();
function fxSync(){
  if(!ldd.costs||!ldd.cfg||!S.month||S.month>nxM(today().slice(0,7)))return;
  const mo=S.month;
  for(const[id,x]of Object.entries(FXB())){
   if(!SID.test(id)||!x||!fxOn(x,mo))continue;
   const cid='fx_'+id;if(S.c.costs[cid])continue;
   const v=fxVer(x,mo);if(!v||n(v.amt)<=0)continue;
   const mk=v=>({t:Date.now(),d:mo+'-01',name:v.name||'ফিক্সড বিল',m:v.m||'',note:v.note||'',amt:String(v.amt),fx:id,...(v.sp?{sp:v.sp,mn:v.mn||{}}:{})}),o=mk(v);
   if(FBM&&DB&&DB.runTransaction){
    const key=path('costs')+'/'+cid;if(fxP.has(key))continue;fxP.add(key);
    const ref=DB.collection(path('costs')).doc(cid);
    const cr=DB.collection(path('cfg')).doc('fixed');
    DB.runTransaction(async t=>{const sn=await t.get(ref),cs=await t.get(cr);if(sn.exists)return;const tx=cs.exists?(((cs.data()||{}).b||{})[id]):null;if(!tx||!fxOn(tx,mo))return;const v2=fxVer(tx,mo);if(!v2||n(v2.amt)<=0)return;t.set(ref,mk(v2))}).then(()=>{markM(mo);autoDrive()}).catch(()=>fxP.delete(key))}
   else{NOLOG=true;try{put('costs',cid,o)}finally{NOLOG=false}}}}
function fxOff(id,x){
 if(!isAdm())return toast('ফিক্সড বিল বাদ দেওয়া শুধু অ্যাডমিন করতে পারেন');
 const mo=S.month,ml=mL(mo);
 scopeDlg('ফিক্সড বিল বাদ দিন','<b>'+esc(x.name)+'</b> — কোন মাসগুলো থেকে বাদ দিবেন?<br>✅ আগের মাসের হিসাব <b>বদলাবে না</b>।',[['📅 শুধু '+ml+' মাস বাদ','one','pr','শুধু এই মাসে বিলটি থাকবে না। পরের মাসে আবার নিজে থেকে যোগ হবে।'],['⛔ '+ml+' ও পরের সব মাস বাদ','all','','এই মাস থেকে আর কোনো মাসে যোগ হবে না। আগের মাসের এন্ট্রি থাকবে। আবার লাগলে নতুন করে বিল যোগ করুন।']],v=>{
  const b={...FXB()},t=b[x.fx];if(!t)return;
  b[x.fx]=v=='all'?{...t,e:pvM(mo)}:{...t,sk:{...(t.sk||{}),[mo]:true}};
  fxSave(b,x.fx);rm('costs',id);go(cur);toast('বাদ হয়েছে ✓')})}
async function fxDel(id){
 if(!isAdm())return toast(ADM_MSG);
 if(!await dlg('এই ফিক্সড বিলটি তালিকা থেকে মুছবেন? আগের মাসের এন্ট্রি থাকবে, কিন্তু নতুন মাসে আর যোগ হবে না।'))return;
 const b={...FXB()};delete b[id];fxSave(b,id);go(cur);toast('মুছে গেছে ✓')}
function fxHintTxt(on,locked){const ml=mL(S.month);
 if(locked)return '🔁 এটি প্রতি-মাসের বিল। সেভ করার সময় জিজ্ঞেস করা হবে: <b>শুধু '+ml+'</b> নাকি <b>'+ml+' ও পরের সব মাস</b> বদলাবে।';
 if(on)return '✅ <b>চালু:</b> '+ml+' থেকে প্রতি মাসে এই বিল নিজে থেকে যোগ হবে। আগের মাসে যোগ হবে না। কোনো মাসে পরিমাণ আলাদা হলে ওই মাসে ✎ এডিট করুন।';
 return 'ℹ️ <b>বন্ধ:</b> বিলটি শুধু '+ml+' মাসে একবার যোগ হবে। প্রতি মাসে চাইলে ওপরের ঘরে টিক দিন।'}
function fxHint(){const c=$('#fxr'),h=$('#fxh');if(c&&h)h.innerHTML=fxHintTxt(c.checked,c.disabled&&c.checked)}
function fxQuick(name){const a=$('#a2');if(a)a.value=name;const c=$('#fxr');if(c&&!c.disabled&&!eid&&isAdm()){c.checked=true;fxHint()}const m=$('#a3');if(m)m.focus()}
function fxResume(id){
 if(!isAdm())return toast(ADM_MSG);
 const b={...FXB()},x=b[id];if(!x)return;const sk={...(x.sk||{})};
 if(x.e){let m=nxM(x.e),g=0;while(m<S.month&&g++<240){sk[m]=true;m=nxM(m)}}
 b[id]={...x,e:'',sk};fxSave(b,id);go(cur);toast('আবার চালু হয়েছে ✓')}

let FBM=false,seenM=new Set();
function markM(m){if(!FBM||!DB||!MRE.test(m||'')||seenM.has(m))return;seenM.add(m);DB.collection(path('cfg')).doc('months').set({list:{[m]:true}},{merge:true}).catch(()=>seenM.delete(m))}
const LOGK={bazar:1,costs:1,dep:1,pay:1,members:1,cfg:1};
function logTxt(k,o){o=o||{};const a=n(o.amt)?' · '+tk(o.amt):'';
 if(k=='bazar')return(o.item||o.cat||'বাজার')+a+(o.m?' ('+nm(o.m)+')':'');
 if(k=='costs')return(o.name||'ফিক্সড বিল')+a;
 if(k=='dep')return nm(o.m)+a;
 if(k=='pay')return nm(o.from)+' → '+nm(o.to)+a;
 if(k=='members')return o.name||'সদস্য';
 return''}
function logAct(op,k,s2){if(!DB||!MID||!ME||!FS)return;try{FS.collection('messes').doc(MID).collection('log').add({t:Date.now(),u:ME.uid,op,k,s:String(s2||'').slice(0,160),mo:S.month||''}).catch(()=>{})}catch(e){}}
let _lsQ=0;function saveLS(){if(_lsQ)return;_lsQ=1;Promise.resolve().then(()=>{_lsQ=0;try{localStorage.setItem('messL',JSON.stringify(LS))}catch(e){toast('⚠️ সেভ হয়নি, স্টোরেজ ভরা। ব্যাকআপ নিন')}})}
let WQ=null;
/* এক কলে অনেক put/rm হলে সব একসাথে ব্যাচে যায় (৪০০টি করে) — রাইট ও রুলস-রিড কম লাগে */
function wbRun(fn){
 if(!(FBM&&DB&&DB.batch)){fn();return}
 WQ=[];
 try{fn()}finally{const q=WQ;WQ=null;
  for(let i=0;i<q.length;i+=400){const b=DB.batch();
   q.slice(i,i+400).forEach(([r,v,mg])=>v===null?b.delete(r):mg?b.set(r,v,{merge:true}):b.set(r,v));
   b.commit().catch(()=>toast('সেভ হয়নি: এডিট অনুমতি নেই'))}}}
function put(k,id,o,mg){
 const had=!!S.c[k][id];
 S.c[k][id]=mg?{...(S.c[k][id]||{}),...o}:o;MUT++;
 if(LOGK[k]&&!NOLOG&&(k!='cfg'||id=='fixed'))logAct(had?'edit':'add',k,k=='cfg'?'ফিক্সড বিলের তালিকা':logTxt(k,S.c[k][id]));
 if(k!='members'&&k!='cfg')markM(S.month);
 if(FBM)autoDrive();
 const _q=NOLOG;if(DB){const _r=DB.collection(path(k)).doc(id);if(WQ)WQ.push([_r,o,!!mg]);else(mg?_r.set(o,{merge:true}):_r.set(o)).catch(()=>{if(!_q)toast('সেভ হয়নি: এডিট অনুমতি নেই')})}
 else{LS[path(k)]=S.c[k];saveLS()}}
function rm(k,id){
 const old=S.c[k][id];delete S.c[k][id];MUT++;
 if(LOGK[k]&&old&&k!='cfg')logAct('del',k,logTxt(k,old));
 if(FBM)autoDrive();
 if(DB){const _r=DB.collection(path(k)).doc(id);if(WQ)WQ.push([_r,null,false]);else _r.delete().catch(()=>toast('মোছা যায়নি: এডিট অনুমতি নেই'))}
 else{LS[path(k)]=S.c[k];saveLS()}}
const MESSLOGO='data:image/jpeg;base64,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';const DEFLOGO=(document.querySelector('.hero .lg img')||{}).src||'';document.querySelectorAll('img[data-dl]').forEach(i=>{i.src=DEFLOGO});
const logo=()=>{const l=(S.c.cfg.main||{}).logo;return typeof l=='string'&&/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(l)?l:MESSLOGO};
function syncLogo(){const i=$('#lgb img'),r=$('#lgr');if(i)i.src=logo();if(r)r.style.display=(S.c.cfg.main||{}).logo?'block':'none'}
function pickLogo(inp){const f=inp.files&&inp.files[0];inp.value='';if(!f)return;if(!isAdm())return toast('শুধু অ্যাডমিন লোগো বদলাতে পারেন');
 if(!/^image\//.test(f.type))return toast('ছবি ফাইল বেছে নিন');
 const im=new Image(),u=URL.createObjectURL(f);
 im.onload=()=>{try{const z=192,c=document.createElement('canvas');c.width=c.height=z;const x=c.getContext('2d'),m=Math.min(im.width,im.height);
  x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,z,z);
  put('cfg','main',{logo:c.toDataURL('image/png')},true);refresh();syncLogo();toast('লোগো পরিবর্তন হয়েছে ✓')}catch(e){toast('লোগো দেওয়া যায়নি')}URL.revokeObjectURL(u)};
 im.onerror=()=>{URL.revokeObjectURL(u);toast('ছবি পড়া যায়নি')};im.src=u}
function lgMenu(e){e.stopPropagation();if(!isAdm()){toast('শুধু অ্যাডমিন লোগো বদলাতে পারেন');return}const m=$('#lgm');m.style.display=m.style.display=='none'?'flex':'none'}
function lgHide(){const m=$('#lgm');if(m)m.style.display='none'}
function lgPick(){lgHide();$('#lgf').click()}
function lgReset(){lgHide();resetLogo()}
document.addEventListener('click',e=>{if(!e.target.closest('#lgm'))lgHide()});
function resetLogo(){if(!isAdm())return toast('শুধু অ্যাডমিন লোগো বদলাতে পারেন');const o={...(S.c.cfg.main||{})};delete o.logo;put('cfg','main',o);refresh();syncLogo();toast('ডিফল্ট লোগো ফিরে এসেছে ✓')}
let st;const setMess=v=>{if(!isAdm())return;clearTimeout(st);st=setTimeout(()=>put('cfg','main',{mess:v},true),500)};
async function init(){
 try{DB=window.claude?await claude.use('db'):null}catch(e){DB=null}
 if(!DB&&FB.apiKey){$('#auth').style.display='flex';if(await fbInit())return;$('#ae').textContent='সার্ভার লোড হয়নি। ইন্টারনেট চালু করুন — সংযোগ ফিরলেই পেজ নিজে থেকে রিলোড হবে।';$('#bd').textContent='সংযোগ নেই';addEventListener('online',()=>location.reload(),{once:true});return}
 $('#bd').textContent=DB?'● লাইভ সিঙ্ক':(window.__cfgMissing?'⚠️ config.js পাওয়া যায়নি — অফলাইন (শুধু এই ফোন)':'অফলাইন (শুধু এই ফোন)');if(!DB&&window.__cfgMissing)setTimeout(()=>toast('⚠️ config.js ফাইল লোড হয়নি, তাই অন্যদের সাথে সিঙ্ক হচ্ছে না'),1200);sub();if(!DB)bkRemind()}
function bkRemind(){try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}try{if(Object.keys(LS).length&&Date.now()-(+localStorage.getItem('messGB')||0)>7*864e5)setTimeout(()=>toast('💾 অফলাইন ডাটা শুধু এই ফোনে আছে — ব্যাকআপ (JSON) নামিয়ে রাখুন'),3500)}catch(e){}}
const ldS=u=>new Promise((r,j)=>{const e=document.createElement('script');e.src=u;e.onload=r;e.onerror=j;document.head.appendChild(e)});
let _hp=null;const h2c=()=>window.html2canvas?Promise.resolve():(_hp||(_hp=ldS('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js').catch(e=>{_hp=null;throw e})));
/* লাইব্রেরি আগেভাগে নামানো: sw.js এগুলো ক্যাশ করে রাখে */
addEventListener('load',()=>{if(!navigator.serviceWorker||!/^https?:$/.test(location.protocol))return;const pf=()=>['https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'].forEach(u=>fetch(u,{mode:'no-cors'}).catch(()=>{}));setTimeout(()=>(window.requestIdleCallback||setTimeout)(pf,{timeout:6000}),4000)});
let _lp=null;const libs=()=>_lp||(_lp=Promise.all([window.html2canvas?0:ldS('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'),window.jspdf?0:ldS('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')]).catch(e=>{_lp=null;throw e}));
addEventListener('load',()=>setTimeout(()=>{try{libs().catch(()=>{})}catch(e){}},4000));
const ldT=(u,n)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('timeout')),12000);ldS(u).then(x=>{clearTimeout(t);ok(x)},e=>{clearTimeout(t);no(e)})}).catch(e=>(n||2)>1?ldT(u,(n||2)-1):Promise.reject(e));
async function fbInit(){try{const b='https://www.gstatic.com/firebasejs/10.12.2/';await ldT(b+'firebase-app-compat.js');await Promise.all([ldT(b+'firebase-auth-compat.js'),ldT(b+'firebase-firestore-compat.js')]);
 firebase.initializeApp(FB);drv=firebase.initializeApp(FB,'drive');await drv.auth().setPersistence('none');FBM=true;const fs=firebase.firestore();try{await fs.enablePersistence({synchronizeTabs:true})}catch(e){}
 firebase.auth().onAuthStateChanged(u=>{if(u){enterMess(u,fs)}
  else{PFX='';MID=null;ME=null;MESSDOC=null;ACC={};stopMess();$('#setup').style.display='none';$('#acb').style.display='none';un.forEach(x=>x());un=[];DB=null;Object.keys(S.c).forEach(k=>S.c[k]={});$('#auth').style.display='flex';$('#lo').style.display='none';refresh()}});return true}catch(e){return false}}
let amode='in';
const AERR={'auth/invalid-credential':'ইমেইল বা পাসওয়ার্ড ভুল','auth/wrong-password':'পাসওয়ার্ড ভুল','auth/user-not-found':'এই ইমেইলে অ্যাকাউন্ট নেই','auth/invalid-email':'ইমেইলটি সঠিক নয়','auth/email-already-in-use':'এই ইমেইলে আগেই অ্যাকাউন্ট আছে, লগইন করুন','auth/weak-password':'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন','auth/too-many-requests':'অনেকবার চেষ্টা হয়েছে, কিছুক্ষণ পরে আবার চেষ্টা করুন','auth/network-request-failed':'ইন্টারনেট সংযোগ নেই','auth/missing-password':'পাসওয়ার্ড দিন','auth/popup-closed-by-user':'লগইন বাতিল হয়েছে','auth/operation-not-allowed':'এই লগইন পদ্ধতি Firebase-এ চালু নেই','auth/popup-blocked':'পপআপ ব্লক হয়েছে, আবার চেষ্টা করুন','auth/cancelled-popup-request':'লগইন বাতিল হয়েছে','auth/unauthorized-domain':'এই ডোমেইন Firebase-এ অনুমোদিত নয়','auth/operation-not-supported-in-this-environment':'এই ব্রাউজারে পপআপ লগইন চলে না'};
const aerr=(p,x)=>{$('#ae').textContent=p+': '+(AERR[x.code]||x.code||x.message)};
function pwTog(){const p=$('#pw');p.type=p.type=='password'?'text':'password'}
function authMode(){amode=amode=='in'?'up':'in';const up=amode=='up';$('#ab').textContent=up?'অ্যাকাউন্ট খুলুন':'লগইন';$('#at').textContent=up?'আগে থেকেই অ্যাকাউন্ট আছে? লগইন':'নতুন অ্যাকাউন্ট খুলুন';$('#ah').textContent=up?'ইমেইল ও পাসওয়ার্ড দিয়ে নতুন অ্যাকাউন্ট খুলুন। আপনার তথ্য শুধু আপনিই দেখতে পাবেন।':'ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন। আপনার সব তথ্য শুধু আপনার অ্যাকাউন্টেই থাকবে।';$('#pw').autocomplete=up?'new-password':'current-password';$('#ae').textContent=''}
function emailGo(){const e=$('#em').value.trim(),p=$('#pw').value;$('#ae').textContent='';
 if(!e){$('#ae').textContent='ইমেইল দিন';return}if(!p){$('#ae').textContent='পাসওয়ার্ড দিন';return}
 if(typeof firebase==='undefined'){$('#ae').textContent='সার্ভার লোড হয়নি। রিলোড দিন।';return}
 const a=firebase.auth();
 if(amode=='up')a.createUserWithEmailAndPassword(e,p).then(r=>{try{r.user.sendEmailVerification()}catch(_){}toast('অ্যাকাউন্ট তৈরি হয়েছে ✓')}).catch(x=>aerr('অ্যাকাউন্ট হয়নি',x));
 else a.signInWithEmailAndPassword(e,p).catch(x=>aerr('লগইন হয়নি',x))}
function resetPw(){const e=$('#em').value.trim();$('#ae').textContent='';
 if(!e){$('#ae').textContent='আগে ইমেইল ঘরে ইমেইল লিখুন';return}
 firebase.auth().sendPasswordResetEmail(e).then(()=>toast('পাসওয়ার্ড রিসেট লিংক ইমেইলে পাঠানো হয়েছে ✓')).catch(x=>aerr('পাঠানো যায়নি',x))}
// ---- মাল্টি-ইউজার মেস ----
let MID=null,ME=null,FS=null,MESSDOC=null,ACC={},unM=null,unA=null,unR=null,unI=null,REQ={},unW=null,NOLOG=false;
const isAdm=()=>!FBM||!!(MESSDOC&&ME&&(MESSDOC.roles||{})[ME.uid]=='admin');
const ADM_MSG='শুধু অ্যাডমিন সদস্য যোগ/এডিট/বাদ দিতে পারেন';
const admOnly=()=>{if(isAdm())return true;toast('শুধু অ্যাডমিন ব্যাকআপ ও রিস্টোর করতে পারেন');return false};
function syncAdm(){const a=isAdm();const mi=$('#mess');if(mi)mi.readOnly=!(a&&MEDIT);{const me=document.querySelector('.hero .mrow .medit'),mt=document.querySelector('.hero .mrow .mtx');if(me)me.style.display=a?'':'none';if(mt)mt.style.cursor=a?'':'default';if(!a&&MEDIT)msEnd()}const lb=$('#lgb');if(lb)lb.style.opacity=a?'':'.85';document.querySelectorAll('[data-adm]').forEach(e=>{e.style.display=a?'':'none'})}
const genCode=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(8));return Array.from(r,x=>A[x%32]).join('')};
const INV={},INVAP={},INVR={};
const INVQ={},INVF={};
async function loadInv(){
  if(!MESSDOC||!ME||(MESSDOC.roles||{})[ME.uid]!='admin')return null;
  const mid=MID;
  if(INVQ[mid])return INVQ[mid];
  if(INVF[mid]&&Date.now()-INVF[mid]<60000)return INV[mid]||null;
  const p=loadInv0().then(c=>{if(c)delete INVF[mid];else INVF[mid]=Date.now();return c}).then(c=>{delete INVQ[mid];return c},e=>{delete INVQ[mid];INVF[mid]=Date.now();return null});
  INVQ[mid]=p;return p}
async function loadInv0(){
 if(!MESSDOC||!ME||(MESSDOC.roles||{})[ME.uid]!='admin')return null;
 const mid=MID,mr=FS.collection('messes').doc(mid),pr=mr.collection('private').doc('invite');
 try{const d=await pr.get();INVAP[mid]=!(d.exists&&d.data().ap===false);let c=d.exists?d.data().code:null;
  const D=firebase.firestore.FieldValue.delete(),junk={};
  if(MESSDOC.inviteCode)junk.inviteCode=D;if(MESSDOC.joinCode)junk.joinCode=D;
  const hasJunk=Object.keys(junk).length>0;
  if(!c){const old=MESSDOC.inviteCode,b=FS.batch();c=old||genCode();b.set(pr,{code:c});
   if(!old)b.set(FS.collection('invites').doc(c),{messId:mid});
   if(hasJunk)b.update(mr,junk);
   await b.commit()}
  else if(hasJunk){await mr.update(junk)}
  INV[mid]=c;return c}catch(e){return null}}
function stopMess(){if(unI){unI();unI=null}if(unM){unM();unM=null}if(unA){unA();unA=null}if(unR){unR();unR=null;REQ={}}}
function showSetup(){$('#bd').textContent='মেস বাছাই করুন';$('#acb').style.display='none';$('#setup').style.display='flex'}
async function enterMess(u,fs){
 ME=u;FS=fs;$('#auth').style.display='none';$('#lo').style.display='';$('#bd').textContent='লোড হচ্ছে…';
 try{
  const us=await fs.collection('users').doc(u.uid).get();
  let mid=us.exists?us.data().messId:null;
  if(mid){
   try{const md=await fs.collection('messes').doc(mid).get();if(!md.exists||!(md.data().roles||{})[u.uid])mid=null}
   catch(e){if(e&&e.code=='permission-denied')mid=null;else throw e}
   if(!mid)fs.collection('users').doc(u.uid).delete().catch(()=>{})}
  if(!mid){exitMess(true);return}
  startMess(mid)
 }catch(e){$('#bd').textContent='সংযোগ নেই';toast('তথ্য আনা যায়নি ('+(e.code||e.message)+')')}}
function startMess(mid){
 MID=mid;PFX='messes/'+mid+'/';DB=FS;$('#setup').style.display='none';$('#acb').style.display='';
 $('#bd').textContent='● লাইভ সিঙ্ক · '+ME.email;listenMess();sub()}
function listenMess(){
 stopMess();const mr=FS.collection('messes').doc(MID);
 unM=mr.onSnapshot(d=>{if(!d.exists){toast('মেসটি আর নেই');exitMess();return}MESSDOC=d.data();ensureRq();renderAcc();refresh()},
  e=>{if(e&&e.code=='permission-denied'){toast('আপনি আর এই মেসের সদস্য নন');kick()}});
 unA=mr.collection('accounts').onSnapshot(q=>{ACC={};q.docs.forEach(x=>ACC[x.id]=x.data());renderAcc();try{if(typeof fillMenu=='function')fillMenu()}catch(e){}},()=>{})}
function kick(){if(FS&&ME)FS.collection('users').doc(ME.uid).delete().catch(()=>{});exitMess()}
function exitMess(quiet){CMP={};CMPQ.clear();CMPT={};
 stopMess();seenM.clear();un.forEach(x=>x());un=[];MID=null;MESSDOC=null;ACC={};PFX='';DB=null;
 Object.keys(S.c).forEach(k=>S.c[k]={});refresh();closeModal('accModal');showSetup()}
async function createMess(){
 $('#se').textContent='';
 const nm=$('#sn').value.trim()||'আমাদের মেস',code=genCode(),mr=FS.collection('messes').doc();
 try{
  await mr.set({name:nm,owner:ME.uid,roles:{[ME.uid]:'admin'},created:Date.now()});
  const b=FS.batch();
  b.set(mr.collection('cfg').doc('main'),{mess:nm});
  b.set(mr.collection('accounts').doc(ME.uid),{email:ME.email||'',name:ME.displayName||''});
  b.set(FS.collection('invites').doc(code),{messId:mr.id,ap:true});
  b.set(mr.collection('private').doc('invite'),{code,ap:true});
  b.set(FS.collection('users').doc(ME.uid),{messId:mr.id,email:ME.email||''});
  await b.commit();startMess(mr.id);toast('মেস তৈরি হয়েছে ✓')
 }catch(e){await mr.delete().catch(()=>{});$('#se').textContent='মেস তৈরি হয়নি ('+(e.code||e.message)+')'}}
async function verOk(){
 const se=$('#se');
 if(!ME.emailVerified){try{await ME.reload()}catch(e){}}
 if(!ME.emailVerified){
  try{await ME.sendEmailVerification()}catch(e){}
  se.className='neg';se.textContent='প্রথমে ইমেইল ভেরিফাই করুন। '+(ME.email||'')+' ঠিকানায় ভেরিফিকেশন লিংক পাঠানো হয়েছে। লিংকে ক্লিক করে আবার চেষ্টা করুন।';return false}
 try{await ME.getIdToken(true)}catch(e){}
 return true}
async function joinMess(){
 const code=$('#sj').value.toUpperCase().replace(/[^A-Z0-9]/g,'');$('#se').className='neg';$('#se').textContent='';
 if(code.length<6){$('#se').textContent='ইনভাইট কোড লিখুন';return}
 try{
  const iv=await FS.collection('invites').doc(code).get();
  if(!iv.exists){$('#se').textContent='কোডটি সঠিক নয়';return}
  const mid=iv.data().messId,mr=FS.collection('messes').doc(mid),ap=iv.data().ap!==false;
  let already=false;try{const md=await mr.get();already=!!(md.exists&&(md.data().roles||{})[ME.uid])}catch(e){}
  if(already){await finishJoin(mid);return}
  if(!await verOk())return;
  if(ap){await reqJoin(mid,code);return}
  /* সরাসরি যোগদান: আগে নিজের অনুরোধ-ডকে কোড রাখি, রুল সেখান থেকেই কোড যাচাই করে — মেস ডকে কোড লেখা হয় না */
  const rr=mr.collection('requests').doc(ME.uid);
  await rr.delete().catch(()=>{});
  await rr.set({email:ME.email||'',name:ME.displayName||'',t:Date.now(),code,st:'pending'});
  try{await mr.update({['roles.'+ME.uid]:'member'})}catch(e){await rr.delete().catch(()=>{});throw e}
  await finishJoin(mid)
 }catch(e){$('#se').className='neg';$('#se').textContent='যোগ দেওয়া যায়নি ('+(e.code||e.message)+')'}}
async function finishJoin(mid){
 const mr=FS.collection('messes').doc(mid),ar=mr.collection('accounts').doc(ME.uid),ad=await ar.get().catch(()=>null);
 await Promise.all([ar.set({email:ME.email||'',...(ad&&ad.exists&&ad.data().name?{}:{name:ME.displayName||''})},{merge:true}),FS.collection('users').doc(ME.uid).set({messId:mid,email:ME.email||''})]);
 mr.collection('requests').doc(ME.uid).delete().catch(()=>{});
 if(unW){unW();unW=null}
 $('#se').textContent='';startMess(mid);toast('মেসে যোগ দেওয়া হয়েছে ✓')}
async function reqJoin(mid,code){
 const rr=FS.collection('messes').doc(mid).collection('requests').doc(ME.uid),ex=await rr.get().catch(()=>null);
 if(!ex||!ex.exists||ex.data().st!='pending'){
  if(ex&&ex.exists)await rr.delete().catch(()=>{});
  await rr.set({email:ME.email||'',name:ME.displayName||'',t:Date.now(),code,st:'pending'})}
 waitJoin(mid)}
function waitJoin(mid){
 if(unW){unW();unW=null}
 const rr=FS.collection('messes').doc(mid).collection('requests').doc(ME.uid),se=$('#se');
 se.className='hint';se.innerHTML='⏳ অ্যাডমিনের অনুমোদনের অপেক্ষায়… অনুমোদন পেলে নিজে থেকেই মেসে ঢুকে যাবেন। <a href="#" id="cjl">অনুরোধ বাতিল</a>';
 const cl=$('#cjl');if(cl)cl.onclick=ev=>{ev.preventDefault();if(unW){unW();unW=null}rr.delete().catch(()=>{});se.className='neg';se.textContent='অনুরোধ বাতিল হয়েছে'};
 unW=rr.onSnapshot(async d=>{
  if(!d.exists)return;const st=(d.data()||{}).st;
  if(st=='approved'){if(unW){unW();unW=null}try{await finishJoin(mid)}catch(e){se.className='neg';se.textContent='যোগ দেওয়া যায়নি ('+(e.code||e.message)+')'}}
  else if(st=='rejected'){if(unW){unW();unW=null}se.className='neg';se.textContent='অ্যাডমিন আপনার অনুরোধ গ্রহণ করেননি';rr.delete().catch(()=>{})}
 },e=>{se.className='neg';se.textContent='অনুরোধের অবস্থা দেখা যাচ্ছে না ('+(e&&e.code||'')+')'})}
function updAccBadge(){const c=Object.keys(REQ).length,k=$('#kbb'),r=$('#kbRq');if(k)k.classList.toggle('has',c>0);if(r){const t=r.querySelector('.tx');(t||r).textContent=(t?'':'🔔 ')+'যোগদানের অনুরোধ'+(c?' ('+f(c)+')':'')}}
function kbClose(){const m=$('#kbm');if(m)m.style.display='none'}
function kbMenu(ev){ev.stopPropagation();const m=$('#kbm');if(!m)return;
 if(m.style.display!='none'){m.style.display='none';return}
 const inM=!!(MID&&MESSDOC),sh=(i,v)=>{const e=$('#'+i);if(e)e.style.display=v?'':'none'};
 sh('acb',inM);sh('kbPf',inM);sh('kbLg',inM);sh('kbRq',inM&&isAdm());updAccBadge();m.style.display='flex'}
document.addEventListener('click',e=>{const m=$('#kbm');if(m&&m.style.display!='none'&&!(e.target.closest&&e.target.closest('#kbm')))m.style.display='none'});
function openAccAt(id){renderAcc();openModal('accModal');setTimeout(()=>{const e=document.getElementById(id);if(e)e.scrollIntoView({block:'start'})},60)}
function ensureRq(){
 const adm=!!(MESSDOC&&ME&&(MESSDOC.roles||{})[ME.uid]=='admin');
 if(adm&&!unI){const mid=MID;unI=FS.collection('messes').doc(mid).collection('private').doc('invite').onSnapshot(d=>{const x=d.exists&&d.data();if(x&&x.code){INV[mid]=x.code;INVAP[mid]=x.ap!==false;const e=$('#invCode');if(e&&MID==mid)e.textContent=x.code}},()=>{})}
 else if(!adm&&unI){unI();unI=null}
 if(adm&&!unR){let first=true;
  unR=FS.collection('messes').doc(MID).collection('requests').onSnapshot(q=>{
   const old=REQ;REQ={};q.docs.forEach(d=>{const x=d.data();if(SID.test(d.id)&&x&&x.st=='pending')REQ[d.id]=x});
   if(!first&&Object.keys(REQ).some(i=>!(i in old)))toast('🔔 নতুন যোগদানের অনুরোধ এসেছে');
   first=false;updAccBadge();renderAcc()},()=>{})}
 else if(!adm&&unR){unR();unR=null;REQ={};updAccBadge()}}
async function reqOk(id){
 if(!isAdm()||!REQ[id])return;const r=REQ[id],mr=FS.collection('messes').doc(MID);
 try{const b=FS.batch();b.update(mr,{['roles.'+id]:'member'});b.update(mr.collection('requests').doc(id),{st:'approved'});await b.commit();
  logAct('note','acc',(r.name||r.email||'অ্যাকাউন্ট')+' কে সদস্য হিসেবে গ্রহণ করা হয়েছে');toast('গ্রহণ করা হয়েছে ✓')}
 catch(e){toast('গ্রহণ করা যায়নি ('+(e.code||e.message)+')')}}
async function reqNo(id){
 if(!isAdm()||!REQ[id])return;const r=REQ[id];
 if(!await dlg('এই অনুরোধটি বাতিল করবেন?'))return;
 try{await FS.collection('messes').doc(MID).collection('requests').doc(id).update({st:'rejected'});logAct('note','acc',(r.name||r.email||'অ্যাকাউন্ট')+'-এর যোগদানের অনুরোধ বাতিল করা হয়েছে');toast('বাতিল হয়েছে')}
 catch(e){toast('বাতিল করা যায়নি ('+(e.code||e.message)+')')}}
const invRefs=()=>{const mr=FS.collection('messes').doc(MID);return{mr,pr:mr.collection('private').doc('invite')}};
async function freshInv(){
  if(!MESSDOC||!ME||(MESSDOC.roles||{})[ME.uid]!='admin')return null;
  const{pr}=invRefs(),d=await pr.get({source:'server'});
  if(!d.exists||!d.data().code){delete INVF[MID];return await loadInv()}
  INV[MID]=d.data().code;INVAP[MID]=d.data().ap!==false;return INV[MID]}
/* কোড ঘোরানো/অনুমোদন বদল: সবসময় সার্ভারের বর্তমান কোড ট্রানজ্যাকশনে পড়ে তারপর লেখে — ক্যাশ পুরনো হলেও ভুল কোড মুছবে না */
async function invTx(fn){
  await freshInv();
  const{mr,pr}=invRefs();
  return FS.runTransaction(async t=>{
    const ps=await t.get(pr);if(!ps.exists||!ps.data().code)throw new Error('no-code');
    const old=ps.data().code,ap=ps.data().ap!==false,os=await t.get(FS.collection('invites').doc(old));
    return fn(t,{mr,pr,old,ap,oldExists:os.exists})})}
async function setAp(v){
  if(!isAdm())return;
  try{
   const r=await invTx((t,c)=>{const ap=!!v,iv=FS.collection('invites').doc(c.old);
    t.set(c.pr,{code:c.old,ap});
    if(c.oldExists)t.update(iv,{ap});else t.set(iv,{messId:MID,ap});
    return{code:c.old,ap}});
   INV[MID]=r.code;INVAP[MID]=r.ap;logAct('note','acc','যোগদানে অনুমোদন '+(v?'চালু':'বন্ধ')+' করা হয়েছে');toast(v?'এখন থেকে অনুমোদন লাগবে ✓':'এখন কোড দিলেই সরাসরি যোগ দেওয়া যাবে')}
  catch(e){toast('বদলানো যায়নি ('+(e.code||e.message)+')');renderAcc()}}
function openAcc(){renderAcc();openModal('accModal')}
const AVA=(a,z)=>{z=z||40;a=a||{};const p=a.ph,ok=typeof p=='string'&&/^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+\/=]+$/.test(p),t=a.name||a.email||'?',st='width:'+z+'px;height:'+z+'px;border-radius:50%;flex:none';
 return ok?'<img src="'+p+'" alt="" style="'+st+';object-fit:cover">':'<span style="'+st+';background:var(--bd);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:'+Math.round(z*.45)+'px">'+esc([...String(t)][0].toUpperCase())+'</span>'};
function renderAcc(){
 syncAdm();const b=$('#accBody');if(!b||!MESSDOC||!ME)return;
 const ae=document.activeElement;if(ae&&ae.id=='pfName'&&b.contains(ae))return;
 const roles=MESSDOC.roles||{},adm=roles[ME.uid]=='admin',owner=MESSDOC.owner,mine=ACC[ME.uid]||{};
 const lbl=id=>id==owner?'👑 মালিক':roles[id]=='admin'?'অ্যাডমিন':'সদস্য',rk=id=>id==owner?0:roles[id]=='admin'?1:2;
 const rows=Object.entries(roles).filter(([id])=>SID.test(id)).sort((x,y)=>rk(x[0])-rk(y[0])).map(([id,r])=>{
  const a=ACC[id]||{},me=id==ME.uid,can=adm&&id!=owner&&(me?r=='admin':(ME.uid==owner||r!='admin'));
  return '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--bd)">'+AVA(a)+'<div style="min-width:0;flex:1"><div style="overflow-wrap:anywhere">'+esc(a.name||a.email||'অ্যাকাউন্ট')+(me?' (আপনি)':'')+'</div><div class="hint" style="overflow-wrap:anywhere">'+(a.name&&a.email?esc(a.email)+' · ':'')+lbl(id)+'</div></div>'+(can?'<button onclick="accAct(\''+sid(id)+'\')" aria-label="অপশন">⚙️</button>':'')+'</div>'}).join('');
 const pf='<div id="pfBox" style="border:1px solid var(--bd);border-radius:14px;padding:12px;margin-bottom:12px"><h3 style="margin:0 0 8px">🪪 আমার প্রোফাইল</h3><div style="display:flex;align-items:center;gap:12px"><button type="button" onclick="document.getElementById(\'pfF\').click()" style="padding:0;border:0;background:none;border-radius:50%" aria-label="ছবি বদলান">'+AVA(mine.name||mine.email?mine:{name:ME.displayName,email:ME.email,ph:mine.ph},64)+'</button><div style="flex:1;min-width:0"><input id="pfName" value="'+esc(mine.name||ME.displayName||'')+'" placeholder="আপনার নাম" maxlength="40" style="width:100%;margin-bottom:6px"><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="pr" onclick="saveProfile()">💾 সংরক্ষণ</button><button onclick="document.getElementById(\'pfF\').click()">📷 ছবি</button>'+(mine.ph?'<button onclick="delPhoto()">ছবি সরান</button>':'')+'</div></div></div><input id="pfF" type="file" accept="image/*" style="display:none" onchange="pickPhoto(this)"></div>';
 const rq=Object.entries(REQ).filter(([id])=>SID.test(id));
 const rqH=adm&&rq.length?'<div id="rqBox" style="border:1px solid var(--bd);border-radius:14px;padding:12px;margin-bottom:12px"><h3 style="margin:0 0 6px">🔔 যোগদানের অনুরোধ ('+f(rq.length)+')</h3>'+rq.map(([id,x])=>'<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--bd)"><div style="min-width:0;flex:1;overflow-wrap:anywhere"><div>'+esc(x.name||x.email||'')+'</div><div class="hint">'+esc(x.email||'')+'</div></div><button class="pr" onclick="reqOk(\''+sid(id)+'\')">✓ গ্রহণ</button><button onclick="reqNo(\''+sid(id)+'\')">✕</button></div>').join('')+'</div>':'';
 if(adm&&(!INV[MID]||MESSDOC.inviteCode||MESSDOC.joinCode))loadInv().then(c=>{const e=$('#invCode');if(e&&c)e.textContent=c;if(c&&!INVR[MID]){INVR[MID]=1;renderAcc()}});
 const ap=INVAP[MID]!==false;
 const inv=adm?'<p class="hint" style="margin:0 0 6px">এই কোড দিয়ে বন্ধুরা নিজের অ্যাকাউন্ট থেকে মেসে যোগ দিতে পারবে। যোগ দিলে সবাই লাইভ এন্ট্রি দিতে ও দেখতে পারবে।</p>'+
 '<div style="text-align:center;font-size:28px;font-weight:700;letter-spacing:4px;padding:10px;border:1px dashed var(--bd);border-radius:12px;margin-bottom:8px;user-select:all" id="invCode">'+esc(INV[MID]||'…')+'</div>'+
 '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><button class="pr" onclick="shareInvite()">📤 কোড শেয়ার</button><button onclick="copyT(INV[MID],\'কোড কপি হয়েছে ✓\')">📋 কপি</button><button onclick="newCode()">🔄 নতুন কোড</button></div>'+
 '<label style="display:flex;gap:8px;align-items:flex-start;margin:0 0 12px;line-height:1.5"><input type="checkbox" '+(ap?'checked ':'')+'onchange="setAp(this.checked)" style="width:auto;margin-top:4px"><span>নতুন সদস্যের যোগদানে অ্যাডমিনের অনুমোদন লাগবে</span></label>':'';
 b.innerHTML=pf+rqH+inv+
 '<h3 style="margin:4px 0">সদস্য অ্যাকাউন্ট ('+f(Object.keys(roles).length)+')</h3>'+rows+
 '<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button onclick="openLog()">📜 অ্যাক্টিভিটি লগ</button>'+(ME.uid==owner?'<button onclick="delMess()" style="color:#dc2626">🗑️ মেস মুছুন</button>':'<button onclick="leaveMess()">🚪 মেস ছেড়ে যান</button>')+'</div>'}
const accRef=id=>FS.collection('messes').doc(MID).collection('accounts').doc(id);
async function saveProfile(){
 const v=(($('#pfName')||{}).value||'').trim().slice(0,40);
 try{await accRef(ME.uid).set({name:v||ME.displayName||'',email:ME.email||''},{merge:true});toast('প্রোফাইল সংরক্ষিত ✓')}
 catch(e){toast('সেভ হয়নি ('+(e.code||e.message)+')')}}
function pickPhoto(inp){
 const f=inp.files&&inp.files[0];inp.value='';if(!f)return;
 if(!/^image\//.test(f.type))return toast('ছবি ফাইল বেছে নিন');
 const im=new Image(),u=URL.createObjectURL(f);
 im.onload=()=>{URL.revokeObjectURL(u);cropOpen(im)};
 im.onerror=()=>{URL.revokeObjectURL(u);toast('ছবি পড়া যায়নি')};im.src=u}
/* ---- ছবি ক্রপ ---- */
const CR={im:null,z:1,ox:0,oy:0,S:320,D:288,P:new Map(),pd:0};
function crBase(){return CR.D/Math.min(CR.im.width,CR.im.height)}
function crClamp(){const sc=crBase()*CR.z,mx=Math.max(0,CR.im.width*sc/2-CR.D/2),my=Math.max(0,CR.im.height*sc/2-CR.D/2);CR.ox=Math.max(-mx,Math.min(mx,CR.ox));CR.oy=Math.max(-my,Math.min(my,CR.oy))}
function crDraw(){
 const cv=$('#cropCv'),x=cv.getContext('2d'),S=CR.S,D=CR.D,im=CR.im;if(!im)return;crClamp();
 const sc=crBase()*CR.z,w=im.width*sc,h=im.height*sc;
 x.clearRect(0,0,S,S);x.fillStyle='#0b1220';x.fillRect(0,0,S,S);
 x.drawImage(im,S/2+CR.ox-w/2,S/2+CR.oy-h/2,w,h);
 x.save();x.fillStyle='rgba(2,6,23,.62)';x.beginPath();x.rect(0,0,S,S);x.arc(S/2,S/2,D/2,0,Math.PI*2,true);x.fill('evenodd');x.restore();
 x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=2;x.beginPath();x.arc(S/2,S/2,D/2,0,Math.PI*2);x.stroke()}
function cropOpen(im){CR.im=im;CR.z=1;CR.ox=CR.oy=0;CR.P.clear();$('#cropZ').value=1;openModal('cropModal');crDraw()}
function cropCancel(){CR.im=null;CR.P.clear();closeModal('cropModal')}
function crPos(e){const r=$('#cropCv').getBoundingClientRect();return{x:(e.clientX-r.left)*CR.S/r.width,y:(e.clientY-r.top)*CR.S/r.height,k:CR.S/r.width}}
function crZoom(z){CR.z=Math.max(1,Math.min(4,z));$('#cropZ').value=CR.z;crDraw()}
(function(){
 const cv=document.getElementById('cropCv'),zs=document.getElementById('cropZ');if(!cv)return;
 zs.addEventListener('input',()=>{CR.z=+zs.value;crDraw()});
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);CR.P.set(e.pointerId,{x:e.clientX,y:e.clientY});CR.pd=0});
 cv.addEventListener('pointermove',e=>{const p=CR.P.get(e.pointerId);if(!p)return;const k=crPos(e).k;
  if(CR.P.size==1){CR.ox+=(e.clientX-p.x)*k;CR.oy+=(e.clientY-p.y)*k;p.x=e.clientX;p.y=e.clientY;crDraw()}
  else if(CR.P.size==2){p.x=e.clientX;p.y=e.clientY;const a=[...CR.P.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(CR.pd)crZoom(CR.z*d/CR.pd);CR.pd=d}});
 const up=e=>{CR.P.delete(e.pointerId);CR.pd=0};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();crZoom(CR.z*(e.deltaY<0?1.08:1/1.08))},{passive:false});
})();
async function cropSave(){
 const im=CR.im;if(!im)return;const btn=$('#cropOk');if(btn)btn.disabled=true;
 try{
  const S=CR.S,D=CR.D,sc=crBase()*CR.z,tx=S/2+CR.ox-im.width*sc/2,ty=S/2+CR.oy-im.height*sc/2,
   sx=(S/2-D/2-tx)/sc,sy=(S/2-D/2-ty)/sc,sw=D/sc,Z=256,c=document.createElement('canvas');
  c.width=c.height=Z;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,Z,Z);
  x.drawImage(im,sx,sy,sw,sw,0,0,Z,Z);
  await accRef(ME.uid).set({ph:c.toDataURL('image/jpeg',.72),email:ME.email||''},{merge:true});
  cropCancel();toast('ছবি বদলেছে ✓')
 }catch(e){toast('ছবি দেওয়া যায়নি')}
 if(btn)btn.disabled=false}
async function delPhoto(){try{await accRef(ME.uid).update({ph:firebase.firestore.FieldValue.delete()});toast('ছবি সরানো হয়েছে')}catch(e){toast('সরানো যায়নি')}}
function accAct(id){
 if(!isAdm()||!MESSDOC)return;
 const roles=MESSDOC.roles||{},r=roles[id],me=id==ME.uid,own=MESSDOC.owner==ME.uid;
 if(!r||id==MESSDOC.owner)return;
 const a=ACC[id]||{},wn=a.name||a.email||'অ্যাকাউন্ট',opts=[];
 if(me)opts.push(['নিজে অ্যাডমিন পদ ছাড়ুন','demote']);
 else{
  if(r!='admin'&&own)opts.push(['👑 অ্যাডমিন বানান','promote','pr']);
  if(r=='admin'&&own)opts.push(['সদস্য করুন (অ্যাডমিন পদ নামান)','demote']);
  if(own)opts.push(['🔑 মালিকানা হস্তান্তর','owner']);
  if(r!='admin'||own)opts.push(['🚫 মেস থেকে সরান','remove'])}
 scopeDlg('অ্যাকাউন্ট অপশন','<b>'+esc(wn)+'</b> — বর্তমান ভূমিকা: '+(r=='admin'?'অ্যাডমিন':'সদস্য')+'<br><span class="hint">অ্যাডমিন সদস্য যোগ/বাদ দিতে, কোড ও বিল পরিচালনা করতে পারেন।</span>',opts,async v=>{
  if(v=='remove')return rmAcc(id);
  const mr=FS.collection('messes').doc(MID);
  try{
   if(v=='promote'){await mr.update({['roles.'+id]:'admin'});logAct('note','acc',wn+' কে অ্যাডমিন করা হয়েছে')}
   else if(v=='demote'){await mr.update({['roles.'+id]:'member'});logAct('note','acc',wn+' এখন সদস্য')}
   else if(v=='owner'){
    if(!await dlg('মালিকানা '+wn+'-কে দিয়ে দিবেন? তিনি মালিক ও অ্যাডমিন হবেন। আপনি অ্যাডমিন থাকবেন, চাইলে পরে নিজেকে সদস্য করতে পারবেন।'))return;
    await mr.update({owner:id,['roles.'+id]:'admin'});logAct('note','acc','মালিকানা '+wn+'-কে দেওয়া হয়েছে')}
   toast('হয়েছে ✓')}
  catch(e){toast('করা যায়নি ('+(e.code||e.message)+')')}})}
async function openLog(){
 openModal('logModal');const b=$('#logBody');b.innerHTML='<div class="nt">লোড হচ্ছে…</div>';
 try{
  const q=await FS.collection('messes').doc(MID).collection('log').orderBy('t','desc').limit(100).get();
  const OP={add:'যোগ করেছেন',edit:'বদলেছেন',del:'মুছেছেন'},KL={bazar:'বাজার',costs:'ফিক্সড বিল',dep:'জমা',pay:'লেনদেন',members:'সদস্য',meals:'মিল',cfg:'ফিক্সড বিল'};
  const rows=q.docs.map(d=>d.data()).filter(x=>x&&typeof x.t=='number').map(x=>{
   const a=ACC[x.u]||{},who=esc(a.name||a.email||'অজানা'),tm=new Date(x.t).toLocaleString('bn-BD',{dateStyle:'medium',timeStyle:'short'});
   const what=x.op=='note'?esc(x.s||''):'<b>'+(OP[x.op]||'')+'</b> · '+esc(KL[x.k]||x.k||'')+(x.s?' — '+esc(x.s):'');
   return '<div style="padding:8px 0;border-top:1px solid var(--bd);line-height:1.5"><div style="overflow-wrap:anywhere"><b>'+who+'</b> '+(x.op=='note'?'· ':'')+what+'</div><div class="hint">'+esc(tm)+'</div></div>'}).join('');
  b.innerHTML=rows||'<div class="nt">এখনো কোনো কার্যক্রম নেই</div>'}
 catch(e){b.innerHTML='<div class="nt">লগ আনা যায়নি ('+esc(e.code||e.message)+')</div>'}}
async function shareInvite(){
 if(!MESSDOC||(MESSDOC.roles||{})[ME&&ME.uid]!='admin')return;
 const code=await freshInv().catch(()=>null)||INV[MID];if(!code)return;
 const u=location.href.split('#')[0],t='"'+mess()+'" মেসে যোগ দিন।\nঅ্যাপ: '+u+'\nনিজের অ্যাকাউন্ট খুলে/লগইন করে "কোড দিয়ে যোগ দিন" এ এই কোড দিন: '+code;
 if(navigator.share){try{await navigator.share({title:mess(),text:t})}catch(e){}}else copyT(t,'আমন্ত্রণ কপি হয়েছে ✓')}
async function newCode(){
  if(!await dlg('নতুন কোড তৈরি করলে পুরনো কোড আর কাজ করবে না। চালিয়ে যাবেন?'))return;
  try{const nc=genCode();
   const r=await invTx((t,c)=>{
    t.set(c.pr,{code:nc,ap:c.ap});
    if(c.oldExists)t.delete(FS.collection('invites').doc(c.old));
    t.set(FS.collection('invites').doc(nc),{messId:MID,ap:c.ap});
    return{ap:c.ap}});
   INV[MID]=nc;INVAP[MID]=r.ap;renderAcc();toast('নতুন কোড তৈরি হয়েছে ✓')}catch(e){toast('কোড বদলানো যায়নি ('+(e.code||e.message)+')')}}
async function rmAcc(id){
  if(!MESSDOC||id==MESSDOC.owner)return toast('মালিককে সরানো যায় না');
  const wa=ACC[id]||{},wn=wa.name||wa.email||'অ্যাকাউন্ট';
  if(!await dlg('এই অ্যাকাউন্টটি মেস থেকে সরাবেন? সরানোর পর নিরাপত্তার জন্য নতুন ইনভাইট কোড তৈরি হবে।'))return;
  try{const nc=genCode();
   const r=await invTx((t,c)=>{
    t.update(c.mr,{['roles.'+id]:firebase.firestore.FieldValue.delete()});
    t.delete(c.mr.collection('accounts').doc(id));
    t.set(c.pr,{code:nc,ap:c.ap});
    if(c.oldExists)t.delete(FS.collection('invites').doc(c.old));
    t.set(FS.collection('invites').doc(nc),{messId:MID,ap:c.ap});
    return{ap:c.ap}});
   INV[MID]=nc;INVAP[MID]=r.ap;logAct('note','acc',wn+' কে মেস থেকে সরানো হয়েছে');toast('সরানো হয়েছে ✓')}catch(e){toast('সরানো যায়নি ('+(e.code||e.message)+')')}}
async function delMess(){
 if(!MESSDOC||!ME||MESSDOC.owner!==ME.uid)return toast('শুধু মালিক মেস মুছতে পারেন');
 if(!await dlg('মেসটি স্থায়ীভাবে মুছবেন? সব মাসের হিসাব, সদস্য, লগ মুছে যাবে, ফেরানো যাবে না। আগে ব্যাকআপ নিয়ে রাখুন।'))return;
 const v=await dlg('নিশ্চিত করতে মেসের নাম লিখুন: '+mess(),'');
 if(v===null||v.trim()!==mess())return toast('নাম মেলেনি, মেস মোছা হয়নি');
 const mr=FS.collection('messes').doc(MID);
 stopMess();un.forEach(x=>x());un=[];
 try{
  const wipe=async col=>{for(;;){const q=await col.limit(400).get();if(q.empty)break;const b=FS.batch();q.docs.forEach(d=>b.delete(d.ref));await b.commit();if(q.size<400)break}};
  const mo=await mr.collection('cfg').doc('months').get().catch(()=>null);
  const ms=new Set([S.month,...Object.keys((mo&&mo.exists&&mo.data().list)||{}).filter(m=>MRE.test(m))]);
  for(const m of ms)for(const k of ['meals','bazar','costs','dep','pay'])await wipe(mr.collection(k+'_'+m));
  const pd=await mr.collection('private').doc('invite').get().catch(()=>null);
  if(pd&&pd.exists&&pd.data().code)await FS.collection('invites').doc(pd.data().code).delete().catch(()=>{});
  for(const k of ['log','requests','accounts','members','cfg','private'])await wipe(mr.collection(k));
  await mr.delete();
  await FS.collection('users').doc(ME.uid).delete().catch(()=>{});
  exitMess();toast('মেস মুছে গেছে')
 }catch(e){listenMess();sub();toast('মোছা যায়নি ('+(e.code||e.message)+')')}}
async function leaveMess(){
 if(!await dlg('মেস ছেড়ে যাবেন? আবার যোগ দিতে ইনভাইট কোড লাগবে।'))return;
 try{const mr=FS.collection('messes').doc(MID);
  stopMess();try{await mr.update({['roles.'+ME.uid]:firebase.firestore.FieldValue.delete()})}catch(e){listenMess();throw e}
  await mr.collection('accounts').doc(ME.uid).delete().catch(()=>{});
  await FS.collection('users').doc(ME.uid).delete().catch(()=>{});
  exitMess()}catch(e){toast('ছাড়া যায়নি ('+(e.code||e.message)+')')}}
function authGo(){$('#ae').textContent='';const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
 firebase.auth().signInWithPopup(p).catch(x=>{if(x&&(x.code=='auth/popup-blocked'||x.code=='auth/operation-not-supported-in-this-environment'))return firebase.auth().signInWithRedirect(p).catch(y=>aerr('লগইন হয়নি',y));aerr('লগইন হয়নি',x)})}
function logout(){gTok=null;clearTimeout(adT);seenM.clear();firebase.auth().signOut()}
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
let _rt;function refresh(){clearTimeout(_rt);_rt=setTimeout(refreshNow,80)}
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
function chM(v){setTimeout(monSync,0);if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(v||'')){$('#mon').value=S.month;return}{if(v!==S.month&&Object.keys(pend).length)saveM();eid=null;pend={};S.month=v;negSeen=new Set();for(const q of ['meals','bazar','costs','dep','pay'])S.c[q]={};payReset();sub();$('#form').innerHTML=form(cur);FSIG=fsig(cur)}}

let _cc=null;
function calc(){
 const K=[S.month,MUT,S.c.members,S.c.cfg,S.c.meals,S.c.bazar,S.c.costs,S.c.dep,S.c.pay],np=Object.keys(pend).length;
 if(!np&&_cc&&_cc.k.every((v,i)=>v===K[i]))return _cc.v;
 const v=calc0();if(!np)_cc={k:K,v};return v}
function calc0(){
 const D=dim(),M=L('members'),Bz=L('bazar'),Co=L('costs'),Dp=L('dep'),Py=L('pay'),
 tm=M.reduce((a,m)=>{for(let d=1;d<=D;d++)a+=mv(d,m.id);return a},0),tb=sum(Bz),mb=sum(Bz.filter(x=>x.m)),bt=sum(Co),fo=sum(Co.filter(x=>!x.m)),td=sum(Dp),tc=tb,fb0=td-(tb-mb),fb=fb0-fo+sum(Py.filter(x=>!x.to))-sum(Py.filter(x=>!x.from)),rate=tm?tb/tm:0,fz=tm?0:tb/(M.length||1),share=bt/(M.length||1);
 const rows=M.map(m=>{let ml=0;for(let d=1;d<=D;d++)ml+=mv(d,m.id);
  const sh=Co.reduce((a,x)=>a+shOf(x,m,M.length||1,M),0),mc=ml*rate+fz,tot=mc+sh,dp=sum(Dp.filter(x=>x.m==m.id)),bz=sum(Bz.filter(x=>x.m==m.id)),oc=sum(Co.filter(x=>x.m==m.id));
  const bal=dp+bz+oc-tot,gv=sum(Py.filter(x=>x.from==m.id)),got=sum(Py.filter(x=>x.to==m.id));let rem=Math.round((bal+gv-got)*100)/100;if(Math.abs(rem)<0.01)rem=0;
  return{m,ml,mc,share:sh,tot,dp,bz,oc,bal,gv,got,rem}});
 return{D,M,Bz,Co,Dp,Py,tm,tb,mb,fb,fb0,fo,bt,td,tc,rate,fz,share,rows}}

const sxs=(ic,h,h2,l,v,sm,tl)=>`<div class="sx"><div class="sx-hero hz" style="--h:${h};--h2:${h2}"><i>${ic}</i><span>${l}</span><b>${v}</b><small>${sm}</small></div>${tl.map((t,i)=>`<div class="sx-t sx-${t[0]}${tl.length%2&&i==tl.length-1?' sx-wide':''}"><i>${t[1]}</i><span${/\(বাজার\)/.test(t[2])?' class="onel"':''}>${t[2]}</span><b>${t[3]}</b></div>`).join('')}</div>`;
const sxs2=(...a)=>sxs(...a).replace('class="sx"','class="sx lt"');
const en=(ic,c,t,s,a,ac)=>`<div class="en" style="--c:${c}"><i class="ei">${ic}</i><div class="eb"><b>${t}</b><small>${s}</small></div><div class="er"><b>${a}</b>${ac?`<span class="ea">${ac}</span>`:''}</div></div>`;
const CI={'মুদি (চাল-ডাল-তেল)':['🌾','245,158,11'],'সবজি':['🥬','16,185,129'],'মাছ-মাংস-ডিম':['🐟','244,63,94'],'দুধ-ফল':['🥛','14,165,233']},ci=t=>/ভাড়া/.test(t)?'🏠':/বিদ্যুৎ/.test(t)?'⚡':/গ্যাস/.test(t)?'🔥':/পানি/.test(t)?'💧':/ওয়াই|নেট/.test(t)?'📶':/বুয়া|বেতন/.test(t)?'🧹':'🧾';
const mNav=()=>`<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0 12px"><button class="pr" onclick="shM(-1)">◀ আগের মাস</button><input type="month" value="${S.month}" onchange="if(this.value){$('#mon').value=this.value;chM(this.value)}" style="flex:1 1 130px;min-width:0"><button class="pr" onclick="shM(1)">পরের মাস ▶</button></div>`;
function dList(l,mk,empty,nonav){
 const a=l.slice().sort((p,q)=>(p.d||'').localeCompare(q.d||'')||(p.t||0)-(q.t||0)),g={};
 a.forEach(x=>{const k=x.d||'';(g[k]=g[k]||[]).push(x)});
 const body=Object.keys(g).map(d=>{const r=g[d];return `<div class="nt" style="margin:12px 0 6px"><b>📅 ${ds(d)||'—'}</b> · ${f(r.length)}টি · ${tk(sum(r))}</div>`+r.map(mk).join('')}).join('');
 return (nonav?'':mNav())+(body||empty)}
const dHint='<div class="nt">✎ চাপলে ওপরের ফর্মে এন্ট্রিটি ওই তারিখসহ খুলবে, বদলে “আপডেট” চাপুন। অন্য মাসের এন্ট্রি বদলাতে ◀ ▶ দিয়ে মাস বদলে নিন।</div>';
function bzDates(C,l){
 return `<h3>📅 তারিখ অনুযায়ী বাজার — ${mN()}</h3>`+dList(l,x=>en('🛒',x.m?'16,185,129':'14,165,233',esc(x.item||x.cat||'বাজার'),esc(x.m?nm(x.m):'মেস ফান্ড')+(x.item&&x.cat?' · '+esc(x.cat):''),tk(x.amt),X('bazar',x.id,1)[0]),'<div class="py-empty">🛒<br>এই মাসে কোনো বাজার নেই</div>',1)+dHint}
function bzUI(C){const l=fl(C.Bz,1),mx=Math.max(0,...C.Bz.map(x=>n(x.amt)));
 return sxs('🛒','180,83,9','217,119,6','মোট বাজার',tk(C.tb),f(C.Bz.length)+'টি এন্ট্রি',[['f','👥','সদস্যরা বাজার করেছেন',tk(C.mb)],['g','🏦','মেস ফান্ড থেকে বাজার',tk(C.tb-C.mb)],['b','💰','মেস ফান্ডে জমা (বাজার)',tk(C.td)],['e','⚖️',fbl0(C),fbv0(C)],['f','⚖️',fbl(C),fbv(C)]])
 +'<h3>বাজারের তালিকা</h3>'+(bzGroups(l).map(o=>`<div onclick="bzV('${o.k}')" style="cursor:pointer">${en(o.k?'🧑':'🏦',o.k?'16,185,129':'14,165,233',esc(o.k?nm(o.k):'মেস ফান্ড'),f(o.a.length)+'টি বাজার · '+ds(o.a[0].d)+(o.a[0].d!=o.a[o.a.length-1].d?' – '+ds(o.a[o.a.length-1].d):''),tk(o.t),'<button class="x">🧾 ভাউচার</button>')}</div>`).join('')||'<div class="py-empty">🛒<br>এখনো কোনো বাজার নেই</div>')
 +bzDates(C,l)+'<h3>খাতওয়ারি ব্যয়</h3>'+bars(CAT.map(c=>[c,sum(C.Bz.filter(x=>x.cat==c))]).filter(x=>x[1]))}
function dpUI(C){const l=fl(C.Dp,1);
 return sxs('💰','3,105,161','14,165,233','মেস ফান্ডে জমা (বাজার)',tk(C.td),f(C.Dp.length)+'টি জমা',[['f','👥','জমাকারী',f(new Set(C.Dp.map(x=>x.m)).size)+' জন'],['c','📊','গড় জমা',tk(C.Dp.length?C.td/C.Dp.length:0)]])
 +'<h3>📅 তারিখ অনুযায়ী জমা — '+mN()+'</h3>'+dList(l,x=>en('💰','14,165,233',esc(nm(x.m)),ds(x.d),tk(x.amt),X('dep',x.id,1)[0]),'<div class="py-empty">💰<br>এই মাসে কোনো জমা নেই</div>',1)+dHint
 +'<h3>সদস্যভিত্তিক জমা</h3>'+bars(C.rows.map(r=>[r.m.name,r.dp]).filter(x=>x[1]))}
const tbl=(h,r,ft,ed)=>{if(ed){h=[...h,''];if(ft)ft=[...ft,'']}
 return `<table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${r.length?r.map(x=>`<tr>${x.map(c=>`<td>${c}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${h.length}" class="em">কোনো তথ্য নেই</td></tr>`}</tbody>${ft?`<tfoot><tr>${ft.map(c=>`<td>${c}</td>`).join('')}</tr></tfoot>`:''}</table>`};
let DEL_P={};
const X=(k,id,ed)=>{if(!ed)return[];const ar=DEL_P.key===k+'_'+id&&Date.now()<DEL_P.until;return[`${k=='members'?`<button class="x" onclick="dlPdf(['m:${id}'])">PDF</button> `:''}<button class="x" onclick="editE('${k}','${id}')">✎</button> <button class="x"${ar?' data-s="1"':''} onclick="del('${k}','${id}',this)">${ar?'?':'✕'}</button>`]};
const bars=(a)=>{const mx=Math.max(...a.map(x=>Math.abs(x[1])),1);return a.length?a.map(x=>`<div class="bx${x[1]<0?' bn':''}"><span>${esc(x[0])}</span><i style="width:${Math.max(3,Math.abs(x[1])/mx*100)}%"></i><b>${tk(x[1])}</b></div>`).join(''):'<div class="nt">তথ্য নেই</div>'};

const extra=(C,sec,ed,tot)=>{
 const td=today(),inM=td.slice(0,7)==S.month,dN=+td.slice(8,10),tM=inM?C.M.reduce((a,m)=>a+mv(dN,m.id),0):0,tB=inM?sum(C.Bz.filter(x=>x.d==td)):0,
 pay=C.rows.filter(r=>r.rem>=0).reduce((a,r)=>a+r.rem,0),due=C.rows.filter(r=>r.rem<0).reduce((a,r)=>a-r.rem,0),
 top=C.rows.reduce((p,c)=>!p||c.ml>p.ml?c:p,null),tb=C.rows.reduce((p,c)=>!p||c.bz>p.bz?c:p,null),
 rec=[...C.Bz.map(x=>({d:x.d,t:'🛒 '+esc(x.item||x.cat||'বাজার'),w:x.m?nm(x.m):'মেস ফান্ড',a:n(x.amt)})),...C.Co.map(x=>({d:x.d,t:'💡 '+esc(x.name),w:x.m?nm(x.m):'মেস ফান্ড',a:n(x.amt)})),...C.Dp.map(x=>({d:x.d,t:'💰 জমা',w:nm(x.m),a:n(x.amt)}))].sort((a,b)=>(b.d||'').localeCompare(a.d||'')).slice(0,5),
 row=(l,v)=>`<div class="ex"><span>${l}</span><b>${v}</b></div>`;
 const A=sec('আজকের সারাংশ',inM?row('আজকের মোট মিল',f(tM))+row('আজকের বাজার',tk(tB))+row('আজকের তারিখ',ds(td)):'<div class="nt">আজকের তারিখ এই মাসে নয়</div>'),
 B=sec('মিল রেট ও হিসাব এক নজরে',row('মোট বাজার খরচ',tk(C.tb))+row('সদস্যরা বাজার করেছেন',tk(C.mb))+row('মেস ফান্ড থেকে বাজার',tk(C.tb-C.mb))+row(fbl0(C),`<span class="${C.fb0<0?'neg':'pos'}">${fbv0(C)}</span>`)+row(fbl(C),`<span class="${C.fb<0?'neg':'pos'}">${fbv(C)}</span>`)+row('মেস ফান্ডে জমা (বাজার)',tk(C.td))+row('মিল রেট (মোট বাজার ÷ মোট মিল)',tk(C.rate))+row('জনপ্রতি ফিক্সড বিল',tk(C.share))+row('মোট পাবেন',`<span class="pos">${tk(pay)}</span>`)+row('মোট দিবেন',`<span class="neg">${tk(due)}</span>`)+row('জমা − ব্যয়',tk(C.td-tot))),
 H=sec('এই মাসের সেরা',top&&top.ml?row('সর্বোচ্চ মিল',esc(top.m.name)+' · '+f(top.ml)):'<div class="nt">তথ্য নেই</div>'+'')+(tb&&tb.bz?sec('সর্বোচ্চ বাজারকারী',row(esc(tb.m.name),tk(tb.bz))):''),
 Rc=sec('সাম্প্রতিক এন্ট্রি',rec.length?rec.map(r=>row(`${r.t}<small>${ds(r.d)} · ${esc(r.w)}</small>`,tk(r.a))).join(''):'<div class="nt">তথ্য নেই</div>'),
 Q=ed?`<section class="dsec" style="--c:99,102,241"><h3><i>⚡</i>দ্রুত যোগ করুন</h3><div class="qa"><button class="pr" onclick="go('meals')">🍽️ মিল</button><button class="pr" onclick="go('bazar')">🛒 বাজার</button><button class="pr" onclick="go('dep')">💰 জমা</button><button class="pr" onclick="go('costs')">💡 ফিক্সড বিল</button></div></section>`:'';
 return A+B+H+Rc+Q};

const WAY=['নগদ','বিকাশ','নগদ (Nagad)','রকেট','ব্যাংক'];
let PF={},pEid=null;
function payReset(){PF={};pEid=null}
const who=id=>id?nm(id):'ম্যানেজার / মেস ফান্ড';
const remT=v=>v<0?`<b class="neg">দিবেন ${f(-v)}</b>`:v>0?`<b class="pos">পাবেন ${f(v)}</b>`:'<b class="pos">পরিশোধ ✓</b>';
function payUI(C,ed){
 const R_=C.rows,s=(a,fn)=>a.reduce((t,x)=>t+fn(x),0),
 inF=sum(C.Py.filter(x=>!x.to)),outF=sum(C.Py.filter(x=>!x.from)),
 st=`<h3>দেনা-পাওনা পরিশোধের অবস্থা</h3><div class="st"><div>ফান্ডে জমা পড়েছে<b>${tk(inF)}</b></div><div>ফান্ড থেকে দেওয়া হয়েছে<b>${tk(outF)}</b></div><div>ফান্ডে নিট (পড়েছে − দেওয়া)<b class="${inF-outF<0?'neg':'pos'}">${tk(inF-outF)}</b></div><div>এখনো আদায় বাকি<b class="neg">${tk(s(R_,r=>Math.max(0,-r.rem)))}</b></div><div>এখনো দেওয়া বাকি<b class="pos">${tk(s(R_,r=>Math.max(0,r.rem)))}</b></div></div>`+
 tbl(['নাম','হিসাবের ফলাফল','দিয়েছেন','পেয়েছেন','এখনো বাকি',...(ed?['']:[])],R_.map(r=>[esc(r.m.name),`${r.bal>=0?'পাবেন':'দিবেন'} ${f(Math.abs(r.bal))}`,f(r.gv),f(r.got),remT(r.rem),...(ed?[r.rem?`<button class="x" onclick="payFill('${r.m.id}')">লেনদেন লিখুন</button>`:'']:[])]),['মোট','',f(s(R_,r=>r.gv)),f(s(R_,r=>r.got)),'',...(ed?['']:[])]),
 opt=v=>`<option value="">ম্যানেজার / মেস ফান্ড</option>`+C.M.map(m=>`<option value="${m.id}"${m.id==v?' selected':''}>${esc(m.name)}</option>`).join(''),
 inp=(k,attr,dv)=>`<input id="p_${k}" ${attr} value="${esc(PF[k]!=null?PF[k]:dv)}" oninput="PF.${k}=this.value">`,
 sl=(k,label,body)=>`<label>${label}<select id="p_${k}" onchange="PF.${k}=this.value" style="width:100%">${body}</select></label>`,
 fm=ed&&C.M.length?`<div class="fm" id="payForm">${sl('from','কে দিলেন',opt(PF.from))}${sl('to','কাকে দিলেন',opt(PF.to))}<label>টাকা${inp('amt','type="number" min="0" step="0.01" inputmode="decimal" style="width:100%"','')}</label><label>তারিখ${inp('d','type="date" style="width:100%"',today())}</label>${sl('way','মাধ্যম',WAY.map(w=>`<option${w==PF.way?' selected':''}>${w}</option>`).join(''))}<label>মন্তব্য / TrxID${inp('note','style="width:100%"','')}</label><button class="pr" onclick="payAdd()">${pEid?'আপডেট করুন':'লেনদেন যোগ করুন'}</button>${pEid?'<button onclick="payReset();go(cur)">বাতিল</button>':''}</div>`:'',
 led=`<h3>লেনদেনের খাতা</h3>`+(C.Py.length?tbl(['#','তারিখ','কে দিলেন','কাকে দিলেন','টাকা','মাধ্যম','মন্তব্য'],C.Py.map((x,i)=>[f(i+1),ds(x.d),esc(who(x.from)),esc(who(x.to)),f(x.amt),esc(x.way),esc(x.note),...(ed?[`<button class="x" onclick="payEdit('${x.id}')">✎</button> <button class="x" onclick="del('pay','${x.id}',this)">✕</button>`]:[])]),['','','','মোট',f(sum(C.Py)),'',''],ed):'<div class="nt">এখনো কোনো লেনদেন লেখা হয়নি।</div>');
 if(ed)return payScreen(C,inF,outF);
 return st+fm+led+(ed?'<div class="nt">হিসাব মেটানোর টাকা শুধু এখানে লিখুন, “জমা” ট্যাবে আবার লিখবেন না। যে মাসের হিসাব মেটাচ্ছেন, উপরে সেই মাস বেছে নিয়ে লিখুন (টাকা পরের মাসে দিলেও)।</div>':'')}
function payScreen(C,inF,outF){
 const R_=C.rows,due=R_.reduce((t,r)=>t+Math.max(0,-r.rem),0),get=R_.reduce((t,r)=>t+Math.max(0,r.rem),0),
 ini=s=>esc([...String(s)][0]||'•'),
 mem=R_.map((r,i)=>{const c=r.rem<0?'due':r.rem>0?'get':'ok';return `<div class="py-m ${c}" onclick="payTog(this,event)"><span class="py-cv" aria-hidden="true">⋯</span><button class="py-ed" onclick="payMem('${r.m.id}')" aria-label="এডিট">✎</button><div class="py-h"><div class="py-n"><b>${esc(r.m.name)}</b>${Math.abs(r.bal)<1?'':'<small>হিসাবে '+(r.bal>0?'পাবেন ':'দিবেন ')+tk(Math.abs(r.bal))+'</small>'}</div>${r.rem?`<span class="py-tag"><small>${r.rem<0?'দিবেন':'পাবেন'}</small><b>${tk(Math.abs(r.rem))}</b></span>`:'<span class="py-tag"><i>✓</i>পরিশোধ</span>'}</div>${r.gv||r.got||r.rem?`<div class="py-f"><span>দিয়েছেন <b>${tk(r.gv)}</b></span><span>নিয়েছেন <b>${tk(r.got)}</b></span>${r.rem?`<button onclick="payFill('${r.m.id}')">${r.rem<0?'টাকা নিলাম':'টাকা দিলাম'}</button>`:''}</div>`:''}</div>`}).join('')||'<div class="nt">কোনো সদস্য নেই</div>';
 const from=PF.from!=null?PF.from:(C.M[0]||{}).id,to=PF.to||'',way=PF.way||WAY[0],
 opt=v=>`<option value="">ম্যানেজার / ফান্ড</option>`+C.M.map(m=>`<option value="${m.id}"${m.id==v?' selected':''}>${esc(m.name)}</option>`).join(''),
 val=(k,d)=>esc(PF[k]!=null?PF[k]:d),
 fm=C.M.length?`<div class="py-form" id="payForm"><div class="py-title">${pEid?'✎ লেনদেন সম্পাদনা':'💸 নতুন লেনদেন'}</div>
 <div class="py-ft"><label>কে দিলেন<select id="p_from" onchange="PF.from=this.value">${opt(from)}</select></label><button type="button" class="py-sw" onclick="paySwap()" aria-label="অদলবদল">⇅</button><label>কাকে দিলেন<select id="p_to" onchange="PF.to=this.value">${opt(to)}</select></label></div>
 <label class="py-amt">টাকার পরিমাণ<span><i>৳</i><input id="p_amt" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0" value="${val('amt','')}" oninput="PF.amt=this.value"></span></label>
 <div class="py-lb">মাধ্যম</div><input id="p_way" type="hidden" value="${esc(way)}"><div class="py-ch">${WAY.map(w=>`<button type="button" class="${w==way?'on':''}" aria-pressed="${w==way}" onclick="payWay(this)">${w}</button>`).join('')}</div>
 <div class="py-2"><label>তারিখ<input id="p_d" type="date" value="${val('d',today())}" oninput="PF.d=this.value"></label><label>মন্তব্য / TrxID<input id="p_note" placeholder="ঐচ্ছিক" value="${val('note','')}" oninput="PF.note=this.value"></label></div>
 <button class="py-go" onclick="payAdd()">${pEid?'✓ আপডেট করুন':'＋ লেনদেন যোগ করুন'}</button>${pEid?'<button class="py-no" onclick="payReset();go(cur)">বাতিল</button>':''}</div>`:'',
 led=dList(C.Py,x=>`<div class="py-l"><div class="py-n"><b>${esc(who(x.from))} <em>→</em> ${esc(who(x.to))}</b><small>${ds(x.d)} · ${esc(x.way)}${x.note?' · '+esc(x.note):''}</small></div><div class="py-r"><b>${tk(x.amt)}</b><span><button class="x" aria-label="সম্পাদনা" onclick="payEdit('${x.id}')">✎</button> <button class="x" aria-label="মুছুন" onclick="del('pay','${x.id}',this)">✕</button></span></div></div>`,'<div class="py-empty">🧾<br>এই মাসে কোনো লেনদেন লেখা হয়নি</div>',1);
 return `<h3>দেনা-পাওনা পরিশোধের অবস্থা</h3><div class="py"><div class="py-top"><div class="sx-click" role="button" tabindex="0" onclick="dueShow('due')"><small>আদায় বাকি</small><b>${tk(due)}</b></div><div class="sx-click" role="button" tabindex="0" onclick="dueShow('get')"><small>দেওয়া বাকি</small><b>${tk(get)}</b></div><p><span>ফান্ডে জমা পড়েছে <b>${tk(inF)}</b></span><span>ফান্ড থেকে দেওয়া <b>${tk(outF)}</b></span></p></div><button class="py-dl" onclick="payImg()">🖼️ ছবি হিসেবে ডাউনলোড</button><div class="py-g">${mem}</div>${fm}</div><h3>লেনদেনের খাতা${C.Py.length?' ('+f(C.Py.length)+')':''}</h3><div class="py">${led}<div class="py-tip">💡 হিসাব মেটানোর টাকা শুধু এখানে লিখুন, “জমা” ট্যাবে আবার লিখবেন না। যে মাসের হিসাব, উপরে সেই মাস বেছে নিন।</div></div>`}
function paySwap(){const a=$('#p_from'),b=$('#p_to'),v=a.value;a.value=b.value;b.value=v;PF.from=a.value;PF.to=b.value}
function payWay(el){PF.way=el.textContent;$('#p_way').value=el.textContent;[...el.parentNode.children].forEach(x=>{x.classList.toggle('on',x===el);x.setAttribute('aria-pressed',x===el)})}
function payShow(){go('sum');const e=$('#payForm');if(e)e.scrollIntoView({block:'center'})}
function payFill(id){if(!isAdm())return toast('শুধু অ্যাডমিন জমা ও লেনদেন বদলাতে পারেন');const r=calc().rows.find(x=>x.m.id==id);if(!r||!r.rem)return;pEid=null;PF=r.rem<0?{from:id,to:'',amt:(-r.rem).toFixed(2)}:{from:'',to:id,amt:r.rem.toFixed(2)};payShow()}
function payTog(el,ev){if(ev.target.closest('button'))return;const o=el.classList.contains('open');document.querySelectorAll('.py-m.open').forEach(x=>x.classList.remove('open'));if(!o)el.classList.add('open')}
function payMem(id){
 const C=calc(),r=C.rows.find(x=>x.m.id==id);if(!r)return;
 const l=C.Py.filter(x=>x.from==id||x.to==id).slice().reverse(),
  rem=r.rem<0?'দিবেন '+tk(-r.rem):r.rem>0?'পাবেন '+tk(r.rem):'✓ পরিশোধ';
 $('#pmTitle').textContent='✎ '+r.m.name;
 $('#pmBody').innerHTML=`<div class="pm-sum"><span>হিসাবের ফলাফল <b>${r.bal>=0?'পাবেন ':'দিবেন '}${tk(Math.abs(r.bal))}</b></span><span>এখনো বাকি <b>${rem}</b></span></div>`
 +`<button class="pm-add" onclick="payMemNew('${id}')">＋ নতুন লেনদেন লিখুন</button>`
 +(r.rem?`<button class="pm-add" onclick="payMemFill('${id}')">${r.rem<0?'টাকা নিলাম':'টাকা দিলাম'} (বাকি টাকা ভরে দিন)</button>`:'')
 +(l.length?l.map(x=>`<div class="pm-l"><div class="pm-t"><b>${esc(who(x.from))} → ${esc(who(x.to))}</b><small>${ds(x.d)} · ${esc(x.way)}${x.note?' · '+esc(x.note):''}</small></div><div class="pm-a"><b>${tk(x.amt)}</b><span><button class="pm-bt" aria-label="সম্পাদনা" onclick="payMemEdit('${x.id}')">✎</button><button class="pm-bt" aria-label="মুছুন" onclick="payMemDel('${x.id}','${id}',this)">✕</button></span></div></div>`).join(''):'<div class="pm-e">এই সদস্যের কোনো লেনদেন লেখা হয়নি</div>');
 openModal('payMemModal')}
function dueShow(kind){
 const C=calc(),isDue=kind=='due',
  L_=C.rows.filter(r=>isDue?r.rem<0:r.rem>0).sort((a,b)=>Math.abs(b.rem)-Math.abs(a.rem)),
  tot=L_.reduce((t,r)=>t+Math.abs(r.rem),0),mx=L_.length?Math.abs(L_[0].rem):1,
  adm=typeof isAdm=='function'&&isAdm(),
  ini=x=>esc([...String(x)][0]||'•'),
  other=C.rows.filter(r=>isDue?r.rem>0:r.rem<0).reduce((t,r)=>t+Math.abs(r.rem),0),
  ttl=isDue?'আদায় বাকি':'দেওয়া বাকি',
  sub=isDue?'যাদের কাছ থেকে টাকা নিতে হবে':'যাদের টাকা দিতে হবে',
  verb=isDue?'দিবেন':'পাবেন',act=isDue?'টাকা নিলাম':'টাকা দিলাম',
  rows=L_.map((r,i)=>{const a=Math.abs(r.rem),w=Math.max(6,Math.round(a/mx*100));
   return `<div class="dq-r" style="animation-delay:${Math.min(i,10)*45}ms"><span class="dq-av">${ini(r.m.name)}</span><div class="dq-m"><div class="dq-n"><b>${esc(r.m.name)}</b><span class="dq-amt"><small>${verb}</small>${tk(a)}</span></div><div class="dq-bar"><i style="width:${w}%"></i></div><div class="dq-d">${Math.abs(r.bal)<1?'':'<span>হিসাবে '+(r.bal>0?'পাবেন ':'দিবেন ')+tk(Math.abs(r.bal))+'</span>'}${r.gv?'<span>দিয়েছেন '+tk(r.gv)+'</span>':''}${r.got?'<span>নিয়েছেন '+tk(r.got)+'</span>':''}${adm?`<button onclick="closeModal('dueModal');payFill('${r.m.id}')">${act} ›</button>`:''}</div></div></div>`}).join('');
 const box=$('#dqBox');box.className='mdc dq '+(isDue?'dq-due':'dq-get');
 $('#dqBody').innerHTML=`<div class="dq-hd"><div class="dq-ic">${isDue?'📥':'📤'}</div><div><h2 id="dqTitle">${ttl}</h2><p>${sub}</p></div></div>
 <div class="dq-tot"><span>মোট ${ttl}</span><b>${tk(tot)}</b><em>${f(L_.length)} জন সদস্য</em></div>
 <div class="dq-list">${rows||'<div class="dq-empty"><span>🎉</span>কারো কাছে কিছু বাকি নেই<small>সব হিসাব মিটে গেছে</small></div>'}</div>
 ${L_.length&&other?`<div class="dq-ft">${isDue?'বিপরীতে দেওয়া বাকি':'বিপরীতে আদায় বাকি'} <b>${tk(other)}</b></div>`:''}`;
 openModal('dueModal')}
function payMemEdit(pid){closeModal('payMemModal');payEdit(pid)}
function payMemNew(id){if(!isAdm())return toast('শুধু অ্যাডমিন জমা ও লেনদেন বদলাতে পারেন');closeModal('payMemModal');pEid=null;PF={from:id,to:''};payShow()}
function payMemFill(id){closeModal('payMemModal');payFill(id)}
function payMemDel(pid,mid,b){const first=!b.dataset.s;del('pay',pid,b);if(!first)payMem(mid)}
function payEdit(id){if(!isAdm())return toast('শুধু অ্যাডমিন জমা ও লেনদেন বদলাতে পারেন');const x=S.c.pay[id];if(!x)return;pEid=id;PF={...x};payShow()}
function payAdd(){if(!isAdm())return toast('শুধু অ্যাডমিন জমা ও লেনদেন বদলাতে পারেন');const g=k=>$('#p_'+k).value.trim(),from=g('from'),to=g('to'),amt=g('amt');
 if(n(amt)<=0)return toast('টাকার পরিমাণ দিন');if(from===to)return toast('কে দিলেন আর কাকে দিলেন আলাদা হতে হবে');
 const edit=!!pEid;put('pay',pEid||uid(),{t:Date.now(),from,to,amt,d:g('d'),way:g('way'),note:g('note')});payReset();go('sum');toast(edit?'আপডেট হয়েছে ✓':'লেনদেন যোগ হয়েছে ✓')}
const SEC={'বাজারের খাতওয়ারি ব্যয়':['🛒','245,158,11'],'ফিক্সড বিলের খাত':['💡','234,88,12'],'মাসভিত্তিক মোট ব্যয় তুলনা (বাজার + খরচ)':['📈','14,165,233'],'সদস্যদের বর্তমান অবস্থান (পাবেন + / দিবেন −)':['👥','6,182,212'],'আজকের সারাংশ':['☀️','234,179,8'],'মিল রেট ও হিসাব এক নজরে':['📊','139,92,246'],'এই মাসের সেরা':['🏆','244,63,94'],'সর্বোচ্চ বাজারকারী':['🥇','16,185,129'],'সাম্প্রতিক এন্ট্রি':['🕒','168,85,247']};
const hx=b=>`<div class="hx">${b.replace(/<h3>(.*?)<\/h3>/g,(m,t)=>{const [,ic,c]=[['বিস্তারিত','📋','16,185,129'],['স্টেটমেন্ট','🧑‍🤝‍🧑','139,92,246'],['দিনভিত্তিক','📅','14,165,233'],['খাতওয়ারি','🧾','245,158,11'],['সদস্যভিত্তিক','📊','244,63,94'],['লেনদেন','💸','6,182,212'],['পরিশোধ','🤝','6,182,212'],['বাজারের তালিকা','🛒','245,158,11'],['জমার তালিকা','💰','14,165,233'],['বিলের তালিকা','💡','234,88,12'],['সদস্যদের তালিকা','👥','6,182,212'],['জনপ্রতি অন্যান্য','👥','6,182,212'],['আলাদা হিসাব','✏️','234,88,12']].find(x=>t.includes(x[0]))||['','📌','16,185,129'];return `<h3 style="--c:${c}"><i>${ic}</i>${t.replace(/^[^\u0980-\u09FF]+/,'')}</h3>`}).replace(/<table>/g,'<div class="tw"><table>').replace(/<\/table>/g,'</table></div>')}</div>`;
function R(k,ed){
 document.documentElement.classList.toggle('na',!isAdm());
 const C=calc(),D=C.D,N=C.M.length||1;let b='';if(k=='meals'&&ed)return dayUI(C);

 if(k=='dash'){
  const cat=CAT.map(c=>[c,sum(C.Bz.filter(x=>x.cat==c))]).filter(x=>x[1]),tot=C.tb+C.bt,
  inF=sum(C.Py.filter(x=>!x.to)),outF=sum(C.Py.filter(x=>!x.from)),pDue=C.rows.reduce((t,r)=>t+Math.max(0,-r.rem),0),pGet=C.rows.reduce((t,r)=>t+Math.max(0,r.rem),0),
  cards=[['মোট বাজার',tk(C.tb),'🛒','#fef3c7'],['মোট মিল',f(C.tm),'🍽️','#e0e7ff'],['মিল রেট',tk(C.rate),'📊','#fce7f3'],['সদস্যরা বাজার করেছেন',tk(C.mb),'👥','#ccfbf1'],['মেস ফান্ড থেকে বাজার',tk(C.tb-C.mb),'🏦','#e0f2fe'],['মেস ফান্ডে জমা (বাজার)',tk(C.td),'💰','#d1fae5'],[fbl0(C),fbv0(C),'⚖️','#fef3c7'],[fbl(C),fbv(C),'⚖️','#fef3c7'],['ফিক্সড বিল',tk(C.bt),'💡','#ede9fe'],['আদায় বাকি',tk(pDue),'📥','#fef3c7'],['দেওয়া বাকি',tk(pGet),'📤','#d1fae5'],['ফান্ডে জমা পড়েছে',tk(inF),'🏦','#e0f2fe'],['ফান্ড থেকে দেওয়া',tk(outF),'💸','#fce7f3'],['মোট ব্যয়',tk(tot),'🧾','#e0e7ff'],['সদস্য সংখ্যা',f(C.M.length),'👥','#ccfbf1']],
  sec=(t,x)=>{const [ic,c]=SEC[t]||['📌','16,185,129'];return ed?`<section class="dsec" style="--c:${c}"><h3><i>${ic}</i>${t}</h3>${x}</section>`:`<h3>${t}</h3>${x}`},
  grid=ed?`<div class="sx lt"><div class="sx-hero"><i>🛒</i><span>মোট বাজার খরচ</span><b>${tk(C.tb)}</b><small>সদস্যদের বাজার ${tk(C.mb)} + মেস ফান্ডের বাজার ${tk(C.tb-C.mb)}</small></div><div class="sx-t sx-d"><i>🍽️</i><span>মোট মিল</span><b>${f(C.tm)}</b></div><div class="sx-t sx-c"><i>📊</i><span>মিল রেট</span><b>${tk(C.rate)}</b></div><div class="sx-t sx-a"><i>👥</i><span>সদস্যরা বাজার করেছেন</span><b>${tk(C.mb)}</b></div><div class="sx-t sx-e"><i>🏦</i><span>মেস ফান্ড থেকে বাজার</span><b>${tk(C.tb-C.mb)}</b></div><div class="sx-t sx-b"><i>💰</i><span class="onel">মেস ফান্ডে জমা (বাজার)</span><b>${tk(C.td)}</b></div><div class="sx-t sx-f"><i>⚖️</i><span class="onel">${fbl0(C)}</span><b style="color:${C.fb0<0?'var(--dn)':'inherit'}">${fbv0(C)}</b></div><div class="sx-t sx-f"><i>⚖️</i><span>${fbl(C)}</span><b style="color:${C.fb<0?'var(--dn)':'inherit'}">${fbv(C)}</b></div><div class="sx-t sx-e"><i>💡</i><span>ফিক্সড বিল</span><b>${tk(C.bt)}</b></div><div class="sx-t sx-a sx-click" role="button" tabindex="0" onclick="dueShow('due')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();dueShow('due')}"><i>📥</i><span>আদায় বাকি</span><b>${tk(pDue)}</b><div class="sx-sub"><small>ফান্ডে জমা পড়েছে</small><strong>${tk(inF)}</strong></div><em class="sx-go">›</em></div><div class="sx-t sx-f sx-click" role="button" tabindex="0" onclick="dueShow('get')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();dueShow('get')}"><i>📤</i><span>দেওয়া বাকি</span><b>${tk(pGet)}</b><div class="sx-sub"><small>ফান্ড থেকে দেওয়া</small><strong>${tk(outF)}</strong></div><em class="sx-go">›</em></div><div class="sx-t sx-wide sx-f"><i>🧾</i><span>মোট ব্যয়</span><b>${tk(tot)}</b></div><div class="sx-t sx-wide sx-g"><i>👥</i><span>সদস্য সংখ্যা</span><b>${f(C.M.length)}</b></div></div>`:`<div class="st">${cards.map(c=>`<div>${c[0]}<b>${c[1]}</b></div>`).join('')}</div>`;
  b=negB(C)+(C.M.length||!ed?'':'<div class="nt" style="margin-bottom:14px">👋 শুরু করতে প্রথমে <b>সদস্য</b> ট্যাবে সবার নাম যোগ করুন। <button class="pr" onclick="go(\'members\')">সদস্য যোগ করুন</button></div>')+grid+sec('সদস্যদের বর্তমান অবস্থান (পাবেন + / দিবেন −)',bars(C.rows.map(r=>[r.m.name,r.rem])))+
  sec('বাজারের খাতওয়ারি ব্যয়',bars(cat))+sec('ফিক্সড বিলের খাত',bars(C.Co.map(x=>[x.name,n(x.amt)])))+sec('মাসভিত্তিক মোট ব্যয় তুলনা (বাজার + খরচ)',bars(cmpData()))+extra(C,sec,ed,tot);
  if(ed)return `<div class="dash"><div class="lh"><div><h2><img class="lgo" src="${logo()}" alt=""> ${esc(mess())}</h2><span>মাসিক হিসাব · ${mN()}</span></div><span class="pg">${T[k]}</span></div>${b}</div>`}
 if(k=='members')b=memUI(C,ed);
 if(k=='meals'){
  const rs=[];for(let d=1;d<=D;d++){let s=0;const c=C.M.map(m=>{const v=mv(d,m.id);s+=v;
   return ed?`<input type="number" step="0.5" min="0" inputmode="decimal" value="${v||''}" onchange="setM(${d},'${m.id}',this.value)">`:(v?f(v):'·')});
   rs.push([f(d),...c,`<b id="rt${d}">${f(s)}</b>`,...(ed?[`<button class="x" title="সবাই ১ মিল" onclick="fill(${d})">+১</button>`]:[])])}
  b=tbl(['তারিখ',...C.M.map(m=>esc(m.name)),'মোট'],rs,['মোট',...C.rows.map(r=>`<span id="ct${r.m.id}">${f(r.ml)}</span>`),`<span id="gt">${f(C.tm)}</span>`],ed)+`<div class="nt">প্রতিদিন কে কয়টি মিল খেয়েছে লিখুন (অর্ধেক হলে ০.৫)। অতিথি মিল সংশ্লিষ্ট সদস্যের সাথে যোগ করুন। "+১" চাপলে ওই দিন সবার ১ মিল বসবে।</div>`}
 if(k=='bazar'&&ed)b=bzUI(C);else if(k=='bazar')b=tbl(['#','তারিখ','কে করেছেন / ফান্ড','খাত','বিবরণ','টাকা'],fl(C.Bz,ed).map((x,i)=>[f(i+1),ds(x.d),esc(x.m?nm(x.m):'মেস ফান্ড'),esc(x.cat),esc(x.item),f(x.amt),...X(k,x.id,ed)]),['','','','','মোট বাজার',f(C.tb)],ed);
 if(k=='costs')b=costUI(C,ed,N);
 if(k=='dep'&&ed)b=dpUI(C);else if(k=='dep')b=tbl(['#','তারিখ','সদস্য','টাকা'],fl(C.Dp,ed).map((x,i)=>[f(i+1),ds(x.d),esc(nm(x.m)),f(x.amt),...X(k,x.id,ed)]),['','','মেস ফান্ডে জমা (বাজার)',f(C.td)],ed);
 if(k=='sum'){
  const g=c=>f(C.rows.reduce((a,r)=>a+r[c],0)),tot=C.tb+C.bt,pc=v=>f(tot?v*100/tot:0)+'%',
  pay=C.rows.filter(r=>r.bal>=0).reduce((a,r)=>a+r.bal,0),due=C.rows.filter(r=>r.bal<0).reduce((a,r)=>a-r.bal,0),dy=[];
  for(let d=1;d<=D;d++){const ml=C.M.reduce((a,m)=>a+mv(d,m.id),0),bz=sum(C.Bz.filter(x=>x.d&&+x.d.slice(8,10)==d&&x.d.slice(0,7)==S.month));if(ml||bz)dy.push({d,ml,bz})}
  const mx=(a,fn)=>a.length?a.reduce((p,c)=>fn(c)>fn(p)?c:p):null,A=mx(C.rows,r=>r.ml),B=mx(C.rows,r=>r.bz),E=mx(dy,x=>x.bz),
  cat=CAT.map(c=>[c,sum(C.Bz.filter(x=>x.cat==c))]).filter(x=>x[1]),
  hl=[A&&A.ml?['সর্বোচ্চ মিল',esc(A.m.name)+' · '+f(A.ml)+' মিল']:0,B&&B.bz?['সর্বোচ্চ বাজারকারী',esc(B.m.name)+' · '+tk(B.bz)]:0,E&&E.bz?['সবচেয়ে ব্যয়বহুল দিন',f(E.d)+' তারিখ · '+tk(E.bz)]:0].filter(Boolean);
  b=(ed?`<div class="sx"><div class="sx-hero"><i>🛒</i><span>মোট বাজার খরচ</span><b>${tk(C.tb)}</b><small>সদস্যদের বাজার ${tk(C.mb)} + মেস ফান্ডের বাজার ${tk(C.tb-C.mb)}</small></div><div class="sx-t sx-d"><i>🍽️</i><span>মোট মিল</span><b>${f(C.tm)}</b></div><div class="sx-t sx-c"><i>📊</i><span>মিল রেট</span><b>${tk(C.rate)}</b></div><div class="sx-t sx-a"><i>👥</i><span>সদস্যরা বাজার করেছেন</span><b>${tk(C.mb)}</b></div><div class="sx-t sx-e"><i>🏦</i><span>মেস ফান্ড থেকে বাজার</span><b>${tk(C.tb-C.mb)}</b></div><div class="sx-t sx-b"><i>💰</i><span class="onel">মেস ফান্ডে জমা (বাজার)</span><b>${tk(C.td)}</b></div><div class="sx-t sx-f"><i>⚖️</i><span class="onel">${fbl0(C)}</span><b style="color:${C.fb0<0?'var(--dn)':'inherit'}">${fbv0(C)}</b></div><div class="sx-t sx-f"><i>⚖️</i><span>${fbl(C)}</span><b style="color:${C.fb<0?'var(--dn)':'inherit'}">${fbv(C)}</b></div></div>`:`<div class="st"><div>মোট বাজার<b>${tk(C.tb)}</b></div><div>মোট মিল<b>${f(C.tm)}</b></div><div>মিল রেট<b>${tk(C.rate)}</b></div><div>সদস্যরা বাজার করেছেন<b>${tk(C.mb)}</b></div><div>মেস ফান্ড থেকে বাজার<b>${tk(C.tb-C.mb)}</b></div><div>মেস ফান্ডে জমা (বাজার)<b>${tk(C.td)}</b></div><div>${fbl0(C)}<b>${fbv0(C)}</b></div><div>${fbl(C)}<b>${fbv(C)}</b></div></div>`)+`
  
  <h3>🛒🍽️ বাজার ও মিলের তালিকা <small style="font-weight:400;color:var(--mu)">(ফিক্সড বিল বাদে)</small>${ed?`<button type="button" class="x" style="margin-left:auto;flex:none;font-size:12px;padding:6px 10px" onclick="secImg('bm')">📷 ছবি</button>`:''}</h3>`+tbl(['নাম','মিল','মিল খরচ','জমা','বাজার করেছেন','ফলাফল'],C.rows.map(r=>{const bm=r.dp+r.bz-r.mc;return[esc(r.m.name),f(r.ml),f(r.mc),f(r.dp),f(r.bz),`<b class="${bm>=0?'pos':'neg'}">${bm>=0?'পাবেন ':'দিবেন '}${f(Math.abs(bm))}</b>`]}),['মোট',f(C.tm),g('mc'),g('dp'),g('bz'),''])+`<details ${bmOpen?'open':''} ontoggle="bmOpen=this.open"><summary style="cursor:pointer;font-weight:600;margin:8px 0">🛒🍽️ বাজার ও মিলে কে কত দিবেন / পাবেন</summary><div class="nt" style="margin-top:6px">${(()=>{const q=C.rows.map(r=>({n:esc(r.m.name),v:Math.round((r.dp+r.bz-r.mc)*100)/100})),dn=q.filter(x=>x.v<-0.005),pv=q.filter(x=>x.v>0.005),D=dn.reduce((a,x)=>a-x.v,0),P=pv.reduce((a,x)=>a+x.v,0),R=Math.round((D-P)*100)/100;let h=`<b>📌 মোট দিবেন: ${tk(D)}</b>`+(dn.length?` (${dn.map(x=>x.n+' '+tk(-x.v)).join(', ')})`:'');h+=`<br><b>পাবেন: ${tk(P)}</b>`+(pv.length?` (${pv.map(x=>x.n+' '+tk(x.v)).join(', ')})`:'');if(R>0)h+=`<br>🏦 বাকি <b>${tk(R)}</b> মেস ফান্ডে জমা হবে (মেস ফান্ড থেকে করা বাজারের খরচ মেটাতে)।`;else if(R<0)h+=`<br>🏦 ঘাটতি <b>${tk(-R)}</b> মেস ফান্ড থেকে মেটানো হবে।`;return h})()}</div></details>`+`<div class="hint">ফলাফল = জমা + নিজে করা বাজার − মিল খরচ (মিল রেট ${tk(C.rate)})। ফিক্সড বিল এখানে ধরা হয়নি।</div><h3>📋 সব মিলিয়ে মোট হিসাব${ed?`<button type="button" class="x" style="margin-left:auto;flex:none;font-size:12px;padding:6px 10px" onclick="secImg('all')">📷 ছবি</button>`:''}</h3>`+(()=>{
 const rd=v=>Math.round(v*100)/100,sg=(v,b)=>{v=rd(v);const t=`${v>=0?'পাবেন ':'দিবেন '}${f(Math.abs(v))}`;return b?`<b class="${v>=0?'pos':'neg'}">${t}</b>`:`<span class="${v>=0?'pos':'neg'}">${t}</span>`},
 q=C.rows.map(r=>({n:esc(r.m.name),a:r.dp+r.bz-r.mc,o:r.oc-r.share,t:r.bal})),
 T=k=>q.reduce((x,y)=>x+y[k],0),
 dn=q.filter(x=>rd(x.t)<0),pv=q.filter(x=>rd(x.t)>0),
 D=dn.reduce((x,y)=>x-y.t,0),P=pv.reduce((x,y)=>x+y.t,0),R=rd(D-P),
 fz=C.Bz.filter(x=>!x.m),fo=C.Co.filter(x=>!x.m),
 gp=(a,kf)=>{const m={};a.forEach(x=>{const k=kf(x)||'অন্যান্য';m[k]=(m[k]||0)+n(x.amt)});return Object.entries(m)},
 li=(a,raw)=>a.map(x=>`<div style="display:flex;justify-content:space-between;gap:10px"><span>• ${raw?x[0]:esc(x[0])}</span><b>${tk(x[1])}</b></div>`).join(''),
 fzs=gp(fz,x=>x.cat),fos=gp(fo,x=>x.name),
 fzT=fzs.reduce((x,y)=>x+y[1],0),foT=fos.reduce((x,y)=>x+y[1],0);
 let h=`<div class="cmp">`+tbl(['নাম','বাজার ও মিল','ফিক্সড বিল','সব মিলিয়ে'],q.map(x=>[x.n,sg(x.a),sg(x.o),sg(x.t,1)]),['মোট',sg(T('a')),sg(T('o')),sg(T('t'),1)])+`</div>`;
 h+=`<details ${fnOpen?'open':''} ontoggle="fnOpen=this.open"><summary style="cursor:pointer;font-weight:600;margin:8px 0">💸 সব মিলিয়ে টাকা কোথায় যাবে</summary><div class="nt" style="margin-top:6px"><b>💸 মোট উঠবে (দিবেন): ${tk(D)}</b>`+(dn.length?`<div style="font-size:13px;margin:4px 0 10px">${dn.map(x=>x.n+' '+tk(-x.t)).join(' · ')}</div>`:'<div style="margin:4px 0 10px">কেউ দিবেন না</div>');
 h+=`<b>এই টাকা যাবে যেখানে:</b>`;
 if(pv.length)h+=`<div style="margin:6px 0 2px"><b>১) যাদের পাওনা আছে — ${tk(P)}</b></div>`+li(pv.map(x=>[x.n,x.t]),1);
 if(R>0){h+=`<div style="margin:8px 0 2px"><b>${pv.length?'২':'১'}) মেস ফান্ডে — ${tk(R)}</b></div><div style="font-size:12.5px;opacity:.85;margin-bottom:4px">মেস ফান্ড থেকে যা খরচ হয়েছে তার ঘাটতি পূরণে (ফান্ডের মোট ব্যয় ${tk(fzT+foT)} − জমা ${tk(C.td)})</div>`;
  if(fzs.length)h+=`<div style="margin-top:4px"><u>বাজার (ফান্ড থেকে) — ${tk(fzT)}</u></div>`+li(fzs);
  if(fos.length)h+=`<div style="margin-top:4px"><u>ফিক্সড বিল (ফান্ড থেকে) — ${tk(foT)}</u></div>`+li(fos)}
 else if(R<0)h+=`<div style="margin:6px 0">পাওনা মেটাতে ${tk(-R)} মেস ফান্ড থেকে দেওয়া হবে।</div>`;
 return h+`</div></details>`})()+payUI(C,ed)+`<h3>ব্যক্তিগত স্টেটমেন্ট</h3><div class="mg">${C.rows.map(r=>`<div class="mc"><div class="mh"><b>${esc(r.m.name)}</b><span class="${r.bal>=0?'pos':'neg'}">${r.bal>=0?'পাবেন ':'দিবেন '}${tk(Math.abs(r.bal))}</span></div><p>মিল<b>${f(r.ml)}</b></p><p>মিল খরচ<b>${tk(r.mc)}</b></p><p>ফিক্সড বিল<b>${tk(r.share)}</b></p><p>মোট খরচ<b>${tk(r.tot)} (${pc(r.tot)})</b></p><p>জমা<b>${tk(r.dp)}</b></p><p>বাজার করেছেন<b>${tk(r.bz+r.oc)}</b></p></div>`).join('')||'<div class="nt">কোনো সদস্য নেই</div>'}</div>`+`<h3>দিনভিত্তিক সারাংশ</h3>`+tbl(['তারিখ','মোট মিল','বাজার খরচ','মিল প্রতি খরচ'],dy.map(x=>[f(x.d),f(x.ml),tk(x.bz),x.ml?tk(x.bz/x.ml):'—']),['মোট',f(C.tm),tk(C.tb),tk(C.rate)+' (মোট বাজার ÷ মিল)'])+
  `<h3>খাতওয়ারি ব্যয় বিশ্লেষণ</h3>`+tbl(['খাত','টাকা','অংশ'],[...cat.map(c=>[esc(c[0]),tk(c[1]),pc(c[1])]),...C.Co.map(x=>[esc(x.name),tk(x.amt),pc(n(x.amt))])],['মোট ব্যয়',tk(tot),f(100)+'%'])+
  `<h3>সদস্যভিত্তিক ব্যয়ের অংশ</h3>${bars(C.rows.map(r=>[r.m.name,r.tot]))}
  <div class="nt"><b>হিসাবের নিয়ম:</b><br>১) বাজার খরচ ও জমা আলাদা। মিল রেট = মোট বাজার খরচ ÷ মোট মিল (জমা এতে ধরা হয় না, জমা শুধু সদস্যের নিজের হিসাবে যোগ হয়)<br>২) মিল খরচ = নিজের মিল × মিল রেট<br>৩) ফিক্সড বিল = প্রতিটি ফিক্সড বিলে ওই সদস্যের অংশের যোগফল (কারো পরিমাণ হাতে দিলে বাকি টাকা অন্যদের মধ্যে সমান ভাগ)<br>৪) মোট খরচ = মিল খরচ + ফিক্সড বিল<br>৫) ফলাফল = জমা + সদস্যের করা বাজার ও খরচ − মোট খরচ (“মেস ফান্ড” থেকে করা বাজার/খরচ কারও পাওনা হয় না)<br>ধনাত্মক হলে টাকা ফেরত পাবেন, ঋণাত্মক হলে মেসকে দিতে হবে।</div><div class="sg"><div>ম্যানেজার</div><div>হিসাবরক্ষক</div><div>সদস্য প্রতিনিধি</div></div>`}
 if(ed&&['sum','members','bazar','costs','dep'].includes(k))b=hx(b).replace('class="hx"','class="hx'+(k=='sum'?' hs':k=='costs'?' hc':'')+'"');
 return `<div class="rp"><div class="lh"><div><h2><img class="lgo" src="${logo()}" alt=""> ${esc(mess())}</h2><span>মাসিক হিসাব · ${mN()}</span></div><span class="pg">${T[k]}</span></div><div class="meta"><span>সময়কাল<b>${mN()}</b></span><span>রিপোর্ট<b>${T[k]}</b></span><span>তৈরির তারিখ<b>${ds(today())}</b></span></div>${b}<div class="ft"><span>Mess Monitor · স্বয়ংক্রিয়ভাবে তৈরি হিসাব</span><span>${esc(mess())} · ${ds(today())}</span></div></div>`}

function form(k){if(k=='dep'&&!isAdm())return '<div class="nt">শুধু অ্যাডমিন জমা ও লেনদেন বদলাতে পারেন</div>';
 if(k=='members'&&!isAdm())return '<div class="nt">👥 সদস্য যোগ, এডিট ও বাদ দেওয়া শুধু অ্যাডমিন করতে পারেন।</div>';
 const sel=(e)=>`<select id="fm">${e?'<option value="">মেস ফান্ড</option>':''}${L('members').map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select>`,
 a3=`<input id="a3" type="number" inputmode="decimal" placeholder="টাকা">`,dt=dtUI(),
 m={members:`<input id="a1" placeholder="নাম"><input id="a2" placeholder="ফোন"><input id="a3" placeholder="রুম/সিট"><input id="a4" placeholder="মন্তব্য">`,
 bazar:`${dt}${sel(1)}<select id="a5">${CAT.map(c=>`<option>${c}</option>`).join('')}</select><input id="a2" placeholder="কী কেনা হলো">${a3}<div class="hint" style="flex:1 1 100%;margin-top:4px">ℹ️ জমার টাকা থেকে বাজার করলে “মেস ফান্ড” রাখুন। কেউ বাজার করলে তার নাম দিন, সেটি তার পাওনা ধরা হবে। সদস্যদের দেওয়া টাকা “জমা” ট্যাবে লিখুন।</div>`,
 costs:`${dt}<div style="flex:1 1 100%;display:flex;flex-wrap:wrap;gap:6px;align-items:center"><small class="hint" style="width:100%">⚡ দ্রুত বেছে নিন:</small>${['বাসা ভাড়া','বিদ্যুৎ বিল','গ্যাস বিল','পানি বিল','ওয়াইফাই','বুয়ার বেতন'].map(c=>`<button type="button" onclick="fxQuick('${c}')" style="padding:6px 11px;font-size:13px;border-radius:999px">${c}</button>`).join('')}</div><input id="a2" list="bl" placeholder="খাত"><datalist id="bl"><option value="বাসা ভাড়া"><option value="বিদ্যুৎ বিল"><option value="গ্যাস বিল"><option value="পানি বিল"><option value="ওয়াইফাই"><option value="বুয়ার বেতন"></datalist>${sel(1)}<input id="a4" placeholder="নোট">${a3.replace('<input','<input oninput="spTot()"')}${spGrid()}<div data-adm style="flex:1 1 100%;margin:6px 0 2px;padding:10px 12px;border:1px dashed rgba(234,88,12,.6);border-radius:14px;background:rgba(234,88,12,.07)"><label style="display:flex;align-items:center;gap:9px;font-weight:700;line-height:1.4;cursor:pointer"><input type="checkbox" id="fxr" checked onchange="fxHint()" style="width:20px;height:20px;flex:none;margin:0">🔁 প্রতি মাসে নিজে থেকে যোগ হবে</label><div class="hint" id="fxh" style="margin-top:6px;line-height:1.6">${fxHintTxt(true,false)}</div></div>`,
 dep:`${dt}${sel()}${a3}`}[k];
 const FH={members:['👥','নতুন সদস্য যোগ করুন','6,182,212'],bazar:['🛒','নতুন বাজার যোগ করুন','245,158,11'],costs:['💡','নতুন ফিক্সড বিল যোগ করুন','234,88,12'],dep:['💰','নতুন জমা যোগ করুন','14,165,233']}[k]||['','',''];
  return k=='meals'?'':m?`<div class="fm" style="--c:${FH[2]}"><div class="fh"><i>${FH[0]}</i>${FH[1]}</div>${m}<button class="pr" onclick="add('${k}')">যোগ করুন</button></div>`:''}
const spTxt=(x,N)=>x.sp?(Object.keys(x.sp).filter(i=>n(x.sp[i])).map(i=>esc(nm(i))+' '+f(x.sp[i])).join(', ')||'—'):'সমান · '+f(n(x.amt)/N)+' করে';
const spGrid=()=>{const M=L('members');return M.length?`<div style="flex:1 1 100%"><div class="hint" style="margin:4px 0 6px">👥 মোট টাকা লিখে যে সদস্যের ঘরে পরিমাণ দিন — বাকি টাকা অন্যদের মধ্যে সমান ভাগ হয়ে যাবে (সব ফাঁকা রাখলে সবার সমান)</div><div class="sp-g">${M.map(m=>`<label class="sp-l"><span>${esc(m.name)}</span><input id="sp_${m.id}" type="number" inputmode="decimal" min="0" step="any" placeholder="০" oninput="spIn(this)"></label>`).join('')}</div><div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap"><button type="button" class="sp-b" onclick="spEq()">⚖️ সমান ভাগ করুন</button><button type="button" class="sp-b" onclick="spClr()">ঘর ফাঁকা করুন</button></div></div>`:''};


const gr=s=>{s=String(s||'?').trim();try{return[...new Intl.Segmenter('bn',{granularity:'grapheme'}).segment(s)][0].segment}catch(e){return Array.from(s)[0]||'?'}};
function memUI(C,ed){
 const list=fl(C.M,ed),pay=C.rows.filter(r=>r.rem>=0).reduce((a,r)=>a+r.rem,0),due=C.rows.filter(r=>r.rem<0).reduce((a,r)=>a-r.rem,0);
 const hd0=`<div class="cx-h"><div><small>মোট সদস্য</small><b>${f(C.M.length)}</b></div><div><small>মোট পাবেন</small><b>${tk(pay)}</b></div><div><small>মোট দিবেন</small><b>${tk(due)}</b></div></div>`;
 const hd=ed?sxs('👥','14,116,144','8,145,178','মোট সদস্য',f(C.M.length)+' জন','সদস্য তালিকা মাসভিত্তিক — অন্য মাস অপরিবর্তিত',[['f','📥','মোট পাবেন',tk(pay)],['d','📤','মোট দিবেন',tk(due)]])+'<h3>সদস্যদের তালিকা</h3>':hd0;
  const cards=list.map((m,i)=>{const r=C.rows.find(x=>x.m.id==m.id)||{bal:0},dl=[m.ph?'📞 '+esc(m.ph):'',m.room?'🛏️ '+esc(m.room):'',m.note?'📝 '+esc(m.note):''].filter(Boolean);
  return`<div class="mb-c" style="--a:${AVC[i%AVC.length]}"><div class="mb-av" onclick="memV('${m.id}')" style="background:${AVC[i%AVC.length]}">${f((k=>k<0?i:k)(C.M.findIndex(x=>x.id==m.id))+1)}</div><div class="mb-i" onclick="memV('${m.id}')"><b>${esc(m.name)}</b>${inP(m,S.month)?'':'<small class="mdn">এই মাসের পর বাদ (এন্ট্রি আছে)</small>'}</div><div class="mb-b"><span class="${r.rem>=0?'pos':'neg'}">${r.rem>=0?'পাবেন ':'দিবেন '}${tk(Math.abs(r.rem))}</span>${ed&&isAdm()?`<span class="mb-ac"><button class="x" onclick="memOff('${m.id}')" aria-label="বাদ দিন">বাদ</button></span>`:''}</div></div>`}).join('')||'<div class="nt">কোনো সদস্য নেই</div>';
 const ar=ed&&isAdm()?LR('members').filter(m=>!mAct(m)):[];
  const arH=ar.length?`<h3>এই মাসে নেই (${f(ar.length)} জন)</h3>`+ar.map(m=>`<div class="mb-c" style="--a:#94a3b8;opacity:.9"><div class="mb-i"><b style="cursor:default">${esc(m.name)}</b><small class="mdn">${esc(perTxt(m))}</small></div><div class="mb-b"><span class="mb-ac"><button class="x" onclick="memOn('${m.id}')">↩ ফিরিয়ে আনুন</button></span></div></div>`).join(''):'';
  return hd+cards+arH+`<div class="nt">সদস্য এখন মাসভিত্তিক: কাউকে "বাদ" দিলে শুধু বেছে নেওয়া মাস(গুলো)-র হিসাব বদলায়, আগের বা অন্য মাসের মিল রেট, ভাগ ও সেটেলমেন্ট একই থাকে। যে মাসে কারো কোনো এন্ট্রি আছে সেই মাসে সে হিসাবে থাকবে। কিছুই স্থায়ীভাবে মোছা হয় না — "এই মাসে নেই" তালিকা থেকে যেকোনো সময় ফিরিয়ে আনা যায়।</div>`}

const dist=(T,k)=>{const b=Math.floor(T/k),r=T-b*k;return Array.from({length:k},(_,i)=>(b+(i<r?1:0))/100)};
const spBoxes=()=>L('members').map(m=>({m,e:$('#sp_'+m.id)})).filter(o=>o.e);
function spCls(){const a=$('#a3');spBoxes().forEach(o=>o.e.parentNode.classList.toggle('au',!!(a&&a.dataset.u)&&!o.e.dataset.m&&o.e.value!==''))}
function spRe(){const a=$('#a3');if(!a)return;const B=spBoxes();
 if(!a.dataset.u){let s=0;B.forEach(o=>{s+=n(o.e.value)});if(s>0)a.value=Math.round(s*100)/100;spCls();return}
 const T=Math.round(n(a.value)*100),man=B.filter(o=>o.e.dataset.m),au=B.filter(o=>!o.e.dataset.m);
 if(au.length){let rem=T-man.reduce((s,o)=>s+Math.round(n(o.e.value)*100),0);if(rem<0)rem=0;const d=dist(rem,au.length);au.forEach((o,i)=>{o.e.value=T?d[i]:''})}
 spCls()}
function spIn(e){if(e.value==='')delete e.dataset.m;else e.dataset.m=1;spRe()}
function spTot(){const a=$('#a3');if(a.value==='')delete a.dataset.u;else a.dataset.u=1;if(!a.dataset.u)spBoxes().forEach(o=>{if(!o.e.dataset.m)o.e.value=''});spRe()}
function spEq(){const a=$('#a3');if(!n(a&&a.value))return toast('আগে মোট টাকা দিন');a.dataset.u=1;spBoxes().forEach(o=>delete o.e.dataset.m);spRe()}
function spClr(){spBoxes().forEach(o=>{o.e.value='';delete o.e.dataset.m});spCls()}
function setSp(id,mid,v){const x=S.c.costs[id];if(!x)return vWait();const M=L('members'),T=Math.round(n(x.amt)*100),mn={...(x.mn||{})},cur={},rr=()=>{setView(R('costs',true),true)};
 M.forEach(m=>{cur[m.id]=x.sp?Math.round(n(x.sp[m.id])*100):0});
 mn[mid]=1;cur[mid]=Math.round(Math.max(0,n(v))*100);
 const man=M.filter(m=>mn[m.id]),au=M.filter(m=>!mn[m.id]),ms=man.reduce((s,m)=>s+cur[m.id],0);let amt=T;
 if(!au.length)amt=ms;else{const rem=T-ms;if(rem<0){rr();return toast('মোট টাকার চেয়ে বেশি হয়ে যাচ্ছে')}const d=dist(rem,au.length);au.forEach((m,i)=>{cur[m.id]=Math.round(d[i]*100)})}
 const sp={};M.forEach(m=>{if(cur[m.id]>0)sp[m.id]=cur[m.id]/100});
 put('costs',id,{...x,amt:String(amt/100),sp,mn});rr();toast('বাকি টাকা সমানভাবে ভাগ হয়েছে ✓')}
function shOf(x,m,N,M){if(!x.sp)return n(x.amt)/N;const mn=x.mn||{};if(!M||!Object.keys(mn).length||mn[m.id])return n(x.sp[m.id]);const au=M.filter(q=>!mn[q.id]);if(!au.length)return 0;const ms=M.reduce((s,q)=>s+(mn[q.id]?n(x.sp[q.id]):0),0);return Math.max(0,n(x.amt)-ms)/au.length}
function costUI(C,ed,N){
 const list=fl(C.Co,ed);
 const hd0=`<div class="cx-h"><div><small>মোট বিল</small><b>${tk(C.bt)}</b></div><div><small>মোট এন্ট্রি</small><b>${f(C.Co.length)}</b></div><div><small>জনপ্রতি গড়</small><b>${tk(C.share)}</b></div></div>`;
 const cards0=list.map(x=>`<div class="cx-c"><div class="cx-t"><div style="min-width:0"><b>${esc(x.name)}</b><small>${[x.fx?'🔁 প্রতি মাস':'',x.sp?'আলাদা ভাগ':'সমান ভাগ',x.m?'পরিশোধ: '+esc(nm(x.m)):'',x.note?esc(x.note):''].filter(Boolean).join(' · ')}</small></div><div class="cx-r"><span class="cx-a">${tk(x.amt)}</span>${ed?`<span class="cx-ac">${X('costs',x.id,ed)[0]}</span>`:''}</div></div></div>`).join('')||'<div class="nt">কোনো ফিক্সড বিল নেই</div>';
  const hd=ed?sxs('💡','194,65,12','234,88,12','মোট ফিক্সড বিল',tk(C.bt),f(C.Co.length)+'টি এন্ট্রি',[['c','👥','জনপ্রতি গড়',tk(C.share)],['d','🧑‍🤝‍🧑','সদস্য',f(C.M.length)+' জন']])+'<h3>📅 তারিখ অনুযায়ী বিল — '+mN()+'</h3>':hd0;
  const cards=ed?(dList(list,x=>en(ci(x.name),'234,88,12',esc(x.name),[ds(x.d),x.fx?'🔁 প্রতি মাস':'',x.sp?'আলাদা ভাগ':'সমান ভাগ',x.m?'পরিশোধ: '+esc(nm(x.m)):'',x.note?esc(x.note):''].filter(Boolean).join(' · '),tk(x.amt),X('costs',x.id,ed)[0]),'<div class="py-empty">💡<br>এই মাসে কোনো ফিক্সড বিল নেই</div>',1)+dHint):cards0;
 const fxm=(()=>{const B=FXB(),ids=Object.keys(B).filter(i=>SID.test(i)&&B[i]);if(!ids.length)return '';
  const a=isAdm();
  return '<h3>🔁 প্রতি মাসের ফিক্সড বিল</h3>'+ids.map(i=>{const x=B[i],v=fxVer(x,S.month)||(x.v||[])[0]||{},on=fxOn(x,S.month);
   return en('🔁',on?'234,88,12':'148,163,184',esc(v.name||'ফিক্সড বিল'),(on?'চালু':'বন্ধ')+' · শুরু '+mL(fxMin(x))+(x.e?' · শেষ '+mL(x.e):''),tk(v.amt),a?(x.e?'<button class="x" onclick="fxResume(\''+i+'\')">▶</button> ':'')+'<button class="x" onclick="fxDel(\''+i+'\')">✕</button>':'')}).join('')+'<div class="nt">🔁 এই বিলগুলো প্রতি মাসে নিজে থেকে যোগ হয়।<br>✎ কোনো মাসে পরিমাণ আলাদা হলে ওই মাসের এন্ট্রি এডিট করে <b>"শুধু এই মাস"</b> বা <b>"এই মাস ও পরের সব মাস"</b> বেছে নিন।<br>✕ বাদ দিতেও একই দুটি অপশন আসবে। আগের মাসের হিসাব কখনো বদলায় না।</div>'})();
 const mem=`<h3>👥 জনপ্রতি ফিক্সড বিল</h3>${bars(C.rows.map(r=>[r.m.name,r.share]))}`;
 const mx=`<h3>✏️ জনপ্রতি আলাদা হিসাব${ed?' (ঘরে লিখে এডিট করুন)':''}</h3><div style="overflow-x:auto"><table class="cxt"><thead><tr><th>খাত</th>${C.M.map(m=>`<th>${esc(m.name)}</th>`).join('')}<th>মোট</th>${ed?'<th></th>':''}</tr></thead><tbody>${C.Co.map(x=>`<tr><td>${esc(x.name)}</td>${C.M.map(m=>{const v=Math.round(shOf(x,m,N,C.M)*100)/100;return `<td>${ed?`<input class="cxi" type="number" inputmode="decimal" min="0" step="any" value="${v||''}" placeholder="০" onchange="setSp('${x.id}','${m.id}',this.value)">`:f(v)}</td>`}).join('')}<td><b>${f(x.amt)}</b></td>${ed?`<td><button class="x" title="সমান ভাগ করুন" onclick="eqCost('${x.id}')">⚖️</button></td>`:''}</tr>`).join('')||`<tr><td colspan="${C.M.length+3}" class="em">কোনো তথ্য নেই</td></tr>`}</tbody><tfoot><tr><td>মোট</td>${C.rows.map(r=>`<td>${f(r.share)}</td>`).join('')}<td>${f(C.bt)}</td>${ed?'<td></td>':''}</tr></tfoot></table></div>`;
 return hd+cards+mem+mx+`<div class="nt">ডিফল্টে প্রতিটি বিল সবার মধ্যে সমান ভাগ হয়। উপরের টেবিলের যেকোনো সদস্যের ঘরে পরিমাণ লিখলে মোট টাকা ঠিক রেখে বাকি টাকা অন্য সদস্যদের মধ্যে সমানভাবে ভাগ হয়ে যাবে। ⚖️ চাপলে ওই বিল আবার সমান ভাগ হবে। কেউ বিল দিলে পরিশোধকারী হিসেবে তার নাম দিন, সেটি তার জমা ধরা হবে।</div>`}
function eqCost(id){const x=S.c.costs[id];if(!x)return vWait();const{sp,mn,...r}=x;put('costs',id,r);setView(R('costs',true),true);toast('সমান ভাগ করা হয়েছে ✓')}

function dtUI(){const t=(today().slice(0,7)==S.month?today():S.month+'-01').split('-'),Y=+t[0],MN=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'],o=(a,b,s,l,nmf)=>{let h='';for(let i=a;i<=b;i++)h+=`<option value="${i}"${i==s?' selected':''}>${nmf?nmf(i):bd(i,l)}</option>`;return h},st='onchange="dtSync()"';
 return`<div class="dtp"><div class="dtp-i"><em id="a1w">${['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'][new Date(+t[0],+t[1]-1,+t[2]).getDay()]}</em><b id="a1n">${bd(+t[2],2)}</b></div><label><small>দিন</small><select id="a1d" ${st} aria-label="দিন">${o(1,31,+t[2],2)}</select></label><label class="dtp-m"><small>মাস</small><select id="a1m" ${st} disabled aria-label="মাস">${o(1,12,+t[1],2,i=>MN[i-1])}</select></label><label><small>বছর</small><select id="a1y" ${st} disabled aria-label="সাল">${o(Y-3,Y+1,Y,4)}</select></label><input id="a1" type="hidden" value="${t.join('-')}"></div>`}
function dtSync(){const d=$('#a1d'),m=$('#a1m'),y=$('#a1y');if(!d||!m||!y)return;{const[Y,M]=S.month.split('-').map(Number);if(![...y.options].some(o=>+o.value==Y))y.add(new Option(bd(Y,4),Y));y.value=Y;m.value=M}const mx=new Date(+y.value,+m.value,0).getDate();if(+d.value>mx)d.value=mx;const p=v=>String(v).padStart(2,'0');$('#a1').value=y.value+'-'+p(m.value)+'-'+p(d.value);const w=$('#a1w'),nn=$('#a1n');if(w){w.textContent=['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'][new Date(+y.value,+m.value-1,+d.value).getDay()];nn.textContent=bd(d.value,2)}}
function dtLoad(v){const d=$('#a1d'),m=$('#a1m'),y=$('#a1y');if(!d||!v)return;const p=String(v).slice(0,10).split('-').map(Number);if(p.length<3||!p[0])return;
 if(![...y.options].some(o=>+o.value==p[0])){const o=document.createElement('option');o.value=p[0];o.textContent=bd(p[0],4);y.appendChild(o)}
 y.value=p[0];m.value=p[1];d.value=p[2];dtSync()}
const negB=C=>{const g=C.rows.filter(r=>r.rem<0),z=(C.tm==0&&C.tb>0&&C.M.length)?'<div class="nt" style="border-left:4px solid #d97706;margin-bottom:10px">⚠️ এই মাসে কোনো মিল লেখা নেই, তাই বাজারের খরচ সবার মধ্যে সমান ভাগ করা হয়েছে। মিল লিখলে মিল রেট অনুযায়ী ভাগ হবে।</div>':'';return z+(g.length?`<div class="nt" style="border-left:4px solid #c0392b">⚠️ ঋণাত্মক ব্যালেন্স: ${g.map(r=>esc(r.m.name)+' ('+tk(r.rem)+')').join(', ')}</div>`:'')};
let negSeen=new Set();
function notifyNeg(){const g=calc().rows.filter(r=>r.rem<0),ids=new Set(g.map(r=>r.m.id));
  negSeen.forEach(i=>{if(!ids.has(i))negSeen.delete(i)});
  const nw=g.filter(r=>!negSeen.has(r.m.id));if(!nw.length)return;
  nw.forEach(r=>negSeen.add(r.m.id));
  const t=nw.map(r=>r.m.name+' ('+tk(r.rem)+')').join(', ');
  toast('⚠️ ঋণাত্মক ব্যালেন্স: '+t);
  try{if(window.Notification&&Notification.permission=='granted')new Notification('Mess monitor',{body:'ঋণাত্মক ব্যালেন্স: '+t})}catch(e){}}
function askNotif(){if(!('Notification' in window))return toast('এই ব্রাউজারে নোটিফিকেশন নেই');Notification.requestPermission().then(p=>toast(p=='granted'?'নোটিফিকেশন চালু ✓':'অনুমতি দেওয়া হয়নি'))}
let eid=null,UD=[];try{UD=JSON.parse(sessionStorage.getItem('messUD')||'[]');if(!Array.isArray(UD))UD=[]}catch(e){UD=[]}
const saveUD=()=>{try{sessionStorage.setItem('messUD',JSON.stringify(UD))}catch(e){}},pushUD=u=>{UD.push(u);if(UD.length>30)UD.shift();saveUD()};
function editE(k,id){if(k=='dep'&&!isAdm())return toast('শুধু অ্যাডমিন জমা ও লেনদেন বদলাতে পারেন');if(k=='members'&&!isAdm())return toast(ADM_MSG);const x=S.c[k][id];if(!x)return(k=='costs'&&/^fx_/.test(id))?vWait():0;eid=id;const st=(i,v)=>{const e=$('#'+i);if(e)e.value=v==null?'':v};
 if(k=='members'){st('a1',x.name);st('a2',x.ph);st('a3',x.room);st('a4',x.note)}
 else{st('a1',x.d);dtLoad(x.d);st('fm',x.m);st('a3',x.amt);if(k=='bazar'){st('a5',x.cat);st('a2',x.item)}if(k=='costs'){st('a2',x.name);st('a4',x.note);{const c=$('#fxr');if(c){c.checked=!!x.fx;c.disabled=true;fxHint()}}{const a=$('#a3');if(a)a.dataset.u=1;L('members').forEach(m=>{const e=$('#sp_'+m.id);if(!e)return;delete e.dataset.m;e.value=x.sp?(x.sp[m.id]||''):'';if(x.mn&&x.mn[m.id])e.dataset.m=1});spCls()}}}
 toast('এডিট মোড'+(x.d?' · '+ds(x.d):'')+': বদলে "আপডেট" চাপুন');scrollTo(0,0)}

/* ===== সদস্য বাদ / ফিরিয়ে আনা (মাসভিত্তিক) ===== */
function scopeDlg(title,msg,opts,cb,cx){
 const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:18px';
 const c=document.createElement('div');c.style.cssText='background:var(--cd,#fff);color:var(--tx,#111);border:1px solid var(--bd,#ddd);border-radius:18px;padding:18px;max-width:380px;width:100%;box-shadow:0 10px 40px rgba(0,0,0,.35)';
 c.innerHTML='<h3 style="margin:0 0 6px">'+esc(title)+'</h3><p class="hint" style="margin:0 0 12px;line-height:1.55">'+msg+'</p>';
 opts.forEach(([t,v,cls,sub])=>{const b=document.createElement('button');b.type='button';b.textContent=t;if(sub){const sm=document.createElement('small');sm.textContent=sub;sm.style.cssText='display:block;font-weight:400;font-size:12px;line-height:1.45;margin-top:4px;opacity:.9;white-space:normal';b.appendChild(sm);b.style.textAlign='left'}if(cls)b.className=cls;b.style.cssText='display:block;width:100%;margin:6px 0';b.onclick=()=>{o.remove();cb(v)};c.appendChild(b)});
 const x=document.createElement('button');x.type='button';x.textContent='বাতিল';x.style.cssText='display:block;width:100%;margin:6px 0';x.onclick=()=>{o.remove();cx&&cx()};c.appendChild(x);
 o.onclick=e=>{if(e.target==o){o.remove();cx&&cx()}};o.appendChild(c);document.body.appendChild(o)}
async function memPer(id,fn){
 const m=S.c.members[id];if(!m)throw new Error('no member');
 if(FBM&&DB&&DB.runTransaction){
  const ref=DB.collection(path('members')).doc(id);
  try{
   const per=await DB.runTransaction(async t=>{const s=await t.get(ref),cur=s.exists?s.data():m,np=fn(MP(cur));t.set(ref,{...cur,per:np});return np});
   S.c.members[id]={...(S.c.members[id]||m),per};MUT++;return
  }catch(e){if(e&&e.code=='permission-denied')throw e}
 }
 put('members',id,{...m,per:fn(MP(m))})}
function memOff(id){
 if(!isAdm())return toast(ADM_MSG);
 const m=S.c.members[id];if(!m)return;
 const mo=S.month,had=usedIds().has(id),nmE=esc(m.name||'সদস্য'),ml=mL(mo);
 const msg=nmE+'-কে কোন মাসগুলো থেকে বাদ দিবেন? <b>আগের মাসের হিসাব একটুও বদলাবে না।</b>'+(had?'<br><br>⚠️ এই মাসে তার এন্ট্রি আছে, তাই এই মাসের হিসাবে সে থাকবে; পরের মাস থেকে বাদ যাবে। এই মাস থেকেও সরাতে চাইলে আগে তার এন্ট্রিগুলো মুছুন।':'');
 const opts=[];if(!had)opts.push(['শুধু '+ml+' মাস থেকে','one']);opts.push([(had?'পরের মাস থেকে':ml+' ও পরের সব মাস থেকে'),'all','pr']);
 scopeDlg('সদস্য বাদ দিন',msg,opts,async v=>{
  const old=JSON.parse(JSON.stringify(m));
  try{await memPer(id,p=>cutP(p,mo,v=='all'));pushUD({k:'members',id,m:S.month,o:old,x:PFX});
   go(cur);toast((v=='all'?'বাদ হয়েছে':'শুধু এই মাস থেকে বাদ হয়েছে')+' — "↶ ফেরত" চাপলে ফিরবে')}
  catch(e){toast('বাদ দেওয়া যায়নি: এডিট অনুমতি নেই')}})}
function memOn(id){
 if(!isAdm())return toast(ADM_MSG);
 const m=S.c.members[id];if(!m)return;const mo=S.month,ml=mL(mo);
 scopeDlg('সদস্য ফিরিয়ে আনুন',esc(m.name||'সদস্য')+'-কে কোন মাসগুলোতে যোগ করবেন? <b>অন্য মাসের হিসাব বদলাবে না।</b>',[['শুধু '+ml+' মাসে','one'],[ml+' ও পরের সব মাসে','all','pr']],async v=>{
  try{await memPer(id,p=>nrmP([...p,{a:mo,b:v=='all'?'':mo}]));go(cur);toast('সদস্য যোগ হয়েছে ✓')}
  catch(e){toast('যোগ করা যায়নি: এডিট অনুমতি নেই')}})}
async function undoDel(){
 const mine=UD.filter(q=>q.x===PFX),u=mine[mine.length-1];
 if(!u)return toast('ফেরত দেওয়ার মতো কিছু নেই');
 UD.splice(UD.lastIndexOf(u),1);saveUD();
 try{
  if(u.k=='members')await memPer(u.id,()=>MP(u.o));
  else{if(u.m!==S.month){$('#mon').value=u.m;chM(u.m)}put(u.k,u.id,u.o)}
 }catch(e){return toast('ফেরত দেওয়া যায়নি')}
 go(cur);toast('ফেরত এসেছে ✓'+(mine.length>1?' (আরও '+f(mine.length-1)+'টি ফেরত দেওয়া যাবে)':''))}
let CMP={},CMPQ=new Set(),CMPT={};
function cmpLoad(m){const key=PFX+m;if(CMPQ.has(key)||!FBM||!DB)return;CMPQ.add(key);
  Promise.all(['bazar','costs'].map(k=>DB.collection(PFX+k+'_'+m).get())).then(r=>{const have={};r[1].docs.forEach(d=>have[d.id]=1);CMP[key]=r.reduce((a,q)=>a+q.docs.reduce((t,d)=>t+n(d.data().amt),0),0)+fxVirt(m,have).reduce((t,x)=>t+n(x.amt),0);CMPT[key]=Date.now();CMPQ.delete(key);if(cur=='dash')refresh()}).catch(()=>{CMPT[key]=Date.now();CMPQ.delete(key)})}
function cmpData(){
  if(FBM&&DB){const ms=new Set([S.month,...Object.keys((((S.c.cfg||{}).months)||{}).list||{}).filter(m=>MRE.test(m))]);
   return[...ms].sort().slice(-6).map(m=>{if(m==S.month){const lv=sum(Object.values(S.c.bazar||{}))+sum(L('costs'));CMP[PFX+m]=lv;CMPT[PFX+m]=Date.now();return[m,lv]}const key=PFX+m;if(!(key in CMP)||Date.now()-(CMPT[key]||0)>12e4)cmpLoad(m);return[m,CMP[key]||0]})}
  return cmpDataLS()}
function cmpDataLS(){const ms=new Set([S.month,...Object.keys(LS).map(k=>k.split('_')[1]).filter(m=>MRE.test(m||''))]),g=(k,m)=>Object.values(m==S.month?S.c[k]:LS[k+'_'+m]||{});
 return[...ms].sort().slice(-6).map(m=>[m,sum(g('bazar',m))+sum(g('costs',m))])}
function memRep(id){const C=calc(),r=C.rows.find(x=>x.m.id==id);if(!r)return'<div class="rp">—</div>';const ml=[];for(let d=1;d<=C.D;d++){const v=mv(d,id);if(v)ml.push([f(d),f(v),tk(v*C.rate)])}
 return`<div class="rp"><div class="lh"><div><h2><img class="lgo" src="${logo()}" alt=""> ${esc(mess())}</h2><span>${esc(r.m.name)} · ${mN()}</span></div><span class="pg">ব্যক্তিগত হিসাব</span></div><div class="meta"><span>সদস্য<b>${esc(r.m.name)}</b></span><span>সময়কাল<b>${mN()}</b></span><span>তৈরির তারিখ<b>${ds(today())}</b></span></div><div class="st"><div>মিল<b>${f(r.ml)}</b></div><div>মিল খরচ<b>${tk(r.mc)}</b></div><div>ফিক্সড বিল<b>${tk(r.share)}</b></div><div>জমা<b>${tk(r.dp)}</b></div>${r.gv||r.got?`<div>লেনদেনের আগে<b class="${r.bal>=0?'pos':'neg'}">${r.bal>=0?'পাবেন ':'দিবেন '}${tk(Math.abs(r.bal))}</b></div><div>দিয়েছেন<b>${tk(r.gv)}</b></div><div>পেয়েছেন<b>${tk(r.got)}</b></div>`:''}<div>${r.gv||r.got?'এখনকার ফলাফল':'ফলাফল'}<b class="${r.rem>=0?'pos':'neg'}">${r.rem>=0?'পাবেন ':'দিবেন '}${tk(Math.abs(r.rem))}</b></div></div><h3>দেনা-পাওনার লেনদেন</h3>${tbl(['তারিখ','কে দিলেন','কাকে দিলেন','টাকা'],C.Py.filter(x=>x.from==id||x.to==id).map(x=>[ds(x.d),esc(who(x.from)),esc(who(x.to)),f(x.amt)]))}<h3>মিল</h3>${tbl(['তারিখ','মিল','খরচ'],ml,['মোট',f(r.ml),tk(r.mc)])}<h3>জমা</h3>${tbl(['তারিখ','টাকা'],C.Dp.filter(x=>x.m==id).map(x=>[ds(x.d),f(x.amt)]),['মোট',f(r.dp)])}<h3>বাজার</h3>${tbl(['তারিখ','বিবরণ','টাকা'],C.Bz.filter(x=>x.m==id).map(x=>[ds(x.d),esc(x.item),f(x.amt)]),['','মোট',f(r.bz)])}</div>`}
function csv(){const C=calc(),q=v=>{v=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(v)&&isNaN(+v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'},r=[['মেস',mess(),'মাস',S.month],[],['সদস্য','মিল','মিল খরচ','ফিক্সড বিল','মোট খরচ','জমা','বাজার করেছেন','খরচ দিয়েছেন','ব্যালেন্স'],...C.rows.map(x=>[x.m.name,x.ml,x.mc.toFixed(2),x.share.toFixed(2),x.tot.toFixed(2),x.dp,x.bz,x.oc,x.bal.toFixed(2)]),[],['তারিখ',...C.M.map(m=>m.name)]];
 for(let d=1;d<=C.D;d++)r.push([S.month+'-'+String(d).padStart(2,'0'),...C.M.map(m=>mv(d,m.id))]);
 r.push([],['বাজার'],['তারিখ','কে','খাত','বিবরণ','টাকা'],...C.Bz.map(x=>[x.d,x.m?nm(x.m):'মেস ফান্ড',x.cat,x.item,x.amt]),[],['জমা'],['তারিখ','সদস্য','টাকা'],...C.Dp.map(x=>[x.d,nm(x.m),x.amt]),[],['ফিক্সড বিল'],['তারিখ','খাত','পরিশোধ','নোট','টাকা','সদস্যভিত্তিক ভাগ'],...C.Co.map(x=>[x.d,x.name,x.m?nm(x.m):'মেস ফান্ড',x.note,x.amt,x.sp?C.M.map(m=>m.name+': '+(Math.round(shOf(x,m,C.M.length||1,C.M)*100)/100)).join('; '):'সমান ভাগ']));
 r.push([],['দেনা-পাওনার লেনদেন'],['তারিখ','কে দিলেন','কাকে দিলেন','টাকা','মাধ্যম','মন্তব্য'],...C.Py.map(x=>[x.d,who(x.from),who(x.to),x.amt,x.way,x.note]),[],['সদস্য','দিয়েছেন','পেয়েছেন','বাকি (ঋণাত্মক = দিবেন)'],...C.rows.map(x=>[x.m.name,x.gv,x.got,x.rem]));
 sv(`mess-${S.month}.csv`,new Blob(['\ufeff'+r.map(a=>a.map(q).join(',')).join('\n')],{type:'text/csv;charset=utf-8'}))}
let sel=null;
const gs=()=>{if(!sel||sel.slice(0,7)!==S.month)sel=today().slice(0,7)==S.month?today():S.month+'-01';return sel};
const dd=()=>+gs().slice(8,10),rv=()=>{setView(R('meals',true),true);fixSc()};
function setD(id,v,d0){v=Math.max(0,n(v));const k=(d0||dd())+'_'+id;if(v>0)put('meals',k,{v});else if(S.c.meals[k])rm('meals',k);rv();setTimeout(notifyNeg,1500)}
function bump(id,x){setD(id,mv(dd(),id)+x)}
function allD(v){wbRun(()=>{L('members').forEach(m=>{const k=dd()+'_'+m.id;if(v>0)put('meals',k,{v});else if(S.c.meals[k])rm('meals',k)})});rv()}
function copyPrev(){const d=dd();if(d<2)return toast('আগের দিন নেই');wbRun(()=>{L('members').forEach(m=>{const v=mv(d-1,m.id),k=d+'_'+m.id;if(v>0)put('meals',k,{v});else if(S.c.meals[k])rm('meals',k)})});rv();toast('আগের দিনের মতো বসেছে ✓')}
function mvDay(x){const d=Math.min(dim(),Math.max(1,dd()+x));sel=S.month+'-'+String(d).padStart(2,'0');rv()}
function pickDay(v){if(v&&v.slice(0,7)==S.month){sel=v;rv()}}
let hideN=false,mOpen=true,mmOpen=false,bmOpen=false,fnOpen=false;
function monthT(C){const rows=[];for(let d=1;d<=C.D;d++){const dk=S.month+'-'+String(d).padStart(2,'0');let t=0;
 const cs=C.M.map(m=>{const v=mv(d,m.id);t+=v;return`<td><input type="number" step="0.5" min="0" inputmode="decimal" value="${v||''}" placeholder="·" onchange="setD('${m.id}',this.value,${d})"></td>`}).join('');
 rows.push(`<tr class="${d==dd()?'sel':''}"><td onclick="pickDay('${dk}')" style="cursor:pointer;font-weight:600">${f(d)}</td>${cs}<td><b>${f(t)}</b></td><td style="white-space:nowrap"><button class="x" onclick="fillDay(${d},1)">+১</button> <button class="x" onclick="fillDay(${d},2)">+২</button> <button class="x" onclick="fillDay(${d},0.5)">+০.৫</button> <button class="x" onclick="clrDay(${d},this)">🗑</button></td></tr>`)}
 return`<div class="rp" style="min-width:0;padding:8px 0;overflow-x:auto"><table><thead><tr><th>তারিখ</th>${C.M.map((m,i)=>`<th>${hideN?f(i+1):esc(m.name)}</th>`).join('')}<th>মোট</th><th></th></tr></thead><tbody>${rows.join('')}</tbody><tfoot><tr><td>মোট</td>${C.rows.map(r=>`<td>${f(r.ml)}</td>`).join('')}<td>${f(C.tm)}</td><td></td></tr></tfoot></table><div class="hint">+১ / +২ / +০.৫ = ওই দিন সবার একই মিল বসান · 🗑 = ওই দিনের সব মিল মুছুন (দুবার চাপুন)</div></div>`}
function fillDay(d,v){wbRun(()=>{L('members').forEach(m=>put('meals',d+'_'+m.id,{v}))});rv();toast(f(d)+' তারিখে সবার '+f(v)+' মিল বসেছে ✓')}
function clrDay(d,b){if(!b.dataset.s){b.dataset.s=1;b.textContent='নিশ্চিত?';setTimeout(()=>{b.dataset.s='';b.textContent='🗑'},2500);return}
 wbRun(()=>{L('members').forEach(m=>{const k=d+'_'+m.id;if(S.c.meals[k])rm('meals',k)})});rv();toast(f(d)+' তারিখের মিল মুছে গেছে')}
const AVC=['#e11d48','#2563eb','#059669','#d97706','#7c3aed','#0891b2','#db2777','#65a30d'],fixSc=()=>{const e=$('.dc.on'),c=e&&e.parentElement;if(!c)return;const a=e.getBoundingClientRect(),b=c.getBoundingClientRect();if(a.left<b.left||a.right>b.right)c.scrollLeft+=a.left-b.left-(c.clientWidth-a.width)/2};
function dayUI(C){const d=dd();
 if(!C.M.length)return'<div class="dy"><div class="nt">আগে <b>সদস্য</b> ট্যাবে সদস্য যোগ করুন।</div></div>';
 const dt=C.M.reduce((a,m)=>a+mv(d,m.id),0),days=[];
 for(let i=1;i<=C.D;i++){const wd=new Date(S.month+'-'+String(i).padStart(2,'0')+'T00:00:00Z').toLocaleDateString('bn-BD',{weekday:'short',timeZone:'UTC'});
  days.push(`<button class="dc${i==d?' on':''}${C.M.some(m=>mv(i,m.id)>0)?' hv':''}" onclick="pickDay('${S.month}-${String(i).padStart(2,'0')}')"><small>${wd}</small><b>${f(i)}</b></button>`)}
 return`<div class="dy"><div class="ds">${days.join('')}</div>
<div class="dt"><div><span>${f(d)} ${mN().split(' ')[0]} · মোট মিল</span><b>${f(dt)}</b></div><div style="text-align:right"><span>মিল রেট</span><b style="font-size:20px">${tk(C.rate)}</b></div></div>
<div class="dq"><button class="pr" onclick="allD(1)">সবাই ১</button><button class="pr" onclick="allD(2)">সবাই ২</button><button class="pr" onclick="allD(0.5)">সবাই ০.৫</button><button onclick="allD(0)">সবাই ০</button><button onclick="copyPrev()">আগের দিনের মতো</button></div>
<details ${mmOpen?'open':''} ontoggle="mmOpen=this.open"><summary style="cursor:pointer;font-weight:600;margin:4px 0">👥 সদস্যদের তালিকা (${f(C.M.length)} জন)</summary>${C.rows.map((r,i)=>`<div class="mr"><div class="av" style="background:${AVC[i%AVC.length]}">${f(i+1)}</div><div class="nm">${hideN?'সদস্য '+f(i+1):esc(r.m.name)}<small>এ মাসে ${f(r.ml)} মিল</small></div><div class="sp"><button onclick="bump('${r.m.id}',-1)">−</button><input type="number" step="0.5" min="0" inputmode="decimal" value="${mv(d,r.m.id)||0}" onchange="setD('${r.m.id}',this.value)"><button onclick="bump('${r.m.id}',1)">+</button></div></div>`).join('')}</details>
<div class="nt" style="margin-top:12px">+/− চাপলেই সাথে সাথে সংরক্ষণ হয়। অর্ধেক মিলের জন্য সংখ্যার ঘরে ০.৫ লিখুন। ছোট ফোঁটা মানে ওই দিন মিল আছে।</div>
<details ${mOpen?'open':''} ontoggle="mOpen=this.open"><summary style="cursor:pointer;font-weight:600;margin-top:10px">পুরো মাসের মিলের তালিকা (প্রতিদিন এড / মুছুন)</summary>${monthT(C)}</details></div>`}
const IC={dash:'🏠',members:'👥',meals:'🍽️',bazar:'🛒',costs:'💡',dep:'💰',sum:'📊'};
function go(k){const sw=k!==cur;eid=null;cur=k;$('#view').className=k=='dash'||k=='meals'?'sc nb':'sc';flt='';const q=$('#q');q.value='';q.style.display=['members','bazar','costs','dep'].includes(k)?'':'none';$('#tabs').innerHTML=P.map(([x,t])=>`<button class="${x==k?'on':''}" onclick="go('${x}')"><i>${IC[x]}</i><span>${t}</span></button>`).join('');$('#form').innerHTML=form(k);FSIG=fsig(k);syncAdm();setView(R(k,true),true,sw);fixSc()}
function add(k){
 if(k=='dep'&&!isAdm())return toast('শুধু অ্যাডমিন জমা ও লেনদেন বদলাতে পারেন');
 if(k=='members'&&!isAdm())return toast(ADM_MSG);
 if(k!='members')dtSync();
 const g=i=>$('#'+i)?$('#'+i).value.trim():'',t=Date.now();
 if(k!='members'&&k!='costs'&&!L('members').length)return toast('আগে সদস্য যোগ করুন');
 if(k=='members'){if(!g('a1'))return;const ex=eid&&S.c.members[eid];ex?put(k,eid,{name:g('a1'),ph:g('a2'),room:g('a3'),note:g('a4')},true):put(k,uid(),{t,name:g('a1'),ph:g('a2'),room:g('a3'),note:g('a4'),per:[{a:S.month,b:''}]})}
 else{if(n(g('a3'))<=0)return toast('সঠিক টাকার পরিমাণ দিন');
  if((g('a1')||'').slice(0,7)!==S.month)return toast('তারিখ এই মাসের ভেতরে দিন');
  if(k=='bazar')put(k,eid||uid(),{t,d:g('a1'),m:g('fm'),cat:g('a5'),item:g('a2'),amt:g('a3')},!!eid);
  if(k=='costs'){if(!g('a2'))return;const sp={},mn={};let ts=0,hm=0;spBoxes().forEach(o=>{const v=n(o.e.value);if(v>0){sp[o.m.id]=v;ts+=v}if(o.e.dataset.m){mn[o.m.id]=1;hm++}});
   if(hm&&Math.abs(ts-n(g('a3')))>0.01)return toast('সদস্যদের ভাগের যোগফল ('+f(ts)+') মোট টাকার সমান নয়');
   const ex=eid&&S.c.costs[eid],o={t,d:g('a1'),name:g('a2'),m:g('fm'),note:g('a4'),amt:g('a3'),...(hm?{sp,mn}:{})};
   if(ex&&ex.fx){o.fx=ex.fx;o.t=ex.t||t;
    if(FXB()[ex.fx]&&isAdm()){const ec=eid,ml=mL(S.month);
     scopeDlg('ফিক্সড বিল এডিট','এই পরিবর্তন কোন মাসগুলোতে কার্যকর হবে?<br>✅ আগের মাসের হিসাব <b>বদলাবে না</b>।',[['📅 শুধু '+ml+' মাসের জন্য','one','pr','শুধু এই মাসের এন্ট্রি বদলাবে। পরের মাসে আগের পরিমাণেই যোগ হবে।'],['🔁 '+ml+' ও পরের সব মাসের জন্য','all','','এই মাস থেকে নতুন পরিমাণ/নিয়মে প্রতি মাসে যোগ হবে।']],v=>{if(v=='all')fxSetVer(ex.fx,o);put('costs',ec,o);addDone(ec)});return}
    put(k,eid,o)}
   else if(!ex&&isAdm()&&$('#fxr')&&$('#fxr').checked){const bid=uid();fxNew(bid,o);put(k,'fx_'+bid,{...o,fx:bid})}
   else put(k,eid||uid(),o)}
  if(k=='dep')put(k,eid||uid(),{t,d:g('a1'),m:g('fm'),amt:g('a3')},!!eid)}
 addDone(eid)}
function addDone(was){toast(was?'আপডেট হয়েছে ✓':'যোগ হয়েছে ✓');eid=null;go(cur);setTimeout(notifyNeg,1200)}
function del(k,id,b){
 if((k=='dep'||k=='pay')&&!isAdm())return toast('শুধু অ্যাডমিন জমা ও লেনদেন বদলাতে পারেন');
 if(k=='members')return memOff(id);
  if(k=='costs'&&/^fx_/.test(id)&&!S.c.costs[id])return vWait();
 if(k=='costs'){const x=S.c.costs[id];if(x&&x.fx&&FXB()[x.fx])return fxOff(id,x)}
 const dk=k+'_'+id;if(!(b.dataset.s||(DEL_P.key===dk&&Date.now()<DEL_P.until))){b.dataset.s=1;b.textContent='?';DEL_P={key:dk,until:Date.now()+2500};setTimeout(()=>{b.dataset.s='';b.textContent='✕';if(DEL_P.key===dk&&Date.now()>=DEL_P.until){DEL_P={};refresh()}},2550);return}DEL_P={};
 if(!S.c[k][id])return;pushUD({k,id,m:S.month,o:S.c[k][id],x:PFX});rm(k,id);go(cur);toast('মুছে গেছে — "↶ ফেরত" চাপলে ফিরবে')}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&Object.keys(pend).length)saveM()});
function setM(d,id,v){pend[d+'_'+id]=Math.max(0,n(v));upd(d)}
function saveM(){const ks=Object.keys(pend);if(!ks.length)return toast('কোনো পরিবর্তন নেই');wbRun(()=>{ks.forEach(k=>{if(pend[k]>0)put('meals',k,{v:pend[k]});else if(S.c.meals[k])rm('meals',k)})});logAct('edit','meals','মিলের তালিকা ('+f(ks.length)+'টি ঘর)');pend={};go(cur);toast('মিল সংরক্ষিত ✓');setTimeout(notifyNeg,1200)}
function cancelM(){if(!Object.keys(pend).length)return toast('বাতিল করার মতো পরিবর্তন নেই');pend={};go(cur);toast('পরিবর্তন বাতিল হয়েছে')}
function upd(d){const C=calc();let s=0;C.M.forEach(m=>s+=mv(d,m.id));const e=$('#rt'+d);if(e)e.textContent=f(s);
 C.rows.forEach(r=>{const c=$('#ct'+r.m.id);if(c)c.textContent=f(r.ml)});const g=$('#gt');if(g)g.textContent=f(C.tm)}
function fill(d){L('members').forEach(m=>{if(!mv(d,m.id))pend[d+'_'+m.id]=1});go(cur)}

function shM(d){const[y,m]=S.month.split('-').map(Number),v=new Date(Date.UTC(y,m-1+d,1)).toISOString().slice(0,7);$('#mon').value=v;chM(v)}
function jm(){const v=today().slice(0,7);$('#mon').value=v;chM(v)}
function tth(){const h=document.documentElement,d=h.getAttribute('data-theme')?h.getAttribute('data-theme')=='dark':matchMedia('(prefers-color-scheme:dark)').matches,x=d?'light':'dark';h.setAttribute('data-theme',x);try{localStorage.setItem('messTheme',x)}catch(e){}}
try{const t=localStorage.getItem('messTheme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}
/* ---- ডিউ রিমাইন্ডার ও বাজারের রোস্টার ---- */
let _rq=[];
const remMsg=r=>r.rem>0?`🔔 *${mess()}* — ${mN()}\n${r.m.name}, মেস থেকে আপনার ${tk(r.rem)} পাওনা আছে। শীঘ্রই বুঝিয়ে দেওয়া হবে। ধন্যবাদ 🙏`:`🔔 *${mess()}* — ${mN()}\n${r.m.name}, আপনার ${tk(-r.rem)} বাকি আছে। সুবিধামতো জমা দিয়ে দিন। ধন্যবাদ 🙏`;
function remOpen(){const R=calc().rows;_rq=R.filter(r=>r.rem<0).sort((a,b)=>a.rem-b.rem);
 {const nO=_rq.filter(r=>r.rem<0).length,nG=_rq.length-nO,
  card=(r,i)=>{const g=r.rem>0;return `<div class="en" style="--c:${g?'59,130,246':'244,63,94'}"><i class="ei">${g?'💰':'⏰'}</i><div class="eb"><b>${esc(r.m.name)}</b><small>${g?'পাবেন':'দিতে বাকি'}</small></div><b class="rm-amt">${tk(Math.abs(r.rem))}</b><div class="rm-act"><button onclick="remImgOne(${i})" title="ছবি"><i>🖼️</i><span>ছবি</span></button><button onclick="remCopy(${i})" title="কপি"><i>📋</i><span>কপি</span></button></div></div>`};
  $('#remLst').innerHTML=_rq.length?_rq.map((r,i)=>(i==nO&&nG?`<div class="rm-gh">🤝 যারা পাবেন · ${f(nG)} জন</div>`:'')+card(r,i)).join(''):'<div class="py-empty">✅<br>এই মাসে কারও বাকি নেই</div>'}
 $('#remAll').style.display=_rq.length?'':'none';h2c().catch(()=>{});openModal('remModal')}
function remSend(i){const r=_rq[i];if(r)window.open('https://wa.me/?text='+encodeURIComponent(remMsg(r)),'_blank')}
function remMsgr(i){const r=_rq[i];if(!r)return;const t=remMsg(r);
 if(navigator.share){navigator.share({text:t}).catch(()=>{});return}
 cpTxt(t);setTimeout(()=>window.open('https://www.messenger.com/','_blank'),400)}
function remCopy(i){const r=_rq[i];if(r)cpTxt(remMsg(r))}
function remAll(){if(!_rq.length)return;const o=_rq.filter(r=>r.rem<0),g=_rq.filter(r=>r.rem>0);cpTxt(`🔔 *${mess()}* — ${mN()}\n`+(o.length?`\n💸 *যাদের দিতে হবে:*\n`+o.map((r,i)=>`${f(i+1)}. ${r.m.name} — ${tk(-r.rem)}`).join('\n'):'')+(g.length?`\n\n🤝 *যারা পাবেন:*\n`+g.map((r,i)=>`${f(i+1)}. ${r.m.name} — ${tk(r.rem)}`).join('\n'):''))}
function cpTxt(t){try{navigator.clipboard.writeText(t).then(()=>toast('কপি হয়েছে ✓'),()=>toast('কপি করা যায়নি'))}catch(e){toast('কপি করা যায়নি')}}
function remImgOne(i){const r=_rq[i];if(r)remImg([r],'due-'+r.m.id)}
function remImgAll(){remImg(_rq,'due-all')}
async function remImg(L_,nme){if(!L_.length)return;toast('ছবি তৈরি হচ্ছে…');const box=$('#cap');
 try{await (document.fonts&&document.fonts.ready);
   const one=L_.length==1,O_=L_.filter(r=>r.rem<0),G_=L_.filter(r=>r.rem>0),tot=O_.reduce((t,r)=>t-r.rem,0),totG=G_.reduce((t,r)=>t+r.rem,0),r0=L_[0],gg=r=>r.rem>0,
   pc=r=>r.tot>0?Math.max(0,Math.min(100,Math.round(r.dp/r.tot*100))):0,
   av=r=>`<span class="rm-av"><svg viewBox="0 0 24 24" width="30" height="30" fill="#3a2a05"><circle cx="12" cy="8" r="4.2"/><path d="M3.8 21c0-4.6 3.7-7.6 8.2-7.6s8.2 3 8.2 7.6z"/></svg></span>`,
    row=r=>`<div class="rm-row">${av(r)}<div class="rm-mid"><b>${esc(r.m.name)}</b><div class="rm-bar"><i style="width:${pc(r)}%"></i></div></div><div class="rm-amt"${gg(r)?' style="color:#3b6ea5"':''}>${tk(Math.abs(r.rem))}</div></div>`,
    top=one?`<div class="rm-hero"${gg(r0)?' style="background:radial-gradient(240px 140px at 100% 0,rgba(255,255,255,.22),transparent 70%),linear-gradient(135deg,#10395c,#3b6ea5 55%,#5b93c7);box-shadow:0 6px 18px rgba(59,110,165,.28)"':''}><div class="rm-who">${av(r0)}<div class="rm-n">${esc(r0.m.name)}</div></div><small>${gg(r0)?'আপনার পাওনা':'আপনার বাকি'}</small><b>${tk(Math.abs(r0.rem))}</b></div><div class="rm-st"><div>মোট খরচ<b>${tk(r0.tot)}</b></div><div>জমা দিয়েছেন<b>${tk(r0.dp)}</b></div><div>মোট মিল<b>${f(r0.ml)}</b></div></div><div class="rm-bar" style="margin:-4px 0 16px"><i style="width:${pc(r0)}%"></i></div><div class="rm-q">প্রিয় <b>${esc(r0.m.name)}</b>, ${gg(r0)?`মেস থেকে আপনার <b style="color:#3b6ea5">${tk(r0.rem)}</b> পাওনা আছে। শীঘ্রই বুঝিয়ে দেওয়া হবে। ধন্যবাদ 🙏`:`আপনার <b style="color:#a9475a">${tk(-r0.rem)}</b> বাকি আছে। সুবিধামতো জমা দিয়ে দিলে খুব উপকার হয়। ধন্যবাদ 🙏`}</div>`
    :(O_.length?`<div class="rm-hero"><small>মোট বাকি · ${f(O_.length)} জন সদস্যের</small><b>${tk(tot)}</b></div>${O_.map(row).join('')}`:'')+(G_.length?`<div class="rm-hero" style="background:radial-gradient(240px 140px at 100% 0,rgba(255,255,255,.22),transparent 70%),linear-gradient(135deg,#10395c,#3b6ea5 55%,#5b93c7);box-shadow:0 6px 18px rgba(59,110,165,.28);margin-top:22px"><small>মোট পাওনা · ${f(G_.length)} জন সদস্য পাবেন</small><b>${tk(totG)}</b></div>${G_.map(row).join('')}`:'');
  box.innerHTML=`<div class="pi rm"><div class="pi-h"><div><h2>${esc(mess())}</h2><small>${mN()}</small></div><span class="pi-pg">⏰ রিমাইন্ডার</span></div>${top}<div class="pi-ft"><span>Mess Monitor · স্বয়ংক্রিয়ভাবে তৈরি হিসাব</span><span>${esc(mess())} · তৈরি: ${ds(today())}</span></div></div>`;
  const el=box.querySelector('.pi');let SC=1.5;const h0=el.scrollHeight||1000;while(SC>1.25&&794*SC*h0*SC>4e6)SC-=.25;
  await h2c();const c=await html2canvas(el,{scale:SC,backgroundColor:'#fff',logging:false,ignoreElements:n=>{if(n.nodeType!==1)return false;const t=n.tagName;if(t=='STYLE'||t=='LINK'||t=='HEAD'||t=='META'||t=='TITLE'||t=='BODY'||t=='HTML')return false;return !(n===box||box.contains(n)||n.contains(box))},onclone:d=>{d.documentElement.setAttribute('data-theme','light');d.getElementById('cap').style.cssText='position:absolute;left:0;top:0;width:794px'}});
  const b=await new Promise(r=>c.toBlob(r,'image/png'));await sv(`mess-${S.month}-${nme}.png`,b)
 }catch(e){toast(libErr(e)?'ছবি/PDF লাইব্রেরি লোড হয়নি — ইন্টারনেট চালু করে আবার চেষ্টা করুন':'ছবি তৈরি করা যায়নি')}finally{box.innerHTML=''}}
function copySum(){const C=calc();if(!C.M.length)return toast('আগে সদস্য যোগ করুন');
 const t=`🍽️ ${mess()} — ${mN()}\nমোট বাজার: ${tk(C.tb)} | মেস ফান্ডে জমা (বাজার): ${tk(C.td)} | মোট মিল: ${f(C.tm)} | মিল রেট: ${tk(C.rate)}\n\n`+C.rows.map(r=>`${r.m.name}: ${r.bal>=0?'পাবেন ':'দিবেন '}${tk(Math.abs(r.bal))}`).join('\n');
 const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();toast(ok?'কপি হয়েছে ✓':'কপি করা যায়নি')};
 try{navigator.clipboard.writeText(t).then(()=>toast('কপি হয়েছে ✓'),fb)}catch(e){fb()}}
const PATH_RE=/^(members|cfg|(meals|bazar|costs|dep|pay)_\d{4}-\d{2})$/;
async function allData(){
 const all={};
 if(!DB){Object.assign(all,LS)}
 else if(FBM){
  const get=async p=>{const q=await DB.collection(PFX+p).get(),o={};q.docs.forEach(d=>o[d.id]=d.data());return o};
  all.members=await get('members');all.cfg=await get('cfg');
  const ms=new Set([S.month,...Object.keys((all.cfg.months||{}).list||{}).filter(m=>MRE.test(m))]);delete all.cfg.months;
  for(const m of ms)for(const k of ['meals','bazar','costs','dep','pay'])all[k+'_'+m]=await get(k+'_'+m)}
 else for(const k of Object.keys(S.c))all[path(k)]=S.c[k];
 return{v:2,month:S.month,c:{},all}}
async function bk(){if(!admOnly())return;try{sv(`mess-backup-${today()}.json`,new Blob([JSON.stringify(await allData())],{type:'application/json'}));try{localStorage.setItem('messGB',Date.now())}catch(_){}}catch(e){toast('ব্যাকআপ নেওয়া যায়নি')}}
async function applyBackup(o){
 if(!admOnly())return;
 if(!o||!o.c)throw 0;
 let mode=await new Promise(res=>scopeDlg('ব্যাকআপ রিস্টোর','কীভাবে রিস্টোর করবেন?<br><br><b>যোগ/আপডেট:</b> ব্যাকআপের এন্ট্রি বসবে, বর্তমানের বাকি এন্ট্রি থাকবে।<br><br><b>হুবহু:</b> ব্যাকআপে থাকা মাস ও তালিকা ব্যাকআপের মতোই হবে — ব্যাকআপে নেই এমন এন্ট্রি মুছে যাবে।',[['🔀 যোগ/আপডেট করুন','merge'],['♻️ হুবহু ব্যাকআপের মতো','exact','pr']],res,()=>res(null)));
 if(!mode)return;
 if(DB&&!FBM)mode='merge';
 if(mode=='exact'&&!await dlg('হুবহু রিস্টোরে ব্যাকআপে নেই এমন সব এন্ট্রি মুছে যাবে। নিশ্চিত?'))return;
 try{await sv(`mess-before-restore-${today()}.json`,new Blob([JSON.stringify(await allData())],{type:'application/json'}))}catch(e){if(!await dlg('রিস্টোরের আগে বর্তমান ডাটার সেফটি ব্যাকআপ নেওয়া যায়নি। তবুও চালিয়ে যাবেন?'))return}
 if(o.month&&o.month!==S.month){$('#mon').value=o.month;chM(o.month)}
 let bad=0;
 if(o.all){
  if(DB){
   const ops=[];
   for(const[p,docs]of Object.entries(o.all)){
    if(!PATH_RE.test(p)||!docs||typeof docs!='object')continue;
    if(p.includes('_'))markM(p.split('_')[1]);
    const col=DB.collection(PFX+p),keep=new Set();
    for(const[id,v]of Object.entries(docs)){if(p=='cfg'&&id=='months')continue;if(!SID.test(id)||!v||typeof v!='object'||Array.isArray(v)||JSON.stringify(v).length>200000)continue;keep.add(id);ops.push([col.doc(id),v])}
    if(mode=='exact'){try{const q=await col.get();q.docs.forEach(d=>{if(!keep.has(d.id)&&!(p=='cfg'&&d.id=='months'))ops.push([d.ref,null])})}catch(e){bad++}}
   }
   if(FBM&&DB.batch){for(let i=0;i<ops.length;i+=400){const bt=DB.batch();ops.slice(i,i+400).forEach(([r,v])=>v?bt.set(r,v):bt.delete(r));try{await bt.commit()}catch(e){bad++}}}
   else await Promise.all(ops.map(async([r,v])=>{try{await r.set(v)}catch(e){bad++}}));
  }else{
   for(const[p,docs]of Object.entries(o.all)){if(!PATH_RE.test(p)||!docs||typeof docs!='object')continue;
    const clean=Object.fromEntries(Object.entries(docs).filter(([id,v])=>SID.test(id)&&v&&typeof v=='object'&&!Array.isArray(v)));
    LS[p]=mode=='exact'?clean:{...(LS[p]||{}),...clean}}
   try{localStorage.setItem('messL',JSON.stringify(LS))}catch(e){bad++}
  }
  sub()}
 else for(const k of Object.keys(S.c))for(const[id,v]of Object.entries(o.c[k]||{}))if(SID.test(id)&&v&&typeof v=='object'&&!Array.isArray(v))put(k,id,v);
 go(cur);toast(bad?'রিস্টোর হয়েছে, কিন্তু '+f(bad)+'টি অংশে সমস্যা হয়েছে — আবার চেষ্টা করুন':'রিস্টোর হয়েছে ✓')}
function rs(inp){if(!admOnly()){inp.value='';return}const fi=inp.files[0];if(!fi)return;const rd=new FileReader();rd.onload=async()=>{try{await applyBackup(JSON.parse(rd.result))}catch(e){toast('সঠিক ব্যাকআপ ফাইল নয়')}};rd.readAsText(fi);inp.value=''}
// ---- Google Drive ব্যাকআপ ----
let drv=null,gTok=null,gExp=0,adT;
const GD='https://www.googleapis.com/';
async function driveToken(){
 if(gTok&&Date.now()<gExp)return gTok;
 const p=new firebase.auth.GoogleAuthProvider();p.addScope(GD+'auth/drive.file');
 const u=firebase.auth().currentUser;if(u&&u.email)p.setCustomParameters({login_hint:u.email});
 const r=await drv.auth().signInWithPopup(p);gTok=r.credential.accessToken;gExp=Date.now()+55*6e4;return gTok}
async function gapi(url,opt={}){
 const r=await fetch(GD+url,{...opt,headers:{Authorization:'Bearer '+gTok,...(opt.headers||{})}});
 if(!r.ok){if(r.status==401)gTok=null;throw new Error('Drive '+r.status)}return r}
const driveList=async(q,ord)=>(await(await gapi('drive/v3/files?orderBy='+encodeURIComponent(ord||'modifiedTime desc')+'&pageSize=1&fields=files(id,name,modifiedTime)&q='+encodeURIComponent(q+" and trashed=false"))).json()).files;
async function driveUpload(){
 const name=`mess-backup-${today()}.json`,body=JSON.stringify(await allData()),old=(await driveList(`name='${name}'`))[0];
 if(old)await gapi('upload/drive/v3/files/'+old.id+'?uploadType=media',{method:'PATCH',headers:{'Content-Type':'application/json'},body});
 else{const x='messbk'+uid();await gapi('upload/drive/v3/files?uploadType=multipart',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+x},
  body:`--${x}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({name,mimeType:'application/json'})}\r\n--${x}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${x}--`})}
 try{localStorage.setItem('messGB',Date.now())}catch(e){}}
async function driveBackup(){
 if(!admOnly())return;
 if(!FBM||!DB)return toast('আগে অনলাইন সেটআপ করে লগইন করুন');
 try{await driveToken();toast('Drive-এ ব্যাকআপ হচ্ছে…');await driveUpload();toast('Google Drive-এ ব্যাকআপ হয়েছে ✓')}catch(e){toast('Drive ব্যাকআপ হয়নি ('+(e.code||e.message)+')')}}
async function driveRestore(){
 if(!admOnly())return;
 if(!FBM||!DB)return toast('আগে অনলাইন সেটআপ করে লগইন করুন');
 try{await driveToken();const f=(await driveList("name contains 'mess-backup-'",'name desc'))[0];if(!f)return toast('Drive-এ কোনো ব্যাকআপ নেই');
  await applyBackup(await(await gapi('drive/v3/files/'+f.id+'?alt=media')).json())}catch(e){toast('Drive থেকে আনা যায়নি ('+(e.code||e.message)+')')}}
// অনুমতি সচল থাকা অবস্থায় (প্রায় ১ ঘণ্টা) পরিবর্তনের ১ মিনিট পর নিজে ব্যাকআপ হয়
let gWarn=false;
function autoDrive(){if(!isAdm())return;if(!gTok||Date.now()>=gExp){if(!gWarn){gWarn=true;try{if(Date.now()-(+localStorage.getItem('messGB')||0)>864e5)toast('☁️ Drive অটো-ব্যাকআপ বন্ধ আছে — মেনু থেকে Drive ব্যাকআপ দিন')}catch(e){}}return}clearTimeout(adT);adT=setTimeout(()=>{if(gTok&&Date.now()<gExp&&DB)driveUpload().catch(()=>{})},60000)}


/* ===== সদস্য প্রোফাইল (নামে ক্লিক) ===== */
function memV(id){
 const C=calc(),i=C.M.findIndex(x=>x.id==id),m=C.M[i],r=C.rows.find(x=>x.m.id==id);if(!m||!r)return;
 const col=AVC[i%AVC.length],
 dr=(ic,l,v)=>`<div class="mpv-r"><i>${ic}</i><span>${l}</span><b>${v}</b></div>`,
 det=[m.ph?dr('📞','ফোন',`<a href="tel:${esc(m.ph)}">${esc(m.ph)}</a>`):'',m.room?dr('🛏️','রুম / সিট',esc(m.room)):'',m.note?dr('📝','মন্তব্য',esc(m.note)):''].filter(Boolean).join('');
 $('#memVBody').innerHTML=`<div class="mpv-h" style="--a:${col}"><div class="mpv-av" style="background:${col}">${f(i+1)}</div><div class="mpv-n">${esc(m.name)}</div><small>সদস্য নং ${f(i+1)}</small></div>
 ${det?`<div class="mpv-d">${det}</div>`:''}
 <div class="mpv-t">${mN()} মাসের হিসাব</div>
 <div class="mpv-g"><div><small>মিল</small><b>${f(r.ml)}</b></div><div><small>মিল খরচ</small><b>${tk(r.mc)}</b></div><div><small>মেস ফান্ডে জমা</small><b>${tk(r.dp)}</b></div><div class="${r.rem>=0?'pos':'neg'}"><small>${r.rem>=0?'পাবেন':'দিবেন'}</small><b>${tk(Math.abs(r.rem))}</b></div></div>
 <div class="mpv-a"><button onclick="closeModal('memVModal');dlPdf(['m:${m.id}'])">📄 PDF</button>${isAdm()?`<button onclick="closeModal('memVModal');editE('members','${m.id}')">✎ এডিট</button>`:''}</div>`;
 openModal('memVModal')}
/* ===== বাজার ভাউচার ===== */
let BV=null;
const fbl=C=>C.fb>=0?'মেস ফান্ডে অবশিষ্ট (ওভারঅল)':'মেস ফান্ডে ঘাটতি (ওভারঅল)',fbv=C=>tk(Math.abs(C.fb)),
 fbl0=C=>C.fb0>=0?'মেস ফান্ডে অবশিষ্ট (বাজার)':'মেস ফান্ডে ঘাটতি (বাজার)',fbv0=C=>tk(Math.abs(C.fb0));
const bzGroups=l=>{const g={};l.forEach(x=>{const k=x.m||'';(g[k]=g[k]||[]).push(x)});return Object.entries(g).map(([k,a])=>({k,a,t:sum(a)})).sort((p,q)=>q.t-p.t)};
function bzVoucher(key,ed){
 const C=calc(),l=C.Bz.filter(x=>(x.m||'')==key),who=key?nm(key):'মেস ফান্ড',tot=sum(l);
 const rows=l.map((x,i)=>`<div class="bv-r"><div class="bv-n">${f(i+1)}</div><div class="bv-t"><b>${esc(x.item||x.cat||'—')}</b><span>${ds(x.d)||'—'}${x.item&&x.cat?' · '+esc(x.cat):''}</span></div><div class="bv-a">${tk(x.amt)}</div>${ed?`<div class="bv-ac"><button class="bv-b" aria-label="সম্পাদনা" onclick="closeModal('bzVModal');editE('bazar','${x.id}')">✎</button><button class="bv-b d" aria-label="মুছুন" onclick="bzDel('${x.id}',this)">✕</button></div>`:''}</div>`).join('');
 return `<div class="bv${ed?' ed':''}"><div class="bv-in"><div class="bv-h"><div class="bv-lg"><img src="${logo()}" alt=""></div><div class="bv-hn"><h2>${esc(mess())}</h2><span>বাজার ভাউচার <i>${mN()}</i></span></div></div>
<div class="bv-hero"><small>মোট বাজার</small><strong>${tk(tot)}</strong></div>
<div class="bv-info"><div>${key?'🧑 বাজারকারী':'🏦 খাত'}<b>${esc(who)}</b></div><div>🧾 মোট এন্ট্রি<b>${f(l.length)}টি</b></div></div>
<div class="bv-tb"><div class="bv-th"><div style="text-align:center">#</div><div>কী কেনা হলো</div><div style="text-align:right">টাকা</div>${ed?'<div></div>':''}</div>${l.length?rows:'<div class="bv-em">কোনো তথ্য নেই</div>'}
<div class="bv-tot"><span>সর্বমোট</span><b>${tk(tot)}</b></div></div>
<div class="bv-sg"><div>${key?esc(who):'ম্যানেজার'}</div><div>হিসাবরক্ষক</div></div></div></div>`}
function bzV(key){BV=key;$('#bzVTitle').textContent='🧾 '+(key?nm(key):'মেস ফান্ড')+' — বাজার ভাউচার';$('#bzVBody').innerHTML=bzVoucher(key,true);openModal('bzVModal')}
function bzDel(id,b){del('bazar',id,b);if(!S.c.bazar[id]){if(S.c.bazar&&Object.values(S.c.bazar).some(x=>(x.m||'')==BV))bzV(BV);else closeModal('bzVModal')}}
async function bzImg(){if(BV==null)return;toast('ছবি তৈরি হচ্ছে…');
 try{const c=await cap('v:'+BV),b=await new Promise(r=>c.toBlob(r,'image/png'));await sv(('bazar-'+(BV?nm(BV):'mess-fund')+'-'+S.month+'.png').replace(/\s+/g,'-'),b)}catch(e){toast(libErr(e)?'ছবি/PDF লাইব্রেরি লোড হয়নি — ইন্টারনেট চালু করে আবার চেষ্টা করুন':'ছবি তৈরি করা যায়নি')}}
async function cap(k){
 await (document.fonts&&document.fonts.ready);
 const box=$('#cap');box.innerHTML=k.startsWith('m:')?memRep(k.slice(2)):k.startsWith('v:')?bzVoucher(k.slice(2),false):R(k,false);box.querySelectorAll('details').forEach(d=>d.open=true);
 let brk=[];const el0=box.firstElementChild;let SC=3;const h0=el0.scrollHeight||1000;while(SC>1.5&&794*SC*h0*SC>12e6)SC-=.25;
 try{await libs();const c=await html2canvas(box.firstElementChild,{scale:SC,backgroundColor:'#fff',onclone:d=>{
   d.documentElement.setAttribute('data-theme','light');
   const cp=d.getElementById('cap');cp.style.cssText='position:absolute;left:0;top:0;width:794px';
   try{const root=cp.firstElementChild,r0=root.getBoundingClientRect().top;
    const els=[...root.querySelectorAll('tr,h3,.mc,.nt,.bx,.sg,.st,.hl,.lh,.ex,.bv-r,.bv-hero,.bv-info,.bv-tot,.bv-sg,.bv-h')].map(e=>{const r=e.getBoundingClientRect();return{t:(r.top-r0)*SC,b:(r.bottom-r0)*SC,e}});
    const cand=new Set();els.forEach(o=>{cand.add(Math.round(o.t));cand.add(Math.round(o.b))});
    const heads=els.filter(o=>o.e.tagName=='H3'||(o.e.tagName=='TR'&&o.e.parentNode.tagName=='THEAD'));
    brk=[...cand].filter(p=>!els.some(o=>o.t<p-2&&o.b>p+2)&&!heads.some(o=>Math.abs(o.b-p)<6)).sort((x,y)=>x-y)}catch(e){brk=[]}}});
  c.brk=brk;return c}
 finally{box.innerHTML=''}}
const libErr=e=>!!e&&(e.type==='error'||(e.message==='timeout'));
function fileDlg(name,blob){return new Promise(res=>{
 const url=URL.createObjectURL(blob),o=document.createElement('div');
 o.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:18px';
 const c=document.createElement('div');
 c.style.cssText='background:var(--cd,#fff);color:var(--tx,#111);border:1px solid var(--bd,#ddd);border-radius:18px;padding:18px;max-width:380px;width:100%';
 const done=()=>{o.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);res()};
 c.innerHTML='<h3 style="margin:0 0 6px">✅ ফাইল তৈরি হয়েছে</h3><p class="hint" style="margin:0 0 12px;word-break:break-all">'+esc(name)+'</p>';
 const mk=(t,cls,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;if(cls)b.className=cls;b.style.cssText='display:block;width:100%;margin:6px 0';b.onclick=fn;c.appendChild(b)};
 mk('⬇️ ডাউনলোড করুন','pr',()=>{const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();toast('ডাউনলোড শুরু হয়েছে — ফোনের Downloads ফোল্ডার দেখুন')});
 let sf=null;try{sf=new File([blob],name,{type:blob.type})}catch(e){}
 if(sf&&navigator.canShare&&navigator.canShare({files:[sf]}))mk('📤 শেয়ার / অন্য অ্যাপে সেভ','',async()=>{try{await navigator.share({files:[sf]})}catch(e){}});
 mk('👁️ খুলে দেখুন','',()=>{window.open(url,'_blank')});
 mk('বন্ধ করুন','',done);
 o.onclick=e=>{if(e.target==o)done()};o.appendChild(c);document.body.appendChild(o)})}
async function sv(name,blob){
 const d=window.claude?await claude.use('downloads'):null;
 if(!d){
  if(!blob){toast('ফাইল তৈরি হয়নি, আবার চেষ্টা করুন');return}
  try{if(matchMedia('(pointer:coarse)').matches||sessionStorage.getItem('inApp')==='1'||matchMedia('(display-mode: standalone)').matches){await fileDlg(name,blob);return}}catch(e){}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);return}
 try{await d.save({filename:name,data:blob})}catch(e){if(!e||e.code!=='declined')toast('সেভ করা যায়নি')}}
async function dlImg(k){toast('ছবি তৈরি হচ্ছে…');
 try{const c=await cap(k),b=await new Promise(r=>c.toBlob(r,'image/png'));await sv(`mess-${S.month}-${k}.png`,b)}catch(e){toast(libErr(e)?'ছবি/PDF লাইব্রেরি লোড হয়নি — ইন্টারনেট চালু করে আবার চেষ্টা করুন':'ছবি তৈরি করা যায়নি')}}
async function payImg(){
 const C=calc(),R_=C.rows;if(!R_.length)return toast('কোনো সদস্য নেই');
 toast('ছবি তৈরি হচ্ছে…');const box=$('#cap');
 try{
  await (document.fonts&&document.fonts.ready);
  const inF=sum(C.Py.filter(x=>!x.to)),outF=sum(C.Py.filter(x=>!x.from)),
   due=R_.reduce((t,r)=>t+Math.max(0,-r.rem),0),get=R_.reduce((t,r)=>t+Math.max(0,r.rem),0),
   P={ok:['#2f7a5e','47,122,94'],due:['#a9475a','169,71,90'],get:['#3b6ea5','59,110,165']},
   card=r=>{const k=r.rem<0?'due':r.rem>0?'get':'ok',[h,g]=P[k],
    tag=r.rem?`<small>${r.rem<0?'দিবেন':'পাবেন'}</small><b>${tk(Math.abs(r.rem))}</b>`:'<b class="pl-ok">✓ পরিশোধ</b>',
    info=(r.gv||r.got||r.rem)?`দিয়েছেন ${tk(r.gv)} · নিয়েছেন ${tk(r.got)}`:'হিসাবে কোনো দেনা-পাওনা নেই';
    return `<div class="pl-r" style="--g:${g}"><span class="rm-av"><svg viewBox="0 0 24 24" fill="#3a2a05"><circle cx="12" cy="8" r="4.2"/><path d="M3.8 21c0-4.6 3.7-7.6 8.2-7.6s8.2 3 8.2 7.6z"/></svg></span><div class="pl-n"><b>${esc(r.m.name)}</b><span>${info}</span></div><div class="pl-a" style="color:${h}">${tag}</div></div>`};
  box.innerHTML=`<div class="pi pyx">
<div class="pi-h"><div><h2>${esc(mess())}</h2><small>${mN()}</small></div><span class="pi-pg">দেনা-পাওনার হিসাব</span></div>
<div class="pi-s"><div><small>আদায় বাকি</small><b style="color:#a9475a">${tk(due)}</b></div><div><small>দেওয়া বাকি</small><b style="color:#3b6ea5">${tk(get)}</b></div></div>
<div class="pi-fs"><span>ফান্ডে জমা পড়েছে <b>${tk(inF)}</b></span><span>ফান্ড থেকে দেওয়া <b>${tk(outF)}</b></span></div>
<div class="pi-sec">সদস্যভিত্তিক অবস্থা<span>মোট ${f(R_.length)} জন</span></div>
<div class="pl">${R_.map(card).join('')}</div>
<div class="pi-ft"><span>Mess Monitor · স্বয়ংক্রিয়ভাবে তৈরি হিসাব</span><span>${esc(mess())} · তৈরি: ${ds(today())}</span></div></div>`;
  const el=box.querySelector('.pi');let SC=1.5;const h0=el.scrollHeight||1000;while(SC>1.25&&794*SC*h0*SC>4e6)SC-=.25;
  await h2c();const c=await html2canvas(el,{scale:SC,backgroundColor:'#fff',logging:false,ignoreElements:n=>{if(n.nodeType!==1)return false;const t=n.tagName;if(t=='STYLE'||t=='LINK'||t=='HEAD'||t=='META'||t=='TITLE'||t=='BODY'||t=='HTML')return false;return !(n===box||box.contains(n)||n.contains(box))},onclone:d=>{d.documentElement.setAttribute('data-theme','light');d.getElementById('cap').style.cssText='position:absolute;left:0;top:0;width:794px'}});
  const b=await new Promise(r=>c.toBlob(r,'image/png'));await sv(`mess-${S.month}-dena-paona.png`,b);
 }catch(e){toast(libErr(e)?'ছবি/PDF লাইব্রেরি লোড হয়নি — ইন্টারনেট চালু করে আবার চেষ্টা করুন':'ছবি তৈরি করা যায়নি')}finally{box.innerHTML=''}}
async function secImg(kind){toast('ছবি তৈরি হচ্ছে…');const box=$('#cap');
 try{await (document.fonts&&document.fonts.ready);
  const C=calc(),rd=v=>Math.round(v*100)/100,g=c=>C.rows.reduce((a,r)=>a+r[c],0),
  TH='padding:9px 10px;background:#0b4d3d;color:#fff;font-size:13px;text-align:right;white-space:nowrap',TD='padding:9px 10px;border-bottom:1px solid #dfe8e3;font-size:13.5px;text-align:right;white-space:nowrap',
  sg=(v,b)=>{v=rd(v);return `<span style="color:${v>=0?'#0a7d3b':'#c0392b'};${b?'font-weight:700':''}">${v>=0?'পাবেন ':'দিবেন '}${f(Math.abs(v))}</span>`},
  tb=(h,rows,ft)=>`<table style="width:100%;border-collapse:collapse;margin-top:14px"><thead><tr>${h.map((x,i)=>`<th style="${TH}${i?'':';text-align:left'}">${x}</th>`).join('')}</tr></thead><tbody>${rows.map((r,j)=>`<tr style="background:${j%2?'#f3f8f5':'#fff'}">${r.map((c,i)=>`<td style="${TD}${i?'':';text-align:left;font-weight:700'}">${c}</td>`).join('')}</tr>`).join('')}</tbody><tfoot><tr>${ft.map((c,i)=>`<td style="${TD};background:#eef5f1;font-weight:700;border-bottom:0${i?'':';text-align:left'}">${c}</td>`).join('')}</tr></tfoot></table>`;
  let ttl,sub,body;
  if(kind=='bm'){ttl='বাজার ও মিলের তালিকা';sub='ফিক্সড বিল বাদে';
   body=tb(['নাম','মিল','মিল খরচ','জমা','বাজার করেছেন','ফলাফল'],C.rows.map(r=>[esc(r.m.name),f(r.ml),f(r.mc),f(r.dp),f(r.bz),sg(r.dp+r.bz-r.mc,1)]),['মোট',f(C.tm),g('mc'),g('dp'),g('bz'),''])}
  else{ttl='সব মিলিয়ে মোট হিসাব';sub='বাজার, মিল ও ফিক্সড বিল সহ';
   const q=C.rows.map(r=>({n:esc(r.m.name),a:r.dp+r.bz-r.mc,o:r.oc-r.share,t:r.bal})),T=k=>q.reduce((x,y)=>x+y[k],0);
   body=tb(['নাম','বাজার ও মিল','ফিক্সড বিল','সব মিলিয়ে'],q.map(x=>[x.n,sg(x.a),sg(x.o),sg(x.t,1)]),['মোট',sg(T('a')),sg(T('o')),sg(T('t'),1)])}
  box.innerHTML=`<div class="pi"><div class="pi-h"><div><h2>${esc(mess())}</h2><small>${mN()}</small></div><span class="pi-pg">${ttl}</span></div><div style="margin-top:14px;font-size:13px;color:#5b6d64">${sub}</div>${body}<div class="pi-ft"><span>Mess Monitor · স্বয়ংক্রিয়ভাবে তৈরি হিসাব</span><span>${esc(mess())} · তৈরি: ${ds(today())}</span></div></div>`;
  const el=box.querySelector('.pi');let SC=1.5;const h0=el.scrollHeight||1000;while(SC>1.25&&794*SC*h0*SC>4e6)SC-=.25;
  await h2c();const c=await html2canvas(el,{scale:SC,backgroundColor:'#fff',logging:false,ignoreElements:n=>{if(n.nodeType!==1)return false;const t=n.tagName;if(t=='STYLE'||t=='LINK'||t=='HEAD'||t=='META'||t=='TITLE'||t=='BODY'||t=='HTML')return false;return !(n===box||box.contains(n)||n.contains(box))},onclone:d=>{d.documentElement.setAttribute('data-theme','light');d.getElementById('cap').style.cssText='position:absolute;left:0;top:0;width:794px'}});
  const b=await new Promise(r=>c.toBlob(r,'image/png'));await sv(`mess-${S.month}-${kind=='bm'?'bazar-meal':'total-hisab'}.png`,b)
 }catch(e){toast(libErr(e)?'ছবি/PDF লাইব্রেরি লোড হয়নি — ইন্টারনেট চালু করে আবার চেষ্টা করুন':'ছবি তৈরি করা যায়নি')}finally{box.innerHTML=''}}
async function dlPdf(ks){toast('PDF তৈরি হচ্ছে…');
 try{await libs();const pdf=new jspdf.jsPDF('p','mm','a4');let first=1;const M=10,MT=16,W=210-2*M,PH=297-MT-18;
  for(const k of ks){const c=await cap(k),sc=W/c.width,ph=PH/sc,H=c.height,brk=c.brk||[];let y=0;
   while(y<H-1){let e=Math.min(H,y+ph);if(e<H){const ok=brk.filter(p=>p>y+ph*0.35&&p<=e);if(ok.length)e=ok[ok.length-1]}
    const hh=Math.max(1,Math.round(e-y)),sl=document.createElement('canvas');sl.width=c.width;sl.height=hh;
    const x=sl.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,sl.width,hh);x.drawImage(c,0,Math.round(y),c.width,hh,0,0,c.width,hh);
    if(!first)pdf.addPage();first=0;pdf.addImage(sl.toDataURL('image/jpeg',.96),'JPEG',M,MT,W,hh*sc);y=Math.round(y)+hh}}
  {const tp=pdf.getNumberOfPages(),gen=new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
   for(let i=1;i<=tp;i++){pdf.setPage(i);
    if(i>1){pdf.setFont('helvetica','bold');pdf.setFontSize(8);pdf.setTextColor(11,77,61);pdf.text('MESS MONITOR',M,9);pdf.setFont('helvetica','normal');pdf.setTextColor(95,112,104);pdf.text('Monthly Report  |  '+S.month,210-M,9,{align:'right'});pdf.setDrawColor(11,77,61);pdf.setLineWidth(.4);pdf.line(M,11.2,210-M,11.2);pdf.setDrawColor(201,162,74);pdf.setLineWidth(.2);pdf.line(M,12,210-M,12)}
    pdf.setFillColor(11,107,90);pdf.rect(0,0,210,3,'F');pdf.setFillColor(217,169,63);pdf.rect(0,3,210,.9,'F');pdf.setFillColor(11,107,90);pdf.rect(0,294,210,3,'F');pdf.setFillColor(217,169,63);pdf.rect(0,293.1,210,.9,'F');pdf.setDrawColor(201,162,74);pdf.setLineWidth(.35);pdf.line(M,284,210-M,284);pdf.setFont('helvetica','bold');pdf.setFontSize(8);pdf.setTextColor(11,77,61);pdf.text('MESS MONITOR',M,290);pdf.setFont('helvetica','normal');pdf.setTextColor(95,112,104);pdf.text('Report period: '+S.month+'   |   Generated: '+gen,105,290,{align:'center'});pdf.text('Page '+i+' of '+tp,210-M,290,{align:'right'})}
   pdf.setProperties({title:'Mess Monitor Report '+S.month,subject:'Monthly mess accounts report',author:'Mess Monitor',creator:'Mess Monitor'})}
  await sv(ks.length>1?`mess-${S.month}-full.pdf`:`mess-${S.month}-${ks[0].replace(':','-')}.pdf`,pdf.output('blob'))}catch(e){toast(libErr(e)?'ছবি/PDF লাইব্রেরি লোড হয়নি — ইন্টারনেট চালু করে আবার চেষ্টা করুন':'PDF তৈরি করা যায়নি')}}

function dlg(msg,def){return new Promise(res=>{const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px';const p=def!==undefined;o.innerHTML='<div class="fm" style="display:block;max-width:340px;width:100%;margin:0"><p style="margin:0 0 10px;font-weight:600"></p>'+(p?'<input style="width:100%;margin-bottom:10px">':'')+'<div style="display:flex;gap:8px;justify-content:flex-end"><button class="no">বাতিল</button><button class="pr ok">ঠিক আছে</button></div></div>';o.querySelector('p').textContent=msg;const i=o.querySelector('input');if(i)i.value=def;const fin=v=>{o.remove();res(v)};o.querySelector('.no').onclick=()=>fin(p?null:false);o.querySelector('.ok').onclick=()=>fin(p?i.value:true);o.onclick=e=>{if(e.target===o)fin(p?null:false)};o.onkeydown=e=>{if(e.key==='Escape')fin(p?null:false);else if(e.key==='Enter'&&p)fin(i.value)};document.body.appendChild(o);if(i)i.focus()})}
async function renameMess(){if(!isAdm())return toast('শুধু অ্যাডমিন মেসের নাম বদলাতে পারেন');const v=await dlg('মেসের নাম',mess());if(v!==null&&v.trim()){put('cfg','main',{mess:v.trim()},true);refresh()}}
function openModal(id){if(id=='shareModal'){$('#shTxt').value=shareText();$('#shLink').value=location.href.split('#')[0]}$('#'+id).classList.add('on')}
function closeModal(id){$('#'+id).classList.remove('on')}
function shareText(){const C=calc(),t=C.tb+C.bt;return `🍽️ *${mess()}*\n📅 ${mN()}\n━━━━━━━━━━\n🛒 মোট বাজার: ${tk(C.tb)}\n👥 সদস্যরা বাজার করেছেন: ${tk(C.mb)}\n🏦 মেস ফান্ড থেকে বাজার: ${tk(C.tb-C.mb)}\n⚖️ ${fbl0(C)}: ${fbv0(C)}\n⚖️ ${fbl(C)}: ${fbv(C)}\n💰 মেস ফান্ডে জমা (বাজার): ${tk(C.td)}\n🍽️ মোট মিল: ${f(C.tm)}\n📊 *মিল রেট: ${tk(C.rate)}*\n💡 ফিক্সড বিল: ${tk(C.bt)}\n🧾 মোট ব্যয়: ${tk(t)}\n━━━━━━━━━━\n📋 *সদস্যদের হিসাব:*\n`+(C.rows.map((r,i)=>`${f(i+1)}. *${r.m.name}*: মিল ${f(r.ml)} | খরচ ${tk(r.tot)} | জমা ${tk(r.dp)} ➔ ${r.bal>=0?'✅ পাবেন ':'❗ দিবেন '}${tk(Math.abs(r.bal))}${r.gv||r.got?' (এখনো বাকি: '+(r.rem<0?'দিবেন '+tk(-r.rem):r.rem>0?'পাবেন '+tk(r.rem):'নেই')+')':''}`).join('\n')||'কোনো সদস্য নেই')}
function copyT(t,m){const fb=()=>{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();toast(ok?m:'কপি করা যায়নি')};try{navigator.clipboard.writeText(t).then(()=>toast(m),fb)}catch(e){fb()}}
function shareCopy(){copyT($('#shTxt').value,'টেক্সট কপি হয়েছে ✓')}
function shareCopyLink(){copyT($('#shLink').value,'লিংক কপি হয়েছে ✓')}
async function shareNative(){const t=$('#shTxt').value,u=location.href.split('#')[0];
 if(navigator.share){try{await navigator.share({title:mess()+' — '+mN(),text:t,url:/^https?:/.test(u)?u:undefined})}catch(e){}}else copyT(t+(/^https?:/.test(u)?'\n\n'+u:''),'হিসাব কপি হয়েছে ✓')}
let dip=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;$('#pwaBox').style.display='block'});
addEventListener('appinstalled',()=>{closeModal('installModal');toast('অ্যাপ ইনস্টল হয়েছে ✓')});
async function pwaInstall(){if(!dip)return;dip.prompt();try{await dip.userChoice}catch(e){}dip=null;$('#pwaBox').style.display='none'}
if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
$('#mon').value=S.month;monSync();msSync();go('dash');init();
