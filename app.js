/* ImportWise · Interfaz */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>{const v=Number(n)||0;return(v<0?"-":"")+DB.cfg.currency+Math.abs(v).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})};
const intf=n=>(Number(n)||0).toLocaleString("en-US");
const dLabel=d=>{if(!d)return"—";const x=new Date(String(d).slice(0,10)+"T12:00:00");return x.toLocaleDateString("es",{day:"numeric",month:"short",year:"numeric"})};
const C=pu=>calc(pu,DB.cfg);
const supName=id=>(DB.suppliers.find(s=>s.id===id)||{}).name||"";
const impName=P=>P.desc||"Importación sin descripción";
const stIdx=P=>Math.max(0,STAGES.findIndex(s=>s[0]===P.status));
const stLabel=P=>P.status==="cancelada"?"Cancelada":STAGES[stIdx(P)][1];
const isActive=P=>P.status!=="recibida"&&P.status!=="cancelada";
const invoiceTotal=P=>{const v=num(P.invoice);if(v>0)return v;const{T}=C(P);return num(P.disc)>0?T.fobD:T.fob};
const paid=P=>(P.payments||[]).reduce((a,p)=>a+(num(p.amount)||0),0);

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
 container:ic('<rect x="2.5" y="6" width="19" height="12" rx="1.5"/><path d="M6.5 9v6M10.5 9v6M14.5 9v6M18 9v6"/>')
};

/* ---------- Estado de la vista ---------- */
const V={route:"home",id:null,tab:"cost",filter:"activas",q:""};
function go(h){if(location.hash!==h)location.hash=h;else route()}
function route(){
 const h=location.hash.replace(/^#\/?/,"").split("/");
 V.route=h[0]||"inicio";V.id=h[1]||null;if(h[2])V.tab=h[2];
 if(V.route==="imp"&&!DB.imports.find(x=>x.id===V.id)){V.route="importaciones"}
 render();window.scrollTo(0,0)
}

/* ---------- Armazón ---------- */
const NAV=[["inicio","Inicio",I.home],["importaciones","Importaciones",I.ship],["proveedores","Proveedores",I.users],["ajustes","Ajustes",I.cog]];
function shell(inner){
 const cur=V.route==="imp"?"importaciones":V.route;
 return`<aside class="side"><a class="brand" href="#/inicio" aria-label="ImportWise inicio">${logo()}</a>
  <button class="btn pri full" data-a="new">${I.plus}Nueva importación</button>
  <nav class="snav">${NAV.map(([k,l,i])=>`<a href="#/${k}" class="${cur===k?"on":""}" ${cur===k?'aria-current="page"':""}>${i}<span>${l}</span></a>`).join("")}</nav>
  <div class="side-co"><small>Empresa</small><b>${esc(DB.cfg.company)}</b><span class="save-st" id="saveSt">${I.check}Guardado en este equipo</span></div></aside>
 <header class="mtop"><a class="brand" href="#/inicio">${logo()}</a><span class="save-dot" id="saveDot" title="Guardado"></span></header>
 <main class="main" id="main">${inner}</main>
 <nav class="mbar">${NAV.slice(0,2).map(([k,l,i])=>`<a href="#/${k}" class="${cur===k?"on":""}">${i}<span>${l}</span></a>`).join("")}<button class="mfab" data-a="new" aria-label="Nueva importación">${I.plus}</button>${NAV.slice(2).map(([k,l,i])=>`<a href="#/${k}" class="${cur===k?"on":""}">${i}<span>${l}</span></a>`).join("")}</nav>`;
}
function logo(){return`<span class="logo"><svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><rect x="2" y="8" width="28" height="18" rx="3" fill="#F26B1D"/><path d="M8 12v10M13 12v10M18 12v10M23 12v10" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/><path d="M6 8l4-5h12l4 5" fill="none" stroke="#0E2A47" stroke-width="2.2" stroke-linejoin="round"/></svg><b>Import<em>Wise</em></b></span>`}
function render(){
 const v=V.route==="imp"?editor():V.route==="importaciones"?listView():V.route==="proveedores"?supView():V.route==="ajustes"?cfgView():homeView();
 $("#app").innerHTML=shell(v);
 if(V.route==="imp")upd();
}

/* ---------- Inicio ---------- */
function homeView(){
 const A=DB.imports.filter(isActive),calcd=A.map(P=>({P,...C(P)}));
 const transit=A.filter(P=>P.status==="transito"||P.status==="aduana");
 const inv=calcd.reduce((a,x)=>a+x.T.landed,0),prof=calcd.reduce((a,x)=>a+x.T.profit,0),sales=calcd.reduce((a,x)=>a+x.T.salesNet,0);
 const owe=A.reduce((a,P)=>a+Math.max(0,invoiceTotal(P)-paid(P)),0);
 const eta=transit.filter(P=>P.ship&&P.ship.eta).sort((a,b)=>a.ship.eta.localeCompare(b.ship.eta));
 const pend=A.filter(P=>stIdx(P)>=2&&invoiceTotal(P)-paid(P)>0.005);
 const recent=DB.imports.slice().sort((a,b)=>String(b.updated).localeCompare(String(a.updated))).slice(0,5);
 const k=(l,v,s,cls="")=>`<div class="kpi ${cls}"><small>${l}</small><b class="num">${v}</b>${s?`<span>${s}</span>`:""}</div>`;
 return`<div class="phead"><div><p class="eyebrow">${esc(DB.cfg.company)}</p><h1>Tus importaciones de un vistazo</h1></div><button class="btn pri" data-a="new">${I.plus}Nueva importación</button></div>
 <section class="kpis">${k("Importaciones activas",A.length,`${transit.length} en tránsito o aduana`)}${k("Inversión en curso",money(inv),"costo puesto en bodega")}${k("Ganancia estimada",money(prof),sales?`margen ${(prof/sales*100).toFixed(1)}% sobre ventas netas`:"agrega precios de venta",prof<0?"bad":"ok")}${k("Saldo por pagar a proveedores",money(owe),`${pend.length} con saldo pendiente`,owe>0?"warn":"")}</section>
 <div class="g2">
  <section class="card"><header class="ch"><h2>${I.ship}Próximas llegadas</h2></header>${eta.length?`<ul class="rows">${eta.map(P=>{const d=Math.round((new Date(P.ship.eta+"T12:00:00")-new Date())/864e5);return`<li><a href="#/imp/${P.id}/seg"><span class="rt"><b>${esc(impName(P))}</b><small>${esc(P.ship.line||"Naviera sin indicar")} · ${esc(P.ship.state||stLabel(P))}</small></span><span class="rv"><b>${dLabel(P.ship.eta)}</b><small class="${d<0?"neg":""}">${d<0?`hace ${-d} días`:d===0?"hoy":`en ${d} días`}</small></span></a></li>`}).join("")}</ul>`:`<div class="empty">${I.ship}<p>Sin embarques en camino. Cuando marques una importación «En tránsito» y escribas la llegada estimada, aparece aquí.</p></div>`}</section>
  <section class="card"><header class="ch"><h2>${I.cash}Pagos pendientes a proveedores</h2></header>${pend.length?`<ul class="rows">${pend.map(P=>{const t=invoiceTotal(P),p=paid(P);return`<li><a href="#/imp/${P.id}/pagos"><span class="rt"><b>${esc(impName(P))}</b><small>${esc(supName(P.supplierId)||"Sin proveedor")} · pagado ${money(p)} de ${money(t)}</small><i class="pbar"><i style="width:${Math.min(100,t?p/t*100:0)}%"></i></i></span><span class="rv"><b class="num">${money(t-p)}</b><small>saldo</small></span></a></li>`}).join("")}</ul>`:`<div class="empty">${I.cash}<p>No hay saldos pendientes. Los pagos se controlan desde cada importación con orden de compra.</p></div>`}</section>
 </div>
 <section class="card"><header class="ch"><h2>${I.box}Movimiento reciente</h2><a class="lk" href="#/importaciones">Ver todas ${I.arrow}</a></header>${recent.length?impTable(recent):`<div class="empty">${I.container}<p>Aún no tienes importaciones. Crea la primera para calcular el costo de cada producto puesto en tu bodega.</p><button class="btn pri" data-a="new">${I.plus}Crear importación</button></div>`}</section>`;
}
function stPill(P){const i=stIdx(P);return`<span class="st st${P.status==="cancelada"?"x":i}">${esc(stLabel(P))}</span>`}
function impTable(list){
 return`<div class="tw"><table class="tbl"><thead><tr><th>Importación</th><th>Proveedor</th><th>Etapa</th><th class="r">FOB</th><th class="r">Costo en bodega</th><th class="r">Ganancia est.</th><th class="r">Llegada</th></tr></thead><tbody>
 ${list.map(P=>{const{T}=C(P);return`<tr data-open="${P.id}" tabindex="0"><td><b>${esc(impName(P))}</b><small class="num">${esc(P.num||"Borrador")} · ${dLabel(P.date)}</small></td><td>${esc(supName(P.supplierId)||"—")}<small>${esc(P.country||"")}</small></td><td>${stPill(P)}</td><td class="r num">${money(T.fob)}</td><td class="r num"><b>${money(T.landed)}</b></td><td class="r num ${T.profit<0?"neg":"pos"}">${money(T.profit)}<small>${T.salesNet?T.margin.toFixed(1)+"%":""}</small></td><td class="r">${P.ship&&P.ship.eta?dLabel(P.ship.eta):"—"}</td></tr>`}).join("")}</tbody></table></div>`;
}

/* ---------- Lista de importaciones ---------- */
function listView(){
 const F=[["activas","Activas",isActive],["todas","Todas",()=>true],...STAGES.map(([k,l])=>[k,l,P=>P.status===k]),["cancelada","Canceladas",P=>P.status==="cancelada"]];
 const f=F.find(x=>x[0]===V.filter)||F[0],q=V.q.toLowerCase().trim();
 const list=DB.imports.filter(f[2]).filter(P=>!q||[P.desc,P.num,P.po,supName(P.supplierId),P.ship&&P.ship.bl,P.ship&&P.ship.cont].join(" ").toLowerCase().includes(q)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 return`<div class="phead"><div><p class="eyebrow">Costeo y seguimiento</p><h1>Importaciones</h1></div><button class="btn pri" data-a="new">${I.plus}Nueva importación</button></div>
 <div class="tools"><label class="srch">${I.search}<input id="q" type="search" placeholder="Buscar por descripción, número, proveedor, BL o contenedor" value="${esc(V.q)}" aria-label="Buscar importaciones"></label></div>
 <div class="chips" role="tablist">${F.map(([k,l,fn])=>{const n=DB.imports.filter(fn).length;return`<button role="tab" aria-selected="${V.filter===k}" class="${V.filter===k?"on":""}" data-f="${k}">${l}<em>${n}</em></button>`}).join("")}</div>
 <section class="card flush">${list.length?impTable(list)+`<ul class="mcards">${list.map(P=>{const{T}=C(P);return`<li><a href="#/imp/${P.id}"><div class="mc1"><b>${esc(impName(P))}</b>${stPill(P)}</div><small>${esc(P.num||"Borrador")} · ${esc(supName(P.supplierId)||"Sin proveedor")}</small><div class="mc2"><span><small>Costo en bodega</small><b class="num">${money(T.landed)}</b></span><span><small>Ganancia est.</small><b class="num ${T.profit<0?"neg":"pos"}">${money(T.profit)}</b></span><span><small>Llegada</small><b>${P.ship&&P.ship.eta?dLabel(P.ship.eta):"—"}</b></span></div></a></li>`}).join("")}</ul>`:`<div class="empty">${I.search}<p>${q?"Ninguna importación coincide con la búsqueda.":"No hay importaciones en esta etapa."}</p></div>`}</section>`;
}

/* ---------- Editor ---------- */
const P_=()=>DB.imports.find(x=>x.id===V.id);
function touch(P){P.updated=new Date().toISOString();persist()}
function editor(){
 const P=P_(),tabs=[["cost","Costeo",I.container],["seg","Seguimiento",I.ship],["pagos","Pagos",I.cash],["notas","Notas y documentos",I.note]];
 if(!tabs.some(t=>t[0]===V.tab))V.tab="cost";
 return`<div class="ebar"><a class="btn ghost sm" href="#/importaciones">${I.back}<span>Importaciones</span></a><div class="et"><small class="num">${esc(P.num||"Borrador")} · ${esc(supName(P.supplierId)||"Sin proveedor")}</small><b id="eTitle">${esc(impName(P))}</b></div>${stPill(P)}<span class="sp"></span>
  <div class="eacts"><button class="btn ghost sm" data-a="xlsx" aria-label="Exportar a Excel">${I.xls}<span>Excel</span></button><button class="btn ghost sm" data-a="print" aria-label="Informe PDF">${I.print}<span>PDF</span></button><button class="btn ghost sm" data-a="dup" title="Duplicar" aria-label="Duplicar">${I.dup}<span>Duplicar</span></button><button class="btn ghost sm danger" data-a="del" title="Eliminar" aria-label="Eliminar importación">${I.trash}</button></div></div>
 ${flow(P)}
 <div class="etabs" role="tablist">${tabs.map(([k,l,i])=>`<a role="tab" aria-selected="${V.tab===k}" class="${V.tab===k?"on":""}" href="#/imp/${P.id}/${k}">${i}<span>${l}</span></a>`).join("")}</div>
 <div id="tabBody">${V.tab==="seg"?segTab(P):V.tab==="pagos"?payTab(P):V.tab==="notas"?notesTab(P):costTab(P)}</div>`;
}
function flow(P){const i=stIdx(P),x=P.status==="cancelada";
 return`<ol class="flow ${x?"off":""}">${STAGES.map(([k,l],j)=>{const h=(P.hist||[]).filter(e=>e.s===k).pop();return`<li class="${j<i?"done":j===i?"now":""}"><i>${j<i?I.check:j+1}</i><span>${l}</span><small>${h&&(j<=i)?dLabel(h.at):""}</small></li>`}).join("")}</ol>`}

function sec(n,t,p,body,extra=""){return`<section class="sec"><header><span class="sn">${n}</span><div><h3>${t}</h3>${p?`<p>${p}</p>`:""}</div>${extra}</header>${body}</section>`}
function fld(label,inner,cls=""){return`<div class="f ${cls}"><label>${label}</label>${inner}</div>`}
const inp=(k,v,o={})=>`<input class="in ${o.num?"num":""}" ${o.type?`type="${o.type}"`:""} ${o.step?`step="${o.step}"`:""} ${o.min!=null?`min="${o.min}"`:""} data-k="${k}" value="${esc(v??"")}" placeholder="${esc(o.ph||"")}" ${o.ro?"readonly":""} ${o.max?`maxlength="${o.max}"`:""}>`;
const mon=(k,v,ph="0.00")=>`<div class="mi"><span>${esc(DB.cfg.currency)}</span>${inp(k,v,{type:"number",step:"0.01",min:0,num:1,ph})}</div>`;
const pctIn=(k,v,ph="0")=>`<div class="mi r">${inp(k,v,{type:"number",step:"0.01",min:0,num:1,ph})}<span>%</span></div>`;

function costTab(P){
 const c=P.container||{},K=DB.cfg.containers;
 return sec(1,"Datos de la importación","Todo se guarda solo mientras escribes.",`<div class="grid">
   ${fld("Descripción de la importación",inp("desc",P.desc,{ph:"Ej. Contenedor triciclos noviembre",max:120}),"s2")}
   ${fld("Proveedor",`<select class="in" data-k="supplierId"><option value="">Sin proveedor</option>${DB.suppliers.map(s=>`<option value="${s.id}" ${P.supplierId===s.id?"selected":""}>${esc(s.name)}</option>`).join("")}</select><button class="lk sm" data-a="newSup">${I.plus}Nuevo proveedor</button>`)}
   ${fld("País de compra",`<select class="in" data-k="country">${COUNTRIES.map(x=>`<option ${P.country===x?"selected":""}>${x}</option>`).join("")}</select>`)}
   ${fld("Fecha",inp("date",P.date,{type:"date"}))}
   ${fld("Factura comercial o proforma",inp("docNum",P.docNum,{ph:"Opcional",max:60}))}
   ${fld("Descuento del proveedor",pctIn("disc",P.disc)+`<small class="hint">Se aplica a todos los productos y se ve en la tabla con descuento.</small>`)}
  </div>`)
 +sec(2,"Contenedor y gastos generales","El flete y los gastos locales se reparten entre los productos según su volumen.",`
  <div class="cpick">${Object.entries(K).map(([k,x])=>`<button type="button" class="${c.size===k?"on":""}" data-cont="${k}">${I.container}<b>${esc(x.label)}</b><small>${x.cbm} m³</small></button>`).join("")}<button type="button" class="${c.size==="other"?"on":""}" data-cont="other">${I.box}<b>Otra medida</b><small>Carga suelta o consolidada</small></button></div>
  <div class="grid">${c.size==="other"?fld("Capacidad (m³)",inp("container.cbm",c.cbm,{type:"number",step:"0.01",min:0,num:1,ph:"Ej. 12.5"})):""}<div class="f s2"><label>Volumen ocupado</label><div id="capm"></div></div></div>
  <div class="grid g6">${[["freight","Flete internacional"],["broker","Agente aduanal"],["transport","Transporte local"],["unload","Descarga"],["other","Otros gastos"]].map(([k,l])=>fld(l,mon("imp."+k,P.imp[k]))).join("")}${fld("IVA de importación",pctIn("vat",P.vat,String(DB.cfg.vat)))}</div>`)
 +sec(3,"Productos del contenedor","Los resultados en gris se calculan solos. Escribe el precio de venta sugerido con IVA para ver la ganancia.",`<div class="prods">${P.lines.map((l,i)=>prodCard(l,i,P)).join("")}</div><button class="btn ghost wide" data-a="addLine">${I.plus}Agregar otro producto</button>`,`<button class="btn sm" data-a="addLine">${I.plus}Agregar producto</button>`)
 +`<section class="sec" id="report"></section><section class="sec" id="tA"></section><section class="sec" id="tB"></section>`;
}
function prodCard(l,i,P){
 return`<article class="prod" data-li="${i}"><header><span class="pn">Producto ${i+1}</span><span class="share" data-o="share"></span><button class="btn ghost sm danger" data-a="rmLine" data-i="${i}" ${P.lines.length>1?"":"disabled"} aria-label="Eliminar producto ${i+1}">${I.trash}</button></header>
  <div class="grid">${fld("Descripción del producto",inp(`lines.${i}.name`,l.name,{ph:"Ej. Triciclo eléctrico 800W",max:120}),"s2")}${fld("SKU / código",inp(`lines.${i}.sku`,l.sku,{ph:"Opcional",max:40}))}
   ${fld("Cantidad",inp(`lines.${i}.qty`,l.qty,{type:"number",step:"1",min:0,num:1,ph:"0"}))}${fld("FOB unitario (factura)",mon(`lines.${i}.fob`,l.fob))}${fld("CBM por unidad",`<div class="mi r">${inp(`lines.${i}.cbm`,l.cbm,{type:"number",step:"0.001",min:0,num:1,ph:"0.000"})}<span>m³</span></div>`)}
   <div class="f s2"><label>DAI del producto</label><div class="dai">${DB.cfg.dai.map(r=>`<button type="button" class="${Number(l.dai)===r?"on":""}" data-dai="${i}|${r}">${r}%</button>`).join("")}</div></div>
   ${fld("Precio de venta sugerido (IVA incluido)",mon(`lines.${i}.sale`,l.sale,"Precio al público"),"s2")}</div>
  <div class="outs">${[["fobT","FOB total"],["fr","Flete asignado"],["daiA","DAI"],["iva","IVA de importación"],["local","Gastos locales asignados"],["unit","Costo unitario en bodega"],["sVat","IVA de venta estimado"],["pac","Pago a cuenta estimado"],["profitUnit","Ganancia por unidad"]].map(([k,lb])=>`<div class="o"><small>${lb}</small><b class="num" data-o="${k}">—</b></div>`).join("")}
   <div class="o big cost"><small>Costo total puesto en bodega</small><b class="num" data-o="landed">—</b></div><div class="o big sale"><small>Venta total estimada</small><b class="num" data-o="sales">—</b></div><div class="o big prof"><small>Ganancia total del producto</small><b class="num" data-o="profit">—</b></div></div></article>`;
}
/* recalcula sin redibujar los campos */
function upd(){
 const P=P_();if(!P)return;const t=$("#eTitle");if(t)t.textContent=impName(P);
 if(V.tab==="pagos"){const s=$("#paySum");if(s)s.innerHTML=paySummary(P);return}
 if(V.tab!=="cost")return;
 const{rows,T}=C(P),cap=T.cap,pct=cap?T.vol/cap*100:0,over=cap&&T.vol>cap;
 $("#capm").innerHTML=`<div class="capm ${over?"over":""}"><div class="cr"><b class="num">${T.vol.toFixed(2)} m³</b><span>${cap?`de ${cap.toFixed(2)} m³ · ${Math.round(pct)}%`:"Elige el contenedor"}</span></div><div class="cbar"><i style="width:${Math.min(100,pct)}%"></i></div><div class="cr sm"><span>${over?"El volumen supera la capacidad del contenedor":"Espacio libre"}</span><b class="num">${cap?T.remaining.toFixed(2)+" m³":"—"}</b></div></div>`;
 $$(".prod").forEach(el=>{const r=rows[+el.dataset.li];if(!r)return;const set=(k,v)=>{const o=el.querySelector(`[data-o="${k}"]`);if(o)o.textContent=v};
  ["fobT","fr","daiA","iva","local","unit","sVat","pac","landed","sales","profitUnit","profit"].forEach(k=>set(k,money(r[k])));
  set("share",r.vol?`${r.vol.toFixed(2)} m³ · ${(r.share*100).toFixed(1)}% del volumen`:"Sin volumen");
  el.querySelector('[data-o="profit"]').closest(".o").classList.toggle("neg",r.profit<0);el.querySelector('[data-o="profitUnit"]').classList.toggle("neg",r.profitUnit<0)});
 $("#report").innerHTML=report(P,rows,T);
 $("#tA").innerHTML=tableSec(P,rows,T,"a");
 const tb=$("#tB");if(tb.contains(document.activeElement)&&document.activeElement.dataset.sd!=null)patchTables(P);else tb.innerHTML=tableSec(P,rows,T,"b");
}
function report(P,rows,T){
 const parts=[["FOB",T.fob,"#1F5FAF"],["Flete",T.fr,"#2FA3C7"],["DAI",T.dai,"#F26B1D"],["IVA importación",T.iva,"#8A5CD6"],["Gastos locales",T.loc,"#71809A"]];
 const m=(l,v,cls="")=>`<div class="m ${cls}"><small>${l}</small><b class="num">${v}</b></div>`;
 return`<header><span class="sn">4</span><div><h3>Informe de la importación</h3><p>El costo puesto en bodega incluye FOB, flete, DAI, IVA de importación y gastos locales.</p></div></header>
 <div class="landed"><div class="lt"><span>Costo puesto en bodega · ${used(rows).length} producto(s) · ${T.vol.toFixed(2)} m³</span><b class="num">${money(T.landed)}</b></div>
  <div class="lbar">${T.landed?parts.map(([l,v,c])=>v>0?`<i style="flex:${v};background:${c}" title="${l}: ${money(v)}"></i>`:"").join(""):"<i style='flex:1'></i>"}</div>
  <div class="lg">${parts.map(([l,v,c])=>`<span><i style="background:${c}"></i>${l}<b class="num">${money(v)}</b><small>${T.landed?(v/T.landed*100).toFixed(1):"0.0"}%</small></span>`).join("")}</div></div>
 <div class="mg">${m("Valor FOB total",money(T.fob))}${m("DAI total",money(T.dai))}${m("IVA de importación",money(T.iva))}${m("Impuestos (DAI + IVA)",money(T.dai+T.iva))}${m("Costo total estimado",money(T.landed),"hl")}</div>
 <h4>Ventas y ganancia estimadas</h4>
 <div class="mg">${m("Ventas estimadas (IVA incluido)",money(T.sales))}${m("IVA de las ventas",money(T.salesVat))}${m("IVA neto estimado a pagar",money(T.vatNet))}${m("Ganancia final estimada",money(T.profit),T.profit<0?"bad":"ok")}${m("Margen sobre ventas netas",T.margin.toFixed(2)+"%",T.margin<0?"bad":"")}</div>
 <details class="how"><summary>${I.info}Cómo se calcula</summary>
  <p>Flete y gastos locales por producto = total × (volumen del producto ÷ volumen total). Base DAI = FOB total + flete asignado. IVA de importación = (base + DAI) × ${(T.vat*100).toFixed(2)}%.</p>
  <p>IVA de la venta = ${money(T.sales)} × ${T.vat.toFixed(2)} ÷ (1 + ${T.vat.toFixed(2)}) = <b>${money(T.salesVat)}</b>.</p>
  <p>Ganancia final = (venta ${money(T.sales)} − IVA venta ${money(T.salesVat)}) − pago a cuenta (${(T.pacRate*100).toFixed(2)}% de la venta sin IVA) ${money(T.pac)} − (costo final ${money(T.landed)} − IVA importación ${money(T.iva)}) = <b>${money(T.profit)}</b>.</p></details>`;
}
const used=rows=>rows.filter(r=>r.name||r.q||r.fob);
const PCT=new Set(["DAI %","Desc. %","Margen %"]),INT=new Set(["Cant."]),TXT=new Set(["Producto","SKU"]),HL=new Set(["FOB + DAI + IVA","FOB sin desc. + DAI + IVA","Costo total","Costo total en bodega"]),NEG=new Set(["Ganancia por unidad","Ganancia total","Margen %"]);
function tData(rows,T,D){const U=used(rows),pct=(a,b)=>b?a/b*100:0;
 if(!D){const head=["Producto","SKU","Cant.","FOB unitario","FOB total","Flete","DAI %","DAI","IVA importación","FOB + DAI + IVA","Gastos locales","Costo total","Costo unitario","Precio venta","Ganancia por unidad","Margen %"];
  return{head,body:U.map(r=>[r.name||"—",r.sku||"",r.q,r.fob,r.fobT,r.fr,r.dai,r.daiA,r.iva,r.fobT+r.daiA+r.iva,r.local,r.landed,r.unit,r.sale,r.profitUnit,pct(r.profit,r.sNet)]),foot:["TOTAL","",T.qty,"",T.fob,T.freight,"",T.dai,T.iva,T.fob+T.dai+T.iva,T.local,T.landed,"","","",T.margin]}}
 const head=["Producto","SKU","Cant.","FOB unitario","Desc. %","FOB con descuento","Flete","Base DAI (con desc.)","DAI %","DAI (con desc.)","IVA (con desc.)","FOB sin desc. + DAI + IVA","Gastos locales","Costo total en bodega","Costo unitario en bodega","Precio de venta (IVA incl.)","Venta total","Ganancia por unidad","Ganancia total","Margen %"];
 return{head,body:U.map(r=>[r.name||"—",r.sku||"",r.q,r.fob,r.disc,r.fobD,r.fr,r.baseD,r.dai,r.daiD,r.ivaD,r.fobT+r.daiD+r.ivaD,r.local,r.landedD,r.unitD,{edit:1,i:rows.indexOf(r),v:r.saleD},r.salesD,r.profitUnitD,r.profitD,pct(r.profitD,r.salesD)]),
  foot:["TOTAL","",T.qty,"","",T.fobD,T.freight,"","",T.daiD,T.ivaD,T.fob+T.daiD+T.ivaD,T.local,T.landedD,"","",T.salesD,"",T.profitD,T.marginD]}}
const cell=(h,v)=>v&&v.edit?money(v.v):v===""||v==null?"":TXT.has(h)?String(v):PCT.has(h)?(+v).toFixed(2).replace(/\.00$/,"")+"%":INT.has(h)?intf(v):money(v);
function tHTML(t,k,P){const cls=(h,v)=>`${TXT.has(h)?"":"r num"}${HL.has(h)?" hl":""}${NEG.has(h)&&typeof v==="number"&&v<0?" neg":""}`;
 return`<div class="tw"><table class="tbl ct"><thead><tr>${t.head.map(h=>`<th class="${TXT.has(h)?"":"r"}${HL.has(h)?" hl":""}${h.startsWith("Precio de venta (")?" ed":""}">${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.body.map((r,ri)=>`<tr>${r.map((v,i)=>v&&v.edit?`<td class="r ed"><div class="mi sm"><span>${esc(DB.cfg.currency)}</span><input class="in num" type="number" min="0" step="0.01" data-sd="${v.i}" value="${esc(P.lines[v.i].saleD??"")}" placeholder="${esc(String(v.v||""))}" aria-label="Precio de venta con descuento de ${esc(r[0])}"></div></td>`:`<td class="${cls(t.head[i],v)}" data-c="${k}-${ri}-${i}">${esc(cell(t.head[i],v))}</td>`).join("")}</tr>`).join("")}<tr class="tot">${t.foot.map((v,i)=>`<td class="${cls(t.head[i],v)}" data-c="${k}-f-${i}"><b>${esc(cell(t.head[i],v))}</b></td>`).join("")}</tr></tbody></table></div>`}
const tsum=T=>[["FOB sin descuento",money(T.fob)],["FOB con descuento",money(T.fobD)],["Ahorro en DAI + IVA",money((T.dai+T.iva)-(T.daiD+T.ivaD)),"hl"],["Costo total en bodega",money(T.landedD)],["Venta total",money(T.salesD)],["Ganancia final",money(T.profitD),T.profitD<0?"bad":"ok"],["Margen",(T.marginD||0).toFixed(2)+"%",T.marginD<0?"bad":""]].map(([l,v,c])=>`<div class="m ${c||""}"><small>${l}</small><b class="num">${v}</b></div>`).join("");
function tableSec(P,rows,T,k){const B=k==="b",d=num(P.disc)||0,U=used(rows);
 const acts=U.length?`<div class="tacts"><button class="btn ghost sm" data-a="tcopy" data-t="${k}">${I.copy}Copiar</button><button class="btn ghost sm" data-a="twa" data-t="${k}">${I.wa}WhatsApp</button><button class="btn ghost sm" data-a="txls" data-t="${k}">${I.xls}Excel</button></div>`:"";
 const hd=`<header><span class="sn">${B?"4c":"4b"}</span><div><h3>${B?`Tabla con descuento del proveedor${d?" · "+d+"%":""}`:"Tabla sin descuento"}</h3><p>${B?"El DAI y el IVA se calculan con el FOB con descuento y se suman al FOB sin descuento. Puedes escribir un precio de venta distinto en la columna resaltada.":"Cálculo normal: FOB completo, flete, DAI, IVA de importación y gastos locales."}</p></div>${acts}</header>`;
 if(!U.length)return hd+`<div class="empty sm"><p>Agrega productos para ver la tabla.</p></div>`;
 if(!B)return hd+tHTML(tData(rows,T,false),"a",P)+`<div class="mg">${[["FOB total",money(T.fob)],["DAI + IVA",money(T.dai+T.iva)],["FOB + DAI + IVA",money(T.fob+T.dai+T.iva)],["Costo total en bodega",money(T.landed),"hl"],["Ganancia final",money(T.profit),T.profit<0?"bad":"ok"],["Margen",T.margin.toFixed(2)+"%"]].map(([l,v,c])=>`<div class="m ${c||""}"><small>${l}</small><b class="num">${v}</b></div>`).join("")}</div>`;
 return hd+(d?"":`<p class="note">${I.info}Escribe el porcentaje en «Descuento del proveedor» (paso 1) para ver el ahorro.</p>`)+tHTML(tData(rows,T,true),"b",P)+`<div class="mg" id="tsum">${tsum(T)}</div>`}
function patchTables(P){const{rows,T}=C(P);[["a",tData(rows,T,false)],["b",tData(rows,T,true)]].forEach(([k,t])=>{
  t.body.forEach((r,ri)=>r.forEach((v,i)=>{const c=document.querySelector(`[data-c="${k}-${ri}-${i}"]`);if(c){c.textContent=cell(t.head[i],v);c.classList.toggle("neg",NEG.has(t.head[i])&&typeof v==="number"&&v<0)}}));
  t.foot.forEach((v,i)=>{const c=document.querySelector(`[data-c="${k}-f-${i}"]`);if(c)c.innerHTML=`<b>${esc(cell(t.head[i],v))}</b>`})});
 const m=$("#tsum");if(m)m.innerHTML=tsum(T)}
function tText(P,k){const{rows,T}=C(P),U=used(rows),d=num(P.disc)||0,X=[`*Costeo de importación · ${impName(P)}*`];
 if(k==="a"){X.push("*Tabla sin descuento*","");U.forEach((r,i)=>X.push(`${i+1}. ${r.name||"—"} × ${r.q}`,`   FOB ${money(r.fobT)} · Flete ${money(r.fr)} · DAI ${money(r.daiA)} · IVA ${money(r.iva)}`,`   Costo unitario en bodega ${money(r.unit)} · Precio de venta ${money(r.sale)} · Ganancia por unidad ${money(r.profitUnit)}`));
  X.push("",`Costo total en bodega: ${money(T.landed)}`,`*Ganancia final ${money(T.profit)} · Margen ${T.margin.toFixed(2)}%*`);return X.join("\n")}
 X.push(`*Tabla con descuento del proveedor (${d}%)*`,"");U.forEach((r,i)=>X.push(`${i+1}. ${r.name||"—"} × ${r.q}`,`   FOB ${money(r.fobT)} → con desc. ${money(r.fobD)}`,`   Costo unitario en bodega ${money(r.unitD)} · Precio de venta ${money(r.saleD)} · Ganancia total ${money(r.profitD)}`));
 X.push("",`Costo total en bodega: ${money(T.landedD)} · Ahorro en DAI + IVA: ${money((T.dai+T.iva)-(T.daiD+T.ivaD))}`,`*Ganancia final ${money(T.profitD)} · Margen ${(T.marginD||0).toFixed(2)}%*`);return X.join("\n")}

/* ---------- Seguimiento ---------- */
function segTab(P){
 const i=stIdx(P),x=P.status==="cancelada",s=P.ship||(P.ship={}),nx=STAGES[i+1];
 const why={aprobada:"Revisaste costos y rentabilidad: queda autorizada para comprar.",orden:"Se crea la orden de compra con número único.",transito:"Escribe los datos del embarque cuando salga del puerto.",aduana:"El contenedor llegó y está en trámite de aduana.",recibida:"La mercadería llegó a tu bodega."};
 return`<section class="sec"><header><span class="sn">${I.arrow}</span><div><h3>Etapa: ${esc(stLabel(P))}</h3><p>${x?"Esta importación está cancelada.":nx?why[nx[0]]:"Importación completa."}</p></div>
  <div class="tacts">${!x&&i>0?`<button class="btn ghost sm" data-a="stBack">${I.back}Regresar etapa</button>`:""}${!x&&nx?`<button class="btn pri sm" data-a="stNext">${I.arrow}Pasar a «${nx[1]}»</button>`:""}${x?`<button class="btn ghost sm" data-a="unCancel">Reactivar</button>`:P.status!=="recibida"?`<button class="btn ghost sm danger" data-a="cancel">Cancelar importación</button>`:""}</div></header>
  <div class="grid">${fld("Orden de compra",inp("po",P.po,{ph:"Se asigna al pasar a «Orden de compra»",max:30}))}${fld("Factura del proveedor (monto a pagar)",mon("invoice",P.invoice,money(invoiceTotal(P)).replace(DB.cfg.currency,""))+`<small class="hint">Si lo dejas vacío se usa el FOB ${num(P.disc)>0?"con descuento":""} del costeo.</small>`)}</div></section>
 <section class="sec"><header><span class="sn">${I.ship}</span><div><h3>Embarque</h3><p>Datos de la naviera para seguir el contenedor.</p></div></header>
  <div class="grid">${fld("Naviera",inp("ship.line",s.line,{ph:"Ej. Maersk, MSC, CMA CGM",max:60}))}${fld("N.º de BL",inp("ship.bl",s.bl,{max:40,ph:"Bill of lading"}))}${fld("N.º de contenedor",inp("ship.cont",s.cont,{max:20,ph:"Ej. MSKU1234567"}))}
   ${fld("Estado del embarque",`<select class="in" data-k="ship.state"><option value="">Sin estado</option>${SHIP_ST.map(z=>`<option ${s.state===z?"selected":""}>${z}</option>`).join("")}</select>`)}
   ${fld("Salida (ETD)",inp("ship.etd",s.etd,{type:"date"}))}${fld("Llegada estimada (ETA)",inp("ship.eta",s.eta,{type:"date"}))}${fld("Llegada real",inp("ship.arrived",s.arrived,{type:"date"}))}</div></section>
 <section class="sec"><header><span class="sn">${I.cal}</span><div><h3>Historial</h3></div></header><ul class="hist">${(P.hist||[]).slice().reverse().map(h=>`<li><i></i><b>${esc((STAGES.find(z=>z[0]===h.s)||[0,h.s==="cancelada"?"Cancelada":h.s])[1])}</b><small>${new Date(h.at).toLocaleString("es",{dateStyle:"medium",timeStyle:"short"})}</small></li>`).join("")}</ul></section>`;
}
/* ---------- Pagos ---------- */
function paySummary(P){const t=invoiceTotal(P),p=paid(P),pc=t?Math.min(100,p/t*100):0;
 return`<div class="paysum"><div><small>Monto de la factura del proveedor</small><b class="num">${money(t)}</b></div><div><small>Pagado</small><b class="num pos">${money(p)}</b></div><div><small>Saldo</small><b class="num ${t-p>0.005?"warn":""}">${money(t-p)}</b></div></div><div class="cbar big"><i style="width:${pc}%"></i></div><small class="hint">${pc.toFixed(0)}% pagado · El monto viene del FOB${num(P.disc)>0?" con descuento":""} del costeo o de la factura que escribas en Seguimiento.</small>`}
function payTab(P){
 return`<section class="sec"><header><span class="sn">${I.cash}</span><div><h3>Pagos al proveedor</h3><p>Anticipos y saldos de la factura de compra.</p></div><button class="btn pri sm" data-a="addPay">${I.plus}Registrar pago</button></header><div id="paySum">${paySummary(P)}</div>
 ${(P.payments||[]).length?`<div class="tw"><table class="tbl"><thead><tr><th>Fecha</th><th>Método</th><th>Nota</th><th class="r">Monto</th><th></th></tr></thead><tbody>${P.payments.map((p,i)=>`<tr><td><input class="in" type="date" data-k="payments.${i}.date" value="${esc(p.date)}" aria-label="Fecha del pago"></td><td><select class="in" data-k="payments.${i}.method">${PAY_METHODS.map(m=>`<option ${p.method===m?"selected":""}>${m}</option>`).join("")}</select></td><td><input class="in" data-k="payments.${i}.note" value="${esc(p.note)}" placeholder="Ej. Anticipo 30%" aria-label="Nota"></td><td class="r"><div class="mi"><span>${esc(DB.cfg.currency)}</span><input class="in num" type="number" min="0" step="0.01" data-k="payments.${i}.amount" value="${esc(p.amount)}" aria-label="Monto"></div></td><td class="r"><button class="btn ghost sm danger" data-a="rmPay" data-i="${i}" aria-label="Eliminar pago">${I.trash}</button></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty sm">${I.cash}<p>Sin pagos registrados.</p></div>`}</section>`;
}
/* ---------- Notas ---------- */
function notesTab(P){
 return`<section class="sec"><header><span class="sn">${I.note}</span><div><h3>Notas</h3><p>Acuerdos con el proveedor, control de calidad, pendientes.</p></div></header><textarea class="in ta" data-k="notes" rows="6" placeholder="Escribe aquí…">${esc(P.notes)}</textarea></section>
 <section class="sec"><header><span class="sn">${I.link}</span><div><h3>Documentos</h3><p>Enlaces a la factura comercial, packing list, BL, póliza o fotos (Google Drive, Dropbox, correo).</p></div><button class="btn sm" data-a="addDoc">${I.plus}Agregar documento</button></header>
 ${(P.docs||[]).length?`<ul class="docs">${P.docs.map((d,i)=>`<li><span class="di">${I.note}</span><input class="in" data-k="docs.${i}.label" value="${esc(d.label)}" placeholder="Nombre (ej. Packing list)" aria-label="Nombre del documento"><input class="in" data-k="docs.${i}.url" value="${esc(d.url)}" placeholder="https://…" aria-label="Enlace del documento">${d.url&&/^https?:\/\//.test(d.url)?`<a class="btn ghost sm" href="${esc(d.url)}" target="_blank" rel="noopener">Abrir</a>`:""}<button class="btn ghost sm danger" data-a="rmDoc" data-i="${i}" aria-label="Quitar documento">${I.trash}</button></li>`).join("")}</ul>`:`<div class="empty sm">${I.link}<p>Sin documentos.</p></div>`}</section>`;
}

/* ---------- Proveedores ---------- */
function supView(){
 return`<div class="phead"><div><p class="eyebrow">Directorio</p><h1>Proveedores</h1></div><button class="btn pri" data-a="newSup">${I.plus}Nuevo proveedor</button></div>
 ${DB.suppliers.length?`<div class="sgrid">${DB.suppliers.map(s=>{const L=DB.imports.filter(P=>P.supplierId===s.id),fob=L.reduce((a,P)=>a+C(P).T.fob,0),owe=L.filter(isActive).reduce((a,P)=>a+Math.max(0,invoiceTotal(P)-paid(P)),0);
  return`<article class="scard"><header><span class="av">${esc((s.name||"?").slice(0,2).toUpperCase())}</span><div><b>${esc(s.name)}</b><small>${esc(s.country||"")}${s.contact?" · "+esc(s.contact):""}</small></div><button class="btn ghost sm" data-a="editSup" data-id="${s.id}">Editar</button></header>
  <div class="sst"><span><small>Importaciones</small><b>${L.length}</b></span><span><small>FOB comprado</small><b class="num">${money(fob)}</b></span><span><small>Saldo pendiente</small><b class="num ${owe>0?"warn":""}">${money(owe)}</b></span></div>
  ${s.notes?`<p>${esc(s.notes)}</p>`:""}<footer>${s.email?`<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`:""}${s.phone?`<a href="https://wa.me/${esc(String(s.phone).replace(/\D/g,""))}" target="_blank" rel="noopener">${I.wa}${esc(s.phone)}</a>`:""}</footer></article>`}).join("")}</div>`:`<section class="card"><div class="empty">${I.users}<p>Registra a tus proveedores para ver cuánto les has comprado y cuánto les debes.</p><button class="btn pri" data-a="newSup">${I.plus}Nuevo proveedor</button></div></section>`}`;
}
function supForm(s){s=s||{id:"",name:"",country:"China",contact:"",phone:"",email:"",notes:""};
 modal(`<h2>${s.id?"Editar proveedor":"Nuevo proveedor"}</h2><form id="supF" class="grid">
  <div class="f s2"><label for="sf-n">Nombre de la empresa</label><input class="in" id="sf-n" name="name" required maxlength="100" value="${esc(s.name)}"></div>
  <div class="f"><label for="sf-c">País</label><select class="in" id="sf-c" name="country">${COUNTRIES.map(x=>`<option ${s.country===x?"selected":""}>${x}</option>`).join("")}</select></div>
  <div class="f"><label for="sf-p">Persona de contacto</label><input class="in" id="sf-p" name="contact" maxlength="80" value="${esc(s.contact)}"></div>
  <div class="f"><label for="sf-t">Teléfono / WhatsApp</label><input class="in" id="sf-t" name="phone" type="tel" maxlength="30" value="${esc(s.phone)}"></div>
  <div class="f"><label for="sf-e">Correo</label><input class="in" id="sf-e" name="email" type="email" maxlength="100" value="${esc(s.email)}"></div>
  <div class="f s2"><label for="sf-o">Notas</label><textarea class="in" id="sf-o" name="notes" rows="3">${esc(s.notes)}</textarea></div>
  <div class="mact s2">${s.id?`<button type="button" class="btn ghost danger" data-a="delSup" data-id="${s.id}">${I.trash}Eliminar</button>`:""}<span class="sp"></span><button type="button" class="btn ghost" data-a="close">Cancelar</button><button class="btn pri">${I.check}Guardar</button></div></form>`);
 $("#supF").onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));if(!d.name.trim())return;
  if(s.id)Object.assign(DB.suppliers.find(x=>x.id===s.id),d);else{const n={id:"s-"+uid(),...d};DB.suppliers.push(n);if(V.route==="imp"){const P=P_();P.supplierId=n.id;touch(P)}}
  persist(true);closeModal();render();toast("Proveedor guardado")};
 setTimeout(()=>$("#sf-n").focus(),50)}

/* ---------- Ajustes ---------- */
function cfgView(){const c=DB.cfg;
 return`<div class="phead"><div><p class="eyebrow">Tu empresa</p><h1>Ajustes</h1></div></div>
 <section class="sec"><header><span class="sn">${I.cog}</span><div><h3>Empresa e impuestos</h3><p>Se usan en todos los costeos nuevos. Cada importación puede cambiar su IVA.</p></div></header><div class="grid">
  ${fld("Nombre de la empresa",`<input class="in" data-c="company" value="${esc(c.company)}" maxlength="80">`,"s2")}
  ${fld("País",`<input class="in" data-c="country" value="${esc(c.country)}" maxlength="40">`)}${fld("Símbolo de moneda",`<input class="in" data-c="currency" value="${esc(c.currency)}" maxlength="4">`)}
  ${fld("IVA (%)",`<div class="mi r"><input class="in num" type="number" step="0.01" min="0" data-c="vat" value="${esc(c.vat)}"><span>%</span></div>`)}
  ${fld("Pago a cuenta / anticipo de renta (% de la venta sin IVA)",`<div class="mi r"><input class="in num" type="number" step="0.01" min="0" data-c="pac" value="${esc(c.pac)}"><span>%</span></div><small class="hint">En El Salvador es 1.75%. Escribe 0 si en tu país no aplica.</small>`,"s2")}
  ${fld("Tasas de DAI disponibles (separadas por coma)",`<input class="in num" data-c="dai" value="${esc(c.dai.join(", "))}">`,"s2")}</div></section>
 <section class="sec"><header><span class="sn">${I.container}</span><div><h3>Capacidad de los contenedores</h3><p>Metros cúbicos útiles que usas para calcular el espacio libre.</p></div></header><div class="grid">${Object.entries(c.containers).map(([k,x])=>fld(esc(x.label),`<div class="mi r"><input class="in num" type="number" step="0.1" min="0" data-cc="${k}" value="${x.cbm}"><span>m³</span></div>`)).join("")}</div></section>
 <section class="sec"><header><span class="sn">${I.down}</span><div><h3>Copia de seguridad</h3><p>Tus datos están guardados en este equipo. Descarga una copia con frecuencia o pásala a otro equipo.</p></div></header>
  <div class="tacts left"><button class="btn" data-a="backup">${I.down}Descargar copia</button><label class="btn ghost">${I.up}Restaurar copia<input type="file" accept="application/json" id="restore" hidden></label><button class="btn ghost" data-a="demo">Cargar datos de ejemplo</button><button class="btn ghost danger" data-a="wipe">${I.trash}Borrar todo</button></div></section>`;
}

/* ---------- Modal y avisos ---------- */
function modal(html){closeModal();const m=document.createElement("div");m.className="mod";m.innerHTML=`<div class="mbg" data-a="close"></div><div class="mbox" role="dialog" aria-modal="true">${html}</div>`;document.body.appendChild(m);document.addEventListener("keydown",escClose)}
function closeModal(){const m=$(".mod");if(m)m.remove();document.removeEventListener("keydown",escClose)}
function escClose(e){if(e.key==="Escape")closeModal()}
function confirmBox(t,msg,ok,label="Eliminar"){modal(`<h2>${t}</h2><p class="mp">${msg}</p><div class="mact"><span class="sp"></span><button class="btn ghost" data-a="close">Cancelar</button><button class="btn danger-solid" id="okB">${label}</button></div>`);$("#okB").onclick=()=>{closeModal();ok()};$("#okB").focus()}
let toastT;function toast(t){let e=$("#toast");if(!e){e=document.createElement("div");e.id="toast";e.setAttribute("role","status");document.body.appendChild(e)}e.textContent=t;e.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove("on"),2600)}

/* ---------- Excel / PDF ---------- */
let xlsxP=null;function loadXLSX(){return xlsxP||(xlsxP=new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";s.onload=()=>ok(window.XLSX);s.onerror=()=>{xlsxP=null;no()};document.head.appendChild(s)}))}
const fname=P=>(impName(P).replace(/[^\w\- ]+/g,"").trim().slice(0,40)||"importacion").replace(/\s+/g,"-");
function xlsxAll(P){loadXLSX().then(X=>{const{rows,T}=C(P),wb=X.utils.book_new(),q=v=>Math.round(v*100)/100,K=DB.cfg.containers[(P.container||{}).size];
 const res=[["RESUMEN DE IMPORTACIÓN · "+DB.cfg.company],["Descripción",impName(P)],["Número",P.num||""],["Proveedor",supName(P.supplierId)],["País",P.country||""],["Contenedor",K?K.label:"Otra medida"],["Capacidad (m³)",T.cap],["Volumen total (m³)",q(T.vol)],[],["Valor FOB total",q(T.fob)],["Flete internacional",q(T.freight)],["Gastos locales",q(T.local)],["DAI total",q(T.dai)],["IVA de importación",q(T.iva)],["Costo total estimado",q(T.landed)],[],["Ventas estimadas (IVA incluido)",q(T.sales)],["IVA de las ventas",q(T.salesVat)],["IVA neto estimado a pagar",q(T.vatNet)],["Ganancia final estimada",q(T.profit)],["Margen sobre ventas netas (%)",q(T.margin)]];
 const w1=X.utils.aoa_to_sheet(res);w1["!cols"]=[{wch:34},{wch:26}];X.utils.book_append_sheet(wb,w1,"Resumen");
 [["Sin descuento",tData(rows,T,false)],["Con descuento",tData(rows,T,true)]].forEach(([n,d])=>{const ws=X.utils.aoa_to_sheet([d.head,...d.body,d.foot].map(r=>r.map(v=>v&&v.edit?q(v.v):typeof v==="number"?q(v):v)));ws["!cols"]=d.head.map((h,i)=>({wch:i===0?30:Math.max(12,h.length+2)}));X.utils.book_append_sheet(wb,ws,n)});
 X.writeFile(wb,`importacion-${fname(P)}.xlsx`)}).catch(()=>toast("No se pudo crear el Excel. Revisa tu conexión a internet."))}
function xlsxOne(P,k){loadXLSX().then(X=>{const{rows,T}=C(P),d=tData(rows,T,k==="b"),q=v=>v&&v.edit?Math.round(v.v*100)/100:typeof v==="number"?Math.round(v*100)/100:v,wb=X.utils.book_new(),n=k==="b"?"Con descuento":"Sin descuento";
 const ws=X.utils.aoa_to_sheet([[impName(P)+" · "+n],[],d.head,...d.body.map(r=>r.map(q)),d.foot.map(q)]);ws["!cols"]=d.head.map((h,i)=>({wch:i===0?30:Math.max(12,h.length+2)}));X.utils.book_append_sheet(wb,ws,n);X.writeFile(wb,`importacion-${n.toLowerCase().replace(" ","-")}-${fname(P)}.xlsx`)}).catch(()=>toast("No se pudo crear el Excel."))}

/* ---------- Eventos ---------- */
function setPath(o,path,val){const k=path.split(".");let t=o;for(let i=0;i<k.length-1;i++){if(t[k[i]]==null)t[k[i]]={};t=t[k[i]]}t[k[k.length-1]]=val}
document.addEventListener("input",e=>{const t=e.target;
 if(t.id==="q"){V.q=t.value;const pos=t.selectionStart;render();const n=$("#q");n.focus();n.setSelectionRange(pos,pos);return}
 if(t.dataset.k&&V.route==="imp"){const P=P_();setPath(P,t.dataset.k,t.value);touch(P);upd();return}
 if(t.dataset.sd!=null){const P=P_();P.lines[+t.dataset.sd].saleD=t.value;touch(P);patchTables(P);return}
 if(t.dataset.c){const c=DB.cfg,k=t.dataset.c;c[k]=k==="dai"?t.value.split(/[,;\s]+/).map(Number).filter(x=>!isNaN(x)&&x>=0):t.value;persist();if(k==="company"){const b=$(".side-co b");if(b)b.textContent=t.value}return}
 if(t.dataset.cc){DB.cfg.containers[t.dataset.cc].cbm=num(t.value)||0;persist()}
});
document.addEventListener("change",e=>{const t=e.target;
 if(t.tagName==="SELECT"&&t.dataset.k&&V.route==="imp"){const P=P_();setPath(P,t.dataset.k,t.value);touch(P);if(t.dataset.k==="supplierId")render();else upd()}
 if(t.id==="restore"&&t.files[0]){const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||!Array.isArray(d.imports))throw 0;confirmBox("Restaurar copia",`Se reemplazarán los datos actuales con la copia (${d.imports.length} importaciones).`,()=>{Object.assign(DB,d);persist(true);load();render();toast("Copia restaurada")},"Restaurar")}catch(x){toast("El archivo no es una copia válida de ImportWise.")}};r.readAsText(t.files[0])}
});
document.addEventListener("click",e=>{
 const o=e.target.closest("tr[data-open]");if(o&&!e.target.closest("a,button,input")){go("#/imp/"+o.dataset.open);return}
 const f=e.target.closest("[data-f]");if(f){V.filter=f.dataset.f;render();return}
 const ct=e.target.closest("[data-cont]");if(ct){const P=P_();P.container={...P.container,size:ct.dataset.cont};touch(P);render();return}
 const dai=e.target.closest("[data-dai]");if(dai){const[i,r]=dai.dataset.dai.split("|"),P=P_();P.lines[+i].dai=+r;touch(P);dai.parentElement.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b===dai));upd();return}
 const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a,P=V.route==="imp"?P_():null;
 if(a==="close")return closeModal();
 if(a==="new"){const n=newImport();n.num=nextNum("IMP");n.vat="";DB.imports.unshift(n);persist(true);V.tab="cost";go("#/imp/"+n.id+"/cost");setTimeout(()=>{const d=$('[data-k="desc"]');d&&d.focus()},80);return}
 if(a==="addLine"){P.lines.push(blankLine());touch(P);render();const L=$$(".prod");L[L.length-1].scrollIntoView({behavior:"smooth",block:"center"});setTimeout(()=>{const x=L[L.length-1].querySelector("input");x&&x.focus({preventScroll:true})},300);return}
 if(a==="rmLine"){const i=+b.dataset.i;confirmBox("Eliminar producto",`Se quitará «${esc(P.lines[i].name||"Producto "+(i+1))}» de esta importación.`,()=>{P.lines.splice(i,1);touch(P);render()});return}
 if(a==="xlsx")return xlsxAll(P);
 if(a==="print"){V.tab="cost";render();setTimeout(()=>window.print(),150);return}
 if(a==="dup"){const n=JSON.parse(JSON.stringify(P));Object.assign(n,{id:"i-"+uid(),num:nextNum("IMP"),desc:impName(P)+" (copia)",status:"analisis",hist:[{s:"analisis",at:new Date().toISOString()}],po:"",payments:[],ship:{line:"",bl:"",cont:"",state:"",etd:"",eta:"",arrived:""},created:new Date().toISOString(),updated:new Date().toISOString()});n.lines.forEach(l=>l.id="l-"+uid());DB.imports.unshift(n);persist(true);go("#/imp/"+n.id+"/cost");toast("Importación duplicada");return}
 if(a==="del"){confirmBox("Eliminar importación",`Se borrará «${esc(impName(P))}» con su costeo, pagos y notas. No se puede deshacer.`,()=>{DB.imports=DB.imports.filter(x=>x.id!==P.id);persist(true);go("#/importaciones");toast("Importación eliminada")});return}
 if(a==="tcopy"){navigator.clipboard.writeText(tText(P,b.dataset.t)).then(()=>toast("Tabla copiada"),()=>toast("No se pudo copiar"));return}
 if(a==="twa"){window.open("https://wa.me/?text="+encodeURIComponent(tText(P,b.dataset.t)),"_blank","noopener");return}
 if(a==="txls")return xlsxOne(P,b.dataset.t);
 if(a==="stNext"||a==="stBack"){const i=stIdx(P)+(a==="stNext"?1:-1),s=STAGES[i][0];P.status=s;(P.hist=P.hist||[]).push({s,at:new Date().toISOString()});if(s==="orden"&&!P.po)P.po=nextNum("PO");if(s==="recibida"&&P.ship&&!P.ship.arrived)P.ship.arrived=today();touch(P);render();toast("Etapa: "+STAGES[i][1]);return}
 if(a==="cancel"){confirmBox("Cancelar importación","Quedará marcada como cancelada. Puedes reactivarla después.",()=>{P.prev=P.status;P.status="cancelada";P.hist.push({s:"cancelada",at:new Date().toISOString()});touch(P);render()},"Cancelar importación");return}
 if(a==="unCancel"){P.status=P.prev||"analisis";P.hist.push({s:P.status,at:new Date().toISOString()});touch(P);render();return}
 if(a==="addPay"){(P.payments=P.payments||[]).push({id:"p-"+uid(),date:today(),amount:"",method:"Transferencia",note:""});touch(P);render();const L=$$('[data-k$=".amount"]');L[L.length-1].focus();return}
 if(a==="rmPay"){P.payments.splice(+b.dataset.i,1);touch(P);render();return}
 if(a==="addDoc"){(P.docs=P.docs||[]).push({label:"",url:""});touch(P);render();const L=$$('[data-k$=".label"]');L[L.length-1].focus();return}
 if(a==="rmDoc"){P.docs.splice(+b.dataset.i,1);touch(P);render();return}
 if(a==="newSup")return supForm();
 if(a==="editSup")return supForm(DB.suppliers.find(s=>s.id===b.dataset.id));
 if(a==="delSup"){const id=b.dataset.id,n=DB.imports.filter(P=>P.supplierId===id).length;confirmBox("Eliminar proveedor",n?`Tiene ${n} importación(es); quedarán sin proveedor.`:"Se borrará del directorio.",()=>{DB.suppliers=DB.suppliers.filter(s=>s.id!==id);DB.imports.forEach(P=>{if(P.supplierId===id)P.supplierId=""});persist(true);render()});return}
 if(a==="backup"){const blob=new Blob([JSON.stringify(DB,null,1)],{type:"application/json"}),u=URL.createObjectURL(blob),l=document.createElement("a");l.href=u;l.download=`importwise-copia-${today()}.json`;l.click();setTimeout(()=>URL.revokeObjectURL(u),2000);toast("Copia descargada");return}
 if(a==="demo"){confirmBox("Cargar datos de ejemplo","Se agregan 2 importaciones y 2 proveedores de ejemplo a lo que ya tienes.",()=>{const keep={imports:DB.imports,suppliers:DB.suppliers};seedDemo();DB.imports=DB.imports.concat(keep.imports);DB.suppliers=DB.suppliers.concat(keep.suppliers);persist(true);go("#/inicio")},"Cargar");return}
 if(a==="wipe"){confirmBox("Borrar todo","Se eliminan todas las importaciones, proveedores y ajustes de este equipo. Descarga una copia antes si la necesitas.",()=>{localStorage.removeItem("importwise.v1");location.hash="#/inicio";location.reload()},"Borrar todo");return}
});
document.addEventListener("keydown",e=>{if(e.key==="Enter"){const r=e.target.closest&&e.target.closest("tr[data-open]");if(r)go("#/imp/"+r.dataset.open)}});

/* ---------- Inicio ---------- */
onSaved=ok=>{const s=$("#saveSt"),d=$("#saveDot");if(s)s.innerHTML=ok?`${I.check}Guardado en este equipo`:"No se pudo guardar";if(d)d.classList.toggle("bad",!ok);if(s){s.classList.remove("blink");void s.offsetWidth;s.classList.add("blink")}};
if(!load())seedDemo();
window.addEventListener("hashchange",route);
route();
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
