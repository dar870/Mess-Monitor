function go(k){const sw=k!==cur;eid=null;cur=k;$('#view').className=k=='dash'||k=='meals'?'sc nb':'sc';flt='';const q=$('#q');q.value='';q.style.display=['members','bazar','costs','dep'].includes(k)?'':'none';$('#tabs').innerHTML=P.map(([x,t])=>`<button class="${x==k?'on':''}" onclick="go('${x}')"><i>${IC[x]}</i><span>${t}</span></button>`).join('');$('#form').innerHTML=form(k);FSIG=fsig(k);syncAdm();setView(R(k,true),true,sw);fixSc()}
function add(k){
 if(k=='members'&&!isAdm())return toast(ADM_MSG);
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
 if(k=='members')return memOff(id);
  if(k=='costs'&&/^fx_/.test(id)&&!S.c.costs[id])return vWait();
 if(k=='costs'){const x=S.c.costs[id];if(x&&x.fx&&FXB()[x.fx])return fxOff(id,x)}
 const dk=k+'_'+id;if(!(b.dataset.s||(DEL_P.key===dk&&Date.now()<DEL_P.until))){b.dataset.s=1;b.textContent='?';DEL_P={key:dk,until:Date.now()+2500};setTimeout(()=>{b.dataset.s='';b.textContent='✕';if(DEL_P.key===dk&&Date.now()>=DEL_P.until){DEL_P={};refresh()}},2550);return}DEL_P={};
 if(!S.c[k][id])return;pushUD({k,id,m:S.month,o:S.c[k][id],x:PFX});rm(k,id);go(cur);toast('মুছে গেছে — "↶ ফেরত" চাপলে ফিরবে')}
function setM(d,id,v){pend[d+'_'+id]=Math.max(0,n(v));upd(d)}
function saveM(){const ks=Object.keys(pend);if(!ks.length)return toast('কোনো পরিবর্তন নেই');ks.forEach(k=>{if(pend[k]>0)put('meals',k,{v:pend[k]});else if(S.c.meals[k])rm('meals',k)});logAct('edit','meals','মিলের তালিকা ('+f(ks.length)+'টি ঘর)');pend={};go(cur);toast('মিল সংরক্ষিত ✓');setTimeout(notifyNeg,1200)}
function cancelM(){if(!Object.keys(pend).length)return toast('বাতিল করার মতো পরিবর্তন নেই');pend={};go(cur);toast('পরিবর্তন বাতিল হয়েছে')}
function upd(d){const C=calc();let s=0;C.M.forEach(m=>s+=mv(d,m.id));const e=$('#rt'+d);if(e)e.textContent=f(s);
 C.rows.forEach(r=>{const c=$('#ct'+r.m.id);if(c)c.textContent=f(r.ml)});const g=$('#gt');if(g)g.textContent=f(C.tm)}
function fill(d){L('members').forEach(m=>pend[d+'_'+m.id]=1);go(cur)}

function shM(d){const[y,m]=S.month.split('-').map(Number),v=new Date(Date.UTC(y,m-1+d,1)).toISOString().slice(0,7);$('#mon').value=v;chM(v)}
function jm(){const v=today().slice(0,7);$('#mon').value=v;chM(v)}
function tth(){const h=document.documentElement,d=h.getAttribute('data-theme')?h.getAttribute('data-theme')=='dark':matchMedia('(prefers-color-scheme:dark)').matches,x=d?'light':'dark';h.setAttribute('data-theme',x);try{localStorage.setItem('messTheme',x)}catch(e){}}
try{const t=localStorage.getItem('messTheme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}
function copySum(){const C=calc();if(!C.M.length)return toast('আগে সদস্য যোগ করুন');
 const t=`🍽️ ${mess()} — ${mN()}\nমোট বাজার: ${tk(C.tb)} | মেস ফান্ডে জমা: ${tk(C.td)} | মোট মিল: ${f(C.tm)} | মিল রেট: ${tk(C.rate)}\n\n`+C.rows.map(r=>`${r.m.name}: ${r.bal>=0?'পাবেন ':'দিবেন '}${tk(Math.abs(r.bal))}`).join('\n');
 const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();toast(ok?'কপি হয়েছে ✓':'কপি করা যায়নি')};
 try{navigator.clipboard.writeText(t).then(()=>toast('কপি হয়েছে ✓'),fb)}catch(e){fb()}}
