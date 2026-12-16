/* C2.1.59 · Primeros Juegos africanos, motor, persistencia y balance. */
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

if(require.main===module){
const e=entorno(2159),r=e.ejecutar;
r(`
function fixture(host='EGY',africanos=[],plantillaAfricana=true){
  let c=crearEstadoInicialCarrera();
  c.potenciaInicial='BIH';c.emblemCountryId='BIH';c.tutorialInicialVisto=true;c.nombreDelegacion='Prueba continental';c.fasePlantillaC214='activa';
  c.nivel=10;c.progresionC2117.resueltas=Object.fromEntries([2,3,4,5,6,7,8,9,10].map(n=>[n,'legacy']));
  const base=['BIH',...PAISES.filter(p=>estaActivo(p)&&p.codigo!=='BIH'&&p.continente!=='África').map(p=>p.codigo).slice(0,9)];
  c.paisesDesbloqueados=[...base,...africanos];c.plantillaActiva=plantillaAfricana?[...africanos,...base].slice(0,10):base;
  c.juegosDisputados=SEDES_HISTORICAS.length;
  c.historialEdiciones=SEDES_HISTORICAS.map((s,i)=>({edicion:i+1,sede:clonarSedeCarrera(s),anio:s.anio,ciudad:s.ciudad,oros:0,platas:0,bronces:0,total:0,resultados:[],logros:[],recordsBatidos:0}));
  c.sedesFuturas=[clonarSedeCarrera({...SEDES_CANDIDATAS.find(s=>s.codigoPais===host&&s.continente==='África'),anio:SEDES_HISTORICAS.at(-1).anio+4})];
  c.deportesDesbloqueados=DEPORTES.filter(estaActivo).map(d=>d.codigo);
  estadoCarrera=completarEstadoCarrera(c);modoJuegoActual=MODO_CARRERA;ultimoRegistroCarrera=null;RTGGuardado.escribir(estadoCarrera);return estadoCarrera;
}
const pp=k=>PAISES.find(p=>p.codigo===k),dd=k=>DEPORTES.find(d=>d.codigo===k),ev=()=>RTGPorFinGlobales.estado();
const totalR=r=>(r.oros||0)+(r.platas||0)+(r.bronces||0);
function fila(k,d,n=0,extra={}){return {paisCodigo:k,deporteCodigo:d,oros:n,platas:0,bronces:0,...extra};}
function cerrarAislado(c,rows){const anterior=structuredClone(c),final=structuredClone(c);final.juegosDisputados++;const s=RTGLegadoAnfitrion.sede(anterior),reg={edicion:final.juegosDisputados,sede:s,anio:s.anio,ciudad:s.ciudad,resultados:rows};RTGPorFinGlobales.cerrar(final,reg,anterior);final.historialEdiciones.push(reg);return {c:final,reg,e:RTGPorFinGlobales.estado(final)};}
var c=fixture();assert(RTGPorFinGlobales.proxima());var guardadoSinEvento=RTGGuardado.textoGuardado();c=estadoCarrera=RTGGuardado.importar(guardadoSinEvento);assert(RTGPorFinGlobales.proxima());assert.equal(c.paisesDesbloqueados.filter(RTGPorFinGlobales.africano).length,0);
var inicial=RTGPorFinGlobales.preparar();assert(inicial.anfitrionDesbloqueadoAutomaticamente);assert.equal(inicial.incorporacionInicial,'EGY');assert(c.paisesDesbloqueados.includes('EGY'));assert.equal(RTGLegadoAnfitrion.oportunidad().codigo,'EGY');assert(!RTGPorFinGlobales.proxima());assert.equal(RTGPorFinGlobales.preparar().semilla,inicial.semilla);assert.equal(c.paisesDesbloqueados.filter(RTGPorFinGlobales.africano).length,1);RTGGuardado.validar(c);
var cadena=JSON.stringify(ev());c=estadoCarrera=RTGGuardado.importar(RTGGuardado.textoGuardado());assert.equal(JSON.stringify(ev()),cadena);assert(RTGPorFinGlobales.activa());assert.equal(RTGPorFinGlobales.portadaPrevia().noticias.length,1);assert.equal(RTGPorFinGlobales.portadaPrevia().noticias[0].titular,'POR FIN GLOBALES');
RTGPorFinGlobales.mostrarIntro();assert(!document.getElementById('pantallaPeriodico').classList.contains('oculto'));assert(ev().previaLeida);assert(!ev().previaAceptada);document.getElementById('continuarPreviaGlobalesC2162').click();assert(ev().previaAceptada);assert.equal(document.getElementById('tituloLegadoAnfitrionC2138').textContent,'POR FIN GLOBALES');assert(document.getElementById('contenidoCrisisC2158').children.length>=3);assert.equal(RTGLegadoAnfitrion.plan(),null);RTGLegadoAnfitrion.cerrarModalResolucion();RTGPeriodico.abrir();assert(ev().previaLeida);assert(RTGGuardado.textoGuardado().includes('previaLeida'));
var base=RTGLegadoAnfitrion.componentes(pp('EGY'),'atletismo').previa,local=RTGAnfitrion.mejorar(base,'atletismo');assert.equal(RTGAnfitrion.nota(pp('EGY'),'atletismo'),Math.min(10,local+(obtenerColor(local,'atletismo')==='azul'?1:2)));assert.equal(RTGLegadoAnfitrion.perfilEstructural(pp('EGY'),c).notas.atletismo,pp('EGY').notas.atletismo);
var x=cerrarAislado(c,[fila('EGY','atletismo',12)]);assert.equal(x.e.medallistas.length,1);assert.equal(x.e.cantidadDesbloqueados,1);assert.equal(x.e.participantes.length,1);assert(x.e.desbloqueados.every(k=>!c.paisesDesbloqueados.includes(k)));assert(x.reg.periodico.noticias[0].texto.includes('Egipto'));RTGPorFinGlobales.validar(x.c);
var z=cerrarAislado(c,[fila('EGY','atletismo',0)]);assert.equal(z.e.cantidadDesbloqueados,0);assert(z.reg.periodico.noticias[0].titular.includes('sin podios'));RTGPorFinGlobales.validar(z.c);
var x2=cerrarAislado(c,[fila('EGY','atletismo',12)]);assert.equal(JSON.stringify(x.e.desbloqueados),JSON.stringify(x2.e.desbloqueados));
`);
console.log('0 africanos, anfitrión gratuito, previa, UI, guardado/importación, medallas múltiples y sorteo determinista: OK');
r(`
c=fixture('EGY',['KEN']);RTGPorFinGlobales.preparar();assert.equal(ev().incorporacionInicial,null);assert(!c.paisesDesbloqueados.includes('EGY'));assert.equal(RTGLegadoAnfitrion.oportunidad(),null);assert.equal(RTGPorFinGlobales.portadaPrevia().noticias.length,1);assert.equal(RTGPorFinGlobales.impulso('KEN','atletismo',7,c),1);assert.equal(RTGPorFinGlobales.impulso('KEN','natacion',7,c),2);assert.equal(RTGPorFinGlobales.impulso('KEN','natacion',8,c),1);assert.equal(RTGPorFinGlobales.impulso('KEN','tenis',8,c),2);assert.equal(RTGPorFinGlobales.impulso('KEN','tenis',9,c),1);assert.equal(RTGPorFinGlobales.impulso('KEN','tenis',10,c),0);assert.equal(RTGPorFinGlobales.impulso('BIH','tenis',1,c),0);assert.equal(RTGPorFinGlobales.impulso('EGY','tenis',1,c),0);
modoJuegoActual=MODO_PARTIDA_RAPIDA;assert.equal(RTGAnfitrion.nota(pp('KEN'),'atletismo'),pp('KEN').notas.atletismo);modoJuegoActual=MODO_DESAFIO_DIARIO;assert.equal(RTGAnfitrion.nota(pp('KEN'),'atletismo'),pp('KEN').notas.atletismo);modoJuegoActual=MODO_CARRERA;
c=fixture('MAR');RTGPorFinGlobales.preparar();assert(ev().incorporacionInicial&&ev().incorporacionInicial!=='MAR');assert(!ev().anfitrionDesbloqueadoAutomaticamente);assert(RTGPorFinGlobales.africano(ev().incorporacionInicial));assert.equal(RTGLegadoAnfitrion.oportunidad(),null);RTGGuardado.validar(c);
c=fixture('EGY',['EGY','KEN','ETH','RSA']);c.careerSanctions=[{type:'country_ban_editions',countryId:'EGY',remainingEditions:2,startEdition:c.juegosDisputados+1,source:'prueba'},{type:'country_sport_event_ban',countryId:'KEN',sportId:'atletismo',year:RTGLegadoAnfitrion.sede().anio,source:'prueba'}];RTGPorFinGlobales.preparar();assert(!ev().incorporacionInicial);assert.equal(RTGLegadoAnfitrion.oportunidad(),null);assert.equal(RTGPorFinGlobales.impulso('EGY','tenis',2,c),0);assert.equal(RTGPorFinGlobales.impulso('KEN','atletismo',7,c),0);assert.equal(RTGPorFinGlobales.impulso('KEN','tenis',2,c),2);
var ds=['atletismo','natacion','gimnasia','ciclismo','esgrima','tenis','tiro'].map(dd);var plan=RTGLegadoAnfitrion.prepararEdicion(ds);assert(!plan.orden.includes('EGY'));assert.equal(plan.anfitrion,null);assert(!RTGLegadoAnfitrion.emparejar(c,['KEN'],['atletismo']));assert(RTGLegadoAnfitrion.emparejar(c,['KEN'],['tenis']));
var a=cerrarAislado(c,[fila('KEN','tenis',1),fila('ETH','atletismo',12),fila('RSA','natacion',1),fila('EGY','gimnasia',0,{sancionado:true})]);assert.equal(a.e.medallistas.length,3);assert.equal(a.e.cantidadDesbloqueados,2);assert(!a.e.medallistas.includes('EGY'));assert(a.reg.periodico.noticias[0].texto.includes('Etiopía'));assert(a.reg.periodico.noticias[0].texto.includes('agotado'));RTGPorFinGlobales.validar(a.c);
`);
console.log('1/muchos africanos, anfitrión no regalado, sede sin país jugable, escalas y cap, otros modos, sanciones y escasez: OK');
r(`
// Catálogo sintético ampliado únicamente en esta VM para probar cuatro premios.
var clones=['TST1','TST2','TST3','TST4'].map(k=>({...pp('ANG'),codigo:k,nombre:k}));PAISES.push(...clones);
c=fixture('EGY',['EGY','KEN','ETH','RSA']);RTGPorFinGlobales.preparar();var a=cerrarAislado(c,[fila('EGY','tiro',2),fila('KEN','atletismo',10),fila('ETH','tenis',1),fila('RSA','natacion',1)]);assert.equal(a.e.medallistas.length,4);assert.equal(a.e.cantidadDesbloqueados,4);assert.equal(new Set(a.e.desbloqueados).size,4);assert(a.e.desbloqueados.every(k=>!a.e.participantes.includes(k)));assert(a.reg.periodico.noticias[0].titular.includes('equilibrio'));RTGPorFinGlobales.validar(a.c);PAISES.splice(-clones.length);
c=fixture('EGY',['EGY','KEN','ETH','RSA','ANG','GHA']);RTGPorFinGlobales.preparar();a=cerrarAislado(c,[fila('EGY','tiro',2),fila('KEN','atletismo',10),fila('ETH','tenis',1),fila('RSA','natacion',1)]);assert.equal(a.e.medallistas.length,4);assert.equal(a.e.cantidadDesbloqueados,0);assert(a.reg.periodico.noticias[0].consecuencia.includes('No quedan'));RTGPorFinGlobales.validar(a.c);
// Una Carrera histórica sin evento registrado no repite los primeros Juegos africanos.
c=fixture('EGY');const s=RTGLegadoAnfitrion.sede(c);c.historialEdiciones.push({edicion:++c.juegosDisputados,sede:s,anio:s.anio,ciudad:s.ciudad,oros:0,platas:0,bronces:0,total:0,resultados:[]});c.sedesFuturas.push({...s,anio:s.anio+4,ciudad:'Alejandría'});assert(!RTGPorFinGlobales.proxima(c));assert.equal(RTGPorFinGlobales.preparar(),null);RTGGuardado.validar(c);
`);
console.log('4 países medallistas → 4 recompensas (catálogo ampliado de prueba), agotamiento y migración sin repetición: OK');
r(`
c=fixture('EGY',['EGY','KEN','RSA']);c.legadoAnfitrion.estado='pendiente';c.anfitrionReglaVista=true;guardarCarrera(c);RTGPorFinGlobales.preparar();assert(RTGPorFinGlobales.activa());RTGRetrocesoCarrera.preparar();
deportesPartida=['atletismo','natacion','gimnasia','ciclismo','esgrima','tenis','tiro'].map(dd);plan=RTGLegadoAnfitrion.prepararEdicion(deportesPartida);assert.equal(plan.anfitrion,'EGY');assert(!plan.especial);assert.equal(c.legadoAnfitrion.estado,'pendiente');assert.equal(c.legadoAnfitrion.aplazamientos.at(-1).motivo,RTGPorFinGlobales.ID);assert(RTGLegadoAnfitrion.persistente());
paisesPendientes=RTGLegadoAnfitrion.orden();paisActual=paisesPendientes.shift();asignaciones=[];rerollUsadoEnEdicion=false;rerollDisponible=false;esperandoPaisReroll=false;codigoPaisRerollEnEdicion='';RTGLegadoAnfitrion.snapshot(paisActual);var draft=JSON.stringify(RTGLegadoAnfitrion.plan().draft);c=estadoCarrera=RTGGuardado.importar(RTGGuardado.textoGuardado());assert.equal(JSON.stringify(RTGLegadoAnfitrion.plan().draft),draft);assert(RTGLegadoAnfitrion.reanudar());assert.equal(paisActual.codigo,JSON.parse(draft).actual);
// Se escogen asignaciones válidas del plan; se registra con el motor real y el cierre real.
plan=RTGLegadoAnfitrion.plan();deportesPartida=plan.programa.map(dd);var participantes=plan.orden.slice(0,7).map(pp);asignaciones=RTGLegadoAnfitrion.asignarAutomatico(participantes,deportesPartida);paisActual=null;paisesPendientes=plan.orden.slice(7).map(pp);RTGLegadoAnfitrion.snapshot(null);
var prep=prepararPreviaOlimpica(asignaciones);assert(prep.filter(f=>RTGPorFinGlobales.africano(f.pais)).every(f=>f.componentes.sinContinental+f.componentes.continental===f.nota));var host=prep.find(f=>f.pais.codigo==='EGY');assert.equal(host.componentes.sinContinental,RTGAnfitrion.mejorar(host.notaPreAnfitrion,host.deporte.codigo));
resultadosJuegos=calcularResultadosEdicion(prep);RTGLegadoAnfitrion.guardarResultados(resultadosJuegos);var snap=JSON.stringify(RTGLegadoAnfitrion.plan().draft);c=estadoCarrera=RTGGuardado.importar(RTGGuardado.textoGuardado());assert.equal(JSON.stringify(RTGLegadoAnfitrion.plan().draft),snap);resultadosJuegos=RTGLegadoAnfitrion.plan().draft.resultados.map(f=>({...f,pais:pp(f.pais),deporte:dd(f.deporte)}));
var antesColeccion=c.paisesDesbloqueados.slice(),antesEvento=JSON.stringify(ev());var res=registrarResultadosCarrera();c=estadoCarrera;assert(ev().consumido);assert(!RTGPorFinGlobales.activa());assert.equal(RTGLegadoAnfitrion.plan(),null);assert.equal(c.historialEdiciones.at(-1).porFinGlobales.cantidadDesbloqueados,ev().cantidadDesbloqueados);assert(ev().desbloqueados.every(k=>!antesColeccion.includes(k)&&c.paisesDesbloqueados.includes(k)));assert.equal(RTGPorFinGlobales.impulso('KEN','atletismo',7,c),0);assert.equal(RTGPorFinGlobales.portadaPrevia(),null);assert.equal(c.historialEdiciones.at(-1).periodico.noticias.filter(n=>n.tipo?.startsWith('por_fin_globales_')).length,4);assert.equal(c.historialEdiciones.at(-1).periodico.noticias[0].tipo,'por_fin_globales_final');
var hs=RTGHistorialDesarrollo.entradas(c).filter(e=>e.id.startsWith('historicalEvent:porFinGlobales:'));assert(hs.every(e=>e.tipo==='temporal'&&e.restantes===0&&e.estado==='finalizado'));var localia=RTGHistorialDesarrollo.entradas(c).find(e=>e.source==='hostAdvantage'&&e.edicion===c.juegosDisputados);if(localia)assert.equal(localia.valor,host.componentes.sinContinental-host.notaPreAnfitrion);assert.equal(registrarResultadosCarrera(),res);RTGGuardado.validar(c);
var estadoFin=JSON.stringify(ev());c=estadoCarrera=RTGGuardado.importar(RTGGuardado.textoGuardado());assert.equal(JSON.stringify(ev()),estadoFin);assert(!RTGPorFinGlobales.proxima(c));assert(RTGPorFinGlobales.mostrarFinalPendiente());assert(document.getElementById('contenidoCrisisC2158').children.length>0);
`);
console.log('Plan prioritario, localía, draft y resultados persistentes, cierre real, periódico, historial temporal y exportación: OK');
// Reveal the actual prizes, reload during the draw, and preserve the winners.
const tienePremios=r('RTGPorFinGlobales.estado().desbloqueados.length>0');
if(tienePremios){e.ids.get('accionesLegadoAnfitrionC2138').children[0].click();e.ruleta(3);r(`assert(ev().sorteoIniciado);var ganadores=JSON.stringify(ev().desbloqueados);c=estadoCarrera=RTGGuardado.importar(RTGGuardado.textoGuardado());RTGLegadoAnfitrion.cerrarModalResolucion();assert(RTGPorFinGlobales.mostrarFinalPendiente());assert.equal(JSON.stringify(ev().desbloqueados),ganadores);`);}
e.ids.get('accionesLegadoAnfitrionC2138').children[0].click();
r(`assert(ev().finalVisto);RTGGuardado.validar(c);var fin=structuredClone(c),s2={...ev().sede,anio:ev().anio+4,ciudad:'Otra sede africana'};c.sedesFuturas.push(s2);assert(!RTGPorFinGlobales.proxima());assert(!RTGPorFinGlobales.activa());assert(RTGRetrocesoCarrera.retroceder());c=estadoCarrera;assert(RTGPorFinGlobales.activa());assert.equal(JSON.stringify(c.paisesDesbloqueados),JSON.stringify(antesColeccion));assert.equal(JSON.stringify(ev()),JSON.stringify({...JSON.parse(antesEvento),previaLeida:true}));RTGGuardado.validar(c);`);
console.log('Revelación, recarga, siguiente sede africana sin evento y retroceso: OK');

}
module.exports={entorno};
