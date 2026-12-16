/* C2.1.42 · Presentación, cierres persistentes, limpieza y acceso a récords. */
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





function nuevo(seed=38){const e=entorno(seed),r=e.ejecutar;r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('FRA');estadoCarrera.tutorialInicialVisto=true;modoJuegoActual=MODO_CARRERA;guardarCarrera(estadoCarrera);var db=JSON.stringify(PAISES);`);return e;}
function paris(e){const r=e.ejecutar;r(`assert(!RTGLegadoAnfitrion.oportunidad());simularEdicionPruebaCarrera();assert.equal(estadoCarrera.juegosDisputados,1);assert.equal(RTGLegadoAnfitrion.estado().oportunidades.length,0);assert.equal(RTGAnfitrion.oportunidad().codigo,'FRA');`);}




// Closed level objectives are hidden, while the history and pending reward stay intact.
{
 const e=nuevo(42),r=e.ejecutar;
 r(`var o=RTGObjetivosCarrera.iniciar(estadoCarrera);estadoCarrera.objetivoNivel7=o;RTGObjetivosCarrera.actualizarHub();assert(!document.getElementById('objetivoNivel7Hub').classList.contains('oculto'));for(const estado of ['completado','fallido','premio']){o.estado=estado;RTGObjetivosCarrera.actualizarHub();assert(document.getElementById('objetivoNivel7Hub').classList.contains('oculto'));assert.equal(estadoCarrera.objetivoNivel7.estado,estado);}o.estado='activo';o.intentos=[{cantidad:0},{cantidad:0},{cantidad:0}];RTGObjetivosCarrera.actualizarHub();assert(document.getElementById('objetivoNivel7Hub').classList.contains('oculto'));`);
 console.log('Polivalencia: solo activo, agotado y recompensa pendiente sin avisos obsoletos: OK');
}
// Real seeded crisis, with its five calendar dates and a valid persisted outcome.
{
 const e=nuevo(2142),r=e.ejecutar;e.ids.get('simularCrisisC2141').click();
 r(`assert(RTGDesarrolloCarrera.activa());var origen=RTGDesarrolloCarrera.activa().inicio;var a=RTGDesarrolloCarrera.actualidad();assert(a.some(x=>x.texto.includes('en juego')));assert(a.some(x=>x.detalle.includes('ediciones restantes')));for(let i=0;i<5&&RTGDesarrolloCarrera.activa();i++)simularEdicionPruebaCarrera();assert(!RTGDesarrolloCarrera.activa());var c=RTGDesarrolloCarrera.estado().historialCrisis.at(-1);assert.equal(c.inicio,origen);assert.equal(c.resolucionVista,false);assert(RTGDesarrolloCarrera.pendientesResolucion().some(p=>p.tipo==='crisis'));var raw=JSON.stringify(estadoCarrera);estadoCarrera=RTGGuardado.importar(raw);assert.equal(RTGDesarrolloCarrera.estado().historialCrisis.at(-1).resolucionVista,false);RTGDesarrolloCarrera.actualizarHub();assert(document.getElementById('crisisDeportivaC2141').classList.contains('oculto'));`);
 // The test button may have shown an older notification during navigation; the real outcome is still unread.
 r(`RTGLegadoAnfitrion.cerrarModalResolucion();assert(RTGDesarrolloCarrera.mostrarResolucion());assert(!document.getElementById('modalLegadoAnfitrionC2138').classList.contains('oculto'));assert(document.getElementById('textoLegadoAnfitrionC2138').textContent.includes('Referencia:'));`);
 const a=e.ids.get('accionesLegadoAnfitrionC2138');e.fallos.write=r('CLAVE_CARRERA');a.children[0].click();r(`assert(RTGDesarrolloCarrera.pendientesResolucion().length);assert(!document.getElementById('modalLegadoAnfitrionC2138').classList.contains('oculto'));`);e.fallos.write=null;a.children[0].click();
 r(`assert.equal(RTGDesarrolloCarrera.estado().historialCrisis.at(-1).resolucionVista,true);assert.equal(RTGDesarrolloCarrera.pendientesResolucion().length,0);assert(!RTGDesarrolloCarrera.mostrarResolucion());estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert(!RTGDesarrolloCarrera.mostrarResolucion());assert(RTGRetrocesoCarrera.retroceder());assert(RTGDesarrolloCarrera.activa());assert(!RTGDesarrolloCarrera.pendientesResolucion().length);for(let i=0;i<5&&RTGDesarrolloCarrera.activa();i++)simularEdicionPruebaCarrera();assert(RTGDesarrolloCarrera.pendientesResolucion().some(p=>p.tipo==='crisis'));assert(RTGDesarrolloCarrera.mostrarResolucion());`);
 console.log('Crisis real: aviso, importación sin leer, fallo de escritura, lectura única, retroceso: OK');
}
// Actualidad and draft use signs, never internal ratings or unrevealed sport colors.
{
 const e=nuevo(23),r=e.ejecutar;
 r(`var l=RTGLegadoAnfitrion.estado();l.temporales=[{pais:'FRA',deporte:'gimnasia',desde:1,valores:[2,1]},{pais:'FRA',deporte:'ciclismo',desde:1,valores:[-1]},{pais:'FRA',deporte:null,desde:1,valores:[1]}];estadoCarrera.legadoAnfitrion=l;var p=PAISES.find(x=>x.codigo==='FRA');var azar=Math.random;Math.random=()=>{throw Error('La UI no debe consumir RNG')};RTGDesarrolloCarrera.rellenarAvisosDraft(p);RTGDesarrolloCarrera.actualizarActualidad();Math.random=azar;var b=document.getElementById('avisosDraftC2142');assert.equal(b.children.length,3);assert.equal(b.children[0].textContent,'Gimnasia potenciada ↑');assert.equal(b.children[1].textContent,'Ciclismo debilitado ↓');assert(!b.children.some(x=>/[0-9]|azul|rojo|amarillo|verde|naranja/.test(x.textContent)));assert.equal(document.getElementById('listaActualidadC2142').children.length,3);RTGDesarrolloCarrera.rellenarAvisosDraft(PAISES.find(x=>x.codigo==='IND'));assert(b.classList.contains('oculto'));modoJuegoActual=MODO_PARTIDA_RAPIDA;RTGDesarrolloCarrera.rellenarAvisosDraft(p);assert(b.classList.contains('oculto'));modoJuegoActual=MODO_CARRERA;estadoCarrera.careerSanctions=[{type:'country_sport_event_ban',countryId:'FRA',sportId:'gimnasia',year:1896,source:'prueba'}];RTGDesarrolloCarrera.rellenarAvisosDraft(p);assert.equal(b.children.length,2);assert(RTGDesarrolloCarrera.actualidad().some(x=>x.detalle.includes('Suspendido')));l.temporales=[];estadoCarrera.careerSanctions=[];RTGDesarrolloCarrera.actualizarActualidad();assert(document.getElementById('actualidadDeportivaC2142').classList.contains('oculto'));`);
 console.log('Avisos: género, positivos/negativos/nacional, aislamiento, sanción, caducidad y cero RNG: OK');
}
// Records from history, not guessed from the current highest score.
{
 const e=nuevo(24),r=e.ejecutar;
 r(`var hist=Array.from({length:8},(_,i)=>({edicion:i+1,resultados:[{paisCodigo:'FRA',paisNombre:'Francia',deporteCodigo:'atletismo',oros:i===0?8:i===7?9:2,platas:0,bronces:0}]}));var c={...estadoCarrera,juegosDisputados:8,historialEdiciones:hist};var l=LOGROS.find(x=>x.id==='record_deportivo_5');c.detalleLogros={...c.detalleLogros,record_deportivo_5:{edicion:6}};var a=candidatosRecordLogroC2142(l,c);assert(a.some(x=>x.deporte==='atletismo'&&x.edicion===1&&x.defensas===5));l=LOGROS.find(x=>x.id==='superar_record_10');a=candidatosRecordLogroC2142(l,c);assert(a.some(x=>x.edicion===1&&x.superado===8&&x.defensas===6));estadoCarrera=c;var h=descripcionRecordLogroC2142(l);assert(h.includes('onclick="abrirRecordLogroC2142'));assert(h.includes('Francia'));assert(h.includes('récord deportivo'));`);
 console.log('Récords: defensa histórica y marca superada, candidatos y enlaces explícitos: OK');
}

const fixture=nuevo(41),rf=fixture.ejecutar;paris(fixture);
rf(`guardarCambiosPlantillaC214({paisesDesbloqueados:[...new Set([...estadoCarrera.paisesDesbloqueados,'GBR'])],anfitrionReglaVista:true,anfitrionPreviaVista:true,anfitrionDraftVisto:true});while(obtenerSedeSiguienteCarrera().anio<1924)simularEdicionPruebaCarrera();assert.equal(RTGLegadoAnfitrion.estado().oportunidades.length,2);assert.equal(RTGLegadoAnfitrion.estado().estado,'no_disponible');assert(RTGLegadoAnfitrion.candidato());var fixtureJSON=JSON.stringify(estadoCarrera);`);
const previo=rf('fixtureJSON');
function cargarEspecial(seed){const e=entorno(seed),r=e.ejecutar;r(`estadoCarrera=RTGGuardado.importar(${JSON.stringify(previo)});RTGSanLuis.marcarFinal();modoJuegoActual=MODO_CARRERA;var datosOriginales=JSON.stringify(PAISES);RTGRetrocesoCarrera.preparar();deportesPartida=seleccionarDeportesCarrera();var p=RTGLegadoAnfitrion.prepararEdicion(deportesPartida);assert(p.especial);var participantes=p.orden.slice(0,p.programa.length).map(k=>PAISES.find(x=>x.codigo===k));var dep=DEPORTES.find(d=>d.codigo==='atletismo');var otros=participantes.filter(x=>x.codigo!=='FRA');var resto=deportesPartida.filter(d=>d.codigo!=='atletismo');var mapa=RTGLegadoAnfitrion.emparejar(estadoCarrera,otros.map(x=>x.codigo),resto.map(x=>x.codigo));assert(mapa);asignaciones=participantes.map(pais=>{var deporte=pais.codigo==='FRA'?dep:DEPORTES.find(d=>d.codigo===mapa.get(pais.codigo));return {pais,deporte,color:RTGAnfitrion.color(pais,deporte.codigo)};});paisesPendientes=p.orden.slice(p.programa.length).map(k=>PAISES.find(x=>x.codigo===k));paisActual=null;rerollUsadoEnEdicion=false;rerollDisponible=Boolean(estadoCarrera.rerollDesbloqueado);esperandoPaisReroll=false;codigoPaisRerollEnEdicion='';RTGLegadoAnfitrion.snapshot(null);resultadosJuegos=calcularResultadosEdicion();var host=resultadosJuegos.find(r=>r.anfitrion);assert(host);function forzar(clase){for(let g=0;g<=dep.tamanoSimulacion;g++)for(let s=0;s<=dep.tamanoSimulacion-g;s++)for(let b=0;b<=dep.tamanoSimulacion-g-s;b++){const m={oros:g,platas:s,bronces:b},f=calcularFortunaResultado(host.notaReferencia,dep.tamanoSimulacion,dep.variabilidad,m);if(f.clase===clase){Object.assign(host,m,{fortuna:f,noticia:null,historiaFinal:null});return;}}throw Error('No hay resultado válido para '+clase);} `);return e;}
function instalarControl(r){r(`function jugarControlado(usar,medallas){resolverRecompensasPrueba();RTGLegadoAnfitrion.resolverPrueba();modoJuegoActual=MODO_CARRERA;assert(resolverSedeParaJugarCarrera());RTGRetrocesoCarrera.preparar();deportesPartida=seleccionarDeportesCarrera();const programa=deportesPartida.map(d=>d.codigo),h=RTGLegadoAnfitrion.oportunidad(estadoCarrera,programa)?.codigo??null;const rngSeed=s=>()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};let semilla;for(let i=1;i<1000;i++){const rng=rngSeed(i),a=RTGLegadoAnfitrion.sustituir(estadoCarrera,programa,rng),orden=RTGLegadoAnfitrion.ordenar(estadoCarrera,a.plantilla,programa,h,false,rng),sel=orden.slice(0,programa.length);if(usar?(sel.includes('FRA')&&RTGLegadoAnfitrion.emparejar(estadoCarrera,sel.filter(k=>k!=='FRA'),programa.filter(d=>d!=='atletismo'))):(!sel.includes('FRA')||h==='FRA')){semilla=i;break;}}assert(semilla);const p=RTGLegadoAnfitrion.prepararEdicion(deportesPartida,rngSeed(semilla)),sel=p.orden.slice(0,p.programa.length).map(k=>PAISES.find(x=>x.codigo===k));if(usar){const m=RTGLegadoAnfitrion.emparejar(estadoCarrera,sel.filter(x=>x.codigo!=='FRA').map(x=>x.codigo),programa.filter(d=>d!=='atletismo'));asignaciones=sel.map(pais=>{const deporte=DEPORTES.find(d=>d.codigo===(pais.codigo==='FRA'?'atletismo':m.get(pais.codigo)));return {pais,deporte,color:RTGAnfitrion.color(pais,deporte.codigo)};});}else{asignaciones=RTGLegadoAnfitrion.asignarAutomatico(sel,deportesPartida);if(h==='FRA'){const a=asignaciones.find(a=>a.pais.codigo==='FRA');if(a.deporte.codigo==='atletismo'){const b=asignaciones.find(b=>b!==a&&!RTGSanLuis.bloqueado(a.pais.codigo,b.deporte.codigo)&&!RTGSanLuis.bloqueado(b.pais.codigo,a.deporte.codigo));assert(b);[a.deporte,b.deporte]=[b.deporte,a.deporte];a.color=RTGAnfitrion.color(a.pais,a.deporte.codigo);b.color=RTGAnfitrion.color(b.pais,b.deporte.codigo);}}}paisesPendientes=p.orden.slice(p.programa.length).map(k=>PAISES.find(x=>x.codigo===k));paisActual=null;rerollUsadoEnEdicion=false;rerollDisponible=Boolean(estadoCarrera.rerollDesbloqueado);esperandoPaisReroll=false;codigoPaisRerollEnEdicion='';resultadosJuegos=calcularResultadosEdicion();if(usar){const res=resultadosJuegos.find(r=>r.pais.codigo==='FRA'&&r.deporte.codigo==='atletismo');assert(res);Object.assign(res,medallas,{fortuna:calcularFortunaResultado(res.notaReferencia,res.deporte.tamanoSimulacion,res.deporte.variabilidad,medallas),noticia:null,historiaFinal:null});}registrarResultadosCarrera();resolverRecompensasPrueba();}`);}

// Legal legacy fixture: neutral choice, actual controlled closure, save and modal.
{
 const e=cargarEspecial(102),r=e.ejecutar;
 r(`forzar('fortuna-neutral');RTGLegadoAnfitrion.guardarResultados(resultadosJuegos);registrarResultadosCarrera();assert(RTGLegadoAnfitrion.decidir('exigir'));RTGLegadoAnfitrion.resolverPrueba();RTGLegadoAnfitrion.actualizarHub();assert(!document.getElementById('objetivoLegadoAnfitrionC2138').classList.contains('oculto'));`);
 instalarControl(r);
 r(`var ref=RTGLegadoAnfitrion.estado().objetivo.referencia;jugarControlado(true,{oros:ref.oros+1,platas:0,bronces:0});assert.equal(RTGLegadoAnfitrion.estado().objetivo.resolucionVista,false);assert.equal(RTGLegadoAnfitrion.estado().objetivo.estado,'completado');estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));RTGLegadoAnfitrion.actualizarHub();assert(document.getElementById('objetivoLegadoAnfitrionC2138').classList.contains('oculto'));assert(RTGLegadoAnfitrion.mostrarFinalPendiente());assert(document.getElementById('detalleLegadoC2141').textContent.includes('+1'));`);
 e.ids.get('accionesLegadoAnfitrionC2138').children[0].click();r(`assert.equal(RTGLegadoAnfitrion.estado().objetivo.resolucionVista,true);assert(!RTGLegadoAnfitrion.mostrarFinalPendiente());estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert(!RTGLegadoAnfitrion.mostrarFinalPendiente());`);
 console.log('Legado neutral: objetivo resuelto, mejora, ventana única e importación: OK');
}
{
 const e=cargarEspecial(103),r=e.ejecutar;r(`forzar('fortuna-positiva');RTGLegadoAnfitrion.guardarResultados(resultadosJuegos);registrarResultadosCarrera();assert(RTGLegadoAnfitrion.mostrarFinalPendiente());assert(document.getElementById('textoLegadoAnfitrionC2138').textContent.includes('Resultado:'));assert(document.getElementById('detalleLegadoC2141').textContent.includes('+2'));`);e.ids.get('accionesLegadoAnfitrionC2138').children[0].click();r(`assert(!RTGLegadoAnfitrion.mostrarFinalPendiente());`);
 console.log('Legado directo: actuación y consecuencia juntas, aviso no repetido: OK');
}

{
 const e=cargarEspecial(104),r=e.ejecutar;r(`forzar('fortuna-neutral');RTGLegadoAnfitrion.guardarResultados(resultadosJuegos);registrarResultadosCarrera();assert(RTGLegadoAnfitrion.decidir('exigir'));RTGLegadoAnfitrion.resolverPrueba();`);instalarControl(r);r(`for(let i=0;i<4;i++)jugarControlado(false);assert.equal(RTGLegadoAnfitrion.estado().objetivo.estado,'fallido');assert(RTGLegadoAnfitrion.mostrarFinalPendiente());assert(document.getElementById('detalleLegadoC2141').textContent.includes('−1'));var guardado=JSON.stringify(estadoCarrera);var viejo=JSON.parse(guardado);delete viejo.legadoAnfitrion.objetivo.resolucionVista;estadoCarrera=RTGGuardado.importar(JSON.stringify(viejo));RTGLegadoAnfitrion.cerrarModalResolucion();assert(!RTGLegadoAnfitrion.mostrarFinalPendiente());RTGLegadoAnfitrion.actualizarHub();assert(document.getElementById('objetivoLegadoAnfitrionC2138').classList.contains('oculto'));estadoCarrera=RTGGuardado.importar(guardado);assert(RTGLegadoAnfitrion.mostrarFinalPendiente());`);e.ids.get('accionesLegadoAnfitrionC2138').children[0].click();r(`assert(!RTGLegadoAnfitrion.mostrarFinalPendiente());`);
 console.log('Legado fallido: penalización, cierre y compatibilidad sin avisos retrospectivos: OK');
}
// A real level-7 save from the current engine, stripped of the new presentation state.
{
 const e=nuevo(2144),r=e.ejecutar;
 r(`for(let n=0;n<40&&(!estadoCarrera.objetivoNivel7||estadoCarrera.objetivoNivel7.estado==='activo'||estadoCarrera.objetivoNivel7.estado==='premio');n++)simularEdicionPruebaCarrera();assert(estadoCarrera.objetivoNivel7);assert(['completado','fallido'].includes(estadoCarrera.objetivoNivel7.estado));var viejo=JSON.parse(JSON.stringify(estadoCarrera));for(const o of viejo.desarrolloC2141?.historialCrisis||[])delete o.resolucionVista;if(viejo.legadoAnfitrion.objetivo)delete viejo.legadoAnfitrion.objetivo.resolucionVista;estadoCarrera=RTGGuardado.importar(JSON.stringify(viejo));RTGObjetivosCarrera.actualizarHub();assert(document.getElementById('objetivoNivel7Hub').classList.contains('oculto'));assert.equal(estadoCarrera.objetivoNivel7.estado,viejo.objetivoNivel7.estado);assert.equal(JSON.stringify(estadoCarrera.objetivoNivel7.intentos),JSON.stringify(viejo.objetivoNivel7.intentos));var logro=LOGROS.find(x=>x.id==='record_deportivo_5'),x=candidatosRecordLogroC2142(logro)[0];assert(x);var grupo=document.createElement('section'),q=document.querySelector;document.querySelector=s=>s==='[data-grupo-record-c2142="'+x.deporte+'"]'?grupo:q(s);abrirRecordLogroC2142(x.deporte,x.tipo,x.edicion,x.valor,x.defensas,x.superado||0);document.querySelector=q;assert.equal(seccionEstadisticasActual,'records');assert(contenidoEstadisticas.innerHTML.includes('data-grupo-record-c2142="'+x.deporte+'"'));assert(grupo.children[0].textContent.includes('Marca del logro'));assert(grupo.children[0].textContent.includes(x.pais));`);
 console.log('Carrera real de nivel 7: Polivalencia terminada al importar, historial intacto y navegación al récord: OK');
}
