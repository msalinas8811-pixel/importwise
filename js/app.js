/* ImportWise · Interfaz */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>{const v=Number(n)||0;return(v<0?"-":"")+DB.cfg.currency+Math.abs(v).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})};
const intf=n=>(Number(n)||0).toLocaleString("en-US");
const f2=n=>(Number(n)||0).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const dLabel=d=>{if(!d)return"—";const x=new Date(String(d).slice(0,10)+"T12:00:00");return x.toLocaleDateString(LOC(),{day:"numeric",month:"short",year:"numeric"})};
const C=pu=>calc(pu,DB.cfg);
/* término de compra de la importación que se está mostrando: los textos dicen FOB o CIF según corresponda */
let TERM="FOB";const setTerm=P=>{TERM=P&&P.term==="CIF"?"CIF":"FOB"};
const ft=(s,...a)=>{const x=t(s,...a);return TERM==="CIF"?x.replace(/FOB/g,"CIF"):x};
const supName=id=>(DB.suppliers.find(s=>s.id===id)||{}).name||"";
const impName=P=>P.desc||t("Importación sin descripción");
const stIdx=P=>Math.max(0,STAGES.findIndex(s=>s[0]===P.status));
const stLabel=P=>P.status==="cancelada"?t("Cancelada"):t(STAGES[stIdx(P)][1]);
const isActive=P=>P.status!=="recibida"&&P.status!=="cancelada";
const invoiceTotal=P=>{const v=num(P.invoice);if(v>0)return v;const{T}=C(P);return num(P.disc)>0?T.fobD:T.fob};
const paid=P=>(P.payments||[]).reduce((a,p)=>a+(num(p.amount)||0),0);
const RM=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ctName=k=>k==="other"?t("Otra medida"):t("Contenedor {0}",CTYPES[k]?CTYPES[k].code:k);
const ctCap=k=>(DB.cfg.containers[k]||{}).cbm||(CTYPES[k]||{}).cbm||0;
const SEGC=["#F26B1D","#2FA3C7","#F2B33D","#7C6CF0","#3BB273","#E2557B","#5B8DEF","#A0703C"];

/* Íconos (trazo, una sola familia) */
const ic=(p,s=20)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I={
 home:ic('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>'),
 ship:ic('<path d="M3 15h18l-2.2 4.2a2 2 0 0 1-1.8 1.1H7a2 2 0 0 1-1.8-1.1z"/><path d="M5 15V9h14v6"/><path d="M9 9V5h6v4"/>'),
 box:ic('<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>'),
 users:ic('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2A6.5 6.5 0 0 1 21.5 20"/>'),
 cog:ic('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
 plus:ic('<path d="M12 5v14M5 12h14"/>'),
 x:ic('<path d="M18 6 6 18M6 6l12 12"/>'),
 back:ic('<path d="M15 18l-6-6 6-6"/>'),
 trash:ic('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'),
 copy:ic('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>'),
 xls:ic('<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 12l6 6M15 12l-6 6"/>'),
 print:ic('<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>'),
 wa:ic('<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3 3z"/><path d="M9 9.5c.5 2.5 2.5 4.5 5 5l1.2-1.2 2 1-.4 1.6c-4.4.4-8.6-3.8-8.2-8.2L10.2 7l1 2z"/>'),
 check:ic('<path d="M5 12.5 10 17l9-10"/>'),
 cash:ic('<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>'),
 cal:ic('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>'),
 note:ic('<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
 link:ic('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
 search:ic('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
 dup:ic('<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16V4h12"/>'),
 arrow:ic('<path d="M5 12h14M13 6l6 6-6 6"/>'),
 down:ic('<path d="M12 4v12M6 11l6 6 6-6M5 20h14"/>'),
 up:ic('<path d="M12 20V8M6 13l6-6 6 6M5 4h14"/>'),
 info:ic('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
 container:ic('<rect x="2.5" y="6" width="19" height="12" rx="1.5"/><path d="M6.5 9v6M10.5 9v6M14.5 9v6M18 9v6"/>'),
 cube:ic('<path d="M12 2.8 20.5 7.5v9L12 21.2 3.5 16.5v-9z"/><path d="M3.5 7.5 12 12.2l8.5-4.7M12 12.2v9"/>'),
 globe:ic('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
 weight:ic('<path d="M6.5 8h11l2.5 12H4z"/><circle cx="12" cy="5.5" r="2.5"/>'),
 star:ic('<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>')
};
/* Botón «Nueva importación»: un contenedor que sube con la grúa al pasar el cursor */
const NEWI=`<span class="ncon" aria-hidden="true"><svg viewBox="0 0 28 22" width="24" height="19"><path class="hook" d="M14 0v5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><g class="crate"><rect x="2" y="6" width="24" height="14" rx="2" fill="currentColor" opacity=".95"/><path d="M7 9v8M11.5 9v8M16 9v8M20.5 9v8" stroke="#F26B1D" stroke-width="1.6" stroke-linecap="round"/></g></svg></span>`;

/* ---------- Estado de la vista ---------- */
const V={route:"inicio",id:null,tab:"cost",filter:"activas",q:"",prev:null,counted:false};
function go(h){if(location.hash!==h)location.hash=h;else route()}
function route(){
 const h=location.hash.replace(/^#\/?/,"").split("/");
 V.route=h[0]||"inicio";V.id=h[1]||null;if(h[2])V.tab=h[2];
 if(V.route==="imp"&&!DB.imports.find(x=>x.id===V.id)){V.route="importaciones"}
 render();window.scrollTo(0,0)
}

/* ---------- Armazón ---------- */
const NAV=[["inicio","Inicio",I.home],["importaciones","Importaciones",I.ship],["compras","Compras",OI.buy],["inventario","Inventario",OI.inv],["simulador","Simulador",I.cube],["proveedores","Proveedores",I.users],["ajustes","Ajustes",I.cog]];
const NAVMAP={imp:"importaciones",compra:"compras",item:"inventario"};
const langSw=()=>`<div class="lang" role="group" aria-label="${t("Idioma")}">${[["es","ES"],["en","EN"]].map(([k,l])=>`<button type="button" data-lang="${k}" aria-pressed="${LANG===k}" class="${LANG===k?"on":""}">${l}</button>`).join("")}</div>`;
function shell(inner){
 const cur=NAVMAP[V.route]||V.route;
 return`<aside class="side glass-d"><a class="brand" href="#/inicio" aria-label="ImportWise">${logo()}</a>
  <button class="btn pri full newb" data-a="new">${NEWI}${t("Nueva importación")}</button>
  <nav class="snav">${NAV.map(([k,l,i])=>`<a href="#/${k}" class="${cur===k?"on":""}" ${cur===k?'aria-current="page"':""}>${i}<span>${t(l)}</span></a>`).join("")}</nav>
  <div class="side-co">${langSw()}<small>${t("Empresa")}</small><b>${esc(DB.cfg.company)}</b><span class="save-st" id="saveSt">${I.check}${t("Guardado en este equipo")}</span></div></aside>
 <header class="mtop glass-d"><a class="brand" href="#/inicio">${logo()}</a><span class="mtr">${langSw()}<a class="ibtn" href="#/ajustes" aria-label="${t("Ajustes")}">${I.cog}</a><span class="save-dot" id="saveDot" title="${t("Guardado")}"></span></span></header>
 <main class="main ${V.prev!==V.route?"enter":""}" id="main">${inner}</main>
 <nav class="mbar glass">${NAV.slice(0,2).map(([k,l,i])=>`<a href="#/${k}" class="${cur===k?"on":""}">${i}<span>${t(l)}</span></a>`).join("")}<button class="mfab" data-a="new" aria-label="${t("Nueva importación")}">${NEWI}</button>${NAV.slice(2,4).map(([k,l,i])=>`<a href="#/${k}" class="${cur===k?"on":""}">${i}<span>${t(l)}</span></a>`).join("")}<button class="mmore ${["simulador","proveedores","ajustes"].includes(cur)?"on":""}" data-op="more">${OI.more}<span>${t("Más")}</span></button></nav>`;
}
function logo(){return`<span class="logo"><img src="img/icon.svg" width="36" height="36" alt=""><span><b>Import<em>Wise</em></b><small>${t("Costeo y gestión de importaciones")}</small></span></span>`}
function render(){
 syncPurchases();
 const v=V.route==="compras"?comprasView():V.route==="compra"?compraView():V.route==="inventario"?invView():V.route==="item"?itemView():V.route==="imp"?editor():V.route==="importaciones"?listView():V.route==="simulador"?simView():V.route==="proveedores"?supView():V.route==="ajustes"?cfgView():homeView();
 $("#app").innerHTML=shell(v);
 if(V.route==="imp")upd();
 if(V.route==="simulador")simUpd(true);
 if(V.route==="inicio"&&!V.counted){V.counted=true;countUp();requestAnimationFrame(()=>requestAnimationFrame(()=>{const b=$(".bars");if(b)b.classList.remove("pre")}))}
 V.prev=V.route;
}

/* ---------- Escena del puerto (inicio) ---------- */
const SCENE=`<svg class="scene" viewBox="0 0 800 240" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
 <defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B2540"/><stop offset=".62" stop-color="#1C4E80"/><stop offset="1" stop-color="#F59A5B"/></linearGradient>
 <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#174A78"/><stop offset="1" stop-color="#0B2540"/></linearGradient>
 <radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFD9B0"/><stop offset=".4" stop-color="#F5A266" stop-opacity=".7"/><stop offset="1" stop-color="#F26B1D" stop-opacity="0"/></radialGradient></defs>
 <rect width="800" height="240" fill="url(#sk)"/>
 <circle cx="560" cy="168" r="80" fill="url(#sun)"/>
 <g fill="#0E2E50" opacity=".55"><path d="M40 170V92h6v78zM40 96h70v5H40zM98 101l-8 14h6l8-14z"/><path d="M150 170V80h6v90zM126 84h90v5h-90zM200 89l-8 16h6l8-16z"/><rect x="232" y="150" width="60" height="20"/><rect x="236" y="138" width="24" height="12"/><rect x="262" y="142" width="26" height="8"/></g>
 <g transform="translate(190 0)"><g class="shipg"><g class="ship">
  <path d="M250 172h330l-26 30H286z" fill="#0A1F36"/><path d="M262 178h306" stroke="#F26B1D" stroke-width="3"/>
  <rect x="520" y="128" width="40" height="44" rx="2" fill="#E9EEF4"/><rect x="526" y="134" width="28" height="6" fill="#1C4E80"/><rect x="540" y="112" width="8" height="16" fill="#E9EEF4"/>
  <g>${[["#F26B1D",0,0],["#2FA3C7",1,0],["#F2B33D",2,0],["#E2557B",3,0],["#1C4E80",4,0],["#3BB273",5,0],["#F26B1D",6,0],["#2FA3C7",0,1],["#E9EEF4",1,1],["#F26B1D",2,1],["#7C6CF0",3,1],["#F2B33D",4,1],["#2FA3C7",5,1],["#F26B1D",1,2],["#3BB273",2,2],["#1C4E80",3,2],["#F26B1D",4,2]].map(([c,x,y])=>`<rect x="${278+x*34}" y="${156-y*16}" width="32" height="15" rx="1.5" fill="${c}"/><path d="M${284+x*34} ${159-y*16}v9M${290+x*34} ${159-y*16}v9M${296+x*34} ${159-y*16}v9M${302+x*34} ${159-y*16}v9" stroke="#000" stroke-opacity=".18" stroke-width="1.4"/>`).join("")}</g>
 </g></g></g>
 <g class="waves"><path d="M0 196q25-8 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0V240H0z" fill="url(#sea)"/>
 <path class="w2" d="M0 210q25-6 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0V240H0z" fill="#0B2540" opacity=".85"/></g>
</svg>`;
function countUp(){if(RM())return;$$("[data-count]").forEach(el=>{const to=Number(el.dataset.count),fmt=el.dataset.fmt,t0=performance.now(),D=900;
 const f=x=>fmt==="money"?money(x):fmt==="int"?Math.round(x):x;el.textContent=f(0);
 const step=n=>{const p=Math.min(1,(n-t0)/D),e=1-Math.pow(1-p,4);el.textContent=f(to*e);if(p<1)requestAnimationFrame(step);else el.textContent=f(to)};requestAnimationFrame(step)})}

/* ---------- Inicio ---------- */
const HI={sun:ic('<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.2M12 19.8V22M4.2 4.2l1.6 1.6M18.2 18.2l1.6 1.6M2 12h2.2M19.8 12H22M4.2 19.8l1.6-1.6M18.2 5.8l1.6-1.6"/>'),moon:ic('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
 coins:ic('<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v4c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 10v4c0 1.7 3.1 3 7 3s7-1.3 7-3v-4M5 14v4c0 1.7 3.1 3 7 3s7-1.3 7-3v-4"/>'),
 truck:ic('<path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>'),
 card:ic('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>'),
 doc:ic('<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
 shield:ic('<path d="M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6z"/><path d="m9 12 2 2 4-4"/>'),
 whs:ic('<path d="M3 21V9l9-5 9 5v12"/><path d="M7 21v-8h10v8M7 17h10"/>'),
 calc:ic('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h4"/>'),
 chart:ic('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
 up:ic('<path d="M12 19V5M6 11l6-6 6 6"/>')};
const FI={act:ic('<path d="M3 12h4l3-7 4 14 3-7h4"/>'),all:ic('<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>'),
 x:ic('<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>'),clock:ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>')};
/* botón de filtro con ícono, nombre y cantidad */
const fchip=(attr,k,on,icon,label,n,tone)=>`<button type="button" class="fchip ${tone||""} ${on?"on":""}" ${attr}="${k}" role="tab" aria-selected="${on}"><span class="fi">${icon}</span><span class="fl">${label}</span><em>${n}</em></button>`;
const STI={analisis:HI.calc,aprobada:I.check,orden:HI.doc,transito:I.ship,aduana:HI.shield,recibida:HI.whs};
function greet(){const h=new Date().getHours();return h<12?[t("Buenos días"),HI.sun]:h<19?[t("Buenas tardes"),HI.sun]:[t("Buenas noches"),HI.moon]}
function fobChart(){const now=new Date(),M=[];for(let i=5;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);M.push({k:d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"),l:d.toLocaleDateString(LOC(),{month:"short"}).replace(".",""),v:0})}
 DB.imports.filter(P=>P.status!=="cancelada").forEach(P=>{const m=M.find(x=>x.k===String(P.date||"").slice(0,7));if(m)m.v+=C(P).T.fob});
 const W=520,H=230,pl=48,pb=28,pt=34,max=Math.max(1,...M.map(m=>m.v)),step=Math.pow(10,Math.floor(Math.log10(max))),top=Math.ceil(max/step)*step||1,bw=(W-pl-10)/M.length;
 const y=v=>pt+(H-pt-pb)*(1-v/top),hi=M.reduce((a,m,i)=>m.v>=M[a].v?i:a,M.length-1);
 return`<svg class="bars ${V.counted?"":"pre"}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t("Importaciones por mes (valor FOB/CIF)")}"><defs><linearGradient id="gb1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38BDF8"/><stop offset="1" stop-color="#1D4ED8"/></linearGradient><linearGradient id="gb2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#67E8F9"/><stop offset="1" stop-color="#0891B2"/></linearGradient><filter id="glw" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter></defs>
 ${[0,.25,.5,.75,1].map(f=>`<line class="gl" x1="${pl}" x2="${W-6}" y1="${y(top*f)}" y2="${y(top*f)}"/><text x="${pl-8}" y="${y(top*f)+4}" text-anchor="end">${top*f>=1000?Math.round(top*f/1000)+"K":Math.round(top*f)}</text>`).join("")}
 ${M.map((m,i)=>{const x=pl+i*bw+bw*.22,w=bw*.56,h=Math.max(2,(H-pt-pb)*m.v/top);return`${i===hi&&m.v?`<rect x="${x}" y="${y(m.v)}" width="${w}" height="${h}" rx="5" fill="#22D3EE" opacity=".45" filter="url(#glw)"/>`:""}<rect class="bar" style="transition-delay:${i*70}ms" x="${x}" y="${y(m.v)}" width="${w}" height="${h}" rx="5" fill="url(#${i===hi?"gb2":"gb1"})"/><text x="${x+w/2}" y="${H-8}" text-anchor="middle">${esc(m.l)}</text>
 ${i===hi&&m.v?`<g class="tip"><rect x="${x+w/2-48}" y="${y(m.v)-32}" width="96" height="24" rx="8"/><text x="${x+w/2}" y="${y(m.v)-15}" text-anchor="middle">${money(m.v).replace(/\.\d\d$/,"")}</text></g>`:""}`}).join("")}</svg>`}
function homeView(){
 const A=DB.imports.filter(isActive),calcd=A.map(P=>({P,...C(P)}));
 const transit=A.filter(P=>P.status==="transito"||P.status==="aduana");
 const fob=calcd.reduce((a,x)=>a+x.T.fob,0),inv=calcd.reduce((a,x)=>a+x.T.landed,0),prof=calcd.reduce((a,x)=>a+x.T.profit,0),sales=calcd.reduce((a,x)=>a+x.T.salesNet,0);
 const owe=A.filter(P=>stIdx(P)>=2).reduce((a,P)=>a+Math.max(0,invoiceTotal(P)-paid(P)),0);
 const eta=transit.filter(P=>P.ship&&P.ship.eta).sort((a,b)=>a.ship.eta.localeCompare(b.ship.eta));
 const pend=A.filter(P=>stIdx(P)>=2&&invoiceTotal(P)-paid(P)>0.005);
 const recent=DB.imports.slice().sort((a,b)=>String(b.updated).localeCompare(String(a.updated))).slice(0,5);
 const [g,gi]=greet(),who=DB.cfg.user||DB.cfg.company;
 const kk=["act","fob","cost","pay"];let ki=0;
 const k=(c,icn,l,v,raw,fmt,s,tr,trc="")=>`<button type="button" class="kpi kbtn" data-kpi="${kk[ki++]}" aria-label="${esc(l)}: ${t("ver detalle")}"><span class="kic ${c}">${icn}</span><span class="kx"><small>${l}</small><b class="num" data-count="${raw}" data-fmt="${fmt}">${v}</b>${s?`<span>${s}</span>`:""}${tr?`<em class="trend ${trc}">${HI.up}${tr}</em>`:""}</span><span class="kgo">${I.arrow}</span></button>`;
 const F=eta[0]||A.slice().sort((a,b)=>stIdx(b)-stIdx(a))[0];
 return`<header class="hello"><span class="sun">${gi}</span><div><h1>${g}, ${esc(who)}</h1><p>${t("Bienvenido a ImportWise: costeo, compras e inventario de tus importaciones.")}</p></div><span class="sp"></span><button class="btn pri newb" data-a="new">${NEWI}${t("Nueva importación")}</button></header>
 <section class="kpis">${k("c1",I.box,t("Importaciones activas"),A.length,A.length,"int",t("{0} en tránsito o aduana",transit.length),t("{0} en total",DB.imports.length))}${k("c2",HI.coins,t("Valor FOB/CIF en curso"),money(fob),fob,"money",t("valor de factura"),A.length?t("{0} productos",intf(calcd.reduce((a,x)=>a+x.T.qty,0))):"")}${k("c3",HI.truck,t("Costo puesto en bodega"),money(inv),inv,"money",t("ganancia est. {0}",money(prof)),sales?t("margen {0}%",(prof/sales*100).toFixed(1)):"")}${k("c4",HI.card,t("Pagos pendientes"),money(owe),owe,"money",t("a proveedores"),pend.length?t("{0} con saldo",pend.length):"",owe>0?"w":"")}</section>
 <div class="hstat"><section class="card">${F?`<header class="ch"><h2>${HI.doc}${t("Estado de la importación")}</h2><a class="lk" href="#/imp/${F.id}/seg">${t("Ver detalle")} ${I.arrow}</a></header><p class="hsub2"><b class="num">${esc(F.num)}</b> · ${esc(impName(F))}${F.ship&&F.ship.cont?" · "+esc(F.ship.cont):""}</p>
  <ol class="bigflow" style="grid-template-columns:repeat(${STAGES.length},1fr)">${STAGES.map(([k2,l],j)=>{const i=stIdx(F),h=(F.hist||[]).filter(e=>e.s===k2).pop();return`<li class="${j<i?"done":j===i?"now":""}"><i>${j<i?I.check:STI[k2]}</i><span>${t(l)}</span><small>${h&&j<=i?dLabel(h.at).replace(/ \d{4}$/,""):j===STAGES.findIndex(z=>z[0]==="recibida")&&F.ship&&F.ship.eta?"ETA "+dLabel(F.ship.eta).replace(/ \d{4}$/,""):t("Pendiente")}</small></li>`}).join("")}</ol>`
  :`<div class="empty">${I.container}<p>${t("Aún no tienes importaciones. Crea la primera para calcular el costo de cada producto puesto en tu bodega.")}</p><button class="btn pri" data-a="new">${I.plus}${t("Crear importación")}</button></div>`}</section>
  <div class="port">${SCENE}<span class="ptag">${eta[0]?t("Próxima llegada: {0}, {1}.",esc(impName(eta[0])),dLabel(eta[0].ship.eta)):t("Simula tu contenedor antes de comprar")}</span></div></div>
 <div class="g2 chartrow"><section class="card"><header class="ch"><h2>${HI.chart}${t("Importaciones por mes (valor FOB/CIF)")}</h2></header>${fobChart()}</section>
  <section class="card"><header class="ch"><h2>${I.box}${t("Últimas importaciones")}</h2><a class="lk" href="#/importaciones">${t("Ver todas")} ${I.arrow}</a></header>${recent.length?miniTable(recent):`<div class="empty sm"><p>${t("Sin importaciones.")}</p></div>`}</section></div>
 <div class="g2">
  <section class="card"><header class="ch"><h2>${I.ship}${t("Próximas llegadas")}</h2></header>${eta.length?`<ul class="rows">${eta.map(P=>{const d=Math.round((new Date(P.ship.eta+"T12:00:00")-new Date())/864e5);return`<li><a href="#/imp/${P.id}/seg"><span class="rt"><b>${esc(impName(P))}</b><small>${esc(P.ship.line||t("Naviera sin indicar"))} · ${esc(P.ship.state?t(P.ship.state):stLabel(P))}</small></span><span class="rv"><b>${dLabel(P.ship.eta)}</b><small class="${d<0?"neg":""}">${d<0?t("hace {0} días",-d):d===0?t("hoy"):t("en {0} días",d)}</small></span></a></li>`}).join("")}</ul>`:`<div class="empty">${I.ship}<p>${t("Sin embarques en camino. Cuando marques una importación «En tránsito» y escribas la llegada estimada, aparece aquí.")}</p></div>`}</section>
  <section class="card"><header class="ch"><h2>${I.cash}${t("Pagos pendientes a proveedores")}</h2></header>${pend.length?`<ul class="rows">${pend.map(P=>{const tt=invoiceTotal(P),p=paid(P);return`<li><a href="#/imp/${P.id}/pagos"><span class="rt"><b>${esc(impName(P))}</b><small>${esc(supName(P.supplierId)||t("Sin proveedor"))} · ${t("pagado {0} de {1}",money(p),money(tt))}</small><i class="pbar"><i style="transform:scaleX(${Math.min(1,tt?p/tt:0)})"></i></i></span><span class="rv"><b class="num">${money(tt-p)}</b><small>${t("saldo")}</small></span></a></li>`}).join("")}</ul>`:`<div class="empty">${I.cash}<p>${t("No hay saldos pendientes. Los pagos se controlan desde cada importación con orden de compra.")}</p></div>`}</section>
 </div>
 ${opsHome()}`;
}
function opsHome(){const pend=DB.purchases.filter(x=>x.status==="pendiente"),T=invTotals();
 return`<div class="g2"><section class="card"><header class="ch"><h2>${OI.buy}${t("Compras por registrar")}</h2><a class="lk" href="#/compras">${t("Ver compras")} ${I.arrow}</a></header>${pend.length?`<ul class="rows">${pend.slice(0,4).map(pu=>{const P=puImp(pu),ok=canRegister(pu);return`<li><a href="#/compra/${pu.id}"><span class="rt"><b>${esc(P?impName(P):t("Compra local"))}</b><small>${esc(pu.num)} · ${pu.type==="intl"?t("Internacional"):t("Local")}${P?" · "+esc(stLabel(P)):""}</small></span><span class="rv"><b class="num">${money(puTotal(pu))}</b><small class="${ok?"pos":""}">${ok?t("lista"):t("en camino")}</small></span></a></li>`}).join("")}</ul>`:`<div class="empty sm">${OI.buy}<p>${t("Nada por registrar.")}</p></div>`}</section>
 <section class="card"><header class="ch"><h2>${OI.inv}${t("Inventario")}</h2><a class="lk" href="#/inventario">${t("Ver inventario")} ${I.arrow}</a></header><div class="mg invm">${[[t("Productos"),T.n],[t("Unidades"),intf(T.units)],[t("Valor a costo"),money(T.value)],[t("Existencia baja"),T.low]].map(([l,v],i)=>`<div class="m ${i===3&&T.low?"bad":""}"><small>${l}</small><b class="num">${v}</b></div>`).join("")}</div></section></div>`}
/* detalle de cada indicador del inicio */
function kpiSheet(kind){
 if(kind==="act"){V.filter="activas";V.q="";go("#/importaciones");return}
 const A=DB.imports.filter(isActive).map(P=>({P,...C(P)}));
 let ti,sub,rows,tot,foot;
 if(kind==="fob"){ti=t("Valor FOB/CIF en curso");sub=t("Valor de factura de cada importación activa.");
  rows=A.sort((a,b)=>b.T.fob-a.T.fob).map(x=>({P:x.P,h:`#/imp/${x.P.id}/cost`,m:`${t("{0} productos",intf(x.T.qty))} · ${esc(stLabel(x.P))}`,v:money(x.T.fob),p:x.T.fob}));tot=A.reduce((a,x)=>a+x.T.fob,0);foot=t("Total FOB/CIF")}
 else if(kind==="cost"){ti=t("Costo puesto en bodega");sub=t("FOB + flete + DAI + IVA + gastos locales, con la ganancia estimada de cada una.");
  rows=A.sort((a,b)=>b.T.landed-a.T.landed).map(x=>({P:x.P,h:`#/imp/${x.P.id}/cost`,m:`${t("ganancia est. {0}",money(x.T.profit))}${x.T.salesNet?" · "+t("margen {0}%",x.T.margin.toFixed(1)):""}`,v:money(x.T.landed),p:x.T.landed,neg:x.T.profit<0}));tot=A.reduce((a,x)=>a+x.T.landed,0);foot=t("Costo total en bodega")}
 else{ti=t("Pagos pendientes");sub=t("Saldo con el proveedor de cada importación. Toca una para registrar el pago.");
  rows=A.filter(x=>stIdx(x.P)>=2).map(x=>({x,tt:invoiceTotal(x.P),pd:paid(x.P)})).filter(o=>o.tt-o.pd>0.005).sort((a,b)=>(b.tt-b.pd)-(a.tt-a.pd)).map(o=>({P:o.x.P,h:`#/imp/${o.x.P.id}/pagos`,m:`${esc(supName(o.x.P.supplierId)||t("Sin proveedor"))} · ${t("pagado {0} de {1}",money(o.pd),money(o.tt))}`,v:money(o.tt-o.pd),p:o.tt-o.pd,bar:o.tt?o.pd/o.tt:0}));tot=rows.reduce((a,r)=>a+r.p,0);foot=t("Saldo total")}
 const mx=Math.max(1,...rows.map(r=>r.p));
 modal(`<h2>${ti}</h2><p class="mp">${sub}</p>${rows.length?`<ul class="ksheet">${rows.map((r,i)=>`<li style="--d:${i*40}ms"><a href="${r.h}" data-a="close"><span class="ks-t"><b>${esc(impName(r.P))}</b><small><span class="num">${esc(r.P.num)}</span> · ${r.m}</small>${r.bar!=null?`<i class="pbar"><i style="transform:scaleX(${Math.min(1,r.bar)})"></i></i>`:`<i class="kshare"><i style="transform:scaleX(${r.p/mx})"></i></i>`}</span><span class="ks-v"><b class="num ${r.neg?"neg":""}">${r.v}</b>${I.arrow}</span></a></li>`).join("")}</ul><div class="ksum"><span>${foot}</span><b class="num">${money(tot)}</b></div>`:`<div class="empty sm"><p>${kind==="pay"?t("No hay saldos pendientes con proveedores."):t("No hay importaciones activas.")}</p></div>`}
 <div class="mact"><span class="sp"></span><button class="btn ghost" data-a="close">${t("Cerrar")}</button></div>`)}
function miniTable(list){return`<div class="tw"><table class="tbl mini"><thead><tr><th>${t("N.º")}</th><th>${t("Descripción")}</th><th>${t("Contenedor")}</th><th class="r">FOB/CIF</th><th>${t("Estado")}</th></tr></thead><tbody>${list.map(P=>{const{T}=C(P),c=(P.container||{}).size;return`<tr data-open="${P.id}" tabindex="0"><td class="num">${esc(P.num||t("Borrador"))}</td><td><b>${esc(impName(P))}</b></td><td>${c&&CTYPES[c]?CTYPES[c].code:c==="other"?t("Otra medida"):"—"}</td><td class="r num">${money(T.fob)}</td><td>${stPill(P)}</td></tr>`}).join("")}</tbody></table></div>`}
function stPill(P){const i=stIdx(P);return`<span class="st st${P.status==="cancelada"?"x":i}">${esc(stLabel(P))}</span>`}
function impTable(list){
 return`<div class="tw"><table class="tbl"><thead><tr><th>${t("Importación")}</th><th>${t("Proveedor")}</th><th>${t("Etapa")}</th><th class="r">FOB/CIF</th><th class="r">${t("Costo en bodega")}</th><th class="r">${t("Ganancia est.")}</th><th class="r">${t("Llegada")}</th></tr></thead><tbody>
 ${list.map(P=>{const{T}=C(P);return`<tr data-open="${P.id}" tabindex="0"><td><b>${esc(impName(P))}</b><small class="num">${esc(P.num||t("Borrador"))} · ${dLabel(P.date)}</small></td><td>${esc(supName(P.supplierId)||"—")}<small>${esc(t(P.country||""))}</small></td><td>${stPill(P)}</td><td class="r num">${money(T.fob)}</td><td class="r num"><b>${money(T.landed)}</b></td><td class="r num ${T.profit<0?"neg":"pos"}">${money(T.profit)}<small>${T.salesNet?T.margin.toFixed(1)+"%":""}</small></td><td class="r">${P.ship&&P.ship.eta?dLabel(P.ship.eta):"—"}</td></tr>`}).join("")}</tbody></table></div>`;
}

/* ---------- Lista de importaciones ---------- */
function listView(){
 const F=[["activas","Activas",isActive,FI.act,"t-cy"],["todas","Todas",()=>true,FI.all,"t-sl"],...STAGES.map(([k,l],j)=>[k,l,P=>P.status===k,STI[k],"t-s"+j]),["cancelada","Canceladas",P=>P.status==="cancelada",FI.x,"t-x"]];
 const f=F.find(x=>x[0]===V.filter)||F[0],q=V.q.toLowerCase().trim();
 const list=DB.imports.filter(f[2]).filter(P=>!q||[P.desc,P.num,P.po,supName(P.supplierId),P.ship&&P.ship.bl,P.ship&&P.ship.cont].join(" ").toLowerCase().includes(q)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 return`<div class="phead"><div><h1>${t("Importaciones")}</h1><p class="psub">${t("Costeo y seguimiento de cada embarque")}</p></div><button class="btn pri newb" data-a="new">${NEWI}${t("Nueva importación")}</button></div>
 <div class="tools"><label class="srch glass">${I.search}<input id="q" type="search" placeholder="${t("Buscar por descripción, número, proveedor, BL o contenedor")}" value="${esc(V.q)}" aria-label="${t("Buscar importaciones")}"></label></div>
 <div class="fgrid" role="tablist" aria-label="${t("Filtrar por etapa")}">${F.map(([k,l,fn,icn,tone])=>fchip("data-f",k,V.filter===k,icn,t(l),DB.imports.filter(fn).length,tone)).join("")}</div>
 <section class="card flush">${list.length?impTable(list)+`<ul class="mcards">${list.map(P=>{const{T}=C(P);return`<li><a href="#/imp/${P.id}"><div class="mc1"><b>${esc(impName(P))}</b>${stPill(P)}</div><small>${esc(P.num||t("Borrador"))} · ${esc(supName(P.supplierId)||t("Sin proveedor"))}</small><div class="mc2"><span><small>${t("Costo en bodega")}</small><b class="num">${money(T.landed)}</b></span><span><small>${t("Ganancia est.")}</small><b class="num ${T.profit<0?"neg":"pos"}">${money(T.profit)}</b></span><span><small>${t("Llegada")}</small><b>${P.ship&&P.ship.eta?dLabel(P.ship.eta):"—"}</b></span></div></a></li>`}).join("")}</ul>`:`<div class="empty">${I.search}<p>${q?t("Ninguna importación coincide con la búsqueda."):t("No hay importaciones en esta etapa.")}</p></div>`}</section>`;
}

/* ---------- Contenedor 3D (CSS) ----------
   segs: [{f:fracción del largo, c:color, n:nombre}] · se apilan desde el fondo hacia la puerta */
function box3d(L,W,H,cls,style=""){
 return`<div class="b3 ${cls}" style="--l:${L}px;--w:${W}px;--h:${H}px;${style}"><i class="fc fr"></i><i class="fc bk"></i><i class="fc lf"></i><i class="fc rt"></i><i class="fc tp"></i><i class="fc bt"></i></div>`}
/* tamaño del contenedor según el ancho de pantalla */
const fitScale=(Lm,max,reserve)=>Math.max(14,Math.min(max,(Math.min(innerWidth,1500)-reserve)/(Lm*1.12)));
function cont3d(k,segs,o={}){
 const T=CTYPES[k]||{L:5.9*(ctCap(k)/33.2||1),W:2.35,H:2.39},s=o.scale||34,L=Math.max(80,T.L*s),W=T.W*s,H=T.H*s;
 return`<div class="c3d ${o.cls||""}" style="--L:${L}px;--W:${W}px;--H:${H}px"><div class="rig">
  <div class="shell">${box3d(L,W,H,"steel")}</div>
  <div class="cargo" data-cargo>${segs.map((g,i)=>`<div class="seg" data-seg="${i}" style="--c:${g.c};--ww:${L}px">${box3d(L,W-2,H-2,"crate")}</div>`).join("")}</div>
  <div class="lim" style="transform:translate3d(${L*0.88-L/2}px,0,0)"><i></i></div>
  <div class="glassw">${box3d(L,W,H,"pane")}</div>
 </div></div>`}
/* mueve los bloques de carga sin redibujar (la transición hace la animación) */
function fillCargo(root,fracs,first){
 if(!root)return;const segs=root.querySelectorAll("[data-seg]");let off=0;const tot=fracs.reduce((a,b)=>a+b,0),k=tot>1?1/tot:1;
 const apply=()=>segs.forEach((el,i)=>{const f=(fracs[i]||0)*k;el.style.transform=`translateX(${(off-0.5+f/2)*100}%) scaleX(${Math.max(f,0.0001)})`;off+=f});
 if(first&&!RM()){segs.forEach(el=>el.style.transform="translateX(-50%) scaleX(0.0001)");requestAnimationFrame(()=>requestAnimationFrame(()=>{off=0;apply()}))}else{off=0;apply()}
 const c3=root.classList.contains("c3d")?root:root.querySelector(".c3d");if(c3)c3.classList.toggle("over",tot>1.0001)}

/* ---------- Editor ---------- */
const P_=()=>DB.imports.find(x=>x.id===V.id);
function touch(P){P.updated=new Date().toISOString();persist()}
function editor(){
 const P=P_();setTerm(P);const tabs=[["cost","Costeo",I.container],["seg","Seguimiento",I.ship],["pagos","Pagos",I.cash],["notas","Notas y documentos",I.note]];
 if(!tabs.some(x=>x[0]===V.tab))V.tab="cost";
 return`<div class="ebar"><a class="btn ghost sm" href="#/importaciones">${I.back}<span>${t("Importaciones")}</span></a><div class="et"><small class="num">${esc(P.num||t("Borrador"))} · ${esc(supName(P.supplierId)||t("Sin proveedor"))}</small><b id="eTitle">${esc(impName(P))}</b></div>${stPill(P)}<span class="sp"></span>
  <div class="eacts"><button class="btn ghost sm" data-a="xlsx" aria-label="${t("Exportar a Excel")}">${I.xls}<span>Excel</span></button><button class="btn ghost sm" data-a="print" aria-label="${t("Informe PDF")}">${I.print}<span>PDF</span></button><button class="btn ghost sm" data-a="dup" title="${t("Duplicar")}" aria-label="${t("Duplicar")}">${I.dup}<span>${t("Duplicar")}</span></button><button class="btn ghost sm danger" data-a="del" title="${t("Eliminar")}" aria-label="${t("Eliminar importación")}">${I.trash}</button></div></div>
 ${flow(P)}
 <div class="etabs glass" role="tablist">${tabs.map(([k,l,i])=>`<a role="tab" aria-selected="${V.tab===k}" class="${V.tab===k?"on":""}" href="#/imp/${P.id}/${k}">${i}<span>${t(l)}</span></a>`).join("")}</div>
 <div id="tabBody">${V.tab==="seg"?segTab(P):V.tab==="pagos"?payTab(P):V.tab==="notas"?notesTab(P):costTab(P)}</div>`;
}
function flow(P){const i=stIdx(P),x=P.status==="cancelada";
 return`<ol class="flow ${x?"off":""}">${STAGES.map(([k,l],j)=>{const h=(P.hist||[]).filter(e=>e.s===k).pop();return`<li class="${j<i?"done":j===i?"now":""}"><i>${j<i?I.check:j+1}</i><span>${t(l)}</span><small>${h&&(j<=i)?dLabel(h.at):""}</small></li>`}).join("")}</ol>`}

function sec(n,ti,p,body,extra=""){return`<section class="sec"><header><span class="sn">${n}</span><div><h3>${ti}</h3>${p?`<p>${p}</p>`:""}</div>${extra}</header>${body}</section>`}
function fld(label,inner,cls=""){return`<div class="f ${cls}"><label>${label}</label>${inner}</div>`}
const inp=(k,v,o={})=>`<input class="in ${o.num?"num":""}" ${o.type?`type="${o.type}"`:""} ${o.step?`step="${o.step}"`:""} ${o.min!=null?`min="${o.min}"`:""} data-k="${k}" value="${esc(v??"")}" placeholder="${esc(o.ph||"")}" ${o.ro?"readonly":""} ${o.max?`maxlength="${o.max}"`:""}>`;
const mon=(k,v,ph="0.00")=>`<div class="mi"><span>${esc(DB.cfg.currency)}</span>${inp(k,v,{type:"number",step:"0.01",min:0,num:1,ph})}</div>`;
const pctIn=(k,v,ph="0")=>`<div class="mi r">${inp(k,v,{type:"number",step:"0.01",min:0,num:1,ph})}<span>%</span></div>`;
/* Selector de contenedor con silueta a escala */
function ctPicker(sel,attr){
 const fams=[["dry",t("Estándar")],["reefer",t("Refrigerado")],["open",t("Techo abierto")]];
 return`<div class="ctp">${fams.map(([f,fl])=>`<div class="ctg"><small>${fl}</small><div class="ctrow">${CORDER.filter(k=>CTYPES[k].fam===f).map(k=>[k,CTYPES[k]]).map(([k,x])=>`<button type="button" class="ctb ${sel===k?"on":""}" ${attr}="${k}" aria-pressed="${sel===k}"><i class="sil" style="--sl:${x.L/13.556};--sh:${x.H/2.698}"></i><b>${x.code}</b><small class="num">${f2(ctCap(k))} m³</small></button>`).join("")}${f==="dry"&&attr==="data-cont"?`<button type="button" class="ctb ${sel==="other"?"on":""}" data-cont="other" aria-pressed="${sel==="other"}"><i class="sil loose"></i><b>${t("Otra medida")}</b><small>${t("Carga suelta")}</small></button>`:""}</div></div>`).join("")}</div>`}

function costTab(P){
 const c=P.container||{};
 return sec(1,t("Datos de la importación"),t("Todo se guarda solo mientras escribes."),`<div class="grid">
   ${fld(t("Descripción de la importación"),inp("desc",P.desc,{ph:t("Ej. Contenedor triciclos noviembre"),max:120}),"s2")}
   ${fld(t("Proveedor"),`<select class="in" data-k="supplierId"><option value="">${t("Sin proveedor")}</option>${DB.suppliers.map(s=>`<option value="${s.id}" ${P.supplierId===s.id?"selected":""}>${esc(s.name)}</option>`).join("")}</select><button class="lk sm" data-a="newSup">${I.plus}${t("Nuevo proveedor")}</button>`)}
   ${fld(t("País de compra"),`<select class="in" data-k="country">${COUNTRIES.map(x=>`<option value="${x}" ${P.country===x?"selected":""}>${t(x)}</option>`).join("")}</select>`)}
   ${fld(t("Fecha"),inp("date",P.date,{type:"date"}))}
   ${fld(t("Factura comercial o proforma"),inp("docNum",P.docNum,{ph:t("Opcional"),max:60}))}
   <div class="f"><label>${t("Término de compra")}</label><div class="seg2 term" role="group" aria-label="${t("Término de compra")}">${["FOB","CIF"].map(k=>`<button type="button" data-term="${k}" aria-pressed="${TERM===k}" class="${TERM===k?"on":""}">${k}</button>`).join("")}</div><small class="hint">${TERM==="CIF"?t("CIF: el precio incluye flete y seguro hasta el puerto de destino. No se suma flete."):t("FOB: el precio es en el puerto de origen. Se suma el flete internacional.")}</small></div>
   ${fld(t("Descuento del proveedor"),pctIn("disc",P.disc)+`<small class="hint">${t("Se aplica a todos los productos y se ve en la tabla con descuento.")}</small>`)}
  </div>`)
 +sec(2,t("Contenedor y gastos generales"),TERM==="CIF"?t("Compra CIF: el flete ya viene en el precio. Los gastos locales se reparten entre los productos según su volumen."):t("El flete y los gastos locales se reparten entre los productos según su volumen."),`
  ${ctPicker(c.size,"data-cont")}
  <div class="cvis"><div class="cvis3" id="cvis">${cont3d(c.size==="other"?"40":c.size,P.lines.map((l,i)=>({c:SEGC[i%SEGC.length]})),{scale:fitScale((CTYPES[c.size]||CTYPES["40"]).L,26,innerWidth<860?70:innerWidth<1180?360:760),cls:"mini"})}</div>
   <div class="cvisd">${c.size==="other"?fld(t("Capacidad (m³)"),inp("container.cbm",c.cbm,{type:"number",step:"0.01",min:0,num:1,ph:t("Ej. 12.5")})):""}<div id="capm"></div><button class="btn glass-b sm" data-a="toSim">${I.cube}${t("Abrir en el simulador")}</button></div></div>
  <div class="grid g6">${TERM==="CIF"?fld(t("Flete internacional"),`<div class="mi lock"><span>${esc(DB.cfg.currency)}</span><input class="in" value="${t("Incluido en el CIF")}" readonly aria-readonly="true"></div><small class="hint">${t("El precio CIF ya trae el flete.")}</small>`):fld(t("Flete internacional"),mon("imp.freight",P.imp.freight))}${[["broker","Agente aduanal"],["transport","Transporte local"],["unload","Descarga"],["other","Otros gastos"]].map(([k,l])=>fld(t(l),mon("imp."+k,P.imp[k]))).join("")}${fld(t("IVA de importación"),pctIn("vat",P.vat,String(DB.cfg.vat)))}</div>`)
 +sec(3,t("Productos del contenedor"),t("Los resultados en gris se calculan solos. Escribe el precio de venta sugerido con IVA para ver la ganancia."),`<div class="prods">${P.lines.map((l,i)=>prodCard(l,i,P)).join("")}</div><button class="btn ghost wide" data-a="addLine">${I.plus}${t("Agregar otro producto")}</button>`,`<button class="btn sm" data-a="addLine">${I.plus}${t("Agregar producto")}</button>`)
 +`<section class="sec" id="report"></section><section class="sec" id="tA"></section><section class="sec" id="tB"></section>`;
}
function prodCard(l,i,P){
 return`<article class="prod" data-li="${i}" style="--pc:${SEGC[i%SEGC.length]}"><header><span class="pn">${t("Producto {0}",i+1)}</span><span class="share" data-o="share"></span><button class="btn ghost sm danger" data-a="rmLine" data-i="${i}" ${P.lines.length>1?"":"disabled"} aria-label="${t("Eliminar producto {0}",i+1)}">${I.trash}</button></header>
  <div class="grid">${fld(t("Descripción del producto"),inp(`lines.${i}.name`,l.name,{ph:t("Ej. Triciclo eléctrico 800W"),max:120}),"s2")}${fld(t("SKU / código"),inp(`lines.${i}.sku`,l.sku,{ph:t("Opcional"),max:40}))}
   ${fld(t("Cantidad"),inp(`lines.${i}.qty`,l.qty,{type:"number",step:"1",min:0,num:1,ph:"0"}))}${fld(ft("FOB unitario (factura)"),mon(`lines.${i}.fob`,l.fob))}${fld(t("CBM por unidad"),`<div class="mi r">${inp(`lines.${i}.cbm`,l.cbm,{type:"number",step:"0.001",min:0,num:1,ph:"0.000"})}<span>m³</span></div>`)}
   <div class="f s2"><label>${t("DAI del producto")}</label><div class="dai">${DB.cfg.dai.map(r=>`<button type="button" class="${Number(l.dai)===r?"on":""}" data-dai="${i}|${r}">${r}%</button>`).join("")}</div></div>
   ${fld(t("Precio de venta sugerido (IVA incluido)"),mon(`lines.${i}.sale`,l.sale,t("Precio al público")),"s2")}</div>
  <div class="outs">${[["fobT","FOB total"],["fr","Flete asignado"],["daiA","DAI"],["iva","IVA de importación"],["local","Gastos locales asignados"],["unit","Costo unitario en bodega"],["sVat","IVA de venta estimado"],["pac","Pago a cuenta estimado"],["profitUnit","Ganancia por unidad"]].map(([k,lb])=>`<div class="o"><small>${ft(lb)}</small><b class="num" data-o="${k}">—</b></div>`).join("")}
   <div class="o big cost"><small>${t("Costo total puesto en bodega")}</small><b class="num" data-o="landed">—</b></div><div class="o big sale"><small>${t("Venta total estimada")}</small><b class="num" data-o="sales">—</b></div><div class="o big prof"><small>${t("Ganancia total del producto")}</small><b class="num" data-o="profit">—</b></div></div></article>`;
}
/* recalcula sin redibujar los campos */
let cvFirst=true;
function upd(){
 const P=P_();if(!P)return;setTerm(P);const ti=$("#eTitle");if(ti)ti.textContent=impName(P);
 if(V.tab==="pagos"){const s=$("#paySum");if(s)s.innerHTML=paySummary(P);return}
 if(V.tab!=="cost")return;
 const{rows,T}=C(P),cap=T.cap,pct=cap?T.vol/cap*100:0,over=cap&&T.vol>cap;
 $("#capm").innerHTML=`<div class="capm ${over?"over":""}"><div class="cr"><b class="num">${T.vol.toFixed(2)} m³</b><span>${cap?t("de {0} m³ · {1}%",cap.toFixed(2),Math.round(pct)):t("Elige el contenedor")}</span></div><div class="cbar"><i style="transform:scaleX(${Math.min(1,pct/100)})"></i></div><div class="cr sm"><span>${over?t("El volumen supera la capacidad del contenedor"):t("Espacio libre")}</span><b class="num">${cap?T.remaining.toFixed(2)+" m³":"—"}</b></div></div>`;
 fillCargo($("#cvis"),rows.map(r=>cap?r.vol/cap:0),cvFirst);cvFirst=false;
 $$(".prod").forEach(el=>{const r=rows[+el.dataset.li];if(!r)return;const set=(k,v)=>{const o=el.querySelector(`[data-o="${k}"]`);if(o)o.textContent=v};
  ["fobT","fr","daiA","iva","local","unit","sVat","pac","landed","sales","profitUnit","profit"].forEach(k=>set(k,money(r[k])));
  set("share",r.vol?t("{0} m³ · {1}% del volumen",r.vol.toFixed(2),(r.share*100).toFixed(1)):t("Sin volumen"));
  el.querySelector('[data-o="profit"]').closest(".o").classList.toggle("neg",r.profit<0);el.querySelector('[data-o="profitUnit"]').classList.toggle("neg",r.profitUnit<0)});
 $("#report").innerHTML=report(P,rows,T);
 $("#tA").innerHTML=tableSec(P,rows,T,"a");
 const tb=$("#tB");if(tb.contains(document.activeElement)&&document.activeElement.dataset.sd!=null)patchTables(P);else tb.innerHTML=tableSec(P,rows,T,"b");
}
function report(P,rows,T){
 const parts=[[TERM,T.fob,"#38BDF8"],[t("Flete"),T.fr,"#22D3EE"],["DAI",T.dai,"#A78BFA"],[t("IVA importación"),T.iva,"#F59E0B"],[t("Gastos locales"),T.loc,"#34D399"]].filter(x=>!(TERM==="CIF"&&x[1]===T.fr&&x[0]===t("Flete")));
 const m=(l,v,cls="")=>`<div class="m ${cls}"><small>${l}</small><b class="num">${v}</b></div>`;
 return`<header><span class="sn">4</span><div><h3>${t("Informe de la importación")}</h3><p>${TERM==="CIF"?t("El costo puesto en bodega incluye el valor CIF (con flete y seguro), DAI, IVA de importación y gastos locales."):t("El costo puesto en bodega incluye FOB, flete, DAI, IVA de importación y gastos locales.")}</p></div></header>
 <div class="landed"><div class="ldonut"><div class="donut" style="background:${donutBg(parts,T.landed)}"><span><b class="num">${money(T.landed)}</b><small>${t("Costo final")}</small></span></div><div><div class="lt"><span>${t("Costo puesto en bodega · {0} producto(s) · {1} m³",used(rows).length,T.vol.toFixed(2))}</span><b class="num">${money(T.landed)}</b></div>
  <div class="lbar">${T.landed?parts.map(([l,v,c])=>v>0?`<i style="flex:${v};background:${c}" title="${l}: ${money(v)}"></i>`:"").join(""):"<i style='flex:1'></i>"}</div>
  <div class="lg">${parts.map(([l,v,c])=>`<span><i style="background:${c}"></i>${l}<b class="num">${money(v)}</b><small>${T.landed?(v/T.landed*100).toFixed(1):"0.0"}%</small></span>`).join("")}</div></div></div></div>
 <div class="mg">${m(ft("Valor FOB total"),money(T.fob))}${TERM==="FOB"?m(t("Valor CIF (FOB + flete)"),money(T.fob+T.freight)):m(t("Flete"),t("Incluido en el CIF"))}${m(t("DAI total"),money(T.dai))}${m(t("IVA de importación"),money(T.iva))}${m(t("Impuestos (DAI + IVA)"),money(T.dai+T.iva))}${m(t("Costo total estimado"),money(T.landed),"hl")}</div>
 <h4>${t("Ventas y ganancia estimadas")}</h4>
 <div class="mg">${m(t("Ventas estimadas (IVA incluido)"),money(T.sales))}${m(t("IVA de las ventas"),money(T.salesVat))}${m(t("IVA neto estimado a pagar"),money(T.vatNet))}${m(t("Ganancia final estimada"),money(T.profit),T.profit<0?"bad":"ok")}${m(t("Margen sobre ventas netas"),T.margin.toFixed(2)+"%",T.margin<0?"bad":"")}</div>
 <details class="how"><summary>${I.info}${t("Cómo se calcula")}</summary>
  <p>${TERM==="CIF"?t("Compra CIF: el precio ya incluye flete y seguro, así que no se suma flete. Base DAI = valor CIF total. Gastos locales por producto = total × (volumen del producto ÷ volumen total). IVA de importación = (base + DAI) × {0}%.",(T.vat*100).toFixed(2)):t("Flete y gastos locales por producto = total × (volumen del producto ÷ volumen total). Base DAI = FOB total + flete asignado. IVA de importación = (base + DAI) × {0}%.",(T.vat*100).toFixed(2))}</p>
  <p>${t("IVA de la venta = {0} × {1} ÷ (1 + {1}) = {2}.",money(T.sales),T.vat.toFixed(2),`<b>${money(T.salesVat)}</b>`)}</p>
  <p>${t("Ganancia final = (venta {0} − IVA venta {1}) − pago a cuenta ({2}% de la venta sin IVA) {3} − (costo final {4} − IVA importación {5}) = {6}.",money(T.sales),money(T.salesVat),(T.pacRate*100).toFixed(2),money(T.pac),money(T.landed),money(T.iva),`<b>${money(T.profit)}</b>`)}</p></details>`;
}
const donutBg=(parts,tot)=>{if(!tot)return"rgba(120,175,245,.15)";let a=0;return"conic-gradient("+parts.filter(p=>p[1]>0).map(([l,v,c])=>{const s0=a;a+=v/tot*360;return`${c} ${s0}deg ${a}deg`}).join(",")+")"};
const used=rows=>rows.filter(r=>r.name||r.q||r.fob);
/* columnas: clave interna → texto traducido */
const H={prod:"Producto",sku:"SKU",q:"Cant.",fobu:"FOB unitario",fobt:"FOB total",fr:"Flete",daip:"DAI %",dai:"DAI",iva:"IVA importación",fdi:"FOB + DAI + IVA",loc:"Gastos locales",tot:"Costo total",unit:"Costo unitario",sale:"Precio venta",pu:"Ganancia por unidad",mg:"Margen %",
 disc:"Desc. %",fobd:"FOB con descuento",based:"Base DAI (con desc.)",daid:"DAI (con desc.)",ivad:"IVA (con desc.)",fdid:"FOB sin desc. + DAI + IVA",totd:"Costo total en bodega",unitd:"Costo unitario en bodega",saled:"Precio de venta (IVA incl.)",salest:"Venta total",pt:"Ganancia total"};
const PCT=new Set(["daip","disc","mg"]),INT=new Set(["q"]),TXT=new Set(["prod","sku"]),HL=new Set(["fdi","fdid","tot","totd"]),NEG=new Set(["pu","pt","mg"]);
function tData(rows,T,D){const U=used(rows),pct=(a,b)=>b?a/b*100:0;
 if(!D){const head=["prod","sku","q","fobu","fobt","fr","daip","dai","iva","fdi","loc","tot","unit","sale","pu","mg"];
  return{head,body:U.map(r=>[r.name||"—",r.sku||"",r.q,r.fob,r.fobT,r.fr,r.dai,r.daiA,r.iva,r.fobT+r.daiA+r.iva,r.local,r.landed,r.unit,r.sale,r.profitUnit,pct(r.profit,r.sNet)]),foot:["TOTAL","",T.qty,"",T.fob,T.freight,"",T.dai,T.iva,T.fob+T.dai+T.iva,T.local,T.landed,"","","",T.margin]}}
 const head=["prod","sku","q","fobu","disc","fobd","fr","based","daip","daid","ivad","fdid","loc","totd","unitd","saled","salest","pu","pt","mg"];
 return{head,body:U.map(r=>[r.name||"—",r.sku||"",r.q,r.fob,r.disc,r.fobD,r.fr,r.baseD,r.dai,r.daiD,r.ivaD,r.fobT+r.daiD+r.ivaD,r.local,r.landedD,r.unitD,{edit:1,i:rows.indexOf(r),v:r.saleD},r.salesD,r.profitUnitD,r.profitD,pct(r.profitD,r.salesD)]),
  foot:["TOTAL","",T.qty,"","",T.fobD,T.freight,"","",T.daiD,T.ivaD,T.fob+T.daiD+T.ivaD,T.local,T.landedD,"","",T.salesD,"",T.profitD,T.marginD]}}
const hName=k=>ft(H[k]);
const cell=(h,v)=>v&&v.edit?money(v.v):v===""||v==null?"":TXT.has(h)?String(v):PCT.has(h)?(+v).toFixed(2).replace(/\.00$/,"")+"%":INT.has(h)?intf(v):money(v);
function tHTML(tb,k,P){const cls=(h,v)=>`${TXT.has(h)?"":"r num"}${HL.has(h)?" hl":""}${NEG.has(h)&&typeof v==="number"&&v<0?" neg":""}`;
 return`<div class="tw"><table class="tbl ct"><thead><tr>${tb.head.map(h=>`<th class="${TXT.has(h)?"":"r"}${HL.has(h)?" hl":""}${h==="saled"?" ed":""}">${esc(hName(h))}</th>`).join("")}</tr></thead><tbody>${tb.body.map((r,ri)=>`<tr>${r.map((v,i)=>v&&v.edit?`<td class="r ed"><div class="mi sm"><span>${esc(DB.cfg.currency)}</span><input class="in num" type="number" min="0" step="0.01" data-sd="${v.i}" value="${esc(P.lines[v.i].saleD??"")}" placeholder="${esc(String(v.v||""))}" aria-label="${t("Precio de venta con descuento de {0}",esc(r[0]))}"></div></td>`:`<td class="${cls(tb.head[i],v)}" data-c="${k}-${ri}-${i}">${esc(cell(tb.head[i],v))}</td>`).join("")}</tr>`).join("")}<tr class="tot">${tb.foot.map((v,i)=>`<td class="${cls(tb.head[i],v)}" data-c="${k}-f-${i}"><b>${esc(cell(tb.head[i],v))}</b></td>`).join("")}</tr></tbody></table></div>`}
const tsum=T=>[[ft("FOB sin descuento"),money(T.fob)],[ft("FOB con descuento"),money(T.fobD)],[t("Ahorro en DAI + IVA"),money((T.dai+T.iva)-(T.daiD+T.ivaD)),"hl"],[t("Costo total en bodega"),money(T.landedD)],[t("Venta total"),money(T.salesD)],[t("Ganancia final"),money(T.profitD),T.profitD<0?"bad":"ok"],[t("Margen"),(T.marginD||0).toFixed(2)+"%",T.marginD<0?"bad":""]].map(([l,v,c])=>`<div class="m ${c||""}"><small>${l}</small><b class="num">${v}</b></div>`).join("");
function tableSec(P,rows,T,k){const B=k==="b",d=num(P.disc)||0,U=used(rows);
 const acts=U.length?`<div class="tacts"><button class="btn ghost sm" data-a="tcopy" data-t="${k}">${I.copy}${t("Copiar")}</button><button class="btn ghost sm" data-a="twa" data-t="${k}">${I.wa}WhatsApp</button><button class="btn ghost sm" data-a="txls" data-t="${k}">${I.xls}Excel</button></div>`:"";
 const hd=`<header><span class="sn">${B?"4c":"4b"}</span><div><h3>${B?t("Tabla con descuento del proveedor")+(d?" · "+d+"%":""):t("Tabla sin descuento")}</h3><p>${B?ft("El DAI y el IVA se calculan con el FOB con descuento y se suman al FOB sin descuento. Puedes escribir un precio de venta distinto en la columna resaltada."):(TERM==="CIF"?t("Cálculo normal: valor CIF completo (ya trae flete), DAI, IVA de importación y gastos locales."):t("Cálculo normal: FOB completo, flete, DAI, IVA de importación y gastos locales."))}</p></div>${acts}</header>`;
 if(!U.length)return hd+`<div class="empty sm"><p>${t("Agrega productos para ver la tabla.")}</p></div>`;
 if(!B)return hd+tHTML(tData(rows,T,false),"a",P)+`<div class="mg">${[[ft("FOB total"),money(T.fob)],[t("DAI + IVA"),money(T.dai+T.iva)],[ft("FOB + DAI + IVA"),money(T.fob+T.dai+T.iva)],[t("Costo total en bodega"),money(T.landed),"hl"],[t("Ganancia final"),money(T.profit),T.profit<0?"bad":"ok"],[t("Margen"),T.margin.toFixed(2)+"%"]].map(([l,v,c])=>`<div class="m ${c||""}"><small>${l}</small><b class="num">${v}</b></div>`).join("")}</div>`;
 return hd+(d?"":`<p class="note">${I.info}${t("Escribe el porcentaje en «Descuento del proveedor» (paso 1) para ver el ahorro.")}</p>`)+tHTML(tData(rows,T,true),"b",P)+`<div class="mg" id="tsum">${tsum(T)}</div>`}
function patchTables(P){const{rows,T}=C(P);[["a",tData(rows,T,false)],["b",tData(rows,T,true)]].forEach(([k,tb])=>{
  tb.body.forEach((r,ri)=>r.forEach((v,i)=>{const c=document.querySelector(`[data-c="${k}-${ri}-${i}"]`);if(c){c.textContent=cell(tb.head[i],v);c.classList.toggle("neg",NEG.has(tb.head[i])&&typeof v==="number"&&v<0)}}));
  tb.foot.forEach((v,i)=>{const c=document.querySelector(`[data-c="${k}-f-${i}"]`);if(c)c.innerHTML=`<b>${esc(cell(tb.head[i],v))}</b>`})});
 const m=$("#tsum");if(m)m.innerHTML=tsum(T)}
function tText(P,k){setTerm(P);const{rows,T}=C(P),U=used(rows),d=num(P.disc)||0,X=[`*${t("Costeo de importación")} · ${impName(P)}*`];
 if(k==="a"){X.push(`*${t("Tabla sin descuento")}*`,"");U.forEach((r,i)=>X.push(`${i+1}. ${r.name||"—"} × ${r.q}`,`   ${TERM} ${money(r.fobT)} · ${t("Flete")} ${money(r.fr)} · DAI ${money(r.daiA)} · IVA ${money(r.iva)}`,`   ${t("Costo unitario en bodega")} ${money(r.unit)} · ${t("Precio de venta")} ${money(r.sale)} · ${t("Ganancia por unidad")} ${money(r.profitUnit)}`));
  X.push("",`${t("Costo total en bodega")}: ${money(T.landed)}`,`*${t("Ganancia final")} ${money(T.profit)} · ${t("Margen")} ${T.margin.toFixed(2)}%*`);return X.join("\n")}
 X.push(`*${t("Tabla con descuento del proveedor")} (${d}%)*`,"");U.forEach((r,i)=>X.push(`${i+1}. ${r.name||"—"} × ${r.q}`,`   ${TERM} ${money(r.fobT)} → ${t("con desc.")} ${money(r.fobD)}`,`   ${t("Costo unitario en bodega")} ${money(r.unitD)} · ${t("Precio de venta")} ${money(r.saleD)} · ${t("Ganancia total")} ${money(r.profitD)}`));
 X.push("",`${t("Costo total en bodega")}: ${money(T.landedD)} · ${t("Ahorro en DAI + IVA")}: ${money((T.dai+T.iva)-(T.daiD+T.ivaD))}`,`*${t("Ganancia final")} ${money(T.profitD)} · ${t("Margen")} ${(T.marginD||0).toFixed(2)}%*`);return X.join("\n")}

/* ---------- Validación del flujo ----------
   Qué le falta a una importación para pasar a la etapa siguiente. f = campo a enfocar, tab = pestaña */
function needs(P,next){setTerm(P);const L=[],c=P.container||{},s=P.ship||{};
 if(next==="aprobada"){
  if(!String(P.desc||"").trim())L.push({l:t("Descripción de la importación"),tab:"cost",f:'[data-k="desc"]'});
  if(!P.supplierId)L.push({l:t("Proveedor"),tab:"cost",f:'[data-k="supplierId"]'});
  if(P.term!=="CIF"&&!(num((P.imp||{}).freight)>0))L.push({l:t("Flete internacional (compra FOB)"),tab:"cost",f:'[data-k="imp.freight"]'});
  if(!c.size||(c.size==="other"&&!(num(c.cbm)>0)))L.push({l:t("Tipo de contenedor"),tab:"cost",f:c.size==="other"?'[data-k="container.cbm"]':".ctp"});
  const ok=(P.lines||[]).filter(l=>String(l.name||"").trim()&&num(l.qty)>0&&num(l.fob)>0&&num(l.cbm)>0);
  if(!ok.length){const l=(P.lines||[])[0]||{},i=0,f=!String(l.name||"").trim()?"name":!(num(l.qty)>0)?"qty":!(num(l.fob)>0)?"fob":"cbm";
   L.push({l:ft("Al menos un producto con nombre, cantidad, FOB unitario y CBM"),tab:"cost",f:`[data-k="lines.${i}.${f}"]`})}
  (P.lines||[]).forEach((l,i)=>{const any=String(l.name||"").trim()||num(l.qty)||num(l.fob)||num(l.cbm);if(!any||!ok.length)return;
   const miss=[!String(l.name||"").trim()&&t("nombre"),!(num(l.qty)>0)&&t("cantidad"),!(num(l.fob)>0)&&TERM,!(num(l.cbm)>0)&&"CBM"].filter(Boolean);
   if(miss.length)L.push({l:t("Producto {0}: falta {1}",i+1,miss.join(", ")),tab:"cost",f:`[data-k="lines.${i}.${!String(l.name||"").trim()?"name":!(num(l.qty)>0)?"qty":!(num(l.fob)>0)?"fob":"cbm"}"]`})});
 }
 if(next==="transito"){
  if(!String(s.line||"").trim())L.push({l:t("Naviera"),tab:"seg",f:'[data-k="ship.line"]'});
  if(!String(s.cont||"").trim()&&!String(s.bl||"").trim())L.push({l:t("N.º de contenedor o de BL"),tab:"seg",f:'[data-k="ship.cont"]'});
 }
 return L}
/* revisa todo lo anterior a la etapa a la que se quiere llegar */
function needsUpTo(P,i){let L=[];for(let j=1;j<=i;j++)L=L.concat(needs(P,STAGES[j][0]));return L}
function needsBox(P,L,nx){modal(`<h2>${t("Faltan datos para pasar a «{0}»",t(nx[1]))}</h2><p class="mp">${t("Completa lo siguiente y vuelve a intentarlo:")}</p>
 <ul class="need">${L.map((x,i)=>`<li><button type="button" data-need="${i}"><span class="nx">${I.x}</span><span>${esc(x.l)}</span>${I.arrow}</button></li>`).join("")}</ul>
 <div class="mact"><span class="sp"></span><button class="btn ghost" data-a="close">${t("Cerrar")}</button><button class="btn pri" data-need="0">${t("Ir a completar")}</button></div>`);
 $$(".mod [data-need]").forEach(b=>b.onclick=()=>{const x=L[+b.dataset.need];closeModal();goField(P,x)})}
function goField(P,x){V.tab=x.tab;go(`#/imp/${P.id}/${x.tab}`);setTimeout(()=>{const el=$(x.f);if(!el)return;el.scrollIntoView({behavior:RM()?"auto":"smooth",block:"center"});const box=el.closest(".f,.ctp")||el;box.classList.add("err");setTimeout(()=>box.classList.remove("err"),2400);if(el.focus)el.focus({preventScroll:true})},120)}

/* ---------- Seguimiento ---------- */
function segTab(P){
 const i=stIdx(P),x=P.status==="cancelada",s=P.ship||(P.ship={}),nx=STAGES[i+1];
 const why={aprobada:"Revisaste costos y rentabilidad: queda autorizada para comprar.",orden:"Se crea la orden de compra con número único.",transito:"Escribe los datos del embarque cuando salga del puerto.",aduana:"El contenedor llegó y está en trámite de aduana.",recibida:"La mercadería llegó a tu bodega."};
 const miss=!x&&nx?needsUpTo(P,i+1):[];
 return`<section class="sec"><header><span class="sn">${I.arrow}</span><div><h3>${t("Etapa: {0}",esc(stLabel(P)))}</h3><p>${x?t("Esta importación está cancelada."):nx?t(why[nx[0]]):t("Importación completa.")}</p></div>
  <div class="tacts">${!x&&i>0?`<button class="btn ghost sm" data-a="stBack">${I.back}${t("Regresar etapa")}</button>`:""}${!x&&nx?`<button class="btn pri sm" data-a="stNext">${I.arrow}${t("Pasar a «{0}»",t(nx[1]))}</button>`:""}${x?`<button class="btn ghost sm" data-a="unCancel">${t("Reactivar")}</button>`:P.status!=="recibida"?`<button class="btn ghost sm danger" data-a="cancel">${t("Cancelar importación")}</button>`:""}</div></header>${miss.length?`<div class="needbox"><b>${I.info}${t("Para pasar a «{0}» falta:",t(nx[1]))}</b><ul>${miss.map((m,j)=>`<li><button type="button" class="lk sm" data-goneed="${j}">${esc(m.l)} ${I.arrow}</button></li>`).join("")}</ul></div>`:""}
  <div class="grid">${fld(t("Orden de compra"),inp("po",P.po,{ph:t("Se asigna al pasar a «Orden de compra»"),max:30}))}${fld(t("Factura del proveedor (monto a pagar)"),mon("invoice",P.invoice,money(invoiceTotal(P)).replace(DB.cfg.currency,""))+`<small class="hint">${num(P.disc)>0?ft("Si lo dejas vacío se usa el FOB con descuento del costeo."):ft("Si lo dejas vacío se usa el FOB del costeo.")}</small>`)}</div></section>
 ${puBox(P)}
 <section class="sec"><header><span class="sn">${I.ship}</span><div><h3>${t("Embarque")}</h3><p>${t("Datos de la naviera para seguir el contenedor.")}</p></div></header>
  <div class="grid">${fld(t("Naviera"),inp("ship.line",s.line,{ph:t("Ej. Maersk, MSC, CMA CGM"),max:60}))}${fld(t("N.º de BL"),inp("ship.bl",s.bl,{max:40,ph:"Bill of lading"}))}${fld(t("N.º de contenedor"),inp("ship.cont",s.cont,{max:20,ph:t("Ej. MSKU1234567")}))}
   ${fld(t("Estado del embarque"),`<select class="in" data-k="ship.state"><option value="">${t("Sin estado")}</option>${SHIP_ST.map(z=>`<option value="${z}" ${s.state===z?"selected":""}>${t(z)}</option>`).join("")}</select>`)}
   ${fld(t("Salida (ETD)"),inp("ship.etd",s.etd,{type:"date"}))}${fld(t("Llegada estimada (ETA)"),inp("ship.eta",s.eta,{type:"date"}))}${fld(t("Llegada real"),inp("ship.arrived",s.arrived,{type:"date"}))}</div></section>
 <section class="sec"><header><span class="sn">${I.cal}</span><div><h3>${t("Historial")}</h3></div></header><ul class="hist">${(P.hist||[]).slice().reverse().map(h=>`<li><i></i><b>${esc(t((STAGES.find(z=>z[0]===h.s)||[0,h.s==="cancelada"?"Cancelada":h.s])[1]))}</b><small>${new Date(h.at).toLocaleString(LOC(),{dateStyle:"medium",timeStyle:"short"})}</small></li>`).join("")}</ul></section>`;
}
/* compra e inventario de esta importación */
function puBox(P){const pu=DB.purchases.find(x=>x.importId===P.id);if(P.status==="cancelada")return"";
 const n=pu&&pu.status==="registrada"?pu.lines.reduce((a,l)=>a+(num(l.qty)||0),0):0;
 return`<section class="sec pubox"><header><span class="sn">${OI.buy}</span><div><h3>${t("Compra e inventario")}</h3><p>${!pu?t("Al aprobar la importación se crea su compra internacional en Compras."):pu.status==="registrada"?t("Compra {0} registrada · {1} unidades entraron al inventario.",esc(pu.num),intf(n)):P.status==="recibida"?t("La compra {0} está lista para registrar.",esc(pu.num)):t("Compra {0} creada. Se registra cuando la importación esté «Recibida».",esc(pu.num))}</p></div>
 ${pu?`<a class="btn ${P.status==="recibida"&&pu.status==="pendiente"?"pri":""} sm" href="#/compra/${pu.id}">${OI.buy}${pu.status==="registrada"?t("Ver compra"):P.status==="recibida"?t("Registrar compra"):t("Ver compra")}</a>`:""}</header></section>`}

/* ---------- Pagos ---------- */
const PMI={"Transferencia":ic('<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>'),"Carta de crédito":ic('<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h3"/><circle cx="16" cy="17" r="1.6"/>'),"Tarjeta":ic('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>'),"Efectivo":I.cash,"Otro":ic('<circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/>')};
const pIcon=m=>PMI[m]||PMI["Otro"];
function ring(pc,sz=112){const r=(sz-12)/2,c=2*Math.PI*r;return`<svg class="ring" viewBox="0 0 ${sz} ${sz}" width="${sz}" height="${sz}" aria-hidden="true"><defs><linearGradient id="gcy" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22D3EE"/><stop offset="1" stop-color="#34D399"/></linearGradient></defs><circle cx="${sz/2}" cy="${sz/2}" r="${r}" class="rb"/><circle cx="${sz/2}" cy="${sz/2}" r="${r}" class="rf" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-Math.min(1,pc))}"/></svg>`}
function paySummary(P){const tt=invoiceTotal(P),p=paid(P),bal=tt-p,pc=tt?p/tt:0,done=bal<=0.005&&tt>0;
 return`<div class="pcard ${done?"done":""}"><div class="pring">${ring(pc)}<b class="num">${Math.round(Math.min(1,pc)*100)}%</b><small>${t("pagado")}</small></div>
  <div class="pmain"><small>${done?t("Pagado al 100%"):t("Saldo pendiente")}</small><b class="num">${money(Math.max(0,bal))}</b>
   <dl><div><dt>${t("Factura del proveedor")}</dt><dd class="num">${money(tt)}</dd></div><div><dt>${t("Pagado")}</dt><dd class="num">${money(p)}</dd></div><div><dt>${t("Pagos")}</dt><dd class="num">${(P.payments||[]).filter(x=>num(x.amount)>0).length}</dd></div></dl></div></div>
 <p class="hint">${num(P.disc)>0?ft("El monto viene del FOB con descuento del costeo o de la factura que escribas en Seguimiento."):ft("El monto viene del FOB del costeo o de la factura que escribas en Seguimiento.")}</p>`}
function payTab(P){const L=(P.payments||[]).map((x,i)=>({...x,i})).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
 return`<section class="sec"><header><span class="sn">${I.cash}</span><div><h3>${t("Pagos al proveedor")}</h3><p>${t("Anticipos y saldos de la factura de compra.")}</p></div>${stIdx(P)>=2?`<button class="btn pri sm" data-a="addPay">${I.plus}${t("Registrar pago")}</button>`:""}</header>${stIdx(P)<2?`<div class="banner wait">${I.info}<div><b>${t("Aún sin orden de compra")}</b><span>${t("Los pagos al proveedor se registran cuando la importación pasa a «Orden de compra».")}</span></div><a class="btn sm" href="#/imp/${P.id}/seg">${I.arrow}${t("Ir a seguimiento")}</a></div>`:`<div id="paySum">${paySummary(P)}</div>`}</section>
 <section class="sec"><header><span class="sn">${I.cal}</span><div><h3>${t("Historial de pagos")}</h3><p>${t("Toca un pago para editarlo.")}</p></div></header>
 ${L.length?`<ol class="ptl">${L.map((x,k)=>`<li class="${V.newPay===x.id?"new":""}"><button type="button" class="pitem" data-a="editPay" data-i="${x.i}" aria-label="${t("Editar pago {0}",k+1)}">
   <span class="pic">${pIcon(x.method)}</span>
   <span class="pinfo"><small>${t("Pago {0}",k+1)} · ${dLabel(x.date)}</small><b class="num">${money(num(x.amount)||0)}</b><span class="pmeta"><em>${esc(t(x.method||"Otro"))}</em>${x.note?`<span>${esc(x.note)}</span>`:""}</span></span>
   <span class="pgo">${I.arrow}</span></button></li>`).join("")}</ol>`:`<div class="empty sm">${I.cash}<p>${t("Sin pagos registrados.")}</p>${stIdx(P)>=2?`<button class="btn pri" data-a="addPay">${I.plus}${t("Registrar pago")}</button>`:""}</div>`}</section>`;
}
function payForm(P,i){
 const ed=i!=null,x=ed?P.payments[i]:{date:today(),amount:"",method:"Transferencia",note:""};
 const tt=invoiceTotal(P),other=paid(P)-(ed?num(x.amount)||0:0),left=Math.max(0,tt-other);
 const q=[[t("Anticipo 30%"),tt*.3],[t("50%"),tt*.5],[t("Saldo completo"),left]].filter(([,v])=>v>0.004);
 modal(`<h2>${ed?t("Editar pago"):t("Registrar pago")}</h2><p class="mp">${esc(impName(P))}${supName(P.supplierId)?" · "+esc(supName(P.supplierId)):""}</p>
 <form id="payF" class="pform">
  <div class="pf"><label for="pf-a">${t("¿Cuánto pagaste?")}</label><div class="mi big"><span>${esc(DB.cfg.currency)}</span><input class="in num" id="pf-a" name="amount" type="number" inputmode="decimal" min="0" step="0.01" required value="${esc(x.amount)}" placeholder="0.00"></div>
   <div class="qa">${q.map(([l,v])=>`<button type="button" data-q="${(Math.round(v*100)/100).toFixed(2)}">${l}<small class="num">${money(v)}</small></button>`).join("")}</div></div>
  <div class="pf"><label for="pf-d">${t("Fecha del pago")}</label><input class="in" id="pf-d" name="date" type="date" required value="${esc(x.date||today())}"></div>
  <fieldset class="pf"><legend>${t("Método")}</legend><div class="pm">${PAY_METHODS.map(m=>`<label class="pmo"><input type="radio" name="method" value="${m}" ${x.method===m?"checked":""}><span>${pIcon(m)}${t(m)}</span></label>`).join("")}</div></fieldset>
  <div class="pf"><label for="pf-n">${t("Nota")} <small>(${t("Opcional")})</small></label><input class="in" id="pf-n" name="note" maxlength="80" value="${esc(x.note)}" placeholder="${t("Ej. Anticipo 30%")}"></div>
  <div class="pprev" id="pPrev"></div>
  <div class="mact">${ed?`<button type="button" class="btn ghost danger" data-a="rmPay" data-i="${i}">${I.trash}${t("Eliminar")}</button>`:""}<span class="sp"></span><button type="button" class="btn ghost" data-a="close">${t("Cancelar")}</button><button class="btn pri">${I.check}${t("Guardar pago")}</button></div>
 </form>`);
 const f=$("#payF"),prev=()=>{const a=num(f.amount.value)||0,np=other+a,pc=tt?Math.min(1,np/tt):0,b=tt-np;
  $("#pPrev").innerHTML=`<div class="pr1"><span>${t("Con este pago")}</span><b class="num">${t("{0} de {1}",money(np),money(tt))}</b></div><div class="cbar"><i style="transform:scaleX(${pc})"></i></div><div class="pr1 sm"><span>${b<-0.005?t("Pagas {0} de más",money(-b)):t("Saldo después del pago")}</span><b class="num ${b<-0.005?"neg":""}">${money(Math.max(0,b))}</b></div>`};
 prev();f.amount.addEventListener("input",prev);
 f.querySelectorAll("[data-q]").forEach(bq=>bq.onclick=()=>{f.amount.value=bq.dataset.q;prev();f.amount.focus()});
 f.onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f));if(!(num(d.amount)>0)){f.amount.focus();toast(t("Escribe un monto mayor que 0."));return}
  P.payments=P.payments||[];if(ed)Object.assign(P.payments[i],d);else{const n={id:"p-"+uid(),...d};P.payments.push(n);V.newPay=n.id}
  touch(P);closeModal();render();toast(ed?t("Pago actualizado"):t("Pago registrado"));setTimeout(()=>{V.newPay=null},600)};
 setTimeout(()=>f.amount.focus(),60)}

/* ---------- Notas ---------- */
function notesTab(P){
 return`<section class="sec"><header><span class="sn">${I.note}</span><div><h3>${t("Notas")}</h3><p>${t("Acuerdos con el proveedor, control de calidad, pendientes.")}</p></div></header><textarea class="in ta" data-k="notes" rows="6" placeholder="${t("Escribe aquí…")}">${esc(P.notes)}</textarea></section>
 <section class="sec"><header><span class="sn">${I.link}</span><div><h3>${t("Documentos")}</h3><p>${t("Enlaces a la factura comercial, packing list, BL, póliza o fotos (Google Drive, Dropbox, correo).")}</p></div><button class="btn sm" data-a="addDoc">${I.plus}${t("Agregar documento")}</button></header>
 ${(P.docs||[]).length?`<ul class="docs">${P.docs.map((d,i)=>`<li><span class="di">${I.note}</span><input class="in" data-k="docs.${i}.label" value="${esc(d.label)}" placeholder="${t("Nombre (ej. Packing list)")}" aria-label="${t("Nombre del documento")}"><input class="in" data-k="docs.${i}.url" value="${esc(d.url)}" placeholder="https://…" aria-label="${t("Enlace del documento")}">${d.url&&/^https?:\/\//.test(d.url)?`<a class="btn ghost sm" href="${esc(d.url)}" target="_blank" rel="noopener">${t("Abrir")}</a>`:""}<button class="btn ghost sm danger" data-a="rmDoc" data-i="${i}" aria-label="${t("Quitar documento")}">${I.trash}</button></li>`).join("")}</ul>`:`<div class="empty sm">${I.link}<p>${t("Sin documentos.")}</p></div>`}</section>`;
}

/* ---------- Simulador de contenedores ---------- */
const EFF=0.88; /* aprovechamiento real: espacio que se pierde entre cajas y al estibar */
const S_=()=>DB.sim||(DB.sim=SIM_DEF());
function fitBox(l,w,h,k){/* cuántas cajas iguales caben, probando las 6 orientaciones */
 const c=CTYPES[k];if(!c||!(l>0&&w>0&&h>0))return 0;const D=[c.L*100,c.W*100,c.H*100];
 return Math.max(...[[l,w,h],[l,h,w],[w,l,h],[w,h,l],[h,l,w],[h,w,l]].map(([a,b,e])=>Math.floor(D[0]/a)*Math.floor(D[1]/b)*Math.floor(D[2]/e)))}
function simCalc(S,k){
 const cap=ctCap(k),pay=(CTYPES[k]||{}).kg||0;
 const L=S.lines.map(l=>{const q=num(l.qty)||0,u=S.mode==="box"?(num(l.l)||0)*(num(l.w)||0)*(num(l.h)||0)/1e6:num(l.cbm)||0,kg=(num(l.kg)||0)*q;
  const fit=S.mode==="box"?fitBox(num(l.l),num(l.w),num(l.h),k):(u?Math.floor(cap*EFF/u):0);return{...l,q,u,vol:u*q,kgT:kg,fit}});
 const vol=L.reduce((a,x)=>a+x.vol,0),kg=L.reduce((a,x)=>a+x.kgT,0);
 return{L,vol,kg,cap,pay,pct:cap?vol/cap:0,kpct:pay?kg/pay:0,need:Math.max(cap?Math.ceil(vol/(cap*EFF)):0,pay?Math.ceil(kg/pay):0)}}
function bestType(S){const dry=["20","40","40hc","45hc"];for(const k of dry){const r=simCalc(S,k);if(r.vol<=r.cap*EFF&&r.kg<=r.pay)return k}return null}
function simView(){
 const S=S_(),k=S.type,T=CTYPES[k],box=S.mode==="box";
 const imps=DB.imports.filter(P=>(P.lines||[]).some(l=>num(l.cbm)>0));
 return`<div class="phead"><div><h1>${t("Simulador de contenedores")}</h1><p class="psub">${t("Mira cuánto ocupa tu carga en cada tipo de contenedor antes de comprar.")}</p></div>
  ${imps.length?`<label class="impsel glass">${I.ship}<select class="in" id="simImp" aria-label="${t("Cargar productos de una importación")}"><option value="">${t("Cargar productos de una importación…")}</option>${imps.map(P=>`<option value="${P.id}">${esc(impName(P))}</option>`).join("")}</select></label>`:""}</div>
 <section class="sec">${ctPicker(k,"data-st")}</section>
 <section class="stage">
  <div class="stage3">${cont3d(k,S.lines.map((l,i)=>({c:SEGC[i%SEGC.length]})),{scale:fitScale(T.L,k==="45hc"?40:k.startsWith("40")?44:58,innerWidth<1180?60:720),cls:"big"})}
   <div class="slegend" id="sLeg"></div></div>
  <div class="sstats"><div class="sh"><b>${T.code}</b><span>${t(CNAME[T.fam])}</span></div>
   <dl class="dims"><div><dt>${t("Largo interior")}</dt><dd class="num">${T.L.toFixed(2)} m</dd></div><div><dt>${t("Ancho")}</dt><dd class="num">${T.W.toFixed(2)} m</dd></div><div><dt>${t("Alto")}</dt><dd class="num">${T.H.toFixed(2)} m</dd></div><div><dt>${t("Capacidad")}</dt><dd class="num">${f2(ctCap(k))} m³</dd></div><div><dt>${t("Carga máxima")}</dt><dd class="num">${intf(T.kg)} kg</dd></div></dl>
   <div id="sGauge"></div></div>
 </section>
 <div id="sRec"></div>
 <section class="sec"><header><span class="sn">${I.box}</span><div><h3>${t("Carga")}</h3><p>${box?t("Escribe las medidas de la caja master en centímetros. Se prueban las 6 posiciones para ver cuántas caben."):t("Escribe el volumen por unidad en m³, como en el costeo.")}</p></div>
  <div class="seg2" role="group" aria-label="${t("Cómo medir la carga")}"><button type="button" data-sm="box" class="${box?"on":""}" aria-pressed="${box}">${t("Medidas de caja")}</button><button type="button" data-sm="cbm" class="${!box?"on":""}" aria-pressed="${!box}">${t("m³ por unidad")}</button></div></header>
  <div class="slines">${S.lines.map((l,i)=>`<div class="sline" style="--pc:${SEGC[i%SEGC.length]}"><i class="sdot"></i>
   ${fld(t("Producto"),`<input class="in" data-s="${i}.name" value="${esc(l.name)}" placeholder="${t("Ej. Caja triciclo")}" maxlength="80">`,"sn2")}
   ${box?["l","w","h"].map((d,j)=>fld([t("Largo"),t("Ancho"),t("Alto")][j]+" (cm)",`<input class="in num" type="number" min="0" step="0.1" data-s="${i}.${d}" value="${esc(l[d])}" placeholder="0">`)).join(""):fld(t("m³ por unidad"),`<input class="in num" type="number" min="0" step="0.001" data-s="${i}.cbm" value="${esc(l.cbm)}" placeholder="0.000">`)}
   ${fld(t("Cantidad"),`<input class="in num" type="number" min="0" step="1" data-s="${i}.qty" value="${esc(l.qty)}" placeholder="0">`)}
   ${fld(t("Peso por unidad (kg)"),`<input class="in num" type="number" min="0" step="0.1" data-s="${i}.kg" value="${esc(l.kg)}" placeholder="0">`)}
   <div class="sout" data-so="${i}"></div>
   <button class="btn ghost sm danger" data-a="sRm" data-i="${i}" ${S.lines.length>1?"":"disabled"} aria-label="${t("Quitar producto")}">${I.trash}</button></div>`).join("")}</div>
  <button class="btn ghost wide" data-a="sAdd">${I.plus}${t("Agregar producto")}</button></section>
 <section class="sec"><header><span class="sn">${I.container}</span><div><h3>${t("Comparar contenedores")}</h3><p>${t("La misma carga en cada tamaño estándar. La línea marca el {0}% que se aprovecha en la práctica.",Math.round(EFF*100))}</p></div></header><div class="cmp" id="sCmp"></div></section>`;
}
function simUpd(first){
 const S=S_(),k=S.type,R=simCalc(S,k),pc=Math.round(R.pct*100),kp=Math.round(R.kpct*100),best=bestType(S);
 fillCargo($(".stage .c3d"),R.L.map(x=>R.cap?x.vol/R.cap:0),first);
 const st=R.pct>1?"bad":R.pct>EFF?"warn":"ok";
 $("#sGauge").innerHTML=`<div class="sring"><div class="pring">${ring(Math.min(1,R.pct),132)}<b class="num">${pc}%</b><small>${t("Utilización")}</small></div><dl class="dims"><div><dt>${t("Volumen")}</dt><dd class="num">${f2(R.vol)} m³</dd></div><div><dt>${t("Espacio libre")}</dt><dd class="num">${f2(Math.max(0,R.cap-R.vol))} m³</dd></div><div><dt>${t("Bultos")}</dt><dd class="num">${intf(R.L.reduce((a,x)=>a+x.q,0))}</dd></div></dl></div><div class="gauge ${st}"><div class="gh"><span>${t("Volumen ocupado")}</span><b class="num">${pc}%</b></div><div class="cbar"><i style="transform:scaleX(${Math.min(1,R.pct)})"></i><em style="left:${EFF*100}%"></em></div><small class="num">${f2(R.vol)} m³ ${t("de")} ${f2(R.cap)} m³ · ${R.pct<=1?t("libre {0} m³",f2(R.cap-R.vol)):t("sobran {0} m³",f2(R.vol-R.cap))}</small></div>
  <div class="gauge ${R.kpct>1?"bad":"ok"}"><div class="gh"><span>${t("Peso")}</span><b class="num">${kp}%</b></div><div class="cbar"><i style="transform:scaleX(${Math.min(1,R.kpct)})"></i></div><small class="num">${intf(Math.round(R.kg))} kg ${t("de")} ${intf(R.pay)} kg</small></div>
  <p class="verdict ${st}">${R.vol===0?t("Agrega productos para ver cómo se llena."):R.pct>1||R.kpct>1?t("No cabe en un solo {0}. Necesitas {1} contenedores de este tipo.",CTYPES[k].code,R.need):R.pct>EFF?t("Cabe justo. En la práctica se aprovecha cerca del {0}%: revisa la estiba con tu agente.",Math.round(EFF*100)):t("Cabe con holgura.")}</p>`;
 $("#sLeg").innerHTML=R.L.filter(x=>x.vol>0).map((x,i)=>`<span><i style="background:${SEGC[R.L.indexOf(x)%SEGC.length]}"></i>${esc(x.name||t("Producto {0}",R.L.indexOf(x)+1))}<b class="num">${f2(x.vol)} m³</b></span>`).join("");
 R.L.forEach((x,i)=>{const o=$(`[data-so="${i}"]`);if(o)o.innerHTML=`<span><small>${t("Volumen")}</small><b class="num">${f2(x.vol)} m³</b></span><span><small>${t("Peso")}</small><b class="num">${intf(Math.round(x.kgT))} kg</b></span><span><small>${t("Caben solos")}</small><b class="num">${x.fit?intf(x.fit):"—"}</b></span>`});
 $("#sRec").innerHTML=R.vol>0?`<div class="rec glass">${I.star}<div>${best?`<b>${t("Recomendado: {0}",CTYPES[best].code)}</b><span>${t("El contenedor más pequeño donde cabe tu carga con margen.")}</span>`:`<b>${t("Tu carga necesita más de un contenedor")}</b><span>${t("Con {0}: {1} contenedores.",CTYPES["40hc"].code,simCalc(S,"40hc").need)}</span>`}</div>${best&&best!==k?`<button class="btn pri sm" data-st="${best}">${t("Ver en {0}",CTYPES[best].code)}</button>`:""}</div>`:"";
 $("#sCmp").innerHTML=["20","20hc","40","40hc","45hc"].map(c=>{const r=simCalc(S,c),p=r.pct;return`<button type="button" class="cmpr ${c===k?"on":""} ${p>1?"bad":p>EFF?"warn":"ok"}" data-st="${c}"><b>${CTYPES[c].code}</b><span class="cbar"><i style="transform:scaleX(${Math.min(1,p)})"></i><em style="left:${EFF*100}%"></em></span><span class="num">${Math.round(p*100)}%</span><small>${p>1||r.kpct>1?t("{0} contenedores",r.need):c===best?t("Recomendado"):p>EFF?t("Justo"):t("Cabe")}</small></button>`}).join("");
}
function simFromImport(P){const S=S_();S.mode="cbm";S.lines=P.lines.filter(l=>num(l.cbm)>0).map(l=>({id:"c-"+uid(),name:l.name,l:"",w:"",h:"",qty:l.qty,kg:"",cbm:l.cbm}));
 const sz=(P.container||{}).size;if(CTYPES[sz])S.type=sz;persist();go("#/simulador");toast(t("Productos cargados en el simulador"))}

/* ---------- Proveedores ---------- */
function supView(){
 return`<div class="phead"><div><h1>${t("Proveedores")}</h1><p class="psub">${t("Lo que compras a cada uno y lo que les debes")}</p></div><button class="btn pri" data-a="newSup">${I.plus}${t("Nuevo proveedor")}</button></div>
 ${DB.suppliers.length?`<div class="sgrid">${DB.suppliers.map(s=>{const L=DB.imports.filter(P=>P.supplierId===s.id),fob=L.reduce((a,P)=>a+C(P).T.fob,0),owe=L.filter(isActive).reduce((a,P)=>a+Math.max(0,invoiceTotal(P)-paid(P)),0);
  return`<article class="scard"><header><span class="av">${esc((s.name||"?").slice(0,2).toUpperCase())}</span><div><b>${esc(s.name)}</b><small>${esc(t(s.country||""))}${s.contact?" · "+esc(s.contact):""}</small></div><button class="btn ghost sm" data-a="editSup" data-id="${s.id}">${t("Editar")}</button></header>
  <div class="sst"><span><small>${t("Importaciones")}</small><b>${L.length}</b></span><span><small>${t("FOB comprado")}</small><b class="num">${money(fob)}</b></span><span><small>${t("Saldo pendiente")}</small><b class="num ${owe>0?"warn":""}">${money(owe)}</b></span></div>
  ${s.notes?`<p>${esc(s.notes)}</p>`:""}<footer>${s.email?`<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`:""}${s.phone?`<a href="https://wa.me/${esc(String(s.phone).replace(/\D/g,""))}" target="_blank" rel="noopener">${I.wa}${esc(s.phone)}</a>`:""}</footer></article>`}).join("")}</div>`:`<section class="card"><div class="empty">${I.users}<p>${t("Registra a tus proveedores para ver cuánto les has comprado y cuánto les debes.")}</p><button class="btn pri" data-a="newSup">${I.plus}${t("Nuevo proveedor")}</button></div></section>`}`;
}
function supForm(s){s=s||{id:"",name:"",country:"China",contact:"",phone:"",email:"",notes:""};
 modal(`<h2>${s.id?t("Editar proveedor"):t("Nuevo proveedor")}</h2><form id="supF" class="grid">
  <div class="f s2"><label for="sf-n">${t("Nombre de la empresa")}</label><input class="in" id="sf-n" name="name" required maxlength="100" value="${esc(s.name)}"></div>
  <div class="f"><label for="sf-c">${t("País")}</label><select class="in" id="sf-c" name="country">${COUNTRIES.map(x=>`<option value="${x}" ${s.country===x?"selected":""}>${t(x)}</option>`).join("")}</select></div>
  <div class="f"><label for="sf-p">${t("Persona de contacto")}</label><input class="in" id="sf-p" name="contact" maxlength="80" value="${esc(s.contact)}"></div>
  <div class="f"><label for="sf-t">${t("Teléfono / WhatsApp")}</label><input class="in" id="sf-t" name="phone" type="tel" maxlength="30" value="${esc(s.phone)}"></div>
  <div class="f"><label for="sf-e">${t("Correo")}</label><input class="in" id="sf-e" name="email" type="email" maxlength="100" value="${esc(s.email)}"></div>
  <div class="f s2"><label for="sf-o">${t("Notas")}</label><textarea class="in" id="sf-o" name="notes" rows="3">${esc(s.notes)}</textarea></div>
  <div class="mact s2">${s.id?`<button type="button" class="btn ghost danger" data-a="delSup" data-id="${s.id}">${I.trash}${t("Eliminar")}</button>`:""}<span class="sp"></span><button type="button" class="btn ghost" data-a="close">${t("Cancelar")}</button><button class="btn pri">${I.check}${t("Guardar")}</button></div></form>`);
 $("#supF").onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));if(!d.name.trim())return;
  if(s.id)Object.assign(DB.suppliers.find(x=>x.id===s.id),d);else{const n={id:"s-"+uid(),...d};DB.suppliers.push(n);if(V.route==="imp"){const P=P_();P.supplierId=n.id;touch(P)}}
  persist(true);closeModal();render();toast(t("Proveedor guardado"))};
 setTimeout(()=>$("#sf-n").focus(),50)}

/* ---------- Ajustes ---------- */
function cfgView(){const c=DB.cfg;
 return`<div class="phead"><div><h1>${t("Ajustes")}</h1><p class="psub">${t("Tu empresa, impuestos y contenedores")}</p></div></div>
 <section class="sec"><header><span class="sn">${I.globe}</span><div><h3>${t("Idioma")}</h3><p>${t("Cambia el idioma de toda la app. Tus datos no cambian.")}</p></div>${langSw()}</header></section>
 <section class="sec"><header><span class="sn">${HI.sun}</span><div><h3>${t("Apariencia")}</h3><p>${t("Elige entre el tema claro de cristal o el oscuro.")}</p></div><div class="seg2" role="group" aria-label="${t("Apariencia")}">${[["light","Claro"],["dark","Oscuro"]].map(([k,l])=>`<button type="button" data-setth="${k}" aria-pressed="${(DB.cfg.theme||"light")===k}" class="${(DB.cfg.theme||"light")===k?"on":""}">${t(l)}</button>`).join("")}</div></header></section>
 <section class="sec"><header><span class="sn">${I.cog}</span><div><h3>${t("Empresa e impuestos")}</h3><p>${t("Se usan en todos los costeos nuevos. Cada importación puede cambiar su IVA.")}</p></div></header><div class="grid">
  ${fld(t("Nombre de la empresa"),`<input class="in" data-c="company" value="${esc(c.company)}" maxlength="80">`)}${fld(t("Tu nombre (para el saludo)"),`<input class="in" data-c="user" value="${esc(c.user||"")}" maxlength="40" placeholder="${t("Opcional")}">`)}
  ${fld(t("País"),`<input class="in" data-c="country" value="${esc(c.country)}" maxlength="40">`)}${fld(t("Símbolo de moneda"),`<input class="in" data-c="currency" value="${esc(c.currency)}" maxlength="4">`)}
  ${fld(t("IVA (%)"),`<div class="mi r"><input class="in num" type="number" step="0.01" min="0" data-c="vat" value="${esc(c.vat)}"><span>%</span></div>`)}
  ${fld(t("Pago a cuenta / anticipo de renta (% de la venta sin IVA)"),`<div class="mi r"><input class="in num" type="number" step="0.01" min="0" data-c="pac" value="${esc(c.pac)}"><span>%</span></div><small class="hint">${t("En El Salvador es 1.75%. Escribe 0 si en tu país no aplica.")}</small>`,"s2")}
  ${fld(t("Tasas de DAI disponibles (separadas por coma)"),`<input class="in num" data-c="dai" value="${esc(c.dai.join(", "))}">`,"s2")}</div></section>
 <section class="sec"><header><span class="sn">${I.container}</span><div><h3>${t("Capacidad de los contenedores")}</h3><p>${t("Metros cúbicos útiles que usas para calcular el espacio libre.")}</p></div></header><div class="grid">${CORDER.map(k=>fld(esc(ctName(k)),`<div class="mi r"><input class="in num" type="number" step="0.1" min="0" data-cc="${k}" value="${ctCap(k)}"><span>m³</span></div>`)).join("")}</div></section>
 <section class="sec"><header><span class="sn">${I.down}</span><div><h3>${t("Copia de seguridad")}</h3><p>${t("Tus datos están guardados en este equipo. Descarga una copia con frecuencia o pásala a otro equipo.")}</p></div></header>
  <div class="tacts left"><button class="btn" data-a="backup">${I.down}${t("Descargar copia")}</button><label class="btn ghost">${I.up}${t("Restaurar copia")}<input type="file" accept="application/json" id="restore" hidden></label><button class="btn ghost" data-a="demo">${t("Cargar datos de ejemplo")}</button><button class="btn ghost danger" data-a="wipe">${I.trash}${t("Borrar todo")}</button></div></section>`;
}

/* ---------- Tema claro / oscuro ---------- */
function setTheme(th){const l=document.getElementById("lightcss");if(l)l.disabled=th==="dark";const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=th==="dark"?"#050F21":"#E4EEF9";document.documentElement.dataset.mode=th}

/* ---------- Modal y avisos ---------- */
function modal(html){closeModal();const m=document.createElement("div");m.className="mod";m.innerHTML=`<div class="mbg" data-a="close"></div><div class="mbox" role="dialog" aria-modal="true">${html}</div>`;document.body.appendChild(m);document.addEventListener("keydown",escClose)}
function closeModal(){const m=$(".mod");if(m)m.remove();document.removeEventListener("keydown",escClose)}
function escClose(e){if(e.key==="Escape")closeModal()}
function confirmBox(ti,msg,ok,label){modal(`<h2>${ti}</h2><p class="mp">${msg}</p><div class="mact"><span class="sp"></span><button class="btn ghost" data-a="close">${t("Cancelar")}</button><button class="btn danger-solid" id="okB">${label||t("Eliminar")}</button></div>`);$("#okB").onclick=()=>{closeModal();ok()};$("#okB").focus()}
let toastT;function toast(x){let e=$("#toast");if(!e){e=document.createElement("div");e.id="toast";e.setAttribute("role","status");document.body.appendChild(e)}e.textContent=x;e.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove("on"),2600)}

/* ---------- Excel / PDF ---------- */
let xlsxP=null;function loadXLSX(){return xlsxP||(xlsxP=new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";s.onload=()=>ok(window.XLSX);s.onerror=()=>{xlsxP=null;no()};document.head.appendChild(s)}))}
const fname=P=>(impName(P).replace(/[^\w\- ]+/g,"").trim().slice(0,40)||"importacion").replace(/\s+/g,"-");
function xlsxAll(P){setTerm(P);loadXLSX().then(X=>{const{rows,T}=C(P),wb=X.utils.book_new(),q=v=>Math.round(v*100)/100,sz=(P.container||{}).size;
 const res=[[t("RESUMEN DE IMPORTACIÓN")+" · "+DB.cfg.company],[t("Descripción"),impName(P)],[t("Término de compra"),TERM],[t("Número"),P.num||""],[t("Proveedor"),supName(P.supplierId)],[t("País"),t(P.country||"")],[t("Contenedor"),ctName(sz)],[t("Capacidad (m³)"),T.cap],[t("Volumen total (m³)"),q(T.vol)],[],[ft("Valor FOB total"),q(T.fob)],[t("Flete internacional"),q(T.freight)],[t("Gastos locales"),q(T.local)],[t("DAI total"),q(T.dai)],[t("IVA de importación"),q(T.iva)],[t("Costo total estimado"),q(T.landed)],[],[t("Ventas estimadas (IVA incluido)"),q(T.sales)],[t("IVA de las ventas"),q(T.salesVat)],[t("IVA neto estimado a pagar"),q(T.vatNet)],[t("Ganancia final estimada"),q(T.profit)],[t("Margen sobre ventas netas (%)"),q(T.margin)]];
 const w1=X.utils.aoa_to_sheet(res);w1["!cols"]=[{wch:34},{wch:26}];X.utils.book_append_sheet(wb,w1,t("Resumen"));
 [[t("Sin descuento"),tData(rows,T,false)],[t("Con descuento"),tData(rows,T,true)]].forEach(([n,d])=>{const hd=d.head.map(hName),ws=X.utils.aoa_to_sheet([hd,...d.body,d.foot].map(r=>r.map(v=>v&&v.edit?q(v.v):typeof v==="number"?q(v):v)));ws["!cols"]=hd.map((h,i)=>({wch:i===0?30:Math.max(12,h.length+2)}));X.utils.book_append_sheet(wb,ws,n)});
 X.writeFile(wb,`${t("importacion")}-${fname(P)}.xlsx`)}).catch(()=>toast(t("No se pudo crear el Excel. Revisa tu conexión a internet.")))}
function xlsxOne(P,k){setTerm(P);loadXLSX().then(X=>{const{rows,T}=C(P),d=tData(rows,T,k==="b"),q=v=>v&&v.edit?Math.round(v.v*100)/100:typeof v==="number"?Math.round(v*100)/100:v,wb=X.utils.book_new(),n=k==="b"?t("Con descuento"):t("Sin descuento"),hd=d.head.map(hName);
 const ws=X.utils.aoa_to_sheet([[impName(P)+" · "+n],[],hd,...d.body.map(r=>r.map(q)),d.foot.map(q)]);ws["!cols"]=hd.map((h,i)=>({wch:i===0?30:Math.max(12,h.length+2)}));X.utils.book_append_sheet(wb,ws,n);X.writeFile(wb,`${t("importacion")}-${n.toLowerCase().replace(" ","-")}-${fname(P)}.xlsx`)}).catch(()=>toast(t("No se pudo crear el Excel.")))}

/* ---------- Eventos ---------- */
function setPath(o,path,val){const k=path.split(".");let x=o;for(let i=0;i<k.length-1;i++){if(x[k[i]]==null)x[k[i]]={};x=x[k[i]]}x[k[k.length-1]]=val}
document.addEventListener("input",e=>{const el=e.target;
 if(el.id==="q"){V.q=el.value;const pos=el.selectionStart;render();const n=$("#q");n.focus();n.setSelectionRange(pos,pos);return}
 if(el.dataset.k&&V.route==="imp"){const P=P_();setPath(P,el.dataset.k,el.value);touch(P);upd();return}
 if(el.dataset.sd!=null){const P=P_();P.lines[+el.dataset.sd].saleD=el.value;touch(P);patchTables(P);return}
 if(el.dataset.s!=null){const[i,f]=el.dataset.s.split("."),S=S_();S.lines[+i][f]=el.value;persist();simUpd();return}
 if(el.dataset.c){const c=DB.cfg,k=el.dataset.c;c[k]=k==="dai"?el.value.split(/[,;\s]+/).map(Number).filter(x=>!isNaN(x)&&x>=0):el.value;persist();if(k==="company"){const b=$(".side-co b");if(b)b.textContent=el.value}return}
 if(el.dataset.cc){DB.cfg.containers[el.dataset.cc]={cbm:num(el.value)||0};persist()}
});
document.addEventListener("change",e=>{const el=e.target;
 if(el.tagName==="SELECT"&&el.dataset.k&&V.route==="imp"){const P=P_();setPath(P,el.dataset.k,el.value);touch(P);if(el.dataset.k==="supplierId")render();else upd()}
 if(el.id==="simImp"&&el.value){simFromImport(DB.imports.find(P=>P.id===el.value));return}
 if(el.id==="restore"&&el.files[0]){const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||!Array.isArray(d.imports))throw 0;confirmBox(t("Restaurar copia"),t("Se reemplazarán los datos actuales con la copia ({0} importaciones).",d.imports.length),()=>{Object.assign(DB,d);persist(true);load();render();toast(t("Copia restaurada"))},t("Restaurar"))}catch(x){toast(t("El archivo no es una copia válida de ImportWise."))}};r.readAsText(el.files[0])}
});
document.addEventListener("click",e=>{
 const lg=e.target.closest("[data-lang]");if(lg){DB.cfg.lang=lg.dataset.lang;setLang(lg.dataset.lang);persist(true);V.prev=V.route;cvFirst=false;render();return}
 const o=e.target.closest("tr[data-open]");if(o&&!e.target.closest("a,button,input")){go("#/imp/"+o.dataset.open);return}
 const tm=e.target.closest("[data-term]");if(tm&&V.route==="imp"){const P=P_(),k=tm.dataset.term;if((P.term||"FOB")===k)return;
  const fr=num((P.imp||{}).freight)||0;
  if(k==="CIF"&&fr>0){confirmBox(t("Cambiar a CIF"),t("El precio CIF ya incluye el flete, así que se quitará el flete internacional de {0} para no cobrarlo dos veces.",money(fr)),()=>{P.term="CIF";P.imp.freight="";touch(P);render();toast(t("Compra CIF: el flete ya va incluido en el precio"))},t("Cambiar a CIF"));return}
  P.term=k;touch(P);render();toast(k==="CIF"?t("Compra CIF: el flete ya va incluido en el precio"):t("Compra FOB: escribe el flete internacional en el paso 2"));return}
 const th=e.target.closest("[data-setth]");if(th){DB.cfg.theme=th.dataset.setth;setTheme(DB.cfg.theme);persist(true);render();return}
 const gn=e.target.closest("[data-goneed]");if(gn){const P=P_(),L=needsUpTo(P,stIdx(P)+1);goField(P,L[+gn.dataset.goneed]);return}
 const kb=e.target.closest("[data-kpi]");if(kb){kpiSheet(kb.dataset.kpi);return}
 const f=e.target.closest("[data-f]");if(f){V.filter=f.dataset.f;render();return}
 const ct=e.target.closest("[data-cont]");if(ct){const P=P_();P.container={...P.container,size:ct.dataset.cont};touch(P);cvFirst=true;render();return}
 const st=e.target.closest("[data-st]");if(st){S_().type=st.dataset.st;persist();render();return}
 const sm=e.target.closest("[data-sm]");if(sm){S_().mode=sm.dataset.sm;persist();render();return}
 const dai=e.target.closest("[data-dai]");if(dai){const[i,r]=dai.dataset.dai.split("|"),P=P_();P.lines[+i].dai=+r;touch(P);dai.parentElement.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b===dai));upd();return}
 const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a,P=V.route==="imp"?P_():null;
 if(a==="close")return closeModal();
 if(a==="new"){const n=newImport();n.num=nextNum("IMP");n.vat="";DB.imports.unshift(n);persist(true);V.tab="cost";cvFirst=true;go("#/imp/"+n.id+"/cost");setTimeout(()=>{const d=$('[data-k="desc"]');d&&d.focus()},80);return}
 if(a==="toSim")return simFromImport(P);
 if(a==="sAdd"){S_().lines.push({id:"c-"+uid(),name:"",l:"",w:"",h:"",qty:"",kg:"",cbm:""});persist();render();const L=$$(".sline");L[L.length-1].querySelector("input").focus();return}
 if(a==="sRm"){S_().lines.splice(+b.dataset.i,1);persist();render();return}
 if(a==="addLine"){P.lines.push(blankLine());touch(P);render();const L=$$(".prod");L[L.length-1].scrollIntoView({behavior:RM()?"auto":"smooth",block:"center"});setTimeout(()=>{const x=L[L.length-1].querySelector("input");x&&x.focus({preventScroll:true})},300);return}
 if(a==="rmLine"){const i=+b.dataset.i;confirmBox(t("Eliminar producto"),t("Se quitará «{0}» de esta importación.",esc(P.lines[i].name||t("Producto {0}",i+1))),()=>{P.lines.splice(i,1);touch(P);render()});return}
 if(a==="xlsx")return xlsxAll(P);
 if(a==="print"){V.tab="cost";render();setTimeout(()=>window.print(),150);return}
 if(a==="dup"){const n=JSON.parse(JSON.stringify(P));Object.assign(n,{id:"i-"+uid(),num:nextNum("IMP"),desc:impName(P)+" "+t("(copia)"),status:"analisis",hist:[{s:"analisis",at:new Date().toISOString()}],po:"",payments:[],ship:{line:"",bl:"",cont:"",state:"",etd:"",eta:"",arrived:""},created:new Date().toISOString(),updated:new Date().toISOString()});n.lines.forEach(l=>l.id="l-"+uid());DB.imports.unshift(n);persist(true);go("#/imp/"+n.id+"/cost");toast(t("Importación duplicada"));return}
 if(a==="del"){confirmBox(t("Eliminar importación"),t("Se borrará «{0}» con su costeo, pagos y notas. No se puede deshacer.",esc(impName(P))),()=>{DB.imports=DB.imports.filter(x=>x.id!==P.id);persist(true);go("#/importaciones");toast(t("Importación eliminada"))});return}
 if(a==="tcopy"){navigator.clipboard.writeText(tText(P,b.dataset.t)).then(()=>toast(t("Tabla copiada")),()=>toast(t("No se pudo copiar")));return}
 if(a==="twa"){window.open("https://wa.me/?text="+encodeURIComponent(tText(P,b.dataset.t)),"_blank","noopener");return}
 if(a==="txls")return xlsxOne(P,b.dataset.t);
 if(a==="stNext"||a==="stBack"){const i=stIdx(P)+(a==="stNext"?1:-1),s=STAGES[i][0];
  if(a==="stNext"){const L=needsUpTo(P,i);if(L.length){needsBox(P,L,STAGES[i]);return}}
 P.status=s;(P.hist=P.hist||[]).push({s,at:new Date().toISOString()});if(s==="orden"&&!P.po)P.po=nextNum("PO");if(s==="recibida"&&P.ship&&!P.ship.arrived)P.ship.arrived=today();touch(P);render();const cp=DB.purchases.find(x=>x.importId===P.id);toast(s==="aprobada"&&cp&&a==="stNext"?t("Aprobada · pasó a Compras como {0}",cp.num):s==="recibida"&&cp&&cp.status==="pendiente"?t("Recibida · la compra {0} está lista para registrar",cp.num):t("Etapa: {0}",t(STAGES[i][1])));return}
 if(a==="cancel"){confirmBox(t("Cancelar importación"),t("Quedará marcada como cancelada. Puedes reactivarla después."),()=>{P.prev=P.status;P.status="cancelada";P.hist.push({s:"cancelada",at:new Date().toISOString()});touch(P);render()},t("Cancelar importación"));return}
 if(a==="unCancel"){P.status=P.prev||"analisis";P.hist.push({s:P.status,at:new Date().toISOString()});touch(P);render();return}
 if(a==="addPay"){if(stIdx(P)<2){toast(t("Los pagos se registran cuando la importación tiene orden de compra."));return}return payForm(P)}
 if(a==="editPay")return payForm(P,+b.dataset.i);
 if(a==="rmPay"){const i=+b.dataset.i,x=P.payments[i];confirmBox(t("Eliminar pago"),t("Se borrará el pago de {0} del {1}.",money(num(x.amount)||0),dLabel(x.date)),()=>{P.payments.splice(i,1);touch(P);render();toast(t("Pago eliminado"))});return}
 if(a==="addDoc"){(P.docs=P.docs||[]).push({label:"",url:""});touch(P);render();const L=$$('[data-k$=".label"]');L[L.length-1].focus();return}
 if(a==="rmDoc"){P.docs.splice(+b.dataset.i,1);touch(P);render();return}
 if(a==="newSup")return supForm();
 if(a==="editSup")return supForm(DB.suppliers.find(s=>s.id===b.dataset.id));
 if(a==="delSup"){const id=b.dataset.id,n=DB.imports.filter(P=>P.supplierId===id).length;confirmBox(t("Eliminar proveedor"),n?t("Tiene {0} importación(es); quedarán sin proveedor.",n):t("Se borrará del directorio."),()=>{DB.suppliers=DB.suppliers.filter(s=>s.id!==id);DB.imports.forEach(P=>{if(P.supplierId===id)P.supplierId=""});persist(true);render()});return}
 if(a==="backup"){const blob=new Blob([JSON.stringify(DB,null,1)],{type:"application/json"}),u=URL.createObjectURL(blob),l=document.createElement("a");l.href=u;l.download=`importwise-${t("copia")}-${today()}.json`;l.click();setTimeout(()=>URL.revokeObjectURL(u),2000);toast(t("Copia descargada"));return}
 if(a==="demo"){confirmBox(t("Cargar datos de ejemplo"),t("Se agregan 2 importaciones y 2 proveedores de ejemplo a lo que ya tienes."),()=>{const keep={imports:DB.imports,suppliers:DB.suppliers};seedDemo();DB.imports=DB.imports.concat(keep.imports);DB.suppliers=DB.suppliers.concat(keep.suppliers);persist(true);go("#/inicio")},t("Cargar"));return}
 if(a==="wipe"){confirmBox(t("Borrar todo"),t("Se eliminan todas las importaciones, proveedores y ajustes de este equipo. Descarga una copia antes si la necesitas."),()=>{localStorage.removeItem("importwise.v1");location.hash="#/inicio";location.reload()},t("Borrar todo"));return}
});
document.addEventListener("keydown",e=>{if(e.key==="Enter"){const r=e.target.closest&&e.target.closest("tr[data-open]");if(r)go("#/imp/"+r.dataset.open)}});

/* ---------- Arranque ---------- */
onSaved=ok=>{const s=$("#saveSt"),d=$("#saveDot");if(s)s.innerHTML=ok?`${I.check}${t("Guardado en este equipo")}`:t("No se pudo guardar");if(d)d.classList.toggle("bad",!ok);if(s){s.classList.remove("blink");void s.offsetWidth;s.classList.add("blink")}};
const had=load();
setTheme(DB.cfg.theme||"light");
setLang(DB.cfg.lang||((navigator.language||"es").toLowerCase().startsWith("en")?"en":"es"));
if(!had){seedDemo();seedOps();if(LANG==="en")DB.cfg.company=t("Mi empresa importadora")}
window.addEventListener("hashchange",route);
route();
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
