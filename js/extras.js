
(function(){
'use strict';
const $q=s=>document.querySelector(s),html=document.documentElement;
const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const gv=()=>({me:typeof ME!='undefined'?ME:null,mid:typeof MID!='undefined'?MID:null,acc:typeof ACC!='undefined'?ACC:null,md:typeof MESSDOC!='undefined'?MESSDOC:null,fs:typeof FS!='undefined'?FS:null});
const say=m=>{try{toast(m)}catch(e){}};
let LANG=LS.get('messLang')=='en'?'en':'bn';
/* ---------- English dictionary (phrase-level) ---------- */
const EX={'রিমাইন্ডার':'Reminder','হোয়াটসঅ্যাপ':'WhatsApp','মেসেঞ্জার':'Messenger','ছবি':'Image','কপি':'Copy','মে':'May','মিল':'Meal','জমা':'Deposit','বাজার':'Bazar','সদস্য':'Members','হিসাব':'Summary','দিন':'Day','মাস':'Month','বছর':'Year','নাম':'Name','ফোন':'Phone','নোট':'Note','খাত':'Category','মোট':'Total','টাকা':'Amount','তারিখ':'Date','অংশ':'Share','আগে':'Before','অথবা':'or','বা':'or','লগইন':'Login','বন্ধ':'Close','সাল':'Year','ফলাফল':'Result','মন্তব্য':'Remarks','বৃহ':'Thu','শুক্র':'Fri','শনি':'Sat','রবি':'Sun','সোম':'Mon','মঙ্গল':'Tue','বুধ':'Wed'};
const PH={
'জমা আলাদা · মেস ফান্ডে জমা (বাজার)':'Deposits separate · Mess fund deposit (bazar)','মাসভিত্তিক মোট ব্যয় তুলনা (বাজার + খরচ)':'Monthly total expense comparison (bazar + costs)','সদস্যদের বর্তমান অবস্থান (পাবেন + / দিবেন −)':'Members\' current balance (receive + / pay −)','মিল রেট (মোট বাজার ÷ মোট মিল)':'Meal rate (total bazar ÷ total meals)','মিল রেট ও হিসাব এক নজরে':'Meal rate & summary at a glance','মেসের সব অ্যাকাউন্ট এন্ট্রি দিতে পারবে এবং প্রতিটি পরিবর্তন সবার ফোনে লাইভ দেখা যাবে।':'All mess accounts can add entries and every change shows live on everyone\'s phone.',
'🔍 নাম, বিবরণ বা খাত দিয়ে খুঁজুন…':'🔍 Search by name, detail or category…','নাম, বিবরণ বা খাত দিয়ে খুঁজুন':'Search by name, detail or category',
'অফলাইন (শুধু এই ফোন)':'Offline (this phone only)','পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)':'Password (min 6 characters)','পাসওয়ার্ড ভুলে গেছেন?':'Forgot password?','পাসওয়ার্ড দেখান':'Show password','নতুন অ্যাকাউন্ট খুলুন':'Create new account','Google দিয়ে লগইন':'Sign in with Google','ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন।':'Sign in with email and password.','আপনার সব তথ্য শুধু আপনার অ্যাকাউন্টেই থাকবে।':'All your data stays in your account only.',
'নতুন মেস খুলুন, অথবা সদস্যদের দেওয়া ইনভাইট কোড দিয়ে যোগ দিন।':'Create a new mess, or join with an invite code from members.','একই মেসের সবাই একসাথে লাইভ এন্ট্রি দিতে পারবে।':'Everyone in the same mess can add live entries together.','নতুন মেস খুলুন':'Create new mess','কোড দিয়ে যোগ দিন':'Join with code','মেসের নাম (যেমন: আমাদের মেস)':'Mess name (e.g. Our Mess)','ইনভাইট কোড':'Invite code','আপনার মেস':'Your mess','মেসের নাম':'Mess name','মাস বাছুন':'Choose month','নাম এডিট':'Edit name','মেসের লোগো':'Mess logo',
'ড্যাশবোর্ড':'Dashboard','ফিক্সড বিল':'Fixed bills','অ্যাপ ইনস্টল':'Install app','আগের মাস':'Previous month','পরের মাস':'Next month','থিম':'Theme','লোগো পরিবর্তন করুন':'Change logo','ডিফল্ট লোগো':'Default logo',
'শুরু করতে প্রথমে':'To start, first','ট্যাবে সবার নাম যোগ করুন।':'tab, add everyone\'s name.','সদস্য যোগ করুন':'Add member','নতুন সদস্য যোগ করুন':'Add new member','যোগ করুন':'Add',
'মোট বাজার খরচ':'Total bazar cost','মোট বাজার':'Total bazar','মোট মিল':'Total meals','মিল রেট':'Meal rate','সদস্যরা বাজার করেছেন':'Bazar by members','মেস ফান্ড থেকে বাজার':'Bazar from mess fund','মেস ফান্ডে জমা':'Mess fund deposit','মেস ফান্ডে অবশিষ্ট':'Mess fund remaining','মেস ফান্ডে অবশিষ্ট (ওভারঅল)':'Mess fund remaining (overall)','মেস ফান্ডে ঘাটতি (ওভারঅল)':'Mess fund shortfall (overall)','মেস ফান্ডে অবশিষ্ট (বাজার)':'Mess fund remaining (bazar)','মেস ফান্ডে ঘাটতি (বাজার)':'Mess fund shortfall (bazar)','মেস ফান্ডে জমা (বাজার)':'Mess fund deposit (bazar)','মেস ফান্ড':'Mess fund','মোট ব্যয়':'Total expense','সদস্য সংখ্যা':'Member count','বাজারের খাতওয়ারি ব্যয়':'Bazar expense by category','ফিক্সড বিলের খাত':'Fixed bill categories','তথ্য নেই':'No data','কোনো তথ্য নেই':'No data',
'আজকের সারাংশ':'Today\'s summary','আজকের মোট মিল':'Today\'s total meals','আজকের বাজার':'Today\'s bazar','আজকের তারিখ':'Today\'s date','জনপ্রতি ফিক্সড বিল':'Fixed bill per person','মোট পাবেন':'Total to receive','মোট দিবেন':'Total to pay','জমা − ব্যয়':'Deposit − expense','এই মাসের সেরা':'Best of this month','সাম্প্রতিক এন্ট্রি':'Recent entries','দ্রুত যোগ করুন':'Quick add',
'এই পেজের ছবি':'This page as image','এই পেজের PDF':'This page as PDF','পুরো মাসের PDF':'Full month PDF','হিসাব কপি':'Copy summary','ফেরত':'Undo','নোটিফিকেশন':'Notifications','Drive ব্যাকআপ':'Drive backup','Drive থেকে ফেরত':'Restore from Drive','ব্যাকআপ':'Backup','রিস্টোর':'Restore',
'মাসিক হিসাব':'Monthly summary','মোট সদস্য':'Total members','সদস্যদের তালিকা':'Member list','কোনো সদস্য নেই':'No members','রুম/সিট':'Room/Seat','নতুন বাজার যোগ করুন':'Add new bazar','নতুন ফিক্সড বিল যোগ করুন':'Add new fixed bill','নতুন জমা যোগ করুন':'Add new deposit','কী কেনা হলো':'What was bought','বাজারের তালিকা':'Bazar list','এখনো কোনো বাজার নেই':'No bazar yet','খাতওয়ারি ব্যয়':'Expense by category','মুদি (চাল-ডাল-তেল)':'Grocery (rice-lentil-oil)','সবজি':'Vegetables','মাছ-মাংস-ডিম':'Fish-meat-egg','দুধ-ফল':'Milk-fruit','অন্যান্য':'Others',
'মোট ফিক্সড বিল':'Total fixed bills','জনপ্রতি গড়':'Average per person','বিলের তালিকা':'Bill list','এখনো কোনো ফিক্সড বিল নেই':'No fixed bills yet','জমাকারী':'Depositor','গড় জমা':'Average deposit','জমার তালিকা':'Deposit list','এখনো কোনো জমা নেই':'No deposits yet','সদস্যভিত্তিক জমা':'Deposits by member','প্রতিটি পরিবর্তন':'Every change',
'বাজার ও মিলের তালিকা':'Bazar & meal list','ফিক্সড বিল বাদে':'excluding fixed bills','মিল খরচ':'Meal cost','বাজার করেছেন':'Bazar done','বাজার ও মিলে কে কত দিবেন / পাবেন':'Who pays / receives how much for bazar & meals','সব মিলিয়ে মোট হিসাব':'Overall total summary','বাজার ও মিল':'Bazar & meals','সব মিলিয়ে':'Overall','দেনা-পাওনা পরিশোধের অবস্থা':'Settlement status','আদায় বাকি':'To collect','দেওয়া বাকি':'To pay','ফান্ডে জমা পড়েছে':'Deposited to fund','ফান্ড থেকে দেওয়া':'Paid from fund','ছবি হিসেবে ডাউনলোড':'Download as image','লেনদেনের খাতা':'Transaction ledger','এখনো কোনো লেনদেন লেখা হয়নি':'No transactions recorded yet','ব্যক্তিগত স্টেটমেন্ট':'Personal statement','দিনভিত্তিক সারাংশ':'Daily summary','বাজার খরচ':'Bazar cost','মিল প্রতি খরচ':'Cost per meal','খাতওয়ারি ব্যয় বিশ্লেষণ':'Expense analysis by category','সদস্যভিত্তিক ব্যয়ের অংশ':'Expense share by member','হিসাবের নিয়ম':'Calculation rules','ধনাত্মক হলে টাকা ফেরত পাবেন, ঋণাত্মক হলে মেসকে দিতে হবে।':'Positive: you get money back. Negative: you owe the mess.','ম্যানেজার':'Manager','হিসাবরক্ষক':'Accountant','সদস্য প্রতিনিধি':'Member representative','তৈরি':'Created','এই মাসে নেই':'Not this month','কেউ দিবেন না':'Nobody pays','এই টাকা যাবে যেখানে':'This money goes to','প্রতি মাসে নিজে থেকে যোগ হবে':'Added automatically every month',
'মেসের অ্যাকাউন্ট':'Mess accounts','অ্যাকাউন্ট':'Accounts','আমার প্রোফাইল':'My profile','যোগদানের অনুরোধ':'Join requests','অ্যাক্টিভিটি লগ':'Activity log','শেয়ার':'Share','লগআউট':'Log out','হিসাব শেয়ার করুন':'Share summary','এই মাসের সংক্ষিপ্ত হিসাব হোয়াটসঅ্যাপ/মেসেঞ্জারে পাঠান বা কপি করুন।':'Send or copy this month\'s short summary to WhatsApp/Messenger.','টেক্সট কপি':'Copy text','শেয়ার করুন':'Share','অ্যাপের লিংক':'App link','লিংক কপি':'Copy link','এডিট':'Edit','বাজার ভাউচার':'Bazar voucher','ছবি ডাউনলোড':'Download image','ফোনে অ্যাপ ইনস্টল':'Install app on phone','এখনই ইনস্টল করুন':'Install now','আরও অপশন':'More options','লোড হচ্ছে…':'Loading…','লোড হচ্ছে':'Loading',
'ডিসেম্বর':'December','নভেম্বর':'November','অক্টোবর':'October','সেপ্টেম্বর':'September','আগস্ট':'August','জুলাই':'July','জুন':'June','এপ্রিল':'April','মার্চ':'March','ফেব্রুয়ারি':'February','জানুয়ারি':'January',
'মিনিট আগে':'min ago','ঘণ্টা আগে':'hr ago','দিন আগে':'days ago','এইমাত্র':'Just now',
/* new menu */
'মেস ম্যানেজমেন্ট':'Mess Management','অফলাইন মোড':'Offline mode','অ্যাডমিন':'Admin','পছন্দ':'Preferences','নিরাপত্তা':'Security','আরও':'More','ভাষা':'Language','অটো':'Auto','লাইট':'Light','ডার্ক':'Dark','অ্যাপ লক (পিন / বায়োমেট্রিক)':'App lock (PIN / biometric)','অ্যাপ লক':'App lock','ডিভাইস সেশন':'Device sessions','চালু':'On','বন্ধ আছে':'Off',
'পিন':'PIN','নতুন পিন দিন':'Enter new PIN','৪ সংখ্যার পিন দিন':'Enter a 4-digit PIN','পিনটি আবার দিন':'Re-enter the PIN','নিশ্চিত করতে একই পিন দিন':'Enter the same PIN to confirm','বর্তমান পিন দিন':'Enter current PIN','পিন দিন':'Enter PIN','অ্যাপ লক করা আছে':'App is locked','পিন মেলেনি':'PINs do not match','ভুল পিন':'Wrong PIN','ভুল পিন, আবার চেষ্টা করুন':'Wrong PIN, try again','অনেক ভুল চেষ্টা। অপেক্ষা করুন':'Too many attempts. Wait','সেকেন্ড':'sec','পিন ভুলে গেছেন? লগআউট করুন':'Forgot PIN? Log out','বায়োমেট্রিক দিয়ে খুলুন':'Unlock with biometrics',
'অ্যাপ লক চালু নেই':'App lock is off','পিন দিয়ে আপনার মেস ডেটা সুরক্ষিত রাখুন। অ্যাপ খুললে বা ব্যাকগ্রাউন্ড থেকে ফিরলে পিন চাইবে।':'Protect your mess data with a PIN. It will ask when you open the app or return from the background.','পিন চালু করুন':'Turn on PIN','পিন চালু আছে':'PIN is on','এই ফোনে সংরক্ষিত — অন্য ডিভাইসে আলাদা সেট করতে হবে':'Stored on this phone — set separately on other devices','আঙুলের ছাপ / ফেস আনলক':'Fingerprint / Face unlock','এই ডিভাইসে সাপোর্ট নেই':'Not supported on this device','অটো-লক':'Auto-lock','সাথে সাথে':'Immediately','৩০ সেকেন্ড পর':'After 30 seconds','২ মিনিট পর':'After 2 minutes','৫ মিনিট পর':'After 5 minutes','পিন পরিবর্তন করুন':'Change PIN','লক বন্ধ করুন':'Turn off lock','অ্যাপ লক চালু হয়েছে ✓':'App lock turned on ✓','অ্যাপ লক বন্ধ হয়েছে':'App lock turned off','পিন বদলানো হয়েছে ✓':'PIN changed ✓','বায়োমেট্রিক চালু হয়েছে ✓':'Biometrics enabled ✓','বায়োমেট্রিক চালু করা যায়নি':'Could not enable biometrics',
'এই ডিভাইস':'This device','অন্য সব ডিভাইস থেকে লগআউট':'Log out of all other devices','যেসব ডিভাইসে আপনার অ্যাকাউন্ট লগইন আছে। অপরিচিত কিছু দেখলে লগআউট করে দিন।':'Devices signed in to your account. Log out anything you do not recognize.','কোনো ডিভাইসের তথ্য নেই':'No device info yet','সেশন তথ্য সংরক্ষণ হচ্ছে… একটু পরে আবার দেখুন।':'Saving session info… check again shortly.','মেসে লগইন করলে ডিভাইস সেশন দেখা যাবে।':'Sign in to a mess to see device sessions.','ডিভাইসটি লগআউট করা হয়েছে':'Device logged out','অন্য সব ডিভাইস লগআউট হয়েছে':'All other devices logged out','এই ডিভাইস থেকে লগআউট করা হয়েছে':'You were logged out from this device','সর্বশেষ সক্রিয়':'Last active','লগইন:':'Signed in:'
};
const KEYS=Object.keys(PH).sort((a,b)=>b.length-a.length);
const BD='০১২৩৪৫৬৭৮৯',dg=s=>s.replace(/[০-৯]/g,c=>BD.indexOf(c));
const HAS=/[ঀ-৿]/;
function tr(s){if(!HAS.test(s))return s;const t=s.trim();if(EX[t]!==undefined)return s.replace(t,EX[t]);let o=s;for(const k of KEYS)if(o.indexOf(k)>-1)o=o.split(k).join(PH[k]);return dg(o)}
/* ---------- DOM translator ---------- */
const ORIG=new WeakMap(),ATTR=['placeholder','title','aria-label'];
function txt(n){const v=n.data,r=ORIG.get(n);
 if(LANG=='en'){if(r&&v===r.en)return;if(!HAS.test(v))return;const en=tr(v);if(en!==v){ORIG.set(n,{bn:v,en});n.data=en}}
 else if(r){if(v===r.en)n.data=r.bn;ORIG.delete(n)}}
function atr(e){if(!e.getAttribute)return;for(const a of ATTR){const v=e.getAttribute(a),k='data-bn-'+a;
 if(LANG=='en'){if(v&&HAS.test(v)){const en=tr(v);if(en!==v){e.setAttribute(k,v);e.setAttribute(a,en)}}}
 else if(e.hasAttribute(k)){e.setAttribute(a,e.getAttribute(k));e.removeAttribute(k)}}}
const SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,NOSCRIPT:1};
function walk(root){if(root.nodeType==3){if(!SKIP[root.parentNode&&root.parentNode.tagName])txt(root);return}
 if(root.nodeType!=1||SKIP[root.tagName])return;atr(root);root.querySelectorAll&&root.querySelectorAll('[placeholder],[title],[aria-label],[data-bn-placeholder],[data-bn-title],[data-bn-aria-label]').forEach(atr);
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>SKIP[n.parentNode.tagName]?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});let n;while(n=w.nextNode())txt(n)}
let busy=false;const MO=new MutationObserver(ms=>{if(busy||LANG!='en')return;busy=true;try{for(const m of ms){if(m.type=='characterData')txt(m.target);else if(m.type=='attributes')atr(m.target);else m.addedNodes.forEach(walk)}}finally{busy=false;MO.takeRecords()}});
function setLang(l,quiet){LANG=l=='en'?'en':'bn';LS.set('messLang',LANG);html.lang=LANG;busy=true;try{walk(document.body)}finally{busy=false;MO.takeRecords()}
 document.title=LANG=='en'?document.title.replace(/[ঀ-৿ ]+/g,m=>tr(m)):(document.documentElement.dataset.bnTitle||document.title);fillMenu();monSync()}
document.documentElement.dataset.bnTitle=document.title;
/* ---------- Theme ---------- */
function setTheme(v){if(v){html.setAttribute('data-theme',v);LS.set('messTheme',v)}else{html.removeAttribute('data-theme');LS.del('messTheme')}fillMenu()}
/* ---------- Menu ---------- */
function seg(id,val){document.querySelectorAll('#'+id+' button').forEach(b=>b.classList.toggle('on',b.dataset.v===val))}
function fillMenu(){
 seg('segTh',html.getAttribute('data-theme')||'');seg('segLg',LANG);
 const G=gv(),sig=G.me,a=(sig&&G.acc&&G.acc[sig.uid])||{},av=$q('#mnAv');
 if(sig){const nm=a.name||sig.displayName||sig.email||'';$q('#mnNm').textContent=nm||'অ্যাকাউন্ট';$q('#mnEm').textContent=sig.email||'';
  const ph=a.ph||sig.photoURL;if(ph&&/^(https?:|data:)/.test(ph)){av.style.backgroundImage='url("'+ph.replace(/"/g,'')+'")';av.style.backgroundSize='cover';av.style.backgroundPosition='center';av.style.backgroundRepeat='no-repeat';av.textContent=''}else{av.style.backgroundImage='';av.textContent=(nm||'?').trim().charAt(0).toUpperCase()}
  const rl=G.md&&G.md.roles&&G.md.roles[sig.uid],r=$q('#mnRl');r.style.display=rl?'':'none';r.textContent=rl=='admin'?'অ্যাডমিন':'সদস্য'}
 else{$q('#mnNm').textContent='মেস ম্যানেজমেন্ট';$q('#mnEm').textContent='অফলাইন মোড';av.style.backgroundImage='';av.textContent='M';$q('#mnRl').style.display='none'}
 $q('#mnS1').style.display=sig&&G.mid?'':'none';
 const lk=$q('#mnLk'),on=pinOn();lk.textContent=on?'চালু':'বন্ধ আছে';lk.classList.toggle('on',on);
 $q('#kbDv').style.display=(sig&&G.mid)?'':'none';
 busy=true;try{walk($q('#kbm'))}finally{busy=false;MO.takeRecords()}}
const _km=window.kbMenu;window.kbMenu=function(ev){_km(ev);fillMenu()};
$q('#segTh').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setTheme(b.dataset.v)});
$q('#segLg').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setLang(b.dataset.v)});
/* ---------- App lock ---------- */
const pinOn=()=>!!LS.get('messPin');
async function hsh(p,salt){try{const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+p));return[...new Uint8Array(d)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){let h=5381;for(const c of salt+':'+p)h=((h<<5)+h+c.charCodeAt(0))|0;return'f'+h}}
async function chk(p){try{const o=JSON.parse(LS.get('messPin'));return o&&await hsh(p,o.s)===o.h}catch(e){return false}}
async function savePin(p){const s=Math.random().toString(36).slice(2)+Date.now().toString(36);LS.set('messPin',JSON.stringify({s,h:await hsh(p,s)}))}
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))),ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const bioOK=async()=>{try{return !!(window.isSecureContext&&window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())}catch(e){return false}};
async function bioReg(){try{const c=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'Mess Management'},user:{id:crypto.getRandomValues(new Uint8Array(16)),name:'mess-user',displayName:'Mess User'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000}});LS.set('messBio',b64(c.rawId));return true}catch(e){return false}}
async function bioAuth(){try{const id=LS.get('messBio');if(!id)return false;await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:ub64(id),transports:['internal']}],userVerification:'required',timeout:60000}});return true}catch(e){return false}}
/* keypad */
function mkPad(root,o){const L=4;let v='';
 root.innerHTML=(o.logo?'<img class="pd-lg" src="'+o.logo+'" alt="">':'')+'<div class="pd-t"></div><div class="pd-s"></div><div class="pd-d">'+'<i></i>'.repeat(L)+'</div><div class="pd-e"></div><div class="pd-k">'+'১২৩৪৫৬৭৮৯'.split('').map(d=>'<button type="button" data-k="'+BD.indexOf(d)+'">'+d+'</button>').join('')+'<button type="button" class="nb" data-k="bio" aria-label="বায়োমেট্রিক দিয়ে খুলুন" style="visibility:hidden">🫆</button><button type="button" data-k="0">০</button><button type="button" class="nb" data-k="del" aria-label="মুছুন">⌫</button></div>'+(o.forgot?'<button type="button" class="pd-f" data-k="forgot">পিন ভুলে গেছেন? লগআউট করুন</button>':'');
 const dots=root.querySelector('.pd-d'),ds=[...dots.children],e=root.querySelector('.pd-e');
 const ctl={title(t){root.querySelector('.pd-t').textContent=t;walk(root.querySelector('.pd-t'))},sub(t){root.querySelector('.pd-s').textContent=t;walk(root.querySelector('.pd-s'))},err(t){e.textContent=t;walk(e);dots.classList.remove('sh');void dots.offsetWidth;dots.classList.add('sh')},clear(){v='';draw()},dis(x){root.querySelectorAll('.pd-k button').forEach(b=>b.disabled=!!x)},bio(fn){const b=root.querySelector('[data-k=bio]');b.style.visibility=fn?'visible':'hidden';ctl._b=fn}};
 const draw=()=>ds.forEach((d,i)=>d.classList.toggle('f',i<v.length));
 root.onclick=async ev=>{const b=ev.target.closest('button');if(!b)return;const k=b.dataset.k;if(k==null)return;
  if(k=='del'){v=v.slice(0,-1);e.textContent='';draw();return}if(k=='bio'){ctl._b&&ctl._b();return}if(k=='forgot'){o.onForgot&&o.onForgot();return}
  if(v.length>=L)return;v+=k;e.textContent='';draw();if(v.length==L){const p=v;await new Promise(r=>setTimeout(r,120));await o.onFull(p,ctl)}};
 ctl.title(o.title||'');ctl.sub(o.sub||'');return ctl}
/* lock screen */
let LK=null,fails=0,until=0,hiddenAt=0;
const autoSec=()=>{const n=parseInt(LS.get('messAuto'));return isNaN(n)?30:n};
async function unlockOK(){fails=0;html.classList.remove('lk');LK&&LK.clear()}
function showLock(){if(!pinOn())return;html.classList.add('lk');
 const li=$q('#lgb img'),logo=li&&/^(data:|https?:)/.test(li.getAttribute('src')||'')?li.getAttribute('src'):'';
 LK=mkPad($q('#lockPad'),{logo:logo,title:'অ্যাপ লক করা আছে',sub:'পিন দিন',forgot:true,
  onForgot(){if(confirm(LANG=='en'?'Log out and remove the app lock?':'লগআউট করে অ্যাপ লক সরানো হবে। চালিয়ে যাবেন?')){LS.del('messPin');LS.del('messBio');html.classList.remove('lk');try{logout()}catch(e){}}},
  async onFull(p,c){if(Date.now()<until){c.err('অনেক ভুল চেষ্টা। অপেক্ষা করুন '+Math.ceil((until-Date.now())/1000)+' সেকেন্ড');c.clear();return}
   if(await chk(p))return unlockOK();fails++;if(fails>=5){until=Date.now()+30000;fails=0}c.err('ভুল পিন, আবার চেষ্টা করুন');c.clear()}});
 if(LS.get('messBio')){const go=async()=>{if(await bioAuth())unlockOK()};LK.bio(go);setTimeout(go,350)}
 busy=true;try{walk($q('#lock'))}finally{busy=false;MO.takeRecords()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){hiddenAt=Date.now()}else if(pinOn()&&!html.classList.contains('lk')&&hiddenAt&&Date.now()-hiddenAt>=autoSec()*1000)showLock()});
/* pin prompt modal (promise) */
let PN=null,pnRes=null;
function askPin(title,sub){return new Promise(res=>{pnRes=res;openModal('pnModal');PN=mkPad($q('#pnPad'),{title,sub,onFull:async p=>{const r=pnRes;pnRes=null;closeModal('pnModal');r&&r(p)}});walk($q('#pnModal'))})}
window.pnCancel=function(){closeModal('pnModal');const r=pnRes;pnRes=null;r&&r(null)};
async function verifyCur(){const p=await askPin('বর্তমান পিন দিন','');if(!p)return false;if(await chk(p))return true;say('ভুল পিন');return false}
/* lock settings modal */
async function renderLk(){const b=$q('#lkBody'),on=pinOn(),bio=!!LS.get('messBio'),sup=await bioOK();
 if(!on){b.innerHTML='<div class="lkb"><div class="big">🔒</div><b>অ্যাপ লক চালু নেই</b><small class="hint" style="margin:0">পিন দিয়ে আপনার মেস ডেটা সুরক্ষিত রাখুন। অ্যাপ খুললে বা ব্যাকগ্রাউন্ড থেকে ফিরলে পিন চাইবে।</small></div><div class="mdb"><button class="pr" onclick="lkSet()">পিন চালু করুন</button></div>'}
 else{const sec=autoSec();b.innerHTML='<div class="lkb"><div class="big">🔐</div><b>পিন চালু আছে</b><small class="hint" style="margin:0">এই ফোনে সংরক্ষিত — অন্য ডিভাইসে আলাদা সেট করতে হবে</small></div>'
  +'<div class="lkr"><span style="font-size:22px">🫆</span><div class="tx"><b>আঙুলের ছাপ / ফেস আনলক</b><small>'+(sup?'':'এই ডিভাইসে সাপোর্ট নেই')+'</small></div><button class="sw'+(bio?' on':'')+'" onclick="lkBio()" '+(sup?'':'disabled style="opacity:.4"')+' aria-label="বায়োমেট্রিক"></button></div>'
  +'<div class="lkr"><span style="font-size:22px">⏱️</span><div class="tx"><b>অটো-লক</b></div><select onchange="lkAuto(this.value)">'+[[0,'সাথে সাথে'],[30,'৩০ সেকেন্ড পর'],[120,'২ মিনিট পর'],[300,'৫ মিনিট পর']].map(x=>'<option value="'+x[0]+'"'+(sec==x[0]?' selected':'')+'>'+x[1]+'</option>').join('')+'</select></div>'
  +'<div class="mdb"><button onclick="lkChange()">পিন পরিবর্তন করুন</button><button onclick="lkOff()" style="color:var(--dn,#ef4444)">লক বন্ধ করুন</button></div>'}
 walk(b);fillMenu()}
window.openLock=function(){openModal('lkModal');renderLk()};
window.lkSet=async function(){const a=await askPin('নতুন পিন দিন','৪ সংখ্যার পিন দিন');if(!a)return;const c=await askPin('পিনটি আবার দিন','নিশ্চিত করতে একই পিন দিন');if(!c)return;if(a!==c){say('পিন মেলেনি');return}await savePin(a);say('অ্যাপ লক চালু হয়েছে ✓');renderLk()};
window.lkChange=async function(){if(!await verifyCur())return;const a=await askPin('নতুন পিন দিন','৪ সংখ্যার পিন দিন');if(!a)return;const c=await askPin('পিনটি আবার দিন','নিশ্চিত করতে একই পিন দিন');if(!c)return;if(a!==c){say('পিন মেলেনি');return}await savePin(a);say('পিন বদলানো হয়েছে ✓')};
window.lkOff=async function(){if(!await verifyCur())return;LS.del('messPin');LS.del('messBio');say('অ্যাপ লক বন্ধ হয়েছে');renderLk()};
window.lkBio=async function(){if(LS.get('messBio')){LS.del('messBio');renderLk();return}if(await bioReg()){say('বায়োমেট্রিক চালু হয়েছে ✓')}else say('বায়োমেট্রিক চালু করা যায়নি');renderLk()};
window.lkAuto=v=>LS.set('messAuto',v);
/* ---------- Device sessions ---------- */
const DID=(()=>{let d=LS.get('messDid');if(!d||!/^[a-z0-9]{8,32}$/.test(d)){d=(Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2)+Date.now().toString(36)).replace(/[^a-z0-9]/g,'').slice(0,20);LS.set('messDid',d)}return d})();
function devInfo(){const u=navigator.userAgent||'';let os='ডেস্কটপ',ic='💻';
 if(/Android/i.test(u)){os='Android';ic='📱'}else if(/iPhone|iPod/i.test(u)){os='iPhone';ic='📱'}else if(/iPad/i.test(u)){os='iPad';ic='📱'}else if(/Windows/i.test(u))os='Windows';else if(/Mac OS/i.test(u))os='Mac';else if(/Linux/i.test(u))os='Linux';
 let br='Browser';if(/Edg\//.test(u))br='Edge';else if(/OPR\/|Opera/.test(u))br='Opera';else if(/SamsungBrowser/.test(u))br='Samsung';else if(/Firefox|FxiOS/.test(u))br='Firefox';else if(/Chrome|CriOS/.test(u))br='Chrome';else if(/Safari/.test(u))br='Safari';
 const pwa=matchMedia('(display-mode: standalone)').matches||navigator.standalone;return{n:br+' · '+os+(pwa?' (অ্যাপ)':''),i:ic}}
let sesOK=false,lastReg=0,regBusy=false;
async function tick(){try{const G=gv();if(!G.fs||!G.mid||!G.me||!G.acc)return;const ME_=G.me,a=G.acc[ME_.uid];if(!a)return;const s=(a.ses||{})[DID];
 if(s&&s.rv){say('এই ডিভাইস থেকে লগআউট করা হয়েছে');try{logout()}catch(e){}return}
 if(regBusy)return;const now=Date.now();if(s&&now-(s.l||0)<300000){sesOK=true;return}if(now-lastReg<60000)return;
 regBusy=true;lastReg=now;const d=devInfo();await accRef(ME_.uid).update({['ses.'+DID]:{n:d.n,i:d.i,c:s&&s.c||now,l:now}});sesOK=true}catch(e){}finally{regBusy=false}}
setInterval(tick,15000);setTimeout(tick,4000);
const ago=t=>{const m=Math.max(0,Math.round((Date.now()-t)/60000));if(m<1)return'এইমাত্র';if(m<60)return m.toLocaleString('bn-BD')+' মিনিট আগে';const h=Math.round(m/60);if(h<24)return h.toLocaleString('bn-BD')+' ঘণ্টা আগে';return Math.round(h/24).toLocaleString('bn-BD')+' দিন আগে'};
function renderDev(){const b=$q('#dvBody');const G=gv();if(!(G.me&&G.mid&&G.acc&&G.acc[G.me.uid])){b.innerHTML='<p class="hint" style="margin:0">মেসে লগইন করলে ডিভাইস সেশন দেখা যাবে।</p>';walk(b);return}
 const ses=G.acc[G.me.uid].ses||{},list=Object.entries(ses).filter(([k,v])=>v&&!v.rv).sort((a,b)=>(a[0]==DID?-1:b[0]==DID?1:(b[1].l||0)-(a[1].l||0)));
 const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 let h='<p class="hint" style="margin:0">যেসব ডিভাইসে আপনার অ্যাকাউন্ট লগইন আছে। অপরিচিত কিছু দেখলে লগআউট করে দিন।</p>';
 if(!list.length)h+='<p class="hint" style="margin:0">সেশন তথ্য সংরক্ষণ হচ্ছে… একটু পরে আবার দেখুন।</p>';
 h+=list.map(([k,v])=>'<div class="dvi'+(k==DID?' me':'')+'"><span class="ic">'+esc(v.i||'📱')+'</span><div class="tx"><b>'+esc(v.n)+(k==DID?'<span class="bd">এই ডিভাইস</span>':'')+'</b><small>'+(k==DID?'এখন সক্রিয়':'সর্বশেষ সক্রিয়: '+ago(v.l||0))+'</small></div>'+(k==DID?'':'<button onclick="dvOut(\''+esc(k)+'\')">লগআউট</button>')+'</div>').join('');
 if(list.some(x=>x[0]!=DID))h+='<div class="mdb"><button onclick="dvOutAll()" style="color:var(--dn,#ef4444)">অন্য সব ডিভাইস থেকে লগআউট</button></div>';
 b.innerHTML=h;walk(b)}
window.openDev=function(){openModal('dvModal');tick();renderDev()};
window.dvOut=async function(id){try{await accRef(ME.uid).update({['ses.'+id+'.rv']:true});say('ডিভাইসটি লগআউট করা হয়েছে')}catch(e){say('লগআউট করা যায়নি')}setTimeout(renderDev,400)};
window.dvOutAll=async function(){try{const u={};Object.keys(ACC[ME.uid].ses||{}).forEach(k=>{if(k!=DID)u['ses.'+k+'.rv']=true});await accRef(ME.uid).update(u);say('অন্য সব ডিভাইস লগআউট হয়েছে')}catch(e){say('লগআউট করা যায়নি')}setTimeout(renderDev,400)};
setInterval(()=>{const m=$q('#dvModal');if(m&&m.classList.contains('on'))renderDev()},5000);
/* ---------- init ---------- */
MO.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
html.lang=LANG;fillMenu();if(LANG=='en')setLang('en');monSync();
if(pinOn())showLock();
})();
