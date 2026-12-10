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
async function setAp(v){
 if(!isAdm())return;
 try{const code=INV[MID]||await loadInv();if(!code)throw new Error('no code');
  const b=FS.batch();b.set(FS.collection('messes').doc(MID).collection('private').doc('invite'),{code,ap:!!v});b.update(FS.collection('invites').doc(code),{ap:!!v});await b.commit();
  INVAP[MID]=!!v;logAct('note','acc','যোগদানে অনুমোদন '+(v?'চালু':'বন্ধ')+' করা হয়েছে');toast(v?'এখন থেকে অনুমোদন লাগবে ✓':'এখন কোড দিলেই সরাসরি যোগ দেওয়া যাবে')}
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
  const a=ACC[id]||{},me=id==ME.uid,can=adm&&id!=owner&&(!me||r=='admin');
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
 '<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button onclick="openLog()">📜 অ্যাক্টিভিটি লগ</button>'+(adm?'':'<button onclick="leaveMess()">🚪 মেস ছেড়ে যান</button>')+'</div>'}
const accRef=id=>FS.collection('messes').doc(MID).collection('accounts').doc(id);
async function saveProfile(){
 const v=(($('#pfName')||{}).value||'').trim().slice(0,40);
 try{await accRef(ME.uid).set({name:v||ME.displayName||'',email:ME.email||''},{merge:true});toast('প্রোফাইল সংরক্ষিত ✓')}
 catch(e){toast('সেভ হয়নি ('+(e.code||e.message)+')')}}
function pickPhoto(inp){
 const f=inp.files&&inp.files[0];inp.value='';if(!f)return;
 if(!/^image\//.test(f.type))return toast('ছবি ফাইল বেছে নিন');
 const im=new Image(),u=URL.createObjectURL(f);
 im.onload=async()=>{try{const z=128,c=document.createElement('canvas');c.width=c.height=z;const x=c.getContext('2d'),m=Math.min(im.width,im.height);
  x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,z,z);
  await accRef(ME.uid).set({ph:c.toDataURL('image/jpeg',.8),email:ME.email||''},{merge:true});toast('ছবি বদলেছে ✓')}catch(e){toast('ছবি দেওয়া যায়নি')}URL.revokeObjectURL(u)};
 im.onerror=()=>{URL.revokeObjectURL(u);toast('ছবি পড়া যায়নি')};im.src=u}
async function delPhoto(){try{await accRef(ME.uid).update({ph:firebase.firestore.FieldValue.delete()});toast('ছবি সরানো হয়েছে')}catch(e){toast('সরানো যায়নি')}}
function accAct(id){
 if(!isAdm()||!MESSDOC)return;
 const roles=MESSDOC.roles||{},r=roles[id],me=id==ME.uid,own=MESSDOC.owner==ME.uid;
 if(!r||id==MESSDOC.owner)return;
 const a=ACC[id]||{},wn=a.name||a.email||'অ্যাকাউন্ট',opts=[];
 if(me)opts.push(['নিজে অ্যাডমিন পদ ছাড়ুন','demote']);
 else{
  if(r!='admin')opts.push(['👑 অ্যাডমিন বানান','promote','pr']);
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
 const code=INV[MID]||await loadInv();if(!code)return;
 const u=location.href.split('#')[0],t='"'+mess()+'" মেসে যোগ দিন।\nঅ্যাপ: '+u+'\nনিজের অ্যাকাউন্ট খুলে/লগইন করে "কোড দিয়ে যোগ দিন" এ এই কোড দিন: '+code;
 if(navigator.share){try{await navigator.share({title:mess(),text:t})}catch(e){}}else copyT(t,'আমন্ত্রণ কপি হয়েছে ✓')}
async function newCode(){
 if(!await dlg('নতুন কোড তৈরি করলে পুরনো কোড আর কাজ করবে না। চালিয়ে যাবেন?'))return;
 try{const nc=genCode(),b=FS.batch(),mr=FS.collection('messes').doc(MID);
  const old=INV[MID]||await loadInv();
  b.set(mr.collection('private').doc('invite'),{code:nc,ap:INVAP[MID]!==false});if(old)b.delete(FS.collection('invites').doc(old));b.set(FS.collection('invites').doc(nc),{messId:MID,ap:INVAP[MID]!==false});
  await b.commit();INV[MID]=nc;renderAcc();toast('নতুন কোড তৈরি হয়েছে ✓')}catch(e){toast('কোড বদলানো যায়নি ('+(e.code||e.message)+')')}}
async function rmAcc(id){
 if(!MESSDOC||id==MESSDOC.owner)return toast('মালিককে সরানো যায় না');
 const wa=ACC[id]||{},wn=wa.name||wa.email||'অ্যাকাউন্ট';
 if(!await dlg('এই অ্যাকাউন্টটি মেস থেকে সরাবেন? সরানোর পর নিরাপত্তার জন্য নতুন ইনভাইট কোড তৈরি হবে।'))return;
 try{const nc=genCode(),b=FS.batch(),mr=FS.collection('messes').doc(MID);
  b.update(mr,{['roles.'+id]:firebase.firestore.FieldValue.delete()});
  b.delete(mr.collection('accounts').doc(id));
  const old=INV[MID]||await loadInv();
  b.set(mr.collection('private').doc('invite'),{code:nc,ap:INVAP[MID]!==false});if(old)b.delete(FS.collection('invites').doc(old));b.set(FS.collection('invites').doc(nc),{messId:MID,ap:INVAP[MID]!==false});
  await b.commit();INV[MID]=nc;logAct('note','acc',wn+' কে মেস থেকে সরানো হয়েছে');toast('সরানো হয়েছে ✓')}catch(e){toast('সরানো যায়নি ('+(e.code||e.message)+')')}}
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
