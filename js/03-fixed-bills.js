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
   const o={t:Date.now(),d:mo+'-01',name:v.name||'ফিক্সড বিল',m:v.m||'',note:v.note||'',amt:String(v.amt),fx:id,...(v.sp?{sp:v.sp,mn:v.mn||{}}:{})};
   if(FBM&&DB&&DB.runTransaction){
    const key=path('costs')+'/'+cid;if(fxP.has(key))continue;fxP.add(key);
    const ref=DB.collection(path('costs')).doc(cid);
    DB.runTransaction(async t=>{const sn=await t.get(ref);if(!sn.exists)t.set(ref,o)}).then(()=>{markM(mo);autoDrive()}).catch(()=>fxP.delete(key))}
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
