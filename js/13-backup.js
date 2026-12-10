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
