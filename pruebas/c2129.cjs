/* C2.1.29: retroceso completo, persistencia y fallos de guardado. */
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




function nuevo(e){e.ejecutar(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('ESP');estadoCarrera.tutorialInicialVisto=true;guardarCarrera(estadoCarrera);iniciarModoCarrera();`);}

// Comparar todo el estado de Carrera, no solo el medallero. La migración de
// guardado es la misma que se usa al abrir el hub.
const helpers=`var sinRetroceso=c=>{var a=structuredClone(c);delete a.retrocesoCarrera;return a;};var canon=c=>JSON.parse(JSON.stringify(sinRetroceso(completarEstadoCarrera(structuredClone(c)))));var comparar=(a,b)=>assert.deepEqual(canon(a),canon(b));`;
for(const potencia of ['ESP','FRA','JPN']){
 const e=entorno(215),r=e.ejecutar;r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('${potencia}');estadoCarrera.tutorialInicialVisto=true;guardarCarrera(estadoCarrera);iniciarModoCarrera();${helpers}
 var antes=[];for(let i=0;i<15;i++){obtenerSedeSiguienteCarrera();actualizarProgresionTrasAtenasCarrera();resolverRecompensasPrueba();antes.push(structuredClone(estadoCarrera));simularEdicionPruebaCarrera();assert.equal(RTGRetrocesoCarrera.cantidad(),Math.min(i+1,10));}
 estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert.equal(RTGRetrocesoCarrera.cantidad(),10);actualizarHubCarrera();`);
 for(let i=14;i>=5;i--){e.ids.get('retrocederEdicionCarrera').click();r(`assert.equal(estadoCarrera.juegosDisputados,${i});comparar(estadoCarrera,antes[${i}]);assert.equal(RTGRetrocesoCarrera.cantidad(),${i-5});`);}
 assert(e.ids.get('retrocederEdicionCarrera').disabled);r(`assert(!RTGRetrocesoCarrera.retroceder());simularEdicionPruebaCarrera();assert.equal(estadoCarrera.juegosDisputados,6);assert.equal(RTGRetrocesoCarrera.cantidad(),1);`);console.log(potencia+': 10 retrocesos consecutivos, estado completo idéntico, importación y nueva rama.');
}
{
 const e=entorno(216),r=e.ejecutar;nuevo(e);r(`${helpers}var antes=structuredClone(estadoCarrera);iniciarPartidaCarrera();assert(estadoCarrera.retrocesoCarrera.pendiente);modoJuegoActual=MODO_CARRERA;deportesPartida=seleccionarDeportesCarrera();paisesPendientes=obtenerPaisesDisponiblesPartida();asignaciones=deportesPartida.map((deporte,i)=>({deporte,pais:paisesPendientes[i],color:obtenerColor(obtenerNotaPais(paisesPendientes[i],deporte.codigo),deporte.codigo)}));resultadosJuegos=calcularResultadosEdicion();registrarResultadosCarrera();assert.equal(RTGRetrocesoCarrera.cantidad(),1);estadoCarrera=cargarCarrera();assert(RTGRetrocesoCarrera.retroceder());comparar(estadoCarrera,antes);assert.equal(estadoCarrera.juegosDisputados,0);`);console.log('Inicio manual y vuelta a Atenas tras recargar.');
}
{
 const e=entorno(217),r=e.ejecutar;nuevo(e);r(`${helpers}for(let i=0;i<2;i++)simularEdicionPruebaCarrera();var antes=structuredClone(estadoCarrera);simularEdicionPruebaCarrera();assert(estadoCarrera.eventoSanLuis1904.completado);estadoCarrera=cargarCarrera();assert(RTGRetrocesoCarrera.retroceder());comparar(estadoCarrera,antes);assert.equal(estadoCarrera.eventoSanLuis1904,null);assert.equal(estadoCarrera.careerSanctions.length,0);simularEdicionPruebaCarrera();assert(estadoCarrera.eventoSanLuis1904.completado);`);console.log('San Luis: se elimina el evento completo, incluida la sanción y la portada.');
}
{
 const e=entorno(218),r=e.ejecutar;nuevo(e);r(`${helpers}for(let i=0;i<3;i++)simularEdicionPruebaCarrera();estadoCarrera.nivel=7;RTGProgresionCarrera.sincronizar(estadoCarrera);resolverRecompensasPrueba();var antes=structuredClone(estadoCarrera);RTGRetrocesoCarrera.preparar();modoJuegoActual=MODO_CARRERA;deportesPartida=seleccionarDeportesCarrera();paisesPendientes=obtenerPaisesDisponiblesPartida();asignaciones=deportesPartida.map((deporte,i)=>({deporte,pais:paisesPendientes[i],color:obtenerColor(obtenerNotaPais(paisesPendientes[i],deporte.codigo),deporte.codigo)}));resultadosJuegos=calcularResultadosEdicion();resultadosJuegos.forEach((v,i)=>{v.oros=i<6?1:0;v.platas=0;v.bronces=0;});registrarResultadosCarrera();assert.equal(estadoCarrera.objetivoNivel7.estado,'premio');resolverRecompensasPrueba();assert.equal(estadoCarrera.objetivoNivel7.estado,'completado');assert(RTGRetrocesoCarrera.retroceder());comparar(estadoCarrera,antes);assert.equal(estadoCarrera.objetivoNivel7.estado,'activo');assert.equal(estadoCarrera.objetivoNivel7.intentos.length,0);`);console.log('Objetivo: deshacer cumplimiento, oferta y país ya reclamado.');
}
{
 const e=entorno(219),r=e.ejecutar;nuevo(e);r(`${helpers}simularEdicionPruebaCarrera();var antes=JSON.stringify(estadoCarrera);var clave=CLAVE_CARRERA;`);const principal=e.storage.get(r('clave'));e.fallos.write=r('clave');r(`assert(!RTGRetrocesoCarrera.retroceder());assert.equal(JSON.stringify(estadoCarrera),antes);`);assert.equal(e.storage.get(r('clave')),principal);e.fallos.write=null;r(`assert(RTGRetrocesoCarrera.retroceder());assert.equal(estadoCarrera.juegosDisputados,0);`);console.log('Fallo de almacenamiento: no consume retroceso ni modifica partida.');
}
{
 const e=entorno(220),r=e.ejecutar;nuevo(e);r(`simularEdicionPruebaCarrera();delete estadoCarrera.retrocesoCarrera;guardarCarrera(estadoCarrera);estadoCarrera=cargarCarrera();assert.equal(RTGRetrocesoCarrera.cantidad(),0);simularEdicionPruebaCarrera();assert.equal(RTGRetrocesoCarrera.cantidad(),1);assert(RTGRetrocesoCarrera.retroceder());assert.equal(estadoCarrera.juegosDisputados,1);`);console.log('Partida antigua: retroceso disponible solo para las ediciones nuevas.');
}

{
 const e=entorno(222),r=e.ejecutar;nuevo(e);r(`for(let i=0;i<150;i++){simularEdicionPruebaCarrera();}assert.equal(RTGRetrocesoCarrera.cantidad(),10);assert.equal(estadoCarrera.juegosDisputados,150);estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));for(let i=0;i<10;i++)assert(RTGRetrocesoCarrera.retroceder());assert.equal(estadoCarrera.juegosDisputados,140);`);console.log('150 ediciones, exportación/importación y diez retrocesos: OK (almacenamiento simulado).');
}
{
 const e=entorno(223),r=e.ejecutar;nuevo(e);r(`simularEdicionPruebaCarrera();var antes=JSON.stringify(estadoCarrera);window.confirm=()=>false;assert(!RTGRetrocesoCarrera.retroceder());assert.equal(JSON.stringify(estadoCarrera),antes);window.confirm=()=>true;assert(RTGRetrocesoCarrera.retroceder());`);console.log('Cancelar confirmación conserva todos los datos.');
}
