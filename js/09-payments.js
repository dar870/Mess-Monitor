const WAY=['নগদ','বিকাশ','নগদ (Nagad)','রকেট','ব্যাংক'];
let PF={},pEid=null;
function payReset(){PF={};pEid=null}
const who=id=>id?nm(id):'ম্যানেজার / মেস ফান্ড';
const remT=v=>v<0?`<b class="neg">দিবেন ${f(-v)}</b>`:v>0?`<b class="pos">পাবেন ${f(v)}</b>`:'<b class="pos">পরিশোধ ✓</b>';
function payUI(C,ed){
 const R_=C.rows,s=(a,fn)=>a.reduce((t,x)=>t+fn(x),0),
 inF=sum(C.Py.filter(x=>!x.to)),outF=sum(C.Py.filter(x=>!x.from)),
 st=`<h3>দেনা-পাওনা পরিশোধের অবস্থা</h3><div class="st"><div>ফান্ডে জমা পড়েছে<b>${tk(inF)}</b></div><div>ফান্ড থেকে দেওয়া হয়েছে<b>${tk(outF)}</b></div><div>ফান্ডে নিট (পড়েছে − দেওয়া)<b class="${inF-outF<0?'neg':'pos'}">${tk(inF-outF)}</b></div><div>এখনো আদায় বাকি<b class="neg">${tk(s(R_,r=>Math.max(0,-r.rem)))}</b></div><div>এখনো দেওয়া বাকি<b class="pos">${tk(s(R_,r=>Math.max(0,r.rem)))}</b></div></div>`+
 tbl(['নাম','হিসাবের ফলাফল','দিয়েছেন','পেয়েছেন','এখনো বাকি',...(ed?['']:[])],R_.map(r=>[esc(r.m.name),`${r.bal>=0?'পাবেন':'দিবেন'} ${f(Math.abs(r.bal))}`,f(r.gv),f(r.got),remT(r.rem),...(ed?[r.rem?`<button class="x" onclick="payFill('${r.m.id}')">লেনদেন লিখুন</button>`:'']:[])]),['মোট','',f(s(R_,r=>r.gv)),f(s(R_,r=>r.got)),'',...(ed?['']:[])]),
 opt=v=>`<option value="">ম্যানেজার / মেস ফান্ড</option>`+C.M.map(m=>`<option value="${m.id}"${m.id==v?' selected':''}>${esc(m.name)}</option>`).join(''),
 inp=(k,attr,dv)=>`<input id="p_${k}" ${attr} value="${esc(PF[k]!=null?PF[k]:dv)}" oninput="PF.${k}=this.value">`,
 sl=(k,label,body)=>`<label>${label}<select id="p_${k}" onchange="PF.${k}=this.value" style="width:100%">${body}</select></label>`,
 fm=ed&&C.M.length?`<div class="fm" id="payForm">${sl('from','কে দিলেন',opt(PF.from))}${sl('to','কাকে দিলেন',opt(PF.to))}<label>টাকা${inp('amt','type="number" min="0" step="0.01" inputmode="decimal" style="width:100%"','')}</label><label>তারিখ${inp('d','type="date" style="width:100%"',today())}</label>${sl('way','মাধ্যম',WAY.map(w=>`<option${w==PF.way?' selected':''}>${w}</option>`).join(''))}<label>মন্তব্য / TrxID${inp('note','style="width:100%"','')}</label><button class="pr" onclick="payAdd()">${pEid?'আপডেট করুন':'লেনদেন যোগ করুন'}</button>${pEid?'<button onclick="payReset();go(cur)">বাতিল</button>':''}</div>`:'',
 led=`<h3>লেনদেনের খাতা</h3>`+(C.Py.length?tbl(['#','তারিখ','কে দিলেন','কাকে দিলেন','টাকা','মাধ্যম','মন্তব্য'],C.Py.map((x,i)=>[f(i+1),ds(x.d),esc(who(x.from)),esc(who(x.to)),f(x.amt),esc(x.way),esc(x.note),...(ed?[`<button class="x" onclick="payEdit('${x.id}')">✎</button> <button class="x" onclick="del('pay','${x.id}',this)">✕</button>`]:[])]),['','','','মোট',f(sum(C.Py)),'',''],ed):'<div class="nt">এখনো কোনো লেনদেন লেখা হয়নি।</div>');
 if(ed)return payScreen(C,inF,outF);
 return st+fm+led+(ed?'<div class="nt">হিসাব মেটানোর টাকা শুধু এখানে লিখুন, “জমা” ট্যাবে আবার লিখবেন না। যে মাসের হিসাব মেটাচ্ছেন, উপরে সেই মাস বেছে নিয়ে লিখুন (টাকা পরের মাসে দিলেও)।</div>':'')}
function payScreen(C,inF,outF){
 const R_=C.rows,due=R_.reduce((t,r)=>t+Math.max(0,-r.rem),0),get=R_.reduce((t,r)=>t+Math.max(0,r.rem),0),
 ini=s=>esc([...String(s)][0]||'•'),
 mem=R_.map((r,i)=>{const c=r.rem<0?'due':r.rem>0?'get':'ok';return `<div class="py-m ${c}" onclick="payTog(this,event)"><span class="py-cv" aria-hidden="true">⋯</span><button class="py-ed" onclick="payMem('${r.m.id}')" aria-label="এডিট">✎</button><div class="py-h"><div class="py-n"><b>${esc(r.m.name)}</b>${Math.abs(r.bal)<1?'':'<small>হিসাবে '+(r.bal>0?'পাবেন ':'দিবেন ')+tk(Math.abs(r.bal))+'</small>'}</div>${r.rem?`<span class="py-tag"><small>${r.rem<0?'দিবেন':'পাবেন'}</small><b>${tk(Math.abs(r.rem))}</b></span>`:'<span class="py-tag"><i>✓</i>পরিশোধ</span>'}</div>${r.gv||r.got||r.rem?`<div class="py-f"><span>দিয়েছেন <b>${tk(r.gv)}</b></span><span>নিয়েছেন <b>${tk(r.got)}</b></span>${r.rem?`<button onclick="payFill('${r.m.id}')">${r.rem<0?'টাকা নিলাম':'টাকা দিলাম'}</button>`:''}</div>`:''}</div>`}).join('')||'<div class="nt">কোনো সদস্য নেই</div>';
 const from=PF.from!=null?PF.from:(C.M[0]||{}).id,to=PF.to||'',way=PF.way||WAY[0],
 opt=v=>`<option value="">ম্যানেজার / ফান্ড</option>`+C.M.map(m=>`<option value="${m.id}"${m.id==v?' selected':''}>${esc(m.name)}</option>`).join(''),
 val=(k,d)=>esc(PF[k]!=null?PF[k]:d),
 fm=C.M.length?`<div class="py-form" id="payForm"><div class="py-title">${pEid?'✎ লেনদেন সম্পাদনা':'💸 নতুন লেনদেন'}</div>
 <div class="py-ft"><label>কে দিলেন<select id="p_from" onchange="PF.from=this.value">${opt(from)}</select></label><button type="button" class="py-sw" onclick="paySwap()" aria-label="অদলবদল">⇅</button><label>কাকে দিলেন<select id="p_to" onchange="PF.to=this.value">${opt(to)}</select></label></div>
 <label class="py-amt">টাকার পরিমাণ<span><i>৳</i><input id="p_amt" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0" value="${val('amt','')}" oninput="PF.amt=this.value"></span></label>
 <div class="py-lb">মাধ্যম</div><input id="p_way" type="hidden" value="${esc(way)}"><div class="py-ch">${WAY.map(w=>`<button type="button" class="${w==way?'on':''}" aria-pressed="${w==way}" onclick="payWay(this)">${w}</button>`).join('')}</div>
 <div class="py-2"><label>তারিখ<input id="p_d" type="date" value="${val('d',today())}" oninput="PF.d=this.value"></label><label>মন্তব্য / TrxID<input id="p_note" placeholder="ঐচ্ছিক" value="${val('note','')}" oninput="PF.note=this.value"></label></div>
 <button class="py-go" onclick="payAdd()">${pEid?'✓ আপডেট করুন':'＋ লেনদেন যোগ করুন'}</button>${pEid?'<button class="py-no" onclick="payReset();go(cur)">বাতিল</button>':''}</div>`:'',
 led=C.Py.slice().reverse().map(x=>`<div class="py-l"><div class="py-n"><b>${esc(who(x.from))} <em>→</em> ${esc(who(x.to))}</b><small>${ds(x.d)} · ${esc(x.way)}${x.note?' · '+esc(x.note):''}</small></div><div class="py-r"><b>${tk(x.amt)}</b><span><button class="x" aria-label="সম্পাদনা" onclick="payEdit('${x.id}')">✎</button> <button class="x" aria-label="মুছুন" onclick="del('pay','${x.id}',this)">✕</button></span></div></div>`).join('')||'<div class="py-empty">🧾<br>এখনো কোনো লেনদেন লেখা হয়নি</div>';
 return `<h3>দেনা-পাওনা পরিশোধের অবস্থা</h3><div class="py"><div class="py-top"><div><small>আদায় বাকি</small><b>${tk(due)}</b></div><div><small>দেওয়া বাকি</small><b>${tk(get)}</b></div><p><span>ফান্ডে জমা পড়েছে <b>${tk(inF)}</b></span><span>ফান্ড থেকে দেওয়া <b>${tk(outF)}</b></span></p></div><button class="py-dl" onclick="payImg()">🖼️ ছবি হিসেবে ডাউনলোড</button><div class="py-g">${mem}</div>${fm}</div><h3>লেনদেনের খাতা${C.Py.length?' ('+f(C.Py.length)+')':''}</h3><div class="py">${led}<div class="py-tip">💡 হিসাব মেটানোর টাকা শুধু এখানে লিখুন, “জমা” ট্যাবে আবার লিখবেন না। যে মাসের হিসাব, উপরে সেই মাস বেছে নিন।</div></div>`}
function paySwap(){const a=$('#p_from'),b=$('#p_to'),v=a.value;a.value=b.value;b.value=v;PF.from=a.value;PF.to=b.value}
function payWay(el){PF.way=el.textContent;$('#p_way').value=el.textContent;[...el.parentNode.children].forEach(x=>{x.classList.toggle('on',x===el);x.setAttribute('aria-pressed',x===el)})}
function payShow(){go('sum');const e=$('#payForm');if(e)e.scrollIntoView({block:'center'})}
function payFill(id){const r=calc().rows.find(x=>x.m.id==id);if(!r||!r.rem)return;pEid=null;PF=r.rem<0?{from:id,to:'',amt:(-r.rem).toFixed(2)}:{from:'',to:id,amt:r.rem.toFixed(2)};payShow()}
function payTog(el,ev){if(ev.target.closest('button'))return;const o=el.classList.contains('open');document.querySelectorAll('.py-m.open').forEach(x=>x.classList.remove('open'));if(!o)el.classList.add('open')}
function payMem(id){
 const C=calc(),r=C.rows.find(x=>x.m.id==id);if(!r)return;
 const l=C.Py.filter(x=>x.from==id||x.to==id).slice().reverse(),
  rem=r.rem<0?'দিবেন '+tk(-r.rem):r.rem>0?'পাবেন '+tk(r.rem):'✓ পরিশোধ';
 $('#pmTitle').textContent='✎ '+r.m.name;
 $('#pmBody').innerHTML=`<div class="pm-sum"><span>হিসাবের ফলাফল <b>${r.bal>=0?'পাবেন ':'দিবেন '}${tk(Math.abs(r.bal))}</b></span><span>এখনো বাকি <b>${rem}</b></span></div>`
 +`<button class="pm-add" onclick="payMemNew('${id}')">＋ নতুন লেনদেন লিখুন</button>`
 +(r.rem?`<button class="pm-add" onclick="payMemFill('${id}')">${r.rem<0?'টাকা নিলাম':'টাকা দিলাম'} (বাকি টাকা ভরে দিন)</button>`:'')
 +(l.length?l.map(x=>`<div class="pm-l"><div class="pm-t"><b>${esc(who(x.from))} → ${esc(who(x.to))}</b><small>${ds(x.d)} · ${esc(x.way)}${x.note?' · '+esc(x.note):''}</small></div><div class="pm-a"><b>${tk(x.amt)}</b><span><button class="pm-bt" aria-label="সম্পাদনা" onclick="payMemEdit('${x.id}')">✎</button><button class="pm-bt" aria-label="মুছুন" onclick="payMemDel('${x.id}','${id}',this)">✕</button></span></div></div>`).join(''):'<div class="pm-e">এই সদস্যের কোনো লেনদেন লেখা হয়নি</div>');
 openModal('payMemModal')}
function payMemEdit(pid){closeModal('payMemModal');payEdit(pid)}
function payMemNew(id){closeModal('payMemModal');pEid=null;PF={from:id,to:''};payShow()}
function payMemFill(id){closeModal('payMemModal');payFill(id)}
function payMemDel(pid,mid,b){const first=!b.dataset.s;del('pay',pid,b);if(!first)payMem(mid)}
function payEdit(id){const x=S.c.pay[id];if(!x)return;pEid=id;PF={...x};payShow()}
function payAdd(){const g=k=>$('#p_'+k).value.trim(),from=g('from'),to=g('to'),amt=g('amt');
 if(n(amt)<=0)return toast('টাকার পরিমাণ দিন');if(from===to)return toast('কে দিলেন আর কাকে দিলেন আলাদা হতে হবে');
 const edit=!!pEid;put('pay',pEid||uid(),{t:Date.now(),from,to,amt,d:g('d'),way:g('way'),note:g('note')});payReset();go('sum');toast(edit?'আপডেট হয়েছে ✓':'লেনদেন যোগ হয়েছে ✓')}
