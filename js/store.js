/* ImportWise · Datos
   Versión 1: todo se guarda en este dispositivo (localStorage) con copia de seguridad en archivo.
   La capa está aislada aquí para conectar cuentas por empresa en la nube (Firebase) en la siguiente fase. */
const KEY="importwise.v1";
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const DEF_CFG={company:"Mi empresa importadora",country:"El Salvador",currency:"$",vat:13,pac:1.75,dai:[0,5,10,15,20],
 containers:{"20":{label:"Contenedor de 20",cbm:33.2},"40":{label:"Contenedor de 40",cbm:67.7},"40hc":{label:"Contenedor de 40 HC",cbm:76.3}}};
const COUNTRIES=["China","Estados Unidos","Taiwán","Vietnam","India","Corea del Sur","Japón","Tailandia","Malasia","Indonesia","Turquía","Alemania","España","Italia","México","Panamá","Guatemala","Honduras","Costa Rica","Colombia","Otro"];
const STAGES=[["analisis","Costeo"],["aprobada","Aprobada"],["orden","Orden de compra"],["transito","En tránsito"],["aduana","En aduana"],["recibida","Recibida"]];
const SHIP_ST=["En preparación","En puerto de origen","En altamar","En puerto de destino","En aduana","Liberado","En camino a bodega"];
const PAY_METHODS=["Transferencia","Carta de crédito","Tarjeta","Efectivo","Otro"];

const blankLine=()=>({id:"l-"+uid(),name:"",sku:"",qty:"",fob:"",cbm:"",dai:0,sale:""});
function newImport(){return{id:"i-"+uid(),num:"",date:today(),desc:"",supplierId:"",country:"China",docNum:"",disc:"",vat:"",container:{size:"40",cbm:""},
 imp:{freight:"",broker:"",transport:"",unload:"",other:""},lines:[blankLine()],status:"analisis",hist:[{s:"analisis",at:new Date().toISOString()}],
 po:"",ship:{line:"",bl:"",cont:"",state:"",etd:"",eta:"",arrived:""},invoice:"",payments:[],notes:"",docs:[],created:new Date().toISOString(),updated:new Date().toISOString()}}

const DB={cfg:{...DEF_CFG},imports:[],suppliers:[],seq:{IMP:0,PO:0}};
function load(){try{const d=JSON.parse(localStorage.getItem(KEY)||"null");if(d){Object.assign(DB,d);DB.cfg={...DEF_CFG,...d.cfg,containers:{...DEF_CFG.containers,...(d.cfg||{}).containers}};return true}}catch(e){}return false}
let saveT=null,onSaved=null;
function persist(now){clearTimeout(saveT);const go=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB));onSaved&&onSaved(true)}catch(e){onSaved&&onSaved(false)}};if(now)go();else saveT=setTimeout(go,350)}
function nextNum(k){DB.seq[k]=(DB.seq[k]||0)+1;return k+"-"+String(DB.seq[k]).padStart(4,"0")}

/* Datos de ejemplo para que la app se vea funcionando la primera vez */
function seedDemo(){
 const s1={id:"s-"+uid(),name:"Yongkang Kids Toys Co.",country:"China",contact:"Lily Chen",phone:"+86 579 8712 3344",email:"sales@ykkids.cn",notes:"Carros montables y motos eléctricas. Mínimo 1 contenedor de 40."};
 const s2={id:"s-"+uid(),name:"Ningbo Outdoor Trading",country:"China",contact:"Kevin Wu",phone:"+86 574 8890 1122",email:"kevin@nbo-trade.com",notes:"Triciclos y bicicletas. Paga 30% anticipo, 70% contra BL."};
 DB.suppliers=[s1,s2];
 const a=newImport();Object.assign(a,{num:nextNum("IMP"),desc:"Contenedor carros montables · diciembre",supplierId:s1.id,docNum:"CI-2026-118",disc:"8",container:{size:"40",cbm:""},
  imp:{freight:"4200",broker:"350",transport:"280",unload:"120",other:"60"},
  lines:[{id:"l-"+uid(),name:"Camioneta montable 12V con control",sku:"CM-12V",qty:"120",fob:"78",cbm:"0.22",dai:15,sale:"249"},
   {id:"l-"+uid(),name:"Moto eléctrica infantil 6V",sku:"ME-6V",qty:"150",fob:"32",cbm:"0.09",dai:15,sale:"119"},
   {id:"l-"+uid(),name:"Go kart a pedales",sku:"GK-01",qty:"60",fob:"41",cbm:"0.16",dai:10,sale:"139"}],
  status:"transito",po:nextNum("PO"),ship:{line:"Maersk",bl:"MAEU245117780",cont:"MSKU7741203",state:"En altamar",etd:"2026-11-20",eta:"2026-12-22",arrived:""},
  invoice:"",payments:[{id:"p-"+uid(),date:"2026-10-28",amount:"5000",method:"Transferencia",note:"Anticipo 30%"}],notes:"Revisar fotos de control de calidad antes del saldo.",
  hist:[{s:"analisis",at:"2026-10-15T15:00:00Z"},{s:"aprobada",at:"2026-10-20T15:00:00Z"},{s:"orden",at:"2026-10-27T15:00:00Z"},{s:"transito",at:"2026-11-20T15:00:00Z"}]});
 const b=newImport();Object.assign(b,{num:nextNum("IMP"),desc:"Triciclos eléctricos · enero",supplierId:s2.id,container:{size:"20",cbm:""},
  imp:{freight:"2600",broker:"300",transport:"200",unload:"80",other:""},
  lines:[{id:"l-"+uid(),name:"Triciclo eléctrico 800W",sku:"TRI-800",qty:"18",fob:"640",cbm:"1.45",dai:5,sale:"1650"}],status:"analisis"});
 DB.imports=[a,b];persist(true);
}
