/* C2.1.54 · Entrenamiento. */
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

const e=entorno(2154),r=e.ejecutar;
r(`estadoCarrera=crearEstadoInicialCarrera();assert(elegirPackInicialC201('BIH'));RTGInicioCarrera.avanzar('paises');RTGInicioCarrera.avanzar('deportes');RTGInicioCarrera.avanzar('completo');estadoCarrera.tutorialInicialVisto=true;modoJuegoActual=MODO_CARRERA;
assert(!RTGEntrenamiento.disponible());assert(!RTGEntrenamiento.iniciar('BIH','tiro'));var nivel=estadoCarrera.nivel,exp=estadoCarrera.experiencia;`);
e.ids.get('desbloquearEntrenamientoC2154').click();
r(`assert(RTGEntrenamiento.disponible());assert.equal(estadoCarrera.nivel,nivel);assert.equal(estadoCarrera.experiencia,exp);assert(!document.getElementById('pantallaEntrenamientoC2154').classList.contains('oculto'));assert.equal(document.getElementById('botonEntrenamientoC2154').atributos['aria-current'],'page');`);
for(let i=0;i<6;i++)e.ids.get('contenidoEntrenamientoC2154').children.at(-1).onclick();
r(`assert(RTGEntrenamiento.estado().tutorial);var inicioReal=structuredClone(estadoCarrera);var opciones=0,hibridos=0;for(const p of PAISES.filter(estaActivo))for(const d of DEPORTES.filter(estaActivo)){const a=obtenerNotaPais(p,d.codigo);const q=RTGEntrenamiento.programa(estadoCarrera,p.codigo,d.codigo);if(a===10){assert.equal(q,null);continue;}opciones++;assert(q);assert(q.destino===(obtenerLimitesColor(d.codigo).find(v=>v>a)??a+1));assert(q.objetivo>=1);if(q.hibrido)hibridos++;else assert(q.probabilidad>=.4);}console.log('Catálogo',opciones,hibridos);`);
// Directed closure: one real country/sport pair, all rows traceable in history.
r(`var c=estadoCarrera;RTGLegadoAnfitrion.migrar(c);var par=c.paisesDesbloqueados.flatMap(k=>c.deportesDesbloqueados.map(d=>({k,d,q:RTGEntrenamiento.programa(c,k,d)}))).find(x=>x.q?.hibrido),k=par.k,d=par.d;assert(c.paisesDesbloqueados.includes(k));assert(c.deportesDesbloqueados.includes(d));var base=obtenerNotaPais(PAISES.find(p=>p.codigo===k),d);var q=RTGEntrenamiento.programa(c,k,d);assert(q.hibrido);assert(RTGEntrenamiento.iniciar(k,d));assert(!RTGEntrenamiento.iniciar(k,d));
function cerrarEntreno(rows=[]){const prev=structuredClone(c),n=++c.juegosDisputados,reg={edicion:n,anio:1896+4*(n-1),ciudad:'Prueba',resultados:rows};c.historialEdiciones.push(reg);RTGEntrenamiento.cerrar(c,reg,prev);RTGHistorialDesarrollo.cerrar(c,n,prev);RTGEntrenamiento.historial(c,n);RTGEntrenamiento.validar(c);RTGHistorialDesarrollo.validar(c);return reg;}
function rr(m=0,extra={}){return {paisCodigo:k,deporteCodigo:d,oros:m,platas:0,bronces:0,...extra};}
for(let i=0;i<q.preparacion;i++)cerrarEntreno();assert.equal(RTGEntrenamiento.activo(c).estado,'validacion');assert.equal(RTGEntrenamiento.modificador(k,d,c),q.destino-q.base);assert.equal(RTGEntrenamiento.peso(k,c),2);assert.equal(RTGEntrenamiento.deporteObligatorio(c),d);assert.equal(RTGHistorialDesarrollo.entradas(c).filter(x=>x.source==='training').length,1);var antes=structuredClone(c);cerrarEntreno([]);cerrarEntreno([rr(0,{sancionado:true})]);cerrarEntreno([rr(0,{retirado:true})]);assert.equal(RTGEntrenamiento.activo(c).intentos.length,0);for(let i=0;i<4;i++){cerrarEntreno([rr()]);assert(RTGEntrenamiento.activo(c));}cerrarEntreno([rr()]);assert.equal(RTGEntrenamiento.activo(c),null);assert.equal(RTGLegadoAnfitrion.estructural(k,d,c),q.destino-q.base);assert(RTGEntrenamiento.bloqueo(c,k,d).includes('10'));var h=RTGHistorialDesarrollo.entradas(c).filter(x=>x.source==='training');assert.equal(h.length,2);assert.equal(h.find(x=>x.tipo==='temporal').estado,'finalizado');assert.equal(h.find(x=>x.tipo==='permanente').valor,q.destino-q.base);RTGEntrenamiento.historial(c,c.juegosDisputados);assert.equal(RTGHistorialDesarrollo.entradas(c).filter(x=>x.source==='training').length,2);
c=structuredClone(antes);cerrarEntreno([rr(1)]);assert.equal(RTGEntrenamiento.estado(c).anteriores[0].intentos.length,1);assert.equal(RTGEntrenamiento.estado(c).anteriores[0].estado,'completado');
// Competitive project, three valid appearances, failed no structural penalty.
var comp=structuredClone(antes);comp.entrenamientoC2154.activo.hibrido=false;comp.entrenamientoC2154.activo.objetivo=2;comp.historialDesarrolloC2152.entradas=[];c=comp;for(let i=0;i<3;i++)cerrarEntreno([rr()]);assert.equal(RTGEntrenamiento.estado(c).anteriores[0].estado,'fallido');assert.equal(RTGLegadoAnfitrion.estructural(k,d,c),0);assert(RTGEntrenamiento.bloqueo(c,k,d).includes('10'));assert(RTGEntrenamiento.bloqueo(c,k,c.deportesDesbloqueados.find(x=>x!==d)).includes('10'));var otro=c.paisesDesbloqueados.find(x=>x!==k);assert(RTGEntrenamiento.bloqueo(c,otro,'tiro').includes('3'));`);
r(`c=estadoCarrera=structuredClone(inicioReal);RTGLegadoAnfitrion.migrar(c);var cp=c.paisesDesbloqueados.flatMap(k=>c.deportesDesbloqueados.map(d=>({k,d,q:RTGEntrenamiento.programa(c,k,d)}))).find(x=>x.q&&!x.q.hibrido&&x.q.objetivo<=DEPORTES.find(d=>d.codigo===x.d).tamanoSimulacion*3);k=cp.k;d=cp.d;q=cp.q;assert(RTGEntrenamiento.iniciar(k,d));for(let i=0;i<q.preparacion;i++)cerrarEntreno();var mitad=structuredClone(c);for(let i=0;i<3;i++){cerrarEntreno([rr(Math.min(DEPORTES.find(x=>x.codigo===d).tamanoSimulacion,Math.max(0,q.objetivo-i*DEPORTES.find(x=>x.codigo===d).tamanoSimulacion)))]);if(i<2)assert(RTGEntrenamiento.activo(c));}assert.equal(RTGEntrenamiento.estado(c).anteriores.at(-1).estado,'completado');assert.equal(RTGEntrenamiento.estado(c).anteriores.at(-1).aplicado,q.destino-q.base);`);
console.log('Tutorial, administración, catálogo, fases, peso, programa fijo, sanciones/omisiones, éxito anticipado, garantizado, fracaso, cooldown e historial: OK');
// Real save, motor and round-trip.
if(process.argv[2]){
 const raw=fs.readFileSync(process.argv[2],'utf8'),s=entorno(2154),v=s.ejecutar;
 v(`estadoCarrera=RTGGuardado.importar(${JSON.stringify(raw)});modoJuegoActual=MODO_CARRERA;guardarCambiosPlantillaC214({entrenamientoC2154:{version:1,prueba:true,tutorial:true,activo:null,anteriores:[]}});assert(RTGEntrenamiento.iniciar('CUB','tenis'));var p=RTGEntrenamiento.activo(),n=p.preparacion;for(let i=0;i<n;i++){simularEdicionPruebaCarrera();RTGGuardado.validar(estadoCarrera);}assert.equal(RTGEntrenamiento.activo().estado,'validacion');var x=JSON.stringify(RTGEntrenamiento.estado());estadoCarrera=RTGGuardado.importar(RTGGuardado.textoGuardado());assert.equal(JSON.stringify(RTGEntrenamiento.estado()),x);assert(seleccionarDeportesCarrera().some(d=>d.codigo==='tenis'));
 // A real legal draft with the trained pair, control medals only to test the transition.
 function entrenarEdicion(){RTGLegadoAnfitrion.resolverPrueba();resolverRecompensasPrueba();assert(resolverSedeParaJugarCarrera());RTGRetrocesoCarrera.preparar();deportesPartida=seleccionarDeportesCarrera();var p=RTGLegadoAnfitrion.prepararEdicion(deportesPartida);var participantes=p.orden.slice(0,p.programa.length);if(!participantes.includes('CUB')){var i=participantes.findLastIndex(k=>k!==p.anfitrion);participantes[i]='CUB';}var resto=RTGLegadoAnfitrion.emparejar(estadoCarrera,participantes.filter(k=>k!=='CUB'),p.programa.filter(d=>d!=='tenis'));assert(resto);var l=structuredClone(RTGLegadoAnfitrion.estado());l.plan.orden=[...participantes,...p.plantilla.filter(k=>!participantes.includes(k))];guardarCambiosPlantillaC214({legadoAnfitrion:l});resto.set('CUB','tenis');asignaciones=participantes.map(k=>{const pais=PAISES.find(x=>x.codigo===k),deporte=DEPORTES.find(x=>x.codigo===resto.get(k));return {pais,deporte,color:RTGAnfitrion.color(pais,deporte.codigo)};});rerollUsadoEnEdicion=false;resultadosJuegos=calcularResultadosEdicion();const b=resultadosJuegos.find(x=>x.pais.codigo==='CUB');assert(b.componentes.entrenamiento>0);b.oros=1;b.platas=0;b.bronces=0;b.fortuna=calcularFortunaResultado(b.notaReferencia,b.deporte.tamanoSimulacion,b.deporte.variabilidad,b);registrarResultadosCarrera();RTGLegadoAnfitrion.resolverPrueba();resolverRecompensasPrueba();RTGGuardado.validar(estadoCarrera);}
 entrenarEdicion();assert(!RTGEntrenamiento.activo());assert.equal(RTGEntrenamiento.estado().anteriores[0].estado,'completado');assert(RTGHistorialDesarrollo.entradas().some(x=>x.source==='training'&&x.tipo==='permanente'));var h=JSON.stringify(RTGHistorialDesarrollo.estado()),t=JSON.stringify(RTGEntrenamiento.estado());estadoCarrera=RTGGuardado.importar(RTGGuardado.textoGuardado());assert.equal(JSON.stringify(RTGHistorialDesarrollo.estado()),h);assert.equal(JSON.stringify(RTGEntrenamiento.estado()),t);assert(RTGRetrocesoCarrera.retroceder());assert.equal(RTGEntrenamiento.activo().estado,'validacion');assert(!RTGHistorialDesarrollo.entradas().some(x=>x.source==='training'&&x.tipo==='permanente'));`);
 console.log('Guardado real de Bosnia: preparación con motor real, draft legal, mejora provisional, consolidación, exportación/importación y retroceso: OK');
}
