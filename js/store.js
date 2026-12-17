/* ImportWise · Datos
   Versión 1: todo se guarda en este dispositivo (localStorage) con copia de seguridad en archivo.
   La capa está aislada aquí para conectar cuentas por empresa en la nube (Firebase) en la siguiente fase. */
const KEY="importwise.v1";
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
/* Tipos de contenedor ISO · medidas internas típicas en metros, carga útil máxima en kg.
   Varían un poco según la naviera; la capacidad en m³ se puede ajustar en Ajustes. */
const CTYPES={
 "20":  {code:"20' DV",L:5.898,W:2.352,H:2.393,cbm:33.2,kg:28200,fam:"dry"},
 "20hc":{code:"20' HC",L:5.898,W:2.352,H:2.698,cbm:37.4,kg:28100,fam:"dry"},
 "40":  {code:"40' DV",L:12.032,W:2.352,H:2.393,cbm:67.7,kg:26700,fam:"dry"},
 "40hc":{code:"40' HC",L:12.032,W:2.352,H:2.698,cbm:76.3,kg:26500,fam:"dry"},
 "45hc":{code:"45' HC",L:13.556,W:2.352,H:2.698,cbm:86.0,kg:27700,fam:"dry"},
 "20rf":{code:"20' RF",L:5.444,W:2.294,H:2.276,cbm:28.3,kg:27400,fam:"reefer"},
 "40rf":{code:"40' RH",L:11.583,W:2.294,H:2.500,cbm:66.3,kg:29000,fam:"reefer"},
 "20ot":{code:"20' OT",L:5.894,W:2.347,H:2.348,cbm:32.5,kg:28100,fam:"open"},
 "40ot":{code:"40' OT",L:12.029,W:2.347,H:2.348,cbm:66.3,kg:26600,fam:"open"}
};
const CORDER=["20","20hc","40","40hc","45hc","20rf","40rf","20ot","40ot"];
const CNAME={dry:"Estándar",reefer:"Refrigerado",open:"Techo abierto"};
const DEF_CFG={company:t("Mi empresa importadora"),country:"El Salvador",currency:"$",vat:13,pac:1.75,dai:[0,5,10,15,20],lang:"",
 containers:Object.fromEntries(CORDER.map(k=>[k,{cbm:CTYPES[k].cbm}]))};
const COUNTRIES=["China","Estados Unidos","Taiwán","Vietnam","India","Corea del Sur","Japón","Tailandia","Malasia","Indonesia","Turquía","Alemania","España","Italia","México","Panamá","Guatemala","Honduras","Costa Rica","Colombia","Otro"];
const STAGES=[["analisis","Costeo"],["aprobada","Aprobada"],["orden","Orden de compra"],["transito","En tránsito"],["aduana","En aduana"],["recibida","Recibida"]];
const SHIP_ST=["En preparación","En puerto de origen","En altamar","En puerto de destino","En aduana","Liberado","En camino a bodega"];
const PAY_METHODS=["Transferencia","Carta de crédito","Tarjeta","Efectivo","Otro"];

const blankLine=()=>({id:"l-"+uid(),name:"",sku:"",qty:"",fob:"",cbm:"",dai:0,sale:""});
function newImport(){return{id:"i-"+uid(),num:"",date:today(),desc:"",supplierId:"",country:"China",docNum:"",disc:"",vat:"",container:{size:"40",cbm:""},
 imp:{freight:"",broker:"",transport:"",unload:"",other:""},lines:[blankLine()],status:"analisis",hist:[{s:"analisis",at:new Date().toISOString()}],
 po:"",ship:{line:"",bl:"",cont:"",state:"",etd:"",eta:"",arrived:""},invoice:"",payments:[],notes:"",docs:[],created:new Date().toISOString(),updated:new Date().toISOString()}}

const DB={cfg:{...DEF_CFG},imports:[],suppliers:[],seq:{IMP:0,PO:0,COM:0},sim:null,purchases:[],inv:{items:[],moves:[]}};
const SIM_DEF=()=>({type:"40hc",mode:"box",lines:[{id:"c-"+uid(),name:t("Caja carro montable"),l:"108",w:"62",h:"48",qty:"120",kg:"21",cbm:""},{id:"c-"+uid(),name:t("Caja moto eléctrica"),l:"78",w:"40",h:"45",qty:"150",kg:"9",cbm:""}]});
function load(){try{const d=JSON.parse(localStorage.getItem(KEY)||"null");if(d){Object.assign(DB,d);DB.purchases=d.purchases||[];DB.inv={items:[],moves:[],...(d.inv||{})};DB.seq={COM:0,...DB.seq};DB.cfg={...DEF_CFG,...d.cfg,containers:{...DEF_CFG.containers,...(d.cfg||{}).containers}};return true}}catch(e){}return false}
let saveT=null,onSaved=null;
function persist(now){clearTimeout(saveT);const go=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB));onSaved&&onSaved(true)}catch(e){onSaved&&onSaved(false)}};if(now)go();else saveT=setTimeout(go,350)}
function nextNum(k){DB.seq[k]=(DB.seq[k]||0)+1;return k+"-"+String(DB.seq[k]).padStart(4,"0")}

/* Datos de ejemplo para que la app se vea funcionando la primera vez */
function seedDemo(){
 const s1={id:"s-"+uid(),name:"Yongkang Kids Toys Co.",country:"China",contact:"Lily Chen",phone:"+86 579 8712 3344",email:"sales@ykkids.cn",notes:t("Carros montables y motos eléctricas. Mínimo 1 contenedor de 40.")};
 const s2={id:"s-"+uid(),name:"Ningbo Outdoor Trading",country:"China",contact:"Kevin Wu",phone:"+86 574 8890 1122",email:"kevin@nbo-trade.com",notes:t("Triciclos y bicicletas. Paga 30% anticipo, 70% contra BL.")};
 DB.suppliers=[s1,s2];
 const a=newImport();Object.assign(a,{num:nextNum("IMP"),desc:t("Contenedor carros montables · diciembre"),supplierId:s1.id,docNum:"CI-2026-118",disc:"8",container:{size:"40",cbm:""},
  imp:{freight:"4200",broker:"350",transport:"280",unload:"120",other:"60"},
  lines:[{id:"l-"+uid(),name:t("Camioneta montable 12V con control"),sku:"CM-12V",qty:"120",fob:"78",cbm:"0.22",dai:15,sale:"249"},
   {id:"l-"+uid(),name:t("Moto eléctrica infantil 6V"),sku:"ME-6V",qty:"150",fob:"32",cbm:"0.09",dai:15,sale:"119"},
   {id:"l-"+uid(),name:t("Go kart a pedales"),sku:"GK-01",qty:"60",fob:"41",cbm:"0.16",dai:10,sale:"139"}],
  status:"transito",po:nextNum("PO"),ship:{line:"Maersk",bl:"MAEU245117780",cont:"MSKU7741203",state:"En altamar",etd:"2026-11-20",eta:"2026-12-22",arrived:""},
  invoice:"",payments:[{id:"p-"+uid(),date:"2026-10-28",amount:"5000",method:"Transferencia",note:t("Anticipo 30%")}],notes:t("Revisar fotos de control de calidad antes del saldo."),
  hist:[{s:"analisis",at:"2026-10-15T15:00:00Z"},{s:"aprobada",at:"2026-10-20T15:00:00Z"},{s:"orden",at:"2026-10-27T15:00:00Z"},{s:"transito",at:"2026-11-20T15:00:00Z"}]});
 const b=newImport();Object.assign(b,{num:nextNum("IMP"),desc:t("Triciclos eléctricos · enero"),supplierId:s2.id,container:{size:"20",cbm:""},
  imp:{freight:"2600",broker:"300",transport:"200",unload:"80",other:""},
  lines:[{id:"l-"+uid(),name:t("Triciclo eléctrico 800W"),sku:"TRI-800",qty:"18",fob:"640",cbm:"1.45",dai:5,sale:"1650"}],status:"analisis"});
 DB.imports=[a,b];persist(true);
}
