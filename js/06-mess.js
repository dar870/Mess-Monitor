// ---- মাল্টি-ইউজার মেস ----
let MID=null,ME=null,FS=null,MESSDOC=null,ACC={},unM=null,unA=null,unR=null,REQ={},unW=null,NOLOG=false;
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
function stopMess(){if(unM){unM();unM=null}if(unA){unA();unA=null}if(unR){unR();unR=null;REQ={}}}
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
 unA=mr.collection('accounts').onSnapshot(q=>{ACC={};q.docs.forEach(x=>ACC[x.id]=x.data());renderAcc()},()=>{})}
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
 }catch(e){$('#se').textContent='মেস তৈরি হয়নি ('+(e.code||e.message)+')'}}
async function joinMess(){
 const code=$('#sj').value.toUpperCase().replace(/[^A-Z0-9]/g,'');$('#se').className='neg';$('#se').textContent='';
 if(code.length<6){$('#se').textContent='ইনভাইট কোড লিখুন';return}
 try{
  const iv=await FS.collection('invites').doc(code).get();
  if(!iv.exists){$('#se').textContent='কোডটি সঠিক নয়';return}
  const mid=iv.data().messId,mr=FS.collection('messes').doc(mid),ap=iv.data().ap!==false;
  let already=false;try{const md=await mr.get();already=!!(md.exists&&(md.data().roles||{})[ME.uid])}catch(e){}
  if(already){await finishJoin(mid);return}
  if(ap){await reqJoin(mid,code);return}
  await mr.update({['roles.'+ME.uid]:'member',joinCode:code});try{await mr.update({joinCode:firebase.firestore.FieldValue.delete()})}catch(e){}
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
