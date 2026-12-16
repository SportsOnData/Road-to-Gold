/* C2.1.34: efecto anfitrión, integración de motor, guardado y periódico. */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert/strict');
const raiz = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
function entorno(semilla = 214) {
  const storage = new Map(), fallos = {write: null}, intervalos=new Map();let siguienteIntervalo=1;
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
  const ctx=vm.createContext({console:{...console,error(){},warn(){}},structuredClone,document,window:{addEventListener(){},alert(){},confirm(){return true;}},navigator:{},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(fallos.write===k)throw Error('QuotaExceededError');storage.set(k,v)},removeItem:k=>storage.delete(k)},setTimeout(){},clearTimeout(){},setInterval(f){const id=siguienteIntervalo++;intervalos.set(id,f);return id;},clearInterval(id){intervalos.delete(id);},requestAnimationFrame(){},assert});
  const ejecutar=s=>vm.runInContext(s,ctx);
  ejecutar(`let semillaPrueba=${semilla}>>>0;Math.random=()=>{semillaPrueba=(Math.imul(1664525,semillaPrueba)+1013904223)>>>0;return semillaPrueba/4294967296};`);
  // Carga del mismo conjunto de scripts, incluido principal.js para probar eventos reales.
  for(const [,f] of html.matchAll(/<script\s+src="([^"]+)"/g)) {
    if(!f.startsWith('datos/')&&!f.startsWith('js/'))continue;
    vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
  }
  ejecutar(require("./inicio-historico.cjs"));
  return {ejecutar,storage,fallos,ids,ruleta(pasos=10){for(let j=0;j<pasos;j++){for(const [id,f] of [...intervalos])if(intervalos.has(id))f();}}};
}





// Pruebas sobre el mismo conjunto de scripts del navegador.
const e=entorno(36),r=e.ejecutar;
r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('FRA');estadoCarrera.tutorialInicialVisto=true;guardarCarrera(estadoCarrera);
var fake={historialEdiciones: Array.from({length:10},(_,i)=>({edicion:i+1,sede:SEDES_HISTORICAS[i],resultados:[{paisCodigo:SEDES_HISTORICAS[i].codigoPais,oros:15}]})),logrosConseguidos:[],detalleLogros:{}};
assert.equal(progresoAnfitriones(null,fake),10);assert(derechoElegirSedeCarrera(fake));fake.historialEdiciones[0].resultados[0].sancionado=true;assert.equal(progresoAnfitriones(null,fake),9);assert(!derechoElegirSedeCarrera(fake));fake.historialEdiciones[0].resultados[0].sancionado=false;sincronizarLogroAnfitriones(fake);sincronizarLogroAnfitriones(fake);assert.equal(fake.logrosConseguidos.length,1);assert.equal(fake.detalleLogros[LOGRO_ANFITRIONES].edicion,10);
assert(irEleccionSedesPruebaC2136(),document.getElementById("estadoSimular25Carrera").textContent);assert.equal(anioSiguienteCarreraC2136(),2036);assert.equal(estadoCarrera.juegosDisputados,SEDES_HISTORICAS.length);assert.equal(estadoCarrera.candidaturasSede.opciones.length,3);assert.equal(obtenerSedeSiguienteCarrera(),null);assert(!estadoCarrera.sedesFuturas.some(s=>s.anio===2036));
var oferta=JSON.stringify(estadoCarrera.candidaturasSede);estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert.equal(JSON.stringify(estadoCarrera.candidaturasSede),oferta);obtenerSedeSiguienteCarrera();assert.equal(JSON.stringify(estadoCarrera.candidaturasSede),oferta);
assert.equal(obtenerSedeCarreraPorEdicion(SEDES_HISTORICAS.length).anio,2032);assert.equal(obtenerSedeCarreraPorEdicion(SEDES_HISTORICAS.length+2),null);assert(!elegirSedeCarrera(3));
var elegida=estadoCarrera.candidaturasSede.opciones[1];assert(elegirSedeCarrera(1));assert.equal(obtenerSedeSiguienteCarrera().ciudad,elegida.ciudad);assert(!elegirSedeCarrera(0));assert.equal(estadoCarrera.candidaturasSede,null);assert.equal(RTGAnfitrion.esAnfitrion(elegida.codigoPais),true);estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert.equal(obtenerSedeSiguienteCarrera().ciudad,elegida.ciudad);
simularEdicionPruebaCarrera();assert.equal(estadoCarrera.historialEdiciones.at(-1).sede.ciudad,elegida.ciudad);assert.equal(obtenerSedeSiguienteCarrera(),null);assert.equal(estadoCarrera.candidaturasSede.anio,2040);assert(RTGRetrocesoCarrera.retroceder());assert.equal(obtenerSedeSiguienteCarrera().ciudad,elegida.ciudad);assert.equal(estadoCarrera.candidaturasSede,null);
`);
console.log('Logro, 32 ediciones reales, candidaturas persistentes, elección, efecto anfitrión, importación y retroceso: OK');
r(`var h = SEDES_HISTORICAS.map(clonarSedeCarrera);for(let n=0;n<2000;n++){if(n%100===0)h=SEDES_HISTORICAS.map(clonarSedeCarrera);const anio=h.at(-1).anio+4, pool=candidatasPlausiblesCarrera(anio,h), opciones=sortearCandidaturasCarrera(anio,h);assert.equal(opciones.length,3);assert.equal(new Set(opciones.map(s=>s.ciudad)).size,3);assert(opciones.every(s=>pool.some(p=>p.ciudad===s.ciudad)));assert.equal(new Set(opciones.map(s=>s.codigoPais)).size,Math.min(3,new Set(pool.map(s=>s.codigoPais)).size));h.push(opciones[n%3]);}`);
console.log('2000 ofertas de sedes: tres candidaturas distintas, pesos y filtros existentes, países diferentes cuando es posible.');
// C2.1.37: selección provisional, persistencia, cambio y confirmación al jugar.
r(`simularEdicionPruebaCarrera();actualizarHubCarrera();var oferta2=JSON.stringify(estadoCarrera.candidaturasSede);var cAntes=estadoCarrera.juegosDisputados;RTGSanLuis.marcarFinal();`);
const botones=e.ids.get('opcionesSedeC2136').children;assert.equal(botones.length,3);
for(let i=0;i<3;i++){assert.equal(botones[i].children.length,2);assert.equal(botones[i].atributos['aria-pressed'],'false');assert.equal(botones[i].classList.contains('candidatura-en-coleccion'),r(`obtenerColeccionDisponibleCarrera().includes(estadoCarrera.candidaturasSede.opciones[${i}].codigoPais)`));}
e.fallos.write=r('CLAVE_CARRERA');botones[0].click();r(`assert.equal(JSON.stringify(estadoCarrera.candidaturasSede),oferta2);assert.equal(obtenerSedeSiguienteCarrera(),null);`);
e.fallos.write=null;botones[0].click();r(`assert.equal(estadoCarrera.candidaturasSede.seleccion,0);assert.equal(obtenerSedeSiguienteCarrera(),null);assert.equal(estadoCarrera.juegosDisputados,cAntes);`);
e.ids.get('opcionesSedeC2136').children[2].click();r(`assert.equal(estadoCarrera.candidaturasSede.seleccion,2);var seleccionada=estadoCarrera.candidaturasSede.opciones[2];estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert.equal(estadoCarrera.candidaturasSede.seleccion,2);actualizarHubCarrera();`);
assert.equal(e.ids.get('opcionesSedeC2136').children[2].atributos['aria-pressed'],'true');
r(`elegirSedeCarrera(4);assert.equal(estadoCarrera.candidaturasSede.seleccion,2);var guardado=JSON.stringify(estadoCarrera);var adulterada=JSON.parse(guardado);adulterada.candidaturasSede.seleccion=3;assert.throws(()=>RTGGuardado.importar(JSON.stringify(adulterada)));`);
e.fallos.write=r('CLAVE_CARRERA');r(`iniciarPartidaCarrera();assert.equal(estadoCarrera.candidaturasSede.seleccion,2);assert.equal(obtenerSedeSiguienteCarrera(),null);`);
e.fallos.write=null;r(`estadoCarrera.anfitrionPreviaVista=true;iniciarPartidaCarrera();assert.equal(estadoCarrera.candidaturasSede,null);assert.equal(obtenerSedeSiguienteCarrera().ciudad,seleccionada.ciudad);assert.equal(modoJuegoActual,MODO_CARRERA);`);
console.log('Selección provisional, cambio, recarga, fallo de guardado y comienzo real: OK.');
// Sin selección, Jugar confirma una de las tres candidaturas; comprobar también las tres ramas del RNG.
r(`simularEdicionPruebaCarrera();obtenerSedeSiguienteCarrera();var sinSeleccion=JSON.stringify(estadoCarrera);var opcionesSinSeleccion=estadoCarrera.candidaturasSede.opciones.map(s=>s.ciudad);for(let i=0;i<3;i++){estadoCarrera=RTGGuardado.importar(sinSeleccion);const rng=Math.random;Math.random=()=> (i+.5)/3;try{assert(resolverSedeParaJugarCarrera());assert.equal(obtenerSedeSiguienteCarrera().ciudad,opcionesSinSeleccion[i]);}finally{Math.random=rng;}}estadoCarrera=RTGGuardado.importar(sinSeleccion);iniciarPartidaCarrera();assert.equal(estadoCarrera.candidaturasSede,null);assert(opcionesSinSeleccion.includes(obtenerSedeSiguienteCarrera().ciudad));`);
console.log('Sin selección: sorteo uniforme entre las tres candidaturas y comienzo real: OK.');
// Todos los países de la base de datos disponen del archivo indicado por la nueva ruta.
for(const nombre of r('PAISES.map(p=>rutaBandera(p.nombre))'))assert(fs.existsSync(path.join(raiz,nombre)),nombre);
assert.equal(r('rutaBandera("España")'),'assets/banderas/Espana.png');
console.log('Rutas de banderas de todos los países de la base: OK.');

// Umbral en la comprobación real del catálogo, antes de registrar la edición.
const e3=entorno(101),r3=e3.ejecutar;
r3(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('FRA');estadoCarrera.logrosDesbloqueados=true;estadoCarrera.historialEdiciones=Array.from({length:9},(_,i)=>({edicion:i+1,sede:SEDES_HISTORICAS[i],resultados:[{paisCodigo:SEDES_HISTORICAS[i].codigoPais,oros:2}]}));estadoCarrera.juegosDisputados=9;var sede=SEDES_HISTORICAS[9], dep=DEPORTES.find(d=>d.codigo==='atletismo');var pais=PAISES.find(p=>p.codigo===sede.codigoPais)||{codigo:sede.codigoPais,nombre:sede.pais};var ctx={resultados:[{pais,deporte:dep,oros:0,platas:1,bronces:0,color:'verde',fortuna:{}}],oros:0,platas:1,bronces:0,totalMedallas:1,recordsBatidos:[],rerollUsado:false,codigoPaisReroll:'',numeroEdicion:10};var logro=obtenerLogroPorId(LOGRO_ANFITRIONES);assert(!comprobarLogroActivo(logro,ctx));ctx.resultados[0].oros=1;ctx.oros=1;ctx.totalMedallas=2;assert(comprobarLogroActivo(logro,ctx));var resultado=comprobarLogrosEdicion(ctx);assert(resultado.logrosNuevos.some(l=>l.id===LOGRO_ANFITRIONES));assert.equal(estadoCarrera.detalleLogros[LOGRO_ANFITRIONES].edicion,10);assert(!comprobarLogrosEdicion(ctx).logrosNuevos.some(l=>l.id===LOGRO_ANFITRIONES));`);
console.log('Décimo oro anfitrión en edición distinta: concesión real del catálogo una sola vez.');
