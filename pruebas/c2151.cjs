/* C2.1.51 · Récords históricos en logros y tiempos de ceremonia. */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert/strict');
const raiz = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
function entorno(semilla = 214, reglas = null) {
  const storage = new Map(), fallos = {write: null}, intervalos=new Map(), tiempos=[];let siguienteIntervalo=1;
  class Elemento {
    constructor(id = '', clases = '') { this.id = id; this.clases = new Set(clases.split(/\s+/).filter(Boolean)); this.children = []; this.style = {}; this.dataset = {}; this.atributos = {}; this.eventos = {}; this.textContent = ''; this.disabled = false; }
    set innerHTML(v){this.html=v;this.children=[];}
    get innerHTML(){return this.html||"";}
    get className() { return [...this.clases].join(' '); }
    set className(v) { this.clases = new Set(v.split(/\s+/).filter(Boolean)); }
    get classList() { const c = this.clases; return {add:(...x)=>x.forEach(v=>c.add(v)),remove:(...x)=>x.forEach(v=>c.delete(v)),contains:x=>c.has(x),toggle:(x,v)=>{const a = v===undefined ? !c.has(x):v; a?c.add(x):c.delete(x);return a;}}; }
    addEventListener(tipo, f) {(this.eventos[tipo] ??= []).push(f);}
    click() { if (!this.disabled) { const event={target:this,preventDefault(){},stopPropagation(){}}; for (const f of this.eventos.click || []) f(event); this.onclick?.(event); } }
    append(...hijos) { this.children.push(...hijos); }
    prepend(...hijos) {this.children.unshift(...hijos);}
    appendChild(hijo) {this.append(hijo);return hijo;}
    replaceChildren(...hijos) {this.children=hijos;}
    setAttribute(k,v) {this.atributos[k]=v;}
    removeAttribute(k) {delete this.atributos[k];}
    querySelector() {return new Elemento();}
    querySelectorAll() {return [];}
    focus() {} select() {} scrollIntoView() {} remove() {}
  }
  const ids = new Map();
  for(const [,tag] of html.matchAll(/<([a-z][^<>]*?)>/gi)) {
    const id=tag.match(/\bid="([^"]+)"/)?.[1];
    if(id) { assert(!ids.has(id),'ID duplicado: '+id); ids.set(id,new Elemento(id,tag.match(/\bclass="([^"]+)"/)?.[1]||'')); }
  }
  const document = {querySelector(s){return /^#[\w-]+$/.test(s)?(ids.get(s.slice(1))||null):new Elemento();},querySelectorAll(s){return s==='.pantalla'?[...ids.values()].filter(e=>e.classList.contains('pantalla')):[];},getElementById:id=>ids.get(id)||null,createElement:()=>new Elemento(),addEventListener(){},body:new Elemento(),head:new Elemento()};
  const ctx=vm.createContext({console:{...console,error(){},warn(){}},structuredClone,document,window:{addEventListener(){},alert(){},confirm(){return true;}},navigator:{},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(fallos.write===k)throw Error('QuotaExceededError');storage.set(k,v)},removeItem:k=>storage.delete(k)},setTimeout(f,ms){tiempos.push({f,ms});return tiempos.length;},clearTimeout(){},setInterval(f){const id=siguienteIntervalo++;intervalos.set(id,f);return id;},clearInterval(id){intervalos.delete(id);},requestAnimationFrame(){},assert});
  const ejecutar=s=>vm.runInContext(s,ctx);
  ejecutar(`let semillaPrueba=${semilla}>>>0;Math.random=()=>{semillaPrueba=(Math.imul(1664525,semillaPrueba)+1013904223)>>>0;return semillaPrueba/4294967296};`);
  // Carga del mismo conjunto de scripts, incluido principal.js para probar eventos reales.
  for(const [,f] of html.matchAll(/<script\s+src="([^"]+)"/g)) {
    if(!f.startsWith('datos/')&&!f.startsWith('js/'))continue;
    let fuente=fs.readFileSync(path.join(raiz,f),'utf8');
    if(reglas&&f==='js/inicio-carrera.js')fuente=fuente.replace('REGLAS_PAISES = Object.freeze({})','REGLAS_PAISES = Object.freeze('+JSON.stringify(reglas)+')');
    vm.runInContext(fuente,ctx,{filename:f});
  }
  return {ejecutar,storage,fallos,ids,tiempos,ruleta(pasos=10){for(let j=0;j<pasos;j++){for(const [id,f] of [...intervalos])if(intervalos.has(id))f();}}};
}







const e=entorno(2151),r=e.ejecutar;
r(`estadoCarrera=crearEstadoInicialCarrera();estadoCarrera.nombreDelegacion='Prueba';estadoCarrera.logrosDesbloqueados=true;
var hist=Array.from({length:25},(_,i)=>{const n=i+1,o=n===1?10:n===22?11:n===23?12:n>=24?13:2,p=n===1?3:n>=22?4:1,b=n===1?2:n>=22?3:1;
const pais=n<22?'JAM':'KEN',nombre=n<22?'Jamaica':'Kenia';return {edicion:n,ciudad:'Sede '+n,anio:1896+4*i,oros:o,platas:p,bronces:b,resultados:[{paisCodigo:pais,paisNombre:nombre,deporteCodigo:'atletismo',oros:o,platas:p,bronces:b}]};});
// El registro posterior al logro no puede cambiar la pareja histórica.
estadoCarrera.historialEdiciones=hist;estadoCarrera.juegosDisputados=25;
var metas={record_deportivo_5:6,record_deportivo_10:11,record_deportivo_20:21,superar_record_10:22,superar_record_20:22,tres_records_edicion:22,record_oros_tres_veces:24,record_medallas_tres_veces:24};
for(const [id,edicion] of Object.entries(metas)){estadoCarrera.detalleLogros[id]={edicion};estadoCarrera.logrosConseguidos.push(id);}
var antes=JSON.stringify(estadoCarrera);
for(const [id,edicion] of Object.entries(metas)){
 const l=obtenerLogroPorId(id),a=candidatosRecordLogroC2142(l),h=descripcionRecordLogroC2142(l);assert(a.length,id);assert(h.includes('<summary>Ver récord</summary>'),id);assert(h.includes('metales-record-c2151'),id);
 if(id.startsWith('record_deportivo')){assert(a.every(x=>x.edicion===1&&x.defensas===l.objetivo));assert(h.includes('Jamaica'));assert(h.includes('barra-record-c2151'));}
 else {assert(a.every(x=>x.nueva&&x.nueva.edicion<=edicion));assert(h.includes('Récord anterior'));assert(h.includes('Nuevo récord'));assert(h.includes('delta-record-c2151'));}
 if(id.startsWith('superar_record')){assert(a.every(x=>x.edicion===1&&x.nueva.edicion===22&&x.defensas===20));assert(h.includes('Kenia'));assert(!h.includes('Sede 23'));}
 if(id==='tres_records_edicion')assert.equal(a.length,4);
 if(id==='record_oros_tres_veces'||id==='record_medallas_tres_veces'){assert.equal(a.length,3);assert.equal(a[0].superado,22);assert.equal(a[2].superado,24);}
}
assert.equal(JSON.stringify(estadoCarrera),antes);
// Comprobar que el popup utiliza exactamente la misma comparación.
for(const id of Object.keys(metas)){RTGCelebracionesCarrera.cerrarModal();estadoCarrera.celebracionesC2147=[{tipo:'logro',id,edicion:metas[id]}];assert(RTGCelebracionesCarrera.mostrar());assert.equal(document.getElementById('recordCelebracionC2150').innerHTML,detalleRecordDefensaC2150(obtenerLogroPorId(id)));}
RTGCelebracionesCarrera.cerrarModal();estadoCarrera.celebracionesC2147=[];
// Una actuación excluida no altera las marcas ni las defensas.
var excl={...hist[0],edicion:2,resultados:[{...hist[0].resultados[0],oros:40,sancionado:true}]};var c={historialEdiciones:[hist[0],excl],juegosDisputados:2};assert(historialRecordsLogroC2151(c,2).actuales.filter(x=>x.deporte).every(x=>x.defensas===0&&x.edicion===1));
assert.equal(TIEMPO_PRESENTACION_CEREMONIA,800);assert.equal(TIEMPO_LECTURA_CEREMONIA,5500);
resultadosCeremonia=[{pais:PAISES.find(p=>p.codigo==='JAM'),deporte:DEPORTES.find(d=>d.codigo==='atletismo'),color:'azul',oros:2,platas:1,bronces:3,fortuna:{clase:'fortuna-neutral'}}];indiceCeremonia=0;medalleroAcumuladoCeremonia={oros:0,platas:0,bronces:0};mostrarDeporteCeremonia();`);
assert.equal(e.tiempos.at(-1).ms,800);assert(e.ids.get('resultadoCeremonia').classList.contains('oculto'));e.tiempos.at(-1).f();assert.equal(e.tiempos.at(-1).ms,5500);assert(!e.ids.get('resultadoCeremonia').classList.contains('oculto'));assert(!e.ids.get('botonSiguienteDeporte').disabled);
if(process.argv[2]){const raw=fs.readFileSync(process.argv[2],'utf8');r(`estadoCarrera=RTGGuardado.importar(${JSON.stringify(raw)});for(const id of ['record_deportivo_5','record_deportivo_10','superar_record_10','tres_records_edicion']){const l=obtenerLogroPorId(id);assert(descripcionRecordLogroC2142(l).includes('<summary>Ver récord</summary>'));}var a=candidatosRecordLogroC2142(obtenerLogroPorId('superar_record_10'));assert(a.some(x=>x.deporte==='natacion'&&x.edicion===1&&x.nueva.edicion===12&&x.valor===5&&x.nueva.valor===7));`);}
console.log('C2.1.51: ocho logros, comparaciones históricas, exclusiones, popups, catálogo y temporizadores reales: OK');
