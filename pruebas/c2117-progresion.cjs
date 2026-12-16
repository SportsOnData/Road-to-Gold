/* Node sin dependencias: flujo de desbloqueo, plantilla, guardado y draft real.
   La interfaz se ejercita con un DOM simulado; no comprueba el aspecto visual. */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert/strict');
const raiz = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
function entorno(semilla = 214) {
  const storage = new Map(), fallos = {write: null};
  class Elemento {
    constructor(id = '', clases = '') { this.id = id; this.clases = new Set(clases.split(/\s+/).filter(Boolean)); this.children = []; this.style = {}; this.dataset = {}; this.atributos = {}; this.eventos = {}; this.textContent = ''; this.disabled = false; }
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
  const ctx=vm.createContext({console:{...console,error(){},warn(){}},structuredClone,document,window:{addEventListener(){},alert(){},confirm(){return true;}},navigator:{},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(fallos.write===k)throw Error('QuotaExceededError');storage.set(k,v)},removeItem:k=>storage.delete(k)},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},requestAnimationFrame(){},assert});
  const ejecutar=s=>vm.runInContext(s,ctx);
  ejecutar(`let semillaPrueba=${semilla}>>>0;Math.random=()=>{semillaPrueba=(Math.imul(1664525,semillaPrueba)+1013904223)>>>0;return semillaPrueba/4294967296};`);
  // Carga del mismo conjunto de scripts, incluido principal.js para probar eventos reales.
  for(const [,f] of html.matchAll(/<script\s+src="([^"]+)"/g)) {
    if(!f.startsWith('datos/')&&!f.startsWith('js/'))continue;
    vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
  }
  return {ejecutar,storage,fallos,ids};
}
const clave='rtg_c201_estadoCarrera';
for(const potencia of ['ESP','FRA','JPN']){
 const e=entorno(),r=e.ejecutar,ui=id=>e.ids.get(id),visible=id=>!ui(id).classList.contains('oculto');
 r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialC201('${potencia}');assert.equal(estadoCarrera.nivel,1);assert(!estadoCarrera.logrosDesbloqueados);assert(!estadoCarrera.rerollDesbloqueado);`);
 r(`simularEdicionPruebaCarrera();assert.equal(estadoCarrera.juegosDisputados,1);assert.equal(estadoCarrera.logrosDesbloqueados,estadoCarrera.nivel>=2);assert.equal(estadoCarrera.logrosConseguidos.includes('ceremonia_inauguracion'),estadoCarrera.nivel>=2);assert.equal(estadoCarrera.paisesDesbloqueados.length,10);sortearIncorporacionesParisC214();assert(confirmarPlantillaCarreraC214(obtenerPlantillaCarrera()));`);
 // Isolate thresholds from random match outcomes. Keep actual first edition, pack and Paris draws.
 r(`estadoCarrera.nivel=2;aplicarRecompensaNivelCarrera(2);guardarCarrera(estadoCarrera);assert(estadoCarrera.logrosDesbloqueados);assert(estadoCarrera.personalizacionDelegacionDesbloqueada);assert.equal(estadoCarrera.logrosConseguidos.filter(x=>x==='ceremonia_inauguracion').length,1);assert.equal(estadoCarrera.detalleLogros.ceremonia_inauguracion.edicion,1);assert.equal(estadoCarrera.paisesDesbloqueados.length,12);assert.equal(estadoCarrera.deportesDesbloqueados.length,7);assert(!estadoCarrera.rerollDesbloqueado);mostrarSiguienteRecompensaPendiente();`);
 assert(visible('modalNombreDelegacion'));ui('inputNombreDelegacion').value='Delegación de prueba';ui('botonGuardarNombreDelegacion').click();assert.equal(r('estadoCarrera.nombreDelegacion'),'Delegación de prueba');
 r(`estadoCarrera.nivel=3;aplicarRecompensaNivelCarrera(3);guardarCarrera(estadoCarrera);var esperados=RTGProgresionCarrera.candidatos(estadoCarrera,RTGProgresionCarrera.CONFIG.nivel3).slice(0,3).map(p=>p.codigo);`);
 const antes=e.storage.get(clave);e.fallos.write=clave;r('mostrarSiguienteRecompensaPendiente()');assert.equal(e.storage.get(clave),antes);assert.equal(r('estadoCarrera.paisesDesbloqueados.length'),12);e.fallos.write=null;
 r(`mostrarSiguienteRecompensaPendiente();assert(esperados.includes(estadoCarrera.progresionC2117.ofertas[3][0]));assert.equal(estadoCarrera.paisesDesbloqueados.length,13);assert(!estadoCarrera.recordsConExperienciaDesbloqueados);assert(!estadoCarrera.rerollDesbloqueado);`);assert(visible('modalProgresionC2117'));
 const auto=e.storage.get(clave);r('estadoCarrera=cargarCarrera();mostrarSiguienteRecompensaPendiente()');assert.equal(e.storage.get(clave),auto);ui('continuarProgresionC2117').click();r(`assert(!RTGProgresionCarrera.resolver(3,esperados[0]));assert.equal(estadoCarrera.paisesDesbloqueados.length,13);`);
 r(`estadoCarrera.nivel=4;aplicarRecompensaNivelCarrera(4);guardarCarrera(estadoCarrera);mostrarSiguienteRecompensaPendiente();assert.equal(estadoCarrera.progresionC2117.ofertas[4].length,3);assert(estadoCarrera.progresionC2117.ofertas[4].every(k=>!estadoCarrera.deportesDesbloqueados.includes(k)));`);
 const oferta4=r('JSON.stringify(estadoCarrera.progresionC2117.ofertas[4])');r('estadoCarrera=cargarCarrera();mostrarSiguienteRecompensaPendiente()');assert.equal(r('JSON.stringify(estadoCarrera.progresionC2117.ofertas[4])'),oferta4);e.fallos.write=clave;ui('opcionesProgresionC2117').children[0].click();assert.equal(r('estadoCarrera.deportesDesbloqueados.length'),7);e.fallos.write=null;ui('opcionesProgresionC2117').children[0].click();
 r(`assert.equal(estadoCarrera.deportesDesbloqueados.length,8);assert(estadoCarrera.deportesDesbloqueados.includes(estadoCarrera.progresionC2117.resueltas[4]));assert.equal(estadoCarrera.paisesDesbloqueados.length,13);estadoCarrera.nivel=5;aplicarRecompensaNivelCarrera(5);guardarCarrera(estadoCarrera);mostrarSiguienteRecompensaPendiente();assert(!estadoCarrera.rerollDesbloqueado);assert(estadoCarrera.progresionC2117.ofertas[5].every(k=>RTGProgresionCarrera.candidatos(estadoCarrera,RTGProgresionCarrera.CONFIG.nivel5).some(p=>p.codigo===k&&p.contexto.deportesIncluidos.includes(estadoCarrera.progresionC2117.resueltas[4]))));`);
 const oferta5=r('JSON.stringify(estadoCarrera.progresionC2117.ofertas[5])');r('estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));mostrarSiguienteRecompensaPendiente()');assert.equal(r('JSON.stringify(estadoCarrera.progresionC2117.ofertas[5])'),oferta5);assert.equal(JSON.parse(oferta5).length,3);ui('opcionesProgresionC2117').children[0].click();
 r(`assert.equal(estadoCarrera.paisesDesbloqueados.length,14);assert.equal(estadoCarrera.deportesDesbloqueados.length,8);estadoCarrera.nivel=6;aplicarRecompensaNivelCarrera(6);guardarCarrera(estadoCarrera);mostrarSiguienteRecompensaPendiente();assert(estadoCarrera.rerollDesbloqueado);`);ui('continuarProgresionC2117').click();
 r(`assert.equal(RTGProgresionCarrera.siguiente(),0);assert.equal(estadoCarrera.nivel,6);assert(!estadoCarrera.ochoParticipantesDesbloqueados);assert.equal(estadoCarrera.paisesDesbloqueados.length,14);assert.equal(estadoCarrera.deportesDesbloqueados.length,8);estadoCarrera=cargarCarrera();assert.equal(RTGProgresionCarrera.siguiente(),0);assert(estadoCarrera.rerollDesbloqueado);`);
 for(let i=0;i<24;i++)r('simularEdicionPruebaCarrera()');
 r(`assert.equal(estadoCarrera.juegosDisputados,25);assert.equal(estadoCarrera.nivel,6);assert.equal(estadoCarrera.paisesDesbloqueados.length,14);assert.equal(estadoCarrera.deportesDesbloqueados.length,8);assert.equal(estadoCarrera.logrosConseguidos.filter(x=>x==='ceremonia_inauguracion').length,1);assert(estadoCarrera.historialEdiciones.every(e=>e.periodico?.noticias.length));`);
 // Migration at an older attained level keeps assets and does not award again.
 r(`var antiguo=structuredClone(estadoCarrera);delete antiguo.progresionC2117;antiguo.nivel=8;antiguo.ochoParticipantesDesbloqueados=true;antiguo.recordsConExperienciaDesbloqueados=true;var migrada=completarEstadoCarrera(antiguo);assert.equal(migrada.nivel,8);assert(migrada.ochoParticipantesDesbloqueados&&migrada.rerollDesbloqueado&&migrada.recordsConExperienciaDesbloqueados);assert.equal(migrada.paisesDesbloqueados.length,14);assert.equal(migrada.deportesDesbloqueados.length,8);assert.equal(RTGProgresionCarrera.siguiente(migrada),0);assert.equal(JSON.stringify(migrada.historialEdiciones),JSON.stringify(antiguo.historialEdiciones));`);
 console.log(potencia+': niveles 1–6, UI, fallo de cuota, persistencia, importación, migración y 25 ediciones OK');
}
// Sweep combinations of actual packs and Paris incorporations + level 4 choices.
const r=entorno(2117).ejecutar;
const auditoria=r(`(()=>{let min=3,max=0,escasas=0,casos=0;for(let i=0;i<500;i++){let c=crearEstadoInicialCarrera();c.paisesDesbloqueados=[POTENCIAS_INICIALES_C201[i%3],...PAISES_COMUNES_C201];const libres=mezclar(PAISES.filter(estaActivo).map(p=>p.codigo).filter(k=>!c.paisesDesbloqueados.includes(k)));c.paisesDesbloqueados.push(...libres.slice(0,2));const premio=RTGProgresionCarrera.automatico(c);c.paisesDesbloqueados.push(...premio);const d=RTGProgresionCarrera.deportes(c)[0];c.deportesDesbloqueados.push(d);const p=RTGProgresionCarrera.modestos(c);min=Math.min(min,p.length);max=Math.max(max,p.length);if(p.length<3)escasas++;casos++;}return {min,max,escasas,casos};})()`);
console.log('Auditoría de ofertas de nivel 5:',auditoria);
assert.equal(auditoria.escasas,0,'La base vigente debe permitir tres opciones en los 500 casos ensayados');
// Caso límite: una colección antigua con todos los países disponibles.
r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialC201('ESP');simularEdicionPruebaCarrera();sortearIncorporacionesParisC214();confirmarPlantillaCarreraC214(obtenerPlantillaCarrera());estadoCarrera.paisesDesbloqueados=PAISES.filter(estaActivo).map(p=>p.codigo);estadoCarrera.nivel=2;aplicarRecompensaNivelCarrera(2);RTGProgresionCarrera.cerrarNombre('');estadoCarrera.nivel=3;aplicarRecompensaNivelCarrera(3);assert.equal(RTGProgresionCarrera.preparar(3).length,0);assert(RTGProgresionCarrera.resolver(3,''));assert(!RTGProgresionCarrera.resolver(3,''));estadoCarrera.nivel=6;aplicarRecompensaNivelCarrera(6);assert.equal(RTGProgresionCarrera.siguiente(),4);assert.equal(RTGProgresionCarrera.preparar(5),null);resolverRecompensasPrueba();assert.equal(RTGProgresionCarrera.siguiente(),0);assert.equal(estadoCarrera.progresionC2117.resueltas[5],'sin_opciones');assert(estadoCarrera.rerollDesbloqueado);`);
console.log('OK: pool agotado, salto de varios niveles y orden de recompensas.');
