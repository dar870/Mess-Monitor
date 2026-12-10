/* ===== সদস্য প্রোফাইল (নামে ক্লিক) ===== */
function memV(id){
 const C=calc(),i=C.M.findIndex(x=>x.id==id),m=C.M[i],r=C.rows.find(x=>x.m.id==id);if(!m||!r)return;
 const col=AVC[i%AVC.length],
 dr=(ic,l,v)=>`<div class="mpv-r"><i>${ic}</i><span>${l}</span><b>${v}</b></div>`,
 det=[m.ph?dr('📞','ফোন',`<a href="tel:${esc(m.ph)}">${esc(m.ph)}</a>`):'',m.room?dr('🛏️','রুম / সিট',esc(m.room)):'',m.note?dr('📝','মন্তব্য',esc(m.note)):''].filter(Boolean).join('');
 $('#memVBody').innerHTML=`<div class="mpv-h" style="--a:${col}"><div class="mpv-av" style="background:${col}">${f(i+1)}</div><div class="mpv-n">${esc(m.name)}</div><small>সদস্য নং ${f(i+1)}</small></div>
 ${det?`<div class="mpv-d">${det}</div>`:''}
 <div class="mpv-t">${mN()} মাসের হিসাব</div>
 <div class="mpv-g"><div><small>মিল</small><b>${f(r.ml)}</b></div><div><small>মিল খরচ</small><b>${tk(r.mc)}</b></div><div><small>মেস ফান্ডে জমা</small><b>${tk(r.dp)}</b></div><div class="${r.bal>=0?'pos':'neg'}"><small>${r.bal>=0?'পাবেন':'দিবেন'}</small><b>${tk(Math.abs(r.bal))}</b></div></div>
 <div class="mpv-a"><button onclick="closeModal('memVModal');dlPdf(['m:${m.id}'])">📄 PDF</button>${isAdm()?`<button onclick="closeModal('memVModal');editE('members','${m.id}')">✎ এডিট</button>`:''}</div>`;
 openModal('memVModal')}
/* ===== বাজার ভাউচার ===== */
let BV=null;
const fbl=C=>C.fb>=0?'মেস ফান্ডে অবশিষ্ট':'মেস ফান্ডে ঘাটতি (বেশি খরচ)',fbv=C=>tk(Math.abs(C.fb));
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
    tag=r.rem?`<small>${r.rem<0?'দিবেন':'পাবেন'}</small><b>${tk(Math.abs(r.rem))}</b>`:'<i>✓</i>পরিশোধ',
    ft=(r.gv||r.got||r.rem)?`<div class="pc-s"><span>দিয়েছেন<b>${tk(r.gv)}</b></span><span>নিয়েছেন<b>${tk(r.got)}</b></span></div>`:'<div class="pc-z">হিসাবে কোনো দেনা-পাওনা নেই</div>';
    return `<div class="pc" style="border-color:rgba(${g},.30);background:linear-gradient(160deg,rgba(${g},.08),#fff 62%)"><div class="pc-n"><i style="background:${h}"></i>${esc(r.m.name)}</div><div class="pc-t${r.rem?'':' pc-ok'}" style="color:${h}">${tag}</div>${ft}</div>`};
  box.innerHTML=`<div class="pi">
<div class="pi-h"><div><h2>${esc(mess())}</h2><small>${mN()}</small></div><span class="pi-pg">দেনা-পাওনার হিসাব</span></div>
<div class="pi-s"><div><small>আদায় বাকি</small><b style="color:#a9475a">${tk(due)}</b></div><div><small>দেওয়া বাকি</small><b style="color:#3b6ea5">${tk(get)}</b></div></div>
<div class="pi-fs"><span>ফান্ডে জমা পড়েছে <b>${tk(inF)}</b></span><span>ফান্ড থেকে দেওয়া <b>${tk(outF)}</b></span></div>
<div class="pi-sec">সদস্যভিত্তিক অবস্থা<span>মোট ${f(R_.length)} জন</span></div>
<div class="pi-g">${R_.map(card).join('')}</div>
<div class="pi-ft"><span>Mess Monitor · স্বয়ংক্রিয়ভাবে তৈরি হিসাব</span><span>${esc(mess())} · তৈরি: ${ds(today())}</span></div></div>`;
  const el=box.querySelector('.pi');let SC=3;const h0=el.scrollHeight||1000;while(SC>1.5&&794*SC*h0*SC>12e6)SC-=.25;
  await libs();const c=await html2canvas(el,{scale:SC,backgroundColor:'#fff',onclone:d=>{d.documentElement.setAttribute('data-theme','light');d.getElementById('cap').style.cssText='position:absolute;left:0;top:0;width:794px'}});
  const b=await new Promise(r=>c.toBlob(r,'image/png'));await sv(`mess-${S.month}-dena-paona.png`,b);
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
function shareText(){const C=calc(),t=C.tb+C.bt;return `🍽️ *${mess()}*\n📅 ${mN()}\n━━━━━━━━━━\n🛒 মোট বাজার: ${tk(C.tb)}\n👥 সদস্যরা বাজার করেছেন: ${tk(C.mb)}\n🏦 মেস ফান্ড থেকে বাজার: ${tk(C.tb-C.mb)}\n⚖️ ${fbl(C)}: ${fbv(C)}\n💰 মেস ফান্ডে জমা: ${tk(C.td)}\n🍽️ মোট মিল: ${f(C.tm)}\n📊 *মিল রেট: ${tk(C.rate)}*\n💡 ফিক্সড বিল: ${tk(C.bt)}\n🧾 মোট ব্যয়: ${tk(t)}\n━━━━━━━━━━\n📋 *সদস্যদের হিসাব:*\n`+(C.rows.map((r,i)=>`${f(i+1)}. *${r.m.name}*: মিল ${f(r.ml)} | খরচ ${tk(r.tot)} | জমা ${tk(r.dp)} ➔ ${r.bal>=0?'✅ পাবেন ':'❗ দিবেন '}${tk(Math.abs(r.bal))}${r.gv||r.got?' (এখনো বাকি: '+(r.rem<0?'দিবেন '+tk(-r.rem):r.rem>0?'পাবেন '+tk(r.rem):'নেই')+')':''}`).join('\n')||'কোনো সদস্য নেই')}
function copyT(t,m){const fb=()=>{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();toast(ok?m:'কপি করা যায়নি')};try{navigator.clipboard.writeText(t).then(()=>toast(m),fb)}catch(e){fb()}}
function shareCopy(){copyT($('#shTxt').value,'টেক্সট কপি হয়েছে ✓')}
function shareCopyLink(){copyT($('#shLink').value,'লিংক কপি হয়েছে ✓')}
async function shareNative(){const t=$('#shTxt').value,u=location.href.split('#')[0];
 if(navigator.share){try{await navigator.share({title:mess()+' — '+mN(),text:t,url:/^https?:/.test(u)?u:undefined})}catch(e){}}else copyT(t+(/^https?:/.test(u)?'\n\n'+u:''),'হিসাব কপি হয়েছে ✓')}
