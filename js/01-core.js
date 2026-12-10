const FB=window.MESS_FIREBASE||{apiKey:''};
const $=s=>document.querySelector(s);
const P=[['dash','ড্যাশবোর্ড'],['members','সদস্য'],['meals','মিল'],['bazar','বাজার'],['costs','ফিক্সড বিল'],['dep','জমা'],['sum','হিসাব']];
const T=Object.fromEntries(P),CAT=['মুদি (চাল-ডাল-তেল)','সবজি','মাছ-মাংস-ডিম','দুধ-ফল','অন্যান্য'];
const isoL=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString()};
const S={month:isoL().slice(0,7),c:{members:{},cfg:{},bazar:{},costs:{},dep:{},meals:{},pay:{}}};
let cur='dash',DB=null,un=[],LS={},flt='';
try{LS=JSON.parse(localStorage.getItem('messL'))||{}}catch(e){}
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SID=/^[A-Za-z0-9_-]{1,64}$/,sid=s=>SID.test(s)?s:'',MRE=/^\d{4}-(0[1-9]|1[0-2])$/;
const n=v=>parseFloat(v)||0,f=v=>n(v).toLocaleString('bn-BD',{maximumFractionDigits:2}),sum=a=>a.reduce((s,x)=>s+n(x.amt),0);
const tk=v=>(n(v)<0?'-':'')+'৳'+f(Math.abs(n(v)));
let PFX='';const path=k=>PFX+((k=='members'||k=='cfg')?k:k+'_'+S.month);
const LR=k=>Object.entries(S.c[k]||{}).filter(([id])=>SID.test(id)).map(([id,v])=>{const o={...(v&&typeof v=='object'?v:{}),id};for(const f of ['m','from','to'])if(f in o&&o[f]!==''&&!(typeof o[f]=='string'&&SID.test(o[f])))o[f]='';if(o.d!=null&&!/^\d{4}-\d{2}-\d{2}/.test(String(o.d)))o.d='';return o}).sort((a,b)=>(a.d||'').localeCompare(b.d||'')||(a.t||0)-(b.t||0));
const nm=id=>(S.c.members[id]||{}).name||'—';
