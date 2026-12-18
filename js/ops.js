/* ImportWise · Compras (internacional y local) e Inventario
   Flujo: importación aprobada → compra internacional «por registrar» →
   al recibirse la importación se registra la compra → entra al inventario con su costo puesto en bodega. */

/* ---------- Datos ---------- */
const PST={pendiente:"Por registrar",registrada:"Registrada"};
const puTotal=pu=>(pu.lines||[]).reduce((a,l)=>a+(num(l.qty)||0)*(num(l.cost)||0),0);
const puImp=pu=>pu.importId?DB.imports.find(x=>x.id===pu.importId):null;
const itemKey=l=>String(l.sku||l.name||"").trim().toLowerCase();
/* líneas de la compra internacional = productos de la importación con su costo unitario puesto en bodega */
function linesFromImport(P){const{rows}=C(P),d=num(P.disc)>0;
 return rows.filter(r=>r.q>0).map(r=>({name:r.name||t("Producto"),sku:r.sku||"",qty:String(r.q),cost:String(Math.round((d?r.unitD:r.unit)*100)/100),sale:String(d&&r.saleD?r.saleD:r.sale||"")}))}
/* mantiene compras al día con las importaciones aprobadas */
function syncPurchases(){let ch=false;
 DB.imports.forEach(P=>{const pu=DB.purchases.find(x=>x.importId===P.id),ok=P.status!=="cancelada"&&stIdx(P)>=1;
  if(ok&&!pu){DB.purchases.unshift({id:"c-"+uid(),num:nextNum("COM"),type:"intl",importId:P.id,supplierId:P.supplierId,date:"",doc:P.docNum||"",status:"pendiente",lines:linesFromImport(P),notes:"",created:new Date().toISOString()});ch=true}
  else if(pu&&pu.status==="pendiente"){if(!ok){DB.purchases=DB.purchases.filter(x=>x!==pu);ch=true}
   else{const L=JSON.stringify(linesFromImport(P));if(L!==JSON.stringify(pu.lines)||pu.supplierId!==P.supplierId){pu.lines=JSON.parse(L);pu.supplierId=P.supplierId;if(!pu.doc)pu.doc=P.docNum||"";ch=true}}}});
 DB.purchases=DB.purchases.filter(pu=>pu.type!=="intl"||pu.status==="registrada"||DB.imports.some(P=>P.id===pu.importId));
 /* compras registradas: siguen a su importación (costo unitario, cantidad y precio de venta) en compra e inventario */
 DB.purchases.filter(pu=>pu.type==="intl"&&pu.status==="registrada").forEach(pu=>{const P=puImp(pu);if(!P)return;
  const fresh=linesFromImport(P);if(JSON.stringify(fresh)===JSON.stringify(pu.lines))return;
  const old=pu.lines,used=new Set(),mv=DB.inv.moves.filter(m=>m.purchaseId===pu.id&&m.type==="in");
  fresh.forEach((f,i)=>{let o=old.find(x=>!used.has(x)&&itemKey(x)===itemKey(f))||(old[i]&&!used.has(old[i])?old[i]:null);if(o)used.add(o);
   const it0=o&&DB.inv.items.find(x=>x.key===itemKey(o)),m=mv.find(x=>it0&&x.itemId===it0.id)||(o?mv[old.indexOf(o)]:null);
   const it=m?DB.inv.items.find(x=>x.id===m.itemId):itemFor(f);
   if(m){m.qty=num(f.qty);m.cost=num(f.cost)||0;m.date=m.date||pu.date}else DB.inv.moves.push({id:"m-"+uid(),itemId:it.id,date:pu.date,type:"in",qty:num(f.qty),cost:num(f.cost)||0,purchaseId:pu.id,note:""});
   if(it&&(!o||String(o.sale||"")!==String(f.sale||"")))it.sale=f.sale});
  old.filter(o=>!used.has(o)).forEach(o=>{const it=DB.inv.items.find(x=>x.key===itemKey(o));if(it)DB.inv.moves=DB.inv.moves.filter(m=>!(m.purchaseId===pu.id&&m.itemId===it.id))});
  pu.lines=fresh;ch=true});
 if(ch)persist()}
const canRegister=pu=>pu.status==="pendiente"&&(pu.type==="local"||(puImp(pu)&&puImp(pu).status==="recibida"))&&(pu.lines||[]).some(l=>num(l.qty)>0);
function itemFor(l){const k=itemKey(l);let it=DB.inv.items.find(x=>x.key===k);
 if(!it){it={id:"it-"+uid(),key:k,sku:l.sku||"",name:l.name||t("Producto"),sale:l.sale||"",min:""};DB.inv.items.push(it)}else if(l.sale&&!it.sale)it.sale=l.sale;return it}
function registerPurchase(pu){if(!pu.date)pu.date=today();
 pu.lines.filter(l=>num(l.qty)>0).forEach(l=>{const it=itemFor(l);DB.inv.moves.push({id:"m-"+uid(),itemId:it.id,date:pu.date,type:"in",qty:num(l.qty),cost:num(l.cost)||0,purchaseId:pu.id,note:""})});
 pu.status="registrada";pu.regAt=new Date().toISOString();persist(true)}
function unregisterPurchase(pu){DB.inv.moves=DB.inv.moves.filter(m=>m.purchaseId!==pu.id);pu.status="pendiente";pu.regAt="";persist(true)}
/* existencias y costo promedio ponderado */
function stockOf(it){const M=DB.inv.moves.filter(m=>m.itemId===it.id);let q=0,inQ=0,inV=0;
 M.forEach(m=>{const n=num(m.qty)||0;if(m.type==="in"){q+=n;inQ+=n;inV+=n*(num(m.cost)||0)}else if(m.type==="out")q-=n;else q+=n});
 const avg=inQ?inV/inQ:0,last=M.filter(m=>m.type==="in").sort((a,b)=>String(b.date).localeCompare(String(a.date)))[0];return{q,avg,value:q*avg,last,moves:M}}
const gain=(it,s)=>{const net=(num(it.sale)||0)/(1+DB.cfg.vat/100);return{u:num(it.sale)?net-s.avg:0}};
const invTotals=()=>DB.inv.items.reduce((a,it)=>{const s=stockOf(it);a.units+=Math.max(0,s.q);a.value+=Math.max(0,s.value);a.sale+=Math.max(0,s.q)*(num(it.sale)||0);a.gain+=num(it.sale)?Math.max(0,s.q)*gain(it,s).u:0;if(s.q>0)a.n++;if(num(it.min)>0&&s.q<=num(it.min))a.low++;return a},{units:0,value:0,sale:0,gain:0,n:0,low:0});

/* ---------- Íconos y piezas ---------- */
const oic=(p,s=20)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const OI={buy:oic('<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>'),
 shop:oic('<path d="M4 10v10h16V10"/><path d="M3 10l1.6-6h14.8L21 10a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/><path d="M10 20v-5h4v5"/>'),
 inv:oic('<path d="M3 8 12 3l9 5-9 5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M7.5 5.5 16.5 10.5"/>'),
 out:oic('<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 20h16"/>'),adj:oic('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
 more:oic('<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>')};
const typeBadge=pu=>`<span class="tb ${pu.type}">${pu.type==="intl"?I.ship:OI.shop}${pu.type==="intl"?t("Internacional"):t("Local")}</span>`;
const pPill=pu=>`<span class="st ${pu.status==="registrada"?"st5":"st1"}">${t(PST[pu.status])}</span>`;
/* camino de la compra: importación → aprobada → recibida → compra → inventario */
function puFlow(pu){const P=puImp(pu),reg=pu.status==="registrada";
 const S=pu.type==="intl"?[[t("Importación"),!!P],[t("Aprobada"),P&&stIdx(P)>=1],[t("Recibida"),P&&P.status==="recibida"],[t("Compra registrada"),reg],[t("En inventario"),reg]]:[[t("Compra local"),true],[t("Compra registrada"),reg],[t("En inventario"),reg]];
 const cur=S.findIndex(s=>!s[1]);
 return`<ol class="flow pflow" style="grid-template-columns:repeat(${S.length},1fr)">${S.map(([l,d],j)=>`<li class="${d?"done":j===cur?"now":""}"><i>${d?I.check:j+1}</i><span>${l}</span></li>`).join("")}</ol>`}

/* ---------- Compras ---------- */
function comprasView(){syncPurchases();
 const F=[["pend",t("Por registrar"),x=>x.status==="pendiente"],["intl",t("Internacionales"),x=>x.type==="intl"],["local",t("Locales"),x=>x.type==="local"],["all",t("Todas"),()=>true]];
 const f=F.find(x=>x[0]===(V.pf||"pend"))||F[0],L=DB.purchases.filter(f[2]).sort((a,b)=>String(b.date||b.created).localeCompare(String(a.date||a.created)));
 const pend=DB.purchases.filter(x=>x.status==="pendiente"),ready=pend.filter(canRegister);
 return`<div class="phead"><div><h1>${t("Compras")}</h1><p class="psub">${t("Las importaciones aprobadas llegan aquí; al registrarlas pasan al inventario.")}</p></div><button class="btn pri" data-op="newLocal">${OI.shop}${t("Nueva compra local")}</button></div>
 <section class="kpis k3">${[[t("Por registrar"),pend.length,t("{0} listas para registrar",ready.length),ready.length?"warn":""],[t("Compras registradas"),DB.purchases.filter(x=>x.status==="registrada").length,t("en el historial"),""],[t("Total registrado"),money(DB.purchases.filter(x=>x.status==="registrada").reduce((a,x)=>a+puTotal(x),0)),t("a costo puesto en bodega"),"ok"]].map(([l,v,s,c])=>`<div class="kpi ${c}"><small>${l}</small><b class="num">${v}</b><span>${s}</span></div>`).join("")}</section>
 <div class="fgrid f4" role="tablist" aria-label="${t("Filtrar compras")}">${F.map(([k,l,fn],j)=>fchip("data-pf",k,f[0]===k,[FI.clock,I.ship,OI.shop,FI.all][j],l,DB.purchases.filter(fn).length,["t-s4","t-s3","t-s5","t-sl"][j])).join("")}</div>
 ${L.length?`<div class="plist">${L.map(pu=>{const P=puImp(pu),ok=canRegister(pu);return`<a class="pcard2 ${ok?"ready":""}" href="#/compra/${pu.id}">
  <span class="pc-ic ${pu.type}">${pu.type==="intl"?I.ship:OI.shop}</span>
  <span class="pc-main"><span class="pc-top"><b class="num">${esc(pu.num)}</b>${typeBadge(pu)}${pPill(pu)}</span>
   <b class="pc-t">${esc(P?impName(P):(pu.lines[0]&&pu.lines[0].name)||t("Compra local"))}</b>
   <small>${esc(supName(pu.supplierId)||t("Sin proveedor"))}${P?" · "+esc(P.num):""}${pu.doc?" · "+t("Factura")+" "+esc(pu.doc):""}</small>
   ${pu.status==="pendiente"&&pu.type==="intl"?`<small class="pc-note ${ok?"ok":""}">${ok?t("La importación ya fue recibida: lista para registrar"):t("Esperando que la importación llegue a bodega · {0}",esc(stLabel(P)))}</small>`:""}</span>
  <span class="pc-r"><b class="num">${money(puTotal(pu))}</b><small>${pu.lines.length} ${t("producto(s)")}</small><small>${pu.date?dLabel(pu.date):"—"}</small></span></a>`}).join("")}</div>`
 :`<section class="card"><div class="empty">${OI.buy}<p>${f[0]==="pend"?t("No hay compras por registrar. Cuando apruebes una importación aparecerá aquí."):t("No hay compras en este filtro.")}</p><button class="btn pri" data-op="newLocal">${OI.shop}${t("Nueva compra local")}</button></div></section>`}`;
}
function compraView(){const pu=DB.purchases.find(x=>x.id===V.id);if(!pu)return comprasView();
 const P=puImp(pu),ed=pu.status==="pendiente",loc=pu.type==="local",ok=canRegister(pu);
 return`<div class="ebar"><a class="btn ghost sm" href="#/compras">${I.back}<span>${t("Compras")}</span></a><div class="et"><small class="num">${esc(pu.num)} · ${pu.type==="intl"?t("Compra internacional"):t("Compra local")}</small><b>${esc(P?impName(P):t("Compra local"))}</b></div>${pPill(pu)}<span class="sp"></span>
  <div class="eacts">${loc&&ed?`<button class="btn ghost sm danger" data-op="delPu" aria-label="${t("Eliminar compra")}">${I.trash}</button>`:""}</div></div>
 ${puFlow(pu)}
 ${pu.status==="registrada"?`<div class="banner ok">${I.check}<div><b>${t("Compra registrada el {0}",dLabel(pu.date))}</b><span>${t("Sus productos ya están en el inventario.")}</span></div><a class="btn sm" href="#/inventario">${OI.inv}${t("Ver inventario")}</a><button class="btn ghost sm" data-op="unreg">${t("Anular registro")}</button></div>`
 :ok?`<div class="banner go">${OI.buy}<div><b>${t("Lista para registrar")}</b><span>${loc?t("Revisa los productos y registra la compra para pasarlos al inventario."):t("La importación ya llegó a tu bodega. Registra la compra para pasar los productos al inventario.")}</span></div><button class="btn pri" data-op="reg">${I.check}${t("Registrar compra")}</button></div>`
 :`<div class="banner wait">${I.info}<div><b>${loc?t("Agrega productos"):t("Esperando la llegada")}</b><span>${loc?t("Escribe al menos un producto con cantidad para poder registrar la compra."):t("Se podrá registrar cuando la importación esté «Recibida». Ahora está: {0}.",esc(stLabel(P)))}</span></div>${P?`<a class="btn sm" href="#/imp/${P.id}/seg">${I.ship}${t("Ver importación")}</a>`:""}</div>`}
 <section class="sec"><header><span class="sn">1</span><div><h3>${t("Datos de la compra")}</h3><p>${loc?t("Compra a un proveedor dentro del país."):t("Viene de la importación aprobada; los productos y costos se toman del costeo.")}</p></div></header><div class="grid">
  ${loc?fld(t("Proveedor"),`<select class="in" data-pk="supplierId" ${ed?"":"disabled"}><option value="">${t("Sin proveedor")}</option>${DB.suppliers.map(s=>`<option value="${s.id}" ${pu.supplierId===s.id?"selected":""}>${esc(s.name)}</option>`).join("")}</select>${ed?`<button class="lk sm" data-a="newSup">${I.plus}${t("Nuevo proveedor")}</button>`:""}`):fld(t("Proveedor"),`<input class="in" value="${esc(supName(pu.supplierId)||t("Sin proveedor"))}" readonly>`)}
  ${fld(t("Fecha de la compra"),`<input class="in" type="date" data-pk="date" value="${esc(pu.date||today())}" ${ed?"":"readonly"}>`)}
  ${fld(loc?t("N.º de factura o crédito fiscal"):t("Factura comercial"),`<input class="in" data-pk="doc" value="${esc(pu.doc)}" maxlength="40" placeholder="${t("Opcional")}" ${ed?"":"readonly"}>`)}
  ${fld(t("Notas"),`<input class="in" data-pk="notes" value="${esc(pu.notes)}" maxlength="120" placeholder="${t("Opcional")}">`,"s2")}</div>
  ${P?`<dl class="orig">${[[t("Importación"),`<a href="#/imp/${P.id}">${esc(P.num)}</a>`],[t("Orden de compra"),esc(P.po||"—")],[t("Naviera"),esc((P.ship||{}).line||"—")],[t("N.º de BL"),esc((P.ship||{}).bl||"—")],[t("Contenedor"),esc((P.ship||{}).cont||"—")],[t("Llegada"),dLabel((P.ship||{}).arrived||(P.ship||{}).eta)],[t("País"),esc(t(P.country||""))]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`:""}</section>
 <section class="sec"><header><span class="sn">2</span><div><h3>${t("Productos")}</h3><p>${loc?t("Costo unitario sin IVA, como lo vas a cargar al inventario."):t("Costo unitario puesto en bodega calculado en el costeo de la importación.")}</p></div>${loc&&ed?`<button class="btn sm" data-op="addPl">${I.plus}${t("Agregar producto")}</button>`:""}</header>
  <div class="plines">${pu.lines.map((l,i)=>loc&&ed?`<div class="pline ed">
   ${fld(t("Producto"),`<input class="in" data-pl="${i}.name" value="${esc(l.name)}" maxlength="100" placeholder="${t("Ej. Pelota de fútbol #5")}">`,"w2")}
   ${fld("SKU",`<input class="in" data-pl="${i}.sku" value="${esc(l.sku)}" maxlength="40" placeholder="${t("Opcional")}">`)}
   ${fld(t("Cantidad"),`<input class="in num" type="number" min="0" step="1" data-pl="${i}.qty" value="${esc(l.qty)}" placeholder="0">`)}
   ${fld(t("Costo unitario"),`<div class="mi"><span>${esc(DB.cfg.currency)}</span><input class="in num" type="number" min="0" step="0.01" data-pl="${i}.cost" value="${esc(l.cost)}" placeholder="0.00"></div>`)}
   ${fld(t("Precio de venta"),`<div class="mi"><span>${esc(DB.cfg.currency)}</span><input class="in num" type="number" min="0" step="0.01" data-pl="${i}.sale" value="${esc(l.sale)}" placeholder="0.00"></div>`)}
   <div class="pl-tot"><small>${t("Total")}</small><b class="num" data-plt="${i}">${money((num(l.qty)||0)*(num(l.cost)||0))}</b></div>
   <button class="btn ghost sm danger" data-op="rmPl" data-i="${i}" ${pu.lines.length>1?"":"disabled"} aria-label="${t("Quitar producto")}">${I.trash}</button></div>`
  :`<div class="pline"><span class="pl-n"><b>${esc(l.name)}</b><small>${esc(l.sku||"")}</small></span><span><small>${t("Cantidad")}</small><b class="num">${intf(l.qty)}</b></span><span><small>${t("Costo unitario")}</small><b class="num">${money(l.cost)}</b></span><span><small>${t("Total")}</small><b class="num">${money((num(l.qty)||0)*(num(l.cost)||0))}</b></span></div>`).join("")}</div>
  <div class="ptot"><span>${t("Total de la compra")}</span><b class="num" id="puTot">${money(puTotal(pu))}</b></div></section>`;
}
function regConfirm(pu){const n=pu.lines.filter(l=>num(l.qty)>0),u=n.reduce((a,l)=>a+num(l.qty),0);
 modal(`<h2>${t("Registrar compra")}</h2><p class="mp">${t("Se registra la compra {0} y entran al inventario {1} unidades de {2} producto(s), por {3}.",esc(pu.num),intf(u),n.length,`<b>${money(puTotal(pu))}</b>`)}</p>
 <ul class="rlist">${n.map(l=>`<li><span>${esc(l.name)}</span><b class="num">+${intf(l.qty)}</b><small class="num">${money(l.cost)} c/u</small></li>`).join("")}</ul>
 <div class="mact"><span class="sp"></span><button class="btn ghost" data-a="close">${t("Cancelar")}</button><button class="btn pri" id="okReg">${I.check}${t("Registrar y pasar a inventario")}</button></div>`);
 $("#okReg").onclick=()=>{registerPurchase(pu);closeModal();V.newInv=pu.id;render();toast(t("Compra registrada · {0} unidades en inventario",intf(u)))}}

/* ---------- Inventario ---------- */
function invView(){const T=invTotals(),q=(V.iq||"").toLowerCase().trim();
 const L=DB.inv.items.map(it=>({it,s:stockOf(it)})).filter(({it})=>!q||[it.name,it.sku].join(" ").toLowerCase().includes(q)).sort((a,b)=>String(a.it.name).localeCompare(String(b.it.name)));
 return`<div class="phead"><div><h1>${t("Inventario")}</h1><p class="psub">${t("Existencias y costo de cada producto, con el origen de cada ingreso.")}</p></div><a class="btn" href="#/compras">${OI.buy}${t("Ir a compras")}</a></div>
 <section class="kpis">${[[t("Productos con existencia"),T.n,t("{0} con existencia baja",T.low),T.low?"warn":""],[t("Unidades"),intf(T.units),t("en bodega"),""],[t("Valor a costo"),money(T.value),t("costo promedio puesto en bodega"),"ok"],[t("Valor a precio de venta"),money(T.sale),T.value?t("ganancia potencial {0}",money(T.gain)):"",""]].map(([l,v,s,c])=>`<div class="kpi ${c}"><small>${l}</small><b class="num">${v}</b><span>${s}</span></div>`).join("")}</section>
 <div class="tools"><label class="srch glass">${I.search}<input id="iq" type="search" placeholder="${t("Buscar por producto o SKU")}" value="${esc(V.iq||"")}" aria-label="${t("Buscar en inventario")}"></label></div>
 ${L.length?`<div class="ihead"><span>${t("Producto")}</span><span>${t("Costo")}</span><span>${t("Venta al cliente")}</span><span>${t("Ganancia")}</span></div><div class="ilist">${L.map(({it,s})=>{const P=s.last&&puImp(DB.purchases.find(x=>x.id===s.last.purchaseId)||{}),low=num(it.min)>0&&s.q<=num(it.min),nw=s.moves.some(m=>m.purchaseId===V.newInv),q=Math.max(0,s.q),g=gain(it,s);
  return`<a class="icard ${nw?"new":""}" href="#/item/${it.id}"><span class="ic-q ${s.q<=0?"zero":low?"low":""}"><b class="num">${intf(s.q)}</b><small>${t("unid.")}</small></span>
  <span class="ic-main"><b>${esc(it.name)}</b><small>${esc(it.sku||t("Sin SKU"))}${P?" · "+esc(P.num):""}${s.last?" · "+t("último ingreso {0}",dLabel(s.last.date)):""}</small>${low?`<em class="lowt">${t("Existencia baja")}</em>`:""}</span>
  <span class="ic-c"><small>${t("Costo")}</small><b class="num">${money(s.avg)}</b><em class="num">${money(q*s.avg)}</em></span>
  <span class="ic-c"><small>${t("Venta")}</small><b class="num">${num(it.sale)?money(it.sale):"—"}</b><em class="num">${num(it.sale)?money(q*num(it.sale)):"—"}</em></span>
  <span class="ic-c ${g.u<0?"neg":"pos"}"><small>${t("Ganancia")}</small><b class="num">${num(it.sale)?money(g.u):"—"}</b><em class="num">${num(it.sale)?money(g.u*q):"—"}</em></span></a>`}).join("")}</div>
 <div class="itot"><span>${t("Totales del inventario")}<small>${t("Ganancia = precio de venta sin IVA − costo promedio puesto en bodega.")}</small></span><span><small>${t("Costo total")}</small><b class="num">${money(T.value)}</b></span><span><small>${t("Venta total")}</small><b class="num">${money(T.sale)}</b></span><span class="${T.gain<0?"neg":"pos"}"><small>${t("Ganancia total")}</small><b class="num">${money(T.gain)}</b></span></div>`
 :`<section class="card"><div class="empty">${OI.inv}<p>${q?t("Ningún producto coincide con la búsqueda."):t("El inventario está vacío. Los productos entran al registrar una compra internacional o local.")}</p><a class="btn pri" href="#/compras">${OI.buy}${t("Ir a compras")}</a></div></section>`}`;
}
function itemView(){const it=DB.inv.items.find(x=>x.id===V.id);if(!it)return invView();const s=stockOf(it),margin=num(it.sale)?((num(it.sale)/(1+DB.cfg.vat/100))-s.avg)/(num(it.sale)/(1+DB.cfg.vat/100))*100:0;
 const M=s.moves.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))||(b.id>a.id?1:-1));
 return`<div class="ebar"><a class="btn ghost sm" href="#/inventario">${I.back}<span>${t("Inventario")}</span></a><div class="et"><small class="num">${esc(it.sku||t("Sin SKU"))}</small><b>${esc(it.name)}</b></div><span class="sp"></span>
  <div class="eacts"><button class="btn sm" data-op="mvOut">${OI.out}${t("Registrar salida")}</button><button class="btn ghost sm" data-op="mvAdj">${OI.adj}${t("Ajuste")}</button></div></div>
 <section class="istat"><div><small>${t("Existencia")}</small><b class="num">${intf(s.q)}</b><span>${t("unidades")}</span></div><div><small>${t("Costo promedio")}</small><b class="num">${money(s.avg)}</b><span>${t("puesto en bodega")}</span></div><div><small>${t("Valor a costo")}</small><b class="num">${money(Math.max(0,s.value))}</b></div><div><small>${t("Ganancia por unidad")}</small><b class="num ${gain(it,s).u<0?"neg":""}">${num(it.sale)?money(gain(it,s).u):"—"}</b><span>${num(it.sale)?t("total {0}",money(gain(it,s).u*Math.max(0,s.q))):""}</span></div><div><small>${t("Margen a precio de venta")}</small><b class="num ${margin<0?"neg":""}">${num(it.sale)?margin.toFixed(1)+"%":"—"}</b></div></section>
 <section class="sec"><header><span class="sn">${I.cog}</span><div><h3>${t("Datos del producto")}</h3></div></header><div class="grid">
  ${fld(t("Nombre"),`<input class="in" data-ik="name" value="${esc(it.name)}" maxlength="100">`,"s2")}${fld("SKU",`<input class="in" data-ik="sku" value="${esc(it.sku)}" maxlength="40">`)}
  ${fld(t("Precio de venta (IVA incluido)"),`<div class="mi"><span>${esc(DB.cfg.currency)}</span><input class="in num" type="number" min="0" step="0.01" data-ik="sale" value="${esc(it.sale)}"></div>`)}
  ${fld(t("Existencia mínima"),`<input class="in num" type="number" min="0" step="1" data-ik="min" value="${esc(it.min)}" placeholder="${t("Opcional")}">`)}</div></section>
 <section class="sec"><header><span class="sn">${I.cal}</span><div><h3>${t("Movimientos")}</h3><p>${t("Cada ingreso muestra de qué compra e importación viene.")}</p></div></header>
 ${M.length?`<ol class="mvl">${M.map(m=>{const pu=DB.purchases.find(x=>x.id===m.purchaseId),P=pu&&puImp(pu),sh=(P&&P.ship)||{};const sg=m.type==="out"?"−":(m.type==="adj"&&m.qty<0?"−":"+");
  return`<li class="mv ${m.type} ${m.type==="adj"&&m.qty<0?"neg":""}"><span class="mv-ic">${m.type==="in"?(pu&&pu.type==="intl"?I.ship:OI.shop):m.type==="out"?OI.out:OI.adj}</span>
  <span class="mv-main"><b>${m.type==="in"?(pu?(pu.type==="intl"?t("Entrada por compra internacional"):t("Entrada por compra local")):t("Entrada")):m.type==="out"?t("Salida")+(m.reason?" · "+esc(t(m.reason)):""):t("Ajuste")}</b>
   <small>${dLabel(m.date)}${pu?` · <a href="#/compra/${pu.id}">${esc(pu.num)}</a>`:""}${P?` · <a href="#/imp/${P.id}">${esc(P.num)}</a>`:""}${P&&P.po?" · "+esc(P.po):""}${sh.cont?" · "+esc(sh.cont):""}${pu&&supName(pu.supplierId)?" · "+esc(supName(pu.supplierId)):""}${m.note?" · "+esc(m.note):""}</small></span>
  <span class="mv-q"><b class="num">${sg}${intf(Math.abs(m.qty))}</b>${m.type==="in"?`<small class="num">${money(m.cost)} c/u</small>`:m.purchaseId?"":`<button class="lk sm" data-op="rmMv" data-id="${m.id}">${t("Quitar")}</button>`}</span></li>`}).join("")}</ol>`:`<div class="empty sm"><p>${t("Sin movimientos.")}</p></div>`}</section>`;
}
function moveForm(it,type){const s=stockOf(it);
 modal(`<h2>${type==="out"?t("Registrar salida"):t("Ajuste de inventario")}</h2><p class="mp">${esc(it.name)} · ${t("existencia actual {0}",intf(s.q))}</p>
 <form id="mvF" class="pform">
  ${type==="out"?`<fieldset class="pf"><legend>${t("Motivo")}</legend><div class="pm">${["Venta","Muestra","Daño","Otro"].map((r,i)=>`<label class="pmo"><input type="radio" name="reason" value="${r}" ${i?"":"checked"}><span>${t(r)}</span></label>`).join("")}</div></fieldset>`:`<fieldset class="pf"><legend>${t("Tipo de ajuste")}</legend><div class="pm"><label class="pmo"><input type="radio" name="dir" value="1" checked><span>${I.plus}${t("Sumar")}</span></label><label class="pmo"><input type="radio" name="dir" value="-1"><span>${OI.out}${t("Restar")}</span></label></div></fieldset>`}
  <div class="pf"><label for="mv-q">${t("Cantidad")}</label><input class="in num" id="mv-q" name="qty" type="number" min="1" step="1" required inputmode="numeric"></div>
  <div class="pf"><label for="mv-d">${t("Fecha")}</label><input class="in" id="mv-d" name="date" type="date" value="${today()}" required></div>
  <div class="pf"><label for="mv-n">${t("Nota")} <small>(${t("Opcional")})</small></label><input class="in" id="mv-n" name="note" maxlength="80" placeholder="${type==="out"?t("Ej. Pedido de cliente"):t("Ej. Conteo físico")}"></div>
  <div class="mact"><span class="sp"></span><button type="button" class="btn ghost" data-a="close">${t("Cancelar")}</button><button class="btn pri">${I.check}${t("Guardar")}</button></div></form>`);
 const f=$("#mvF");f.onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f)),q=Math.round(num(d.qty));if(!(q>0))return;
  if(type==="out"&&q>s.q){toast(t("Solo hay {0} unidades en existencia.",intf(s.q)));return}
  DB.inv.moves.push({id:"m-"+uid(),itemId:it.id,date:d.date,type,qty:type==="adj"?q*Number(d.dir):q,reason:d.reason||"",note:d.note||"",cost:0});persist(true);closeModal();render();toast(type==="out"?t("Salida registrada"):t("Ajuste registrado"))};
 setTimeout(()=>$("#mv-q").focus(),60)}

/* ---------- Menú «Más» en celular ---------- */
function moreSheet(){modal(`<h2>${t("Más")}</h2><nav class="more">${[["simulador",t("Simulador"),I.cube],["proveedores",t("Proveedores"),I.users],["ajustes",t("Ajustes"),I.cog]].map(([k,l,i])=>`<a href="#/${k}" data-a="close">${i}<span>${l}</span>${I.arrow}</a>`).join("")}</nav>`)}

/* ---------- Eventos del módulo ---------- */
document.addEventListener("click",e=>{
 const pf=e.target.closest("[data-pf]");if(pf){V.pf=pf.dataset.pf;render();return}
 const b=e.target.closest("[data-op]");if(!b)return;const op=b.dataset.op,pu=DB.purchases.find(x=>x.id===V.id),it=DB.inv.items.find(x=>x.id===V.id);
 if(op==="newLocal"){const n={id:"c-"+uid(),num:nextNum("COM"),type:"local",importId:"",supplierId:"",date:today(),doc:"",status:"pendiente",lines:[{name:"",sku:"",qty:"",cost:"",sale:""}],notes:"",created:new Date().toISOString()};DB.purchases.unshift(n);persist(true);go("#/compra/"+n.id);setTimeout(()=>{const x=$('[data-pl="0.name"]');x&&x.focus()},80);return}
 if(op==="addPl"){pu.lines.push({name:"",sku:"",qty:"",cost:"",sale:""});persist();render();const L=$$(".pline");L[L.length-1].querySelector("input").focus();return}
 if(op==="rmPl"){pu.lines.splice(+b.dataset.i,1);persist();render();return}
 if(op==="delPu"){confirmBox(t("Eliminar compra"),t("Se borrará la compra {0}.",esc(pu.num)),()=>{DB.purchases=DB.purchases.filter(x=>x!==pu);persist(true);go("#/compras")});return}
 if(op==="reg")return regConfirm(pu);
 if(op==="unreg"){confirmBox(t("Anular registro"),t("La compra {0} vuelve a «Por registrar» y sus productos salen del inventario.",esc(pu.num)),()=>{unregisterPurchase(pu);render();toast(t("Registro anulado"))},t("Anular registro"));return}
 if(op==="mvOut")return moveForm(it,"out");
 if(op==="mvAdj")return moveForm(it,"adj");
 if(op==="rmMv"){DB.inv.moves=DB.inv.moves.filter(m=>m.id!==b.dataset.id);persist(true);render();return}
 if(op==="more")return moreSheet();
});
document.addEventListener("input",e=>{const el=e.target;
 if(el.dataset.pk&&V.route==="compra"){const pu=DB.purchases.find(x=>x.id===V.id);pu[el.dataset.pk]=el.value;persist();return}
 if(el.dataset.pl!=null){const pu=DB.purchases.find(x=>x.id===V.id),[i,k]=el.dataset.pl.split("."),l=pu.lines[+i];l[k]=el.value;persist();
  const o=$(`[data-plt="${i}"]`);if(o)o.textContent=money((num(l.qty)||0)*(num(l.cost)||0));const tt=$("#puTot");if(tt)tt.textContent=money(puTotal(pu));
  const ban=$(".banner");if(ban&&(ban.classList.contains("wait")||ban.classList.contains("go"))&&canRegister(pu)!==ban.classList.contains("go"))render();return}
 if(el.dataset.ik){const it=DB.inv.items.find(x=>x.id===V.id);it[el.dataset.ik]=el.value;if(el.dataset.ik==="sku"||el.dataset.ik==="name")it.key=itemKey(it);persist();return}
 if(el.id==="iq"){V.iq=el.value;const pos=el.selectionStart;render();const n=$("#iq");n.focus();n.setSelectionRange(pos,pos)}
});
document.addEventListener("change",e=>{const el=e.target;if(el.tagName==="SELECT"&&el.dataset.pk){const pu=DB.purchases.find(x=>x.id===V.id);pu[el.dataset.pk]=el.value;persist()}});

/* Datos de ejemplo: una compra local ya registrada para que el inventario no esté vacío */
function seedOps(){const s=DB.suppliers[0];
 const pu={id:"c-"+uid(),num:nextNum("COM"),type:"local",importId:"",supplierId:"",date:"2026-11-28",doc:"CCF-00841",status:"pendiente",notes:"",created:new Date().toISOString(),
  lines:[{name:t("Pelota de fútbol #5"),sku:"PEL-5",qty:"60",cost:"6.40",sale:"14.99"},{name:t("Patineta infantil LED"),sku:"PAT-LED",qty:"24",cost:"18.50",sale:"39.99"}]};
 DB.purchases.push(pu);registerPurchase(pu);
 const it=DB.inv.items.find(x=>x.sku==="PEL-5");if(it){it.min="20";DB.inv.moves.push({id:"m-"+uid(),itemId:it.id,date:"2026-12-05",type:"out",qty:38,reason:"Venta",note:"",cost:0})}
 syncPurchases()}
