/* ImportWise · Motor de costeo de importación
   Mismas fórmulas del costeo de Importoys 360 / Gestor 360:
   Participación = volumen del producto ÷ volumen total · Flete asignado = flete × participación
   Base DAI = FOB total + flete asignado · DAI = base × DAI% · IVA importación = (base + DAI) × IVA%
   Gastos locales asignados = (agente + transporte + descarga + otros) × participación
   Costo puesto en bodega = base + DAI + IVA importación + gastos locales · Costo unitario = costo ÷ cantidad
   Venta = cantidad × precio sugerido (IVA incluido) · IVA venta = venta × IVA ÷ (1 + IVA) · Pago a cuenta = % de venta sin IVA
   Ganancia = venta sin IVA − pago a cuenta − cantidad × (costo sin IVA de importación)
   Con descuento del proveedor: DAI e IVA sobre el FOB con descuento; el costo suma el FOB sin descuento + ese DAI e IVA;
   ganancia = cantidad × (precio de venta − costo unitario en bodega con descuento).
   Término de compra: FOB → se suma el flete internacional. CIF → el precio ya trae flete y seguro: el flete no se suma y la base DAI es el valor CIF. */
const num=v=>{const n=Number(String(v??"").replace(/[$,\s]/g,""));return isNaN(n)?NaN:n};
const r2=n=>Math.round((Number(n)||0)*100)/100;
function capOf(pu,cfg){const c=pu.container||{},K=cfg.containers||{};return K[c.size]?K[c.size].cbm:(c.size==="other"?num(c.cbm)||0:0)}
function vatOf(pu,cfg){return(pu.vat===undefined||pu.vat===null||pu.vat==="")?(num(cfg.vat)||0)/100:(num(pu.vat)||0)/100}
function calc(pu,cfg){
 const PAC=(num(cfg.pac)||0)/100,v=vatOf(pu,cfg);
 const L=(pu.lines||[]).map(l=>({...l,q:num(l.qty)||0,fob:num(l.fob)||0,cbm:num(l.cbm)||0,dai:num(l.dai)||0,sale:num(l.sale)||0,disc:Math.min(100,Math.max(0,num(pu.disc)||0))}));
 const cif=pu.term==="CIF",c=pu.imp||{},fr=cif?0:(num(c.freight)||0),loc=["broker","transport","unload","other"].reduce((a,k)=>a+(num(c[k])||0),0);
 const vol=L.reduce((a,l)=>a+l.q*l.cbm,0),fobT=L.reduce((a,l)=>a+l.q*l.fob,0);
 const T={term:cif?"CIF":"FOB",vol,fob:fobT,freight:fr,local:loc,dai:0,iva:0,landed:0,net:0,fr:0,loc:0,sales:0,salesVat:0,salesNet:0,pac:0,profit:0,qty:0,cap:capOf(pu,cfg),vat:v,pacRate:PAC,fobD:0,daiD:0,ivaD:0,landedD:0,profitD:0,salesD:0,salesNetD:0,salesVatD:0,pacD:0,discAny:false};
 const rows=L.map(l=>{const vo=l.q*l.cbm,sh=vol?vo/vol:0,frA=fr*sh,f=l.q*l.fob,base=f+frA,dai=base*l.dai/100,iva=(base+dai)*v,lc=loc*sh,landed=base+dai+iva+lc;
  const unit=l.q?landed/l.q:0,unitNet=l.q?(landed-iva)/l.q:0,sales=l.q*l.sale,sVat=v>0?sales*v/(1+v):0,sNet=sales-sVat,pac=sNet*PAC,profit=sNet-pac-l.q*unitNet;
  T.dai+=dai;T.iva+=iva;T.landed+=landed;T.net+=landed-iva;T.fr+=frA;T.loc+=lc;T.sales+=sales;T.salesVat+=sVat;T.salesNet+=sNet;T.pac+=pac;T.profit+=profit;T.qty+=l.q;
  const fD=f*(1-l.disc/100),baseD=fD+frA,daiD=baseD*l.dai/100,ivaD=(baseD+daiD)*v,landedD=f+frA+daiD+ivaD+lc,unitD=l.q?landedD/l.q:0,unitNetD=l.q?(landedD-ivaD)/l.q:0;
  const saleD=(l.saleD===""||l.saleD==null)?l.sale:(num(l.saleD)||0),salesD=l.q*saleD,sVatD=v>0?salesD*v/(1+v):0,sNetD=salesD-sVatD,pacD=sNetD*PAC,profitD=l.q*(saleD-unitD);
  T.fobD+=fD;T.daiD+=daiD;T.ivaD+=ivaD;T.landedD+=landedD;T.profitD+=profitD;T.salesD+=salesD;T.salesNetD+=sNetD;T.salesVatD+=sVatD;T.pacD+=pacD;if(l.disc>0)T.discAny=true;
  return{...l,vol:vo,fobT:f,share:sh,fr:frA,base,daiA:dai,iva,local:lc,landed,unit,unitNet,sales,sVat,sNet,pac,profit,profitUnit:l.q?profit/l.q:0,fobD:fD,discAmt:f-fD,baseD,daiD,ivaD,landedD,unitD,unitNetD,saleD,salesD,sVatD,sNetD,pacD,profitD,profitUnitD:l.q?profitD/l.q:0}});
 T.vatNet=T.salesVat-T.iva;T.margin=T.salesNet?T.profit/T.salesNet*100:0;T.marginD=T.salesD?T.profitD/T.salesD*100:0;T.remaining=T.cap-T.vol;
 return{rows,T};
}
if(typeof module!=="undefined")module.exports={calc,num,r2};
