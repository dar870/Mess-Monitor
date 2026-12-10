/* ===== মাসভিত্তিক সদস্য: কোন সদস্য কোন মাসে সক্রিয় (per = সক্রিয় সময়ের তালিকা) =====
   per নেই = আগের ডাটা, সবসময় সক্রিয়। {a:শুরুর মাস, b:শেষ মাস} — b খালি মানে চলমান।
   কোনো মাসে সদস্য বাদ দিলে শুধু per বদলায়; সেই মাসের বাইরের কোনো মাসের হিসাব বদলায় না। */
const pvM=m=>{const[y,k]=m.split('-').map(Number),d=new Date(Date.UTC(y,k-2,1));return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')};
const nxM=m=>{const[y,k]=m.split('-').map(Number),d=new Date(Date.UTC(y,k,1));return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')};
const MP=m=>{const p=m&&m.per;return Array.isArray(p)?p.filter(x=>x&&typeof x=='object').map(x=>({a:String(x.a||''),b:String(x.b||'')})):[{a:'',b:''}]};
const inP=(m,mo)=>MP(m).some(x=>(!x.a||x.a<=mo)&&(!x.b||x.b>=mo));
const nrmP=p=>{p=p.filter(x=>!(x.a&&x.b&&x.b<x.a)).sort((x,y)=>(x.a||'').localeCompare(y.a||''));const o=[];for(const x of p){const l=o[o.length-1];if(l&&(l.b===''||x.a<=nxM(l.b))){if(l.b!==''&&(x.b===''||x.b>l.b))l.b=x.b}else o.push({a:x.a,b:x.b})}return o};
const cutP=(p,mo,all)=>{const e=pvM(mo),o=[];p.forEach(x=>{const cv=(!x.a||x.a<=mo)&&(!x.b||x.b>=mo);if(!cv){o.push(x);return}
 if(!x.a||x.a<=e)o.push({a:x.a,b:e});
 if(!all&&(x.b===''||x.b>mo))o.push({a:nxM(mo),b:x.b})});return nrmP(o)};
const mL=s=>{const p=String(s).split('-');return p.length<2?s:bd(p[1])+'/'+bd(p[0],4)};
const perTxt=m=>{const p=MP(m);return p.length?'সক্রিয় ছিলেন: '+p.map(x=>(x.a?mL(x.a):'শুরু থেকে')+' – '+(x.b?mL(x.b):'এখন পর্যন্ত')).join(', '):'কোনো মাসে সক্রিয় নন'};
let _uc=null,MUT=0;
/* এই মাসে যাদের কোনো এন্ট্রি (মিল/জমা/বাজার/খরচ/লেনদেন) আছে — তারা এই মাসের হিসাবে সবসময় থাকবে */
function usedIds(){
 const K=[S.month,MUT,S.c.meals,S.c.dep,S.c.bazar,S.c.costs,S.c.pay,S.c.cfg];
 if(_uc&&_uc.k.every((v,i)=>v===K[i]))return _uc.s;
 const s=new Set(),a=id=>{if(id&&typeof id=='string')s.add(id)};
 for(const[k,x]of Object.entries(S.c.meals||{}))if(n(x&&x.v)>0)a(k.slice(k.indexOf('_')+1));
 for(const x of Object.values(S.c.dep||{}))a(x&&x.m);
 for(const x of Object.values(S.c.bazar||{}))a(x&&x.m);
 for(const x of Object.values(S.c.costs||{})){if(!x)continue;a(x.m);if(x.sp&&typeof x.sp=='object')for(const[i,v]of Object.entries(x.sp))if(n(v)>0)a(i)}
 for(const x of Object.values(S.c.pay||{})){if(!x)continue;a(x.from);a(x.to)}
  for(const x of fxVirt()){a(x.m);if(x.sp&&typeof x.sp=='object')for(const[i,v]of Object.entries(x.sp))if(n(v)>0)a(i)}
 _uc={k:K,s};return s}
const mAct=m=>inP(m,S.month)||usedIds().has(m.id);
const L=k=>{const a=LR(k);return k=='members'?a.filter(mAct):k=='costs'?a.concat(fxVirt()).sort((p,q)=>(p.d||'').localeCompare(q.d||'')||(p.t||0)-(q.t||0)):a};

let pend={};const mv=(d,id)=>{const k=d+'_'+id;return k in pend?pend[k]:n((S.c.meals[k]||{}).v)};
const dim=()=>{const[y,m]=S.month.split('-').map(Number);return new Date(y,m,0).getDate()};
const mN=()=>{try{return new Date(S.month+'-01').toLocaleDateString('bn-BD',{month:'long',year:'numeric',timeZone:'UTC'})}catch(e){return S.month}};
const bd=(v,l)=>new Intl.NumberFormat('bn-BD',{useGrouping:false,minimumIntegerDigits:l||2}).format(+v),ds=d=>{if(!d)return'';const p=String(d).slice(0,10).split('-');return p.length<3?'':bd(p[2])+'/'+bd(p[1])+'/'+bd(p[0],4)};
const today=()=>isoL().slice(0,10),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const toast=t=>{const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(e._t);e._t=setTimeout(()=>e.style.display='none',2800)};
const fl=(a,ed)=>{if(!ed||!flt)return a;const q=flt.toLowerCase();return a.filter(x=>[x.name,x.item,x.note,x.cat,x.ph,x.room,x.m?nm(x.m):''].join(' ').toLowerCase().includes(q))};
const mess=()=>(S.c.cfg.main||{}).mess||'আমাদের মেস';
