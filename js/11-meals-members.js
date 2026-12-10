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
 return`<div class="rp"><div class="lh"><div><h2><img class="lgo" src="${logo()}" alt=""> ${esc(mess())}</h2><span>${esc(r.m.name)} · ${mN()}</span></div><span class="pg">ব্যক্তিগত হিসাব</span></div><div class="meta"><span>সদস্য<b>${esc(r.m.name)}</b></span><span>সময়কাল<b>${mN()}</b></span><span>তৈরির তারিখ<b>${ds(today())}</b></span></div><div class="st"><div>মিল<b>${f(r.ml)}</b></div><div>মিল খরচ<b>${tk(r.mc)}</b></div><div>ফিক্সড বিল<b>${tk(r.share)}</b></div><div>জমা<b>${tk(r.dp)}</b></div><div>ফলাফল<b class="${r.bal>=0?'pos':'neg'}">${r.bal>=0?'পাবেন ':'দিবেন '}${tk(Math.abs(r.bal))}</b></div><div>এখনো বাকি${remT(r.rem)}</div></div><h3>দেনা-পাওনার লেনদেন</h3>${tbl(['তারিখ','কে দিলেন','কাকে দিলেন','টাকা'],C.Py.filter(x=>x.from==id||x.to==id).map(x=>[ds(x.d),esc(who(x.from)),esc(who(x.to)),f(x.amt)]))}<h3>মিল</h3>${tbl(['তারিখ','মিল','খরচ'],ml,['মোট',f(r.ml),tk(r.mc)])}<h3>জমা</h3>${tbl(['তারিখ','টাকা'],C.Dp.filter(x=>x.m==id).map(x=>[ds(x.d),f(x.amt)]),['মোট',f(r.dp)])}<h3>বাজার</h3>${tbl(['তারিখ','বিবরণ','টাকা'],C.Bz.filter(x=>x.m==id).map(x=>[ds(x.d),esc(x.item),f(x.amt)]),['','মোট',f(r.bz)])}</div>`}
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
function allD(v){L('members').forEach(m=>{const k=dd()+'_'+m.id;if(v>0)put('meals',k,{v});else if(S.c.meals[k])rm('meals',k)});rv()}
function copyPrev(){const d=dd();if(d<2)return toast('আগের দিন নেই');L('members').forEach(m=>{const v=mv(d-1,m.id),k=d+'_'+m.id;if(v>0)put('meals',k,{v});else if(S.c.meals[k])rm('meals',k)});rv();toast('আগের দিনের মতো বসেছে ✓')}
function mvDay(x){const d=Math.min(dim(),Math.max(1,dd()+x));sel=S.month+'-'+String(d).padStart(2,'0');rv()}
function pickDay(v){if(v&&v.slice(0,7)==S.month){sel=v;rv()}}
let hideN=false,mOpen=true,mmOpen=false,bmOpen=false,fnOpen=false;
function monthT(C){const rows=[];for(let d=1;d<=C.D;d++){const dk=S.month+'-'+String(d).padStart(2,'0');let t=0;
 const cs=C.M.map(m=>{const v=mv(d,m.id);t+=v;return`<td><input type="number" step="0.5" min="0" inputmode="decimal" value="${v||''}" placeholder="·" onchange="setD('${m.id}',this.value,${d})"></td>`}).join('');
 rows.push(`<tr class="${d==dd()?'sel':''}"><td onclick="pickDay('${dk}')" style="cursor:pointer;font-weight:600">${f(d)}</td>${cs}<td><b>${f(t)}</b></td><td style="white-space:nowrap"><button class="x" onclick="fillDay(${d},1)">+১</button> <button class="x" onclick="fillDay(${d},2)">+২</button> <button class="x" onclick="fillDay(${d},0.5)">+০.৫</button> <button class="x" onclick="clrDay(${d},this)">🗑</button></td></tr>`)}
 return`<div class="rp" style="min-width:0;padding:8px 0;overflow-x:auto"><table><thead><tr><th>তারিখ</th>${C.M.map((m,i)=>`<th>${hideN?f(i+1):esc(m.name)}</th>`).join('')}<th>মোট</th><th></th></tr></thead><tbody>${rows.join('')}</tbody><tfoot><tr><td>মোট</td>${C.rows.map(r=>`<td>${f(r.ml)}</td>`).join('')}<td>${f(C.tm)}</td><td></td></tr></tfoot></table><div class="hint">+১ / +২ / +০.৫ = ওই দিন সবার একই মিল বসান · 🗑 = ওই দিনের সব মিল মুছুন (দুবার চাপুন)</div></div>`}
function fillDay(d,v){L('members').forEach(m=>put('meals',d+'_'+m.id,{v}));rv();toast(f(d)+' তারিখে সবার '+f(v)+' মিল বসেছে ✓')}
function clrDay(d,b){if(!b.dataset.s){b.dataset.s=1;b.textContent='নিশ্চিত?';setTimeout(()=>{b.dataset.s='';b.textContent='🗑'},2500);return}
 L('members').forEach(m=>{const k=d+'_'+m.id;if(S.c.meals[k])rm('meals',k)});rv();toast(f(d)+' তারিখের মিল মুছে গেছে')}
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
