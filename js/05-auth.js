async function init(){
 try{DB=window.claude?await claude.use('db'):null}catch(e){DB=null}
 if(!DB&&FB.apiKey){$('#auth').style.display='flex';if(await fbInit())return;$('#ae').textContent='সার্ভার লোড হয়নি। ইন্টারনেট চালু করুন — সংযোগ ফিরলেই পেজ নিজে থেকে রিলোড হবে।';$('#bd').textContent='সংযোগ নেই';addEventListener('online',()=>location.reload(),{once:true});return}
 $('#bd').textContent=DB?'● লাইভ সিঙ্ক':(window.__cfgMissing?'⚠️ config.js পাওয়া যায়নি — অফলাইন (শুধু এই ফোন)':'অফলাইন (শুধু এই ফোন)');if(!DB&&window.__cfgMissing)setTimeout(()=>toast('⚠️ config.js ফাইল লোড হয়নি, তাই অন্যদের সাথে সিঙ্ক হচ্ছে না'),1200);sub();if(!DB)bkRemind()}
function bkRemind(){try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}try{if(Object.keys(LS).length&&Date.now()-(+localStorage.getItem('messGB')||0)>7*864e5)setTimeout(()=>toast('💾 অফলাইন ডাটা শুধু এই ফোনে আছে — ব্যাকআপ (JSON) নামিয়ে রাখুন'),3500)}catch(e){}}
const ldS=u=>new Promise((r,j)=>{const e=document.createElement('script');e.src=u;e.onload=r;e.onerror=j;document.head.appendChild(e)});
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
