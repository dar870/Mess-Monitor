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
function put(k,id,o,mg){
 const had=!!S.c[k][id];
 S.c[k][id]=mg?{...(S.c[k][id]||{}),...o}:o;MUT++;
 if(LOGK[k]&&!NOLOG&&(k!='cfg'||id=='fixed'))logAct(had?'edit':'add',k,k=='cfg'?'ফিক্সড বিলের তালিকা':logTxt(k,S.c[k][id]));
 if(k!='members'&&k!='cfg')markM(S.month);
 if(FBM)autoDrive();
 const _q=NOLOG;if(DB)(mg?DB.collection(path(k)).doc(id).set(o,{merge:true}):DB.collection(path(k)).doc(id).set(o)).catch(()=>{if(!_q)toast('সেভ হয়নি: এডিট অনুমতি নেই')});
 else{LS[path(k)]=S.c[k];saveLS()}}
function rm(k,id){
 const old=S.c[k][id];delete S.c[k][id];MUT++;
 if(LOGK[k]&&old&&k!='cfg')logAct('del',k,logTxt(k,old));
 if(FBM)autoDrive();
 if(DB)DB.collection(path(k)).doc(id).delete().catch(()=>toast('মোছা যায়নি: এডিট অনুমতি নেই'));
 else{LS[path(k)]=S.c[k];saveLS()}}
const MESSLOGO='img/mess-logo.jpg';const DEFLOGO=(document.querySelector('.hero .lg img')||{}).src||'';document.querySelectorAll('img[data-dl]').forEach(i=>{i.src=DEFLOGO});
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
