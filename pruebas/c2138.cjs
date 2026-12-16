/* C2.1.38 · Regresión cruzada de clasificación, legado, sanciones y persistencia. */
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





function nuevo(seed=38){const e=entorno(seed),r=e.ejecutar;r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('FRA');estadoCarrera.tutorialInicialVisto=true;modoJuegoActual=MODO_CARRERA;guardarCarrera(estadoCarrera);var db=JSON.stringify(PAISES);`);return e;}
function paris(e){const r=e.ejecutar;r(`assert(!RTGLegadoAnfitrion.oportunidad());simularEdicionPruebaCarrera();assert.equal(estadoCarrera.juegosDisputados,1);assert.equal(RTGLegadoAnfitrion.estado().oportunidades.length,0);assert.equal(RTGAnfitrion.oportunidad().codigo,'FRA');`);}
// Anfitrión fuera de colección, aviso real, cancelación, sustitución y protección del reroll.
{
 const e=nuevo(),r=e.ejecutar;paris(e);
 r(`guardarCambiosPlantillaC214({paisesDesbloqueados:[...estadoCarrera.paisesDesbloqueados,'CAN'],plantillaActiva:estadoCarrera.plantillaActiva.map(k=>k==='FRA'?'CAN':k),fasePlantillaC214:'activa',anfitrionReglaVista:true,anfitrionPreviaVista:true,anfitrionDraftVisto:true});var basePlantilla=JSON.stringify(estadoCarrera.plantillaActiva);iniciarPartidaCarrera();assert(!RTGLegadoAnfitrion.plan());`);
 assert(!e.ids.get('modalLegadoAnfitrionC2138').classList.contains('oculto'));e.ids.get('accionesLegadoAnfitrionC2138').children[0].click();assert(!e.ids.get('pantallaPlantillaC201').classList.contains('oculto'));r(`assert(!RTGLegadoAnfitrion.plan());cancelarPlantillaC214();iniciarPartidaCarrera();`);e.ids.get('accionesLegadoAnfitrionC2138').children[1].click();
 r(`var p=RTGLegadoAnfitrion.plan();assert.equal(p.anfitrion,'FRA');assert.equal(p.plantilla.length,10);assert(p.reemplazado&&p.reemplazado!=='FRA');assert(!p.plantilla.includes(p.reemplazado));assert(p.orden.slice(0,p.programa.length).includes('FRA'));assert.equal(JSON.stringify(estadoCarrera.plantillaActiva),basePlantilla);assert.equal(RTGLegadoAnfitrion.estado().oportunidades.length,1);assert(!p.especial);assert(!RTGLegadoAnfitrion.puedeReroll(PAISES.find(x=>x.codigo==='FRA')));var posiciones=new Set();for(let i=0;i<200;i++){var orden=RTGLegadoAnfitrion.ordenar(estadoCarrera,p.plantilla,p.programa,'FRA',false);posiciones.add(orden.indexOf('FRA'));assert(orden.indexOf('FRA')<p.programa.length);}assert.equal(posiciones.size,p.programa.length);var pre=JSON.stringify(p);estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert.equal(JSON.stringify(RTGLegadoAnfitrion.plan()),pre);simularEdicionPruebaCarrera();assert.equal(JSON.stringify(estadoCarrera.plantillaActiva),basePlantilla);assert(estadoCarrera.historialEdiciones[1].resultados.some(r=>r.paisCodigo==='FRA'));assert.equal(estadoCarrera.historialEdiciones[1].paisSustituidoAnfitrion,p.reemplazado);`);
 console.log('Clasificación normal, 7 posiciones posibles, aviso/cancelación, sustitución temporal, recarga, reroll y registro: OK');
}
// Total exclusion vs sport-only; the previous sanction wins and does not count.
{
 const e=nuevo(39),r=e.ejecutar;paris(e);
 r(`guardarCambiosPlantillaC214({careerSanctions:[{type:'country_ban_editions',countryId:'FRA',startEdition:2,remainingEditions:1,source:'prueba'}]});assert(!RTGAnfitrion.oportunidad());assert(!RTGAnfitrion.previa());assert(!RTGAnfitrion.enDraft(PAISES.find(p=>p.codigo==='FRA')));iniciarPartidaCarrera();assert.equal(RTGLegadoAnfitrion.plan().anfitrion,null);assert.equal(RTGLegadoAnfitrion.plan().reemplazado,null);assert(!RTGLegadoAnfitrion.plan().orden.includes('FRA'));assert.equal(RTGLegadoAnfitrion.estado().oportunidades.length,0);assert(!RTGLegadoAnfitrion.plan().especial);simularEdicionPruebaCarrera();assert(!estadoCarrera.historialEdiciones[1].resultados.some(r=>r.paisCodigo==='FRA'));assert.equal(estadoCarrera.careerSanctions.length,0);`);
 const e2=nuevo(40),q=e2.ejecutar;paris(e2);
 q(`guardarCambiosPlantillaC214({careerSanctions:[{type:'country_sport_event_ban',countryId:'FRA',sportId:'atletismo',year:1900,source:'prueba'}],anfitrionReglaVista:true,anfitrionDraftVisto:true});assert(RTGAnfitrion.oportunidad());iniciarPartidaCarrera();assert(RTGLegadoAnfitrion.plan().orden.slice(0,7).includes('FRA'));assert.equal(RTGLegadoAnfitrion.estado().oportunidades.length,1);assert.equal(RTGAnfitrion.nota(PAISES.find(p=>p.codigo==='FRA'),'atletismo'),6);assert.throws(()=>prepararPreviaOlimpica([{pais:PAISES.find(p=>p.codigo==='FRA'),deporte:DEPORTES.find(d=>d.codigo==='atletismo'),color:'verde'}]));simularEdicionPruebaCarrera();assert(estadoCarrera.historialEdiciones[1].resultados.some(r=>r.paisCodigo==='FRA'&&r.deporteCodigo!=='atletismo'));`);
 console.log('Sanción total vs deportiva, exclusión antes del tutorial/contador/bonus, piloto y frontera de simulación: OK');
}
// Create a natural third valid opportunity: Paris 1900, London 1908, Paris 1924.
const fixture=nuevo(41),rf=fixture.ejecutar;paris(fixture);
rf(`guardarCambiosPlantillaC214({paisesDesbloqueados:[...new Set([...estadoCarrera.paisesDesbloqueados,'GBR'])],anfitrionReglaVista:true,anfitrionPreviaVista:true,anfitrionDraftVisto:true});while(obtenerSedeSiguienteCarrera().anio<1924)simularEdicionPruebaCarrera();assert.equal(RTGLegadoAnfitrion.estado().oportunidades.length,2);assert.equal(RTGLegadoAnfitrion.estado().estado,'no_disponible');assert(RTGLegadoAnfitrion.candidato());var fixtureJSON=JSON.stringify(estadoCarrera);`);
const previo=rf('fixtureJSON');
// Exact timing rule, no high-priority conflict or old save guessing.
rf(`var c=structuredClone(estadoCarrera);c.legadoAnfitrion.oportunidades=c.legadoAnfitrion.oportunidades.slice(0,1);assert(!RTGLegadoAnfitrion.candidato(c));c.juegosDisputados=SEDES_HISTORICAS.findIndex(s=>s.anio===1964);c.paisesDesbloqueados.push('JPN');assert(RTGLegadoAnfitrion.candidato(c));`);
// Deferral at San Luis + next host fully banned, then a later valid opportunity.
{
 const e=nuevo(42),r=e.ejecutar;paris(e);r(`simularEdicionPruebaCarrera();assert.equal(obtenerSedeSiguienteCarrera().anio,1904);guardarCambiosPlantillaC214({paisesDesbloqueados:[...new Set([...estadoCarrera.paisesDesbloqueados,'USA','GBR'])]});var l=structuredClone(RTGLegadoAnfitrion.estado());l.estado='pendiente';guardarCambiosPlantillaC214({legadoAnfitrion:l});assert(RTGLegadoAnfitrion.candidato());simularEdicionPruebaCarrera();assert.equal(RTGLegadoAnfitrion.estado().estado,'pendiente');assert.equal(RTGLegadoAnfitrion.estado().aplazamientos[0].motivo,RTGSanLuis.ID);var contador=RTGLegadoAnfitrion.estado().oportunidades.length;guardarCambiosPlantillaC214({careerSanctions:[...estadoCarrera.careerSanctions,{type:'country_ban_editions',countryId:'GBR',startEdition:4,remainingEditions:1,source:'prueba'}]});simularEdicionPruebaCarrera();assert.equal(RTGLegadoAnfitrion.estado().estado,'pendiente');assert.equal(RTGLegadoAnfitrion.estado().oportunidades.length,contador);while(obtenerSedeSiguienteCarrera().anio<1924)simularEdicionPruebaCarrera();assert(RTGLegadoAnfitrion.candidato());`);
 console.log('Segunda oportunidad anterior/posterior a 1952, aplazamiento por San Luis, sanción total posterior y reintento: OK');
}
// Special manual draft, ban athletics, top-3, save before and after each pick.
{
 const e=entorno(43),r=e.ejecutar;r(`estadoCarrera=RTGGuardado.importar(${JSON.stringify(previo)});RTGSanLuis.marcarFinal();guardarCambiosPlantillaC214({careerSanctions:[{type:'country_sport_event_ban',countryId:'FRA',sportId:'atletismo',year:1924,source:'prueba'}]});var p0=obtenerPlantillaCarrera();iniciarPartidaCarrera();`);
 // May need replacement if player left France in reserve.
 if(!r('RTGLegadoAnfitrion.plan()'))e.ids.get('accionesLegadoAnfitrionC2138').children[1].click();
 r(`assert(RTGLegadoAnfitrion.plan().especial);assert(RTGLegadoAnfitrion.plan().orden.indexOf('FRA')<3);var ordenOriginal=JSON.stringify(RTGLegadoAnfitrion.plan().orden);var raw=JSON.stringify(estadoCarrera);estadoCarrera=RTGGuardado.importar(raw);assert.equal(JSON.stringify(RTGLegadoAnfitrion.plan().orden),ordenOriginal);assert.equal(RTGLegadoAnfitrion.estado().oportunidades.length,3);`);
 e.ids.get('accionesLegadoAnfitrionC2138').children[0].click();r(`comenzarDraft();`);e.ruleta();
 for(let i=0;i<3;i++){
   if(r(`paisActual.codigo==='FRA'`))break;
   r(`var elegida=obtenerDeportesLibresDraft().find(d=>RTGLegadoAnfitrion.viable(paisActual,d)&&d.codigo!=='natacion')||obtenerDeportesLibresDraft().find(d=>RTGLegadoAnfitrion.viable(paisActual,d));colocarPais(elegida,tableroDeportes.children.find(t=>t.dataset.codigo===elegida.codigo));`);e.ruleta();
 }
 r(`assert.equal(paisActual.codigo,'FRA');assert(asignaciones.length<3);assert(!RTGLegadoAnfitrion.puedeReroll());assert(!RTGLegadoAnfitrion.viable(paisActual,'atletismo'));var nAsignadas=asignaciones.length;var snapshot=JSON.stringify(estadoCarrera);estadoCarrera=RTGGuardado.importar(snapshot);iniciarPartidaCarrera();assert.equal(paisActual.codigo,'FRA');assert.equal(asignaciones.length,nAsignadas);assert(!RTGLegadoAnfitrion.viable(paisActual,'atletismo'));var legal=obtenerDeportesLibresDraft().find(d=>RTGLegadoAnfitrion.viable(paisActual,d));colocarPais(legal,tableroDeportes.children.find(t=>t.dataset.codigo===legal.codigo));assert.equal(RTGLegadoAnfitrion.estado().evento.deporte,legal.codigo);assert.equal(RTGLegadoAnfitrion.estado().oportunidades.length,3);`);e.ruleta();
 while(r('asignaciones.length<deportesPartida.length')){r(`var siguiente=obtenerDeportesLibresDraft().find(d=>RTGLegadoAnfitrion.viable(paisActual,d));colocarPais(siguiente,tableroDeportes.children.find(t=>t.dataset.codigo===siguiente.codigo));`);e.ruleta();}
 r(`var previoMotor=prepararPreviaOlimpica(asignaciones);resultadosJuegos=calcularResultadosEdicion(previoMotor);var host=resultadosJuegos.find(r=>r.anfitrion);assert.equal(host.notaReferencia,host.notaPreAnfitrion);assert.equal(host.fortuna.indice,calcularFortunaResultado(host.notaReferencia,host.deporte.tamanoSimulacion,host.deporte.variabilidad,host).indice);assert.equal(host.notaCompeticion,RTGAnfitrion.mejorar(host.notaReferencia,host.deporte.codigo));RTGLegadoAnfitrion.guardarResultados(resultadosJuegos);var resPrev=JSON.stringify(resultadosJuegos);estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));iniciarPartidaCarrera();assert.equal(JSON.stringify(resultadosJuegos),resPrev);registrarResultadosCarrera();assert.equal(RTGLegadoAnfitrion.estado().estado,'consumido');assert.equal(RTGLegadoAnfitrion.estado().oportunidades.length,3);assert(estadoCarrera.historialEdiciones.at(-1).periodico.noticias.some(n=>n.tipo===RTGLegadoAnfitrion.ID));assert(!RTGLegadoAnfitrion.plan());`);
 console.log('Evento natural: top-3, deporte vetado, reroll protegido, recarga durante el draft y ceremonia, fortuna sin localía, registro único: OK');
}
// Use real engine and fortune, with a deterministic, legally assigned host.
// Force only valid medal triples in branch fixtures, never arbitrary fortune indices.
function cargarEspecial(seed){const e=entorno(seed),r=e.ejecutar;r(`estadoCarrera=RTGGuardado.importar(${JSON.stringify(previo)});RTGSanLuis.marcarFinal();modoJuegoActual=MODO_CARRERA;var datosOriginales=JSON.stringify(PAISES);RTGRetrocesoCarrera.preparar();deportesPartida=seleccionarDeportesCarrera();var p=RTGLegadoAnfitrion.prepararEdicion(deportesPartida);assert(p.especial);var participantes=p.orden.slice(0,p.programa.length).map(k=>PAISES.find(x=>x.codigo===k));var dep=DEPORTES.find(d=>d.codigo==='atletismo');var otros=participantes.filter(x=>x.codigo!=='FRA');var resto=deportesPartida.filter(d=>d.codigo!=='atletismo');var mapa=RTGLegadoAnfitrion.emparejar(estadoCarrera,otros.map(x=>x.codigo),resto.map(x=>x.codigo));assert(mapa);asignaciones=participantes.map(pais=>{var deporte=pais.codigo==='FRA'?dep:DEPORTES.find(d=>d.codigo===mapa.get(pais.codigo));return {pais,deporte,color:RTGAnfitrion.color(pais,deporte.codigo)};});paisesPendientes=p.orden.slice(p.programa.length).map(k=>PAISES.find(x=>x.codigo===k));paisActual=null;rerollUsadoEnEdicion=false;rerollDisponible=Boolean(estadoCarrera.rerollDesbloqueado);esperandoPaisReroll=false;codigoPaisRerollEnEdicion='';RTGLegadoAnfitrion.snapshot(null);resultadosJuegos=calcularResultadosEdicion();var host=resultadosJuegos.find(r=>r.anfitrion);assert(host);function forzar(clase){for(let g=0;g<=dep.tamanoSimulacion;g++)for(let s=0;s<=dep.tamanoSimulacion-g;s++)for(let b=0;b<=dep.tamanoSimulacion-g-s;b++){const m={oros:g,platas:s,bronces:b},f=calcularFortunaResultado(host.notaReferencia,dep.tamanoSimulacion,dep.variabilidad,m);if(f.clase===clase){Object.assign(host,m,{fortuna:f,noticia:null,historiaFinal:null});return;}}throw Error('No hay resultado válido para '+clase);} `);return e;}
const clases=[['fortuna-muy-positiva','muy_bueno',1,1,1],['fortuna-positiva','bueno',0,1,0],['fortuna-neutral','neutral',0,0,0],['fortuna-negativa','malo',0,-1,0],['fortuna-muy-negativa','muy_malo',-1,-1,-1]];
let neutralSave,buenoSave;
for(let i=0;i<clases.length;i++){
 const [clase,rama,estructural,disciplina,nacional]=clases[i],e=cargarEspecial(100+i),r=e.ejecutar;
 r(`forzar('${clase}');RTGLegadoAnfitrion.guardarResultados(resultadosJuegos);registrarResultadosCarrera();var l=RTGLegadoAnfitrion.estado();assert.equal(l.evento.resultado,'${rama}');assert.equal(l.estado,'consumido');assert.equal(RTGLegadoAnfitrion.estructural('FRA','atletismo'),${estructural});assert.equal(JSON.stringify(l.temporales.find(t=>t.deporte==='atletismo')?.valores||[]),JSON.stringify(${disciplina}?[2,2,2,1,1,1].map(n=>n*${disciplina}):[]));assert.equal(JSON.stringify(l.temporales.find(t=>t.deporte===null)?.valores||[]),JSON.stringify(${nacional}?[${nacional},${nacional}]:[]));assert.equal(JSON.stringify(PAISES),datosOriginales);assert(estadoCarrera.historialEdiciones.at(-1).periodico.noticias.some(n=>n.tipo===RTGLegadoAnfitrion.ID));var salvado=JSON.stringify(l);estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert.equal(JSON.stringify(RTGLegadoAnfitrion.estado()),salvado);assert(!RTGLegadoAnfitrion.candidato());`);
 if(rama==='neutral')neutralSave=r('JSON.stringify(estadoCarrera)');
 if(rama==='muy_bueno')buenoSave=r('JSON.stringify(estadoCarrera)');
 console.log('Rama '+rama+': consecuencia exacta, periódico, base intacta y exportación/importación: OK');
}
function cargarSave(raw,seed){const e=entorno(seed),r=e.ejecutar;r(`estadoCarrera=RTGGuardado.importar(${JSON.stringify(raw)});modoJuegoActual=MODO_CARRERA;var datosOriginales=JSON.stringify(PAISES);`);return e;}
// Check stacked structural + sport + national, isolation, strength, and suspension of timers.
{
 const e=cargarSave(buenoSave,150),r=e.ejecutar;
 r(`RTGLegadoAnfitrion.resolverPrueba();var f=PAISES.find(p=>p.codigo==='FRA');assert.equal(JSON.stringify(RTGLegadoAnfitrion.componentes(f,'atletismo')),JSON.stringify({base:6,estructural:1,especificos:2,nacional:1,previa:10}));assert.equal(RTGAnfitrion.nota(f,'atletismo'),10);assert.equal(RTGAnfitrion.nota(f,'natacion'),8);var fuerzaBase=RTGFuerzaPais.calcularCareerStrength(f).careerStrength,fuerzaDes=RTGFuerzaPais.calcularCareerStrength(f,estadoCarrera).careerStrength;assert(fuerzaDes>fuerzaBase);var contexto=RTGFuerzaPais.calcularContextStrength(f,['atletismo'],estadoCarrera).contextStrength;modoJuegoActual=MODO_PARTIDA_RAPIDA;assert.equal(RTGAnfitrion.nota(f,'atletismo'),6);modoJuegoActual=MODO_CARRERA;var t=JSON.stringify(RTGLegadoAnfitrion.estado().temporales);guardarCambiosPlantillaC214({careerSanctions:[...estadoCarrera.careerSanctions,{type:'country_ban_editions',countryId:'FRA',startEdition:estadoCarrera.juegosDisputados+1,remainingEditions:2,source:'prueba'}]});for(let i=0;i<2;i++){assert(RTGSanLuis.banPais('FRA'));assert.equal(RTGLegadoAnfitrion.componentes(f,'atletismo').especificos,0);simularEdicionPruebaCarrera();assert.equal(JSON.stringify(RTGLegadoAnfitrion.estado().temporales),t);assert(!estadoCarrera.historialEdiciones.at(-1).resultados.some(r=>r.paisCodigo==='FRA'));}assert(!RTGSanLuis.banPais('FRA'));var y=obtenerSedeSiguienteCarrera().anio;guardarCambiosPlantillaC214({careerSanctions:[...estadoCarrera.careerSanctions,{type:'country_sport_event_ban',countryId:'FRA',sportId:'atletismo',year:y,source:'prueba'}]});simularEdicionPruebaCarrera();assert.deepEqual(Array.from(RTGLegadoAnfitrion.estado().temporales.find(t=>t.deporte==='atletismo').valores),[2,2,2,1,1,1]);assert.equal(RTGLegadoAnfitrion.estado().temporales.find(t=>t.deporte===null).valores.length,1);assert.equal(RTGFuerzaPais.calcularCareerStrength(f,estadoCarrera).careerStrength,fuerzaDes);assert.equal(RTGFuerzaPais.calcularContextStrength(f,['atletismo'],estadoCarrera).contextStrength,contexto);for(let i=0;i<6;i++)simularEdicionPruebaCarrera();assert.equal(RTGLegadoAnfitrion.estado().temporales.length,0);assert.equal(RTGAnfitrion.nota(f,'atletismo'),7);assert.equal(JSON.stringify(PAISES),datosOriginales);assert.equal(RTGGuardado.importar(JSON.stringify(estadoCarrera)).legadoAnfitrion.desarrollo.FRA.atletismo,1);`);
 console.log('Apilamiento hasta 10, aislamiento, Career/Context Strength estructurales, dos sanciones totales, veto deportivo y expiración: OK');
}
// Neutral: two actual decision paths, save failure, validation and exact duration.
{
 const e=cargarSave(neutralSave,151),r=e.ejecutar;r(`assert(RTGLegadoAnfitrion.mostrarFinalPendiente());var antes=JSON.stringify(estadoCarrera);`);
 e.fallos.write=r('CLAVE_CARRERA');r(`assert.throws(()=>RTGLegadoAnfitrion.decidir('exigir'));assert.equal(JSON.stringify(estadoCarrera),antes);`);e.fallos.write=null;
 r(`assert(RTGLegadoAnfitrion.decidir('cerrar'));assert(!RTGLegadoAnfitrion.decidir('exigir'));assert.equal(RTGLegadoAnfitrion.estado().objetivo,null);assert.deepEqual(Array.from(RTGLegadoAnfitrion.estado().temporales[0].valores),[-1,-1]);guardarCambiosPlantillaC214({careerSanctions:[...estadoCarrera.careerSanctions,{type:'country_ban_editions',countryId:'FRA',startEdition:estadoCarrera.juegosDisputados+1,remainingEditions:1,source:'prueba'}]});simularEdicionPruebaCarrera();assert.equal(RTGLegadoAnfitrion.estado().temporales[0].valores.length,2);simularEdicionPruebaCarrera();assert.equal(RTGLegadoAnfitrion.estado().temporales[0].valores.length,1);simularEdicionPruebaCarrera();assert.equal(RTGLegadoAnfitrion.estado().temporales.length,0);assert.equal(RTGLegadoAnfitrion.estructural('FRA','atletismo'),0);`);
 console.log('Neutral / cerrar: fallo de almacenamiento no consume decisión, malus nacional suspendido por sanción y expiración: OK');
}
// Prepare a real future draft using seeded candidates until the requested country is
// selected (or not), then set only its valid medal count for deterministic objective tests.
function instalarControl(r){r(`function jugarControlado(usar,medallas){resolverRecompensasPrueba();RTGLegadoAnfitrion.resolverPrueba();modoJuegoActual=MODO_CARRERA;assert(resolverSedeParaJugarCarrera());RTGRetrocesoCarrera.preparar();deportesPartida=seleccionarDeportesCarrera();const programa=deportesPartida.map(d=>d.codigo),h=RTGLegadoAnfitrion.oportunidad(estadoCarrera,programa)?.codigo??null;const rngSeed=s=>()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};let semilla;for(let i=1;i<1000;i++){const rng=rngSeed(i),a=RTGLegadoAnfitrion.sustituir(estadoCarrera,programa,rng),orden=RTGLegadoAnfitrion.ordenar(estadoCarrera,a.plantilla,programa,h,false,rng),sel=orden.slice(0,programa.length);if(usar?(sel.includes('FRA')&&RTGLegadoAnfitrion.emparejar(estadoCarrera,sel.filter(k=>k!=='FRA'),programa.filter(d=>d!=='atletismo'))):(!sel.includes('FRA')||h==='FRA')){semilla=i;break;}}assert(semilla);const p=RTGLegadoAnfitrion.prepararEdicion(deportesPartida,rngSeed(semilla)),sel=p.orden.slice(0,p.programa.length).map(k=>PAISES.find(x=>x.codigo===k));if(usar){const m=RTGLegadoAnfitrion.emparejar(estadoCarrera,sel.filter(x=>x.codigo!=='FRA').map(x=>x.codigo),programa.filter(d=>d!=='atletismo'));asignaciones=sel.map(pais=>{const deporte=DEPORTES.find(d=>d.codigo===(pais.codigo==='FRA'?'atletismo':m.get(pais.codigo)));return {pais,deporte,color:RTGAnfitrion.color(pais,deporte.codigo)};});}else{asignaciones=RTGLegadoAnfitrion.asignarAutomatico(sel,deportesPartida);if(h==='FRA'){const a=asignaciones.find(a=>a.pais.codigo==='FRA');if(a.deporte.codigo==='atletismo'){const b=asignaciones.find(b=>b!==a&&!RTGSanLuis.bloqueado(a.pais.codigo,b.deporte.codigo)&&!RTGSanLuis.bloqueado(b.pais.codigo,a.deporte.codigo));assert(b);[a.deporte,b.deporte]=[b.deporte,a.deporte];a.color=RTGAnfitrion.color(a.pais,a.deporte.codigo);b.color=RTGAnfitrion.color(b.pais,b.deporte.codigo);}}}paisesPendientes=p.orden.slice(p.programa.length).map(k=>PAISES.find(x=>x.codigo===k));paisActual=null;rerollUsadoEnEdicion=false;rerollDisponible=Boolean(estadoCarrera.rerollDesbloqueado);esperandoPaisReroll=false;codigoPaisRerollEnEdicion='';resultadosJuegos=calcularResultadosEdicion();if(usar){const res=resultadosJuegos.find(r=>r.pais.codigo==='FRA'&&r.deporte.codigo==='atletismo');assert(res);Object.assign(res,medallas,{fortuna:calcularFortunaResultado(res.notaReferencia,res.deporte.tamanoSimulacion,res.deporte.variabilidad,medallas),noticia:null,historiaFinal:null});}registrarResultadosCarrera();resolverRecompensasPrueba();}`);}
// Neutral / exigir: banned dates do not use attempts; equal isn't enough; same gold + medal succeeds.
{
 const e=cargarSave(neutralSave,152),r=e.ejecutar;instalarControl(r);
 r(`assert(RTGLegadoAnfitrion.decidir('exigir'));var obj=RTGLegadoAnfitrion.estado().objetivo,ref=obj.referencia;assert.equal(obj.intentos.length,0);var raw=JSON.stringify(estadoCarrera);estadoCarrera=RTGGuardado.importar(raw);assert.equal(JSON.stringify(RTGLegadoAnfitrion.estado().objetivo),JSON.stringify(obj));var malo=JSON.parse(raw);malo.legadoAnfitrion.objetivo.referencia.oros++;assert.throws(()=>RTGGuardado.importar(JSON.stringify(malo)));guardarCambiosPlantillaC214({careerSanctions:[...estadoCarrera.careerSanctions,{type:'country_ban_editions',countryId:'FRA',startEdition:estadoCarrera.juegosDisputados+1,remainingEditions:1,source:'prueba'}]});simularEdicionPruebaCarrera();assert.equal(RTGLegadoAnfitrion.estado().objetivo.intentos.length,0);guardarCambiosPlantillaC214({careerSanctions:[...estadoCarrera.careerSanctions,{type:'country_sport_event_ban',countryId:'FRA',sportId:'atletismo',year:obtenerSedeSiguienteCarrera().anio,source:'prueba'}]});simularEdicionPruebaCarrera();assert.equal(RTGLegadoAnfitrion.estado().objetivo.intentos.length,0);jugarControlado(false);assert.equal(RTGLegadoAnfitrion.estado().objetivo.intentos.length,1);assert.equal(RTGLegadoAnfitrion.estado().objetivo.intentos[0].resultado,null);jugarControlado(true,ref);assert.equal(RTGLegadoAnfitrion.estado().objetivo.estado,'activo');assert.equal(RTGLegadoAnfitrion.estado().objetivo.intentos.length,2);assert(!RTGLegadoAnfitrion.estado().objetivo.intentos[1].exito);jugarControlado(true,{oros:ref.oros,platas:ref.platas,bronces:ref.bronces+1});assert.equal(RTGLegadoAnfitrion.estado().objetivo.estado,'completado');assert.equal(RTGLegadoAnfitrion.estructural('FRA','atletismo'),1);assert(estadoCarrera.historialEdiciones.at(-1).periodico.noticias.some(n=>n.tipo==='legado_anfitrion_objetivo'));var x=RTGLegadoAnfitrion.estado().objetivo.intentos.length;simularEdicionPruebaCarrera();assert.equal(RTGLegadoAnfitrion.estado().objetivo.intentos.length,x);assert.equal(RTGLegadoAnfitrion.estructural('FRA','atletismo'),1);estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert.equal(RTGLegadoAnfitrion.estado().objetivo.estado,'completado');`);
 console.log('Neutral / exigir: exportación/importación, ambas sanciones, no jugar consume, empate no basta, igual oro + medalla cumple: OK');
}
// Neutral failure with all four real attempts, and alternative success by more gold even with fewer medals.
{
 const e=cargarSave(neutralSave,153),r=e.ejecutar;instalarControl(r);
 r(`assert(RTGLegadoAnfitrion.decidir('exigir'));for(let i=0;i<4;i++)jugarControlado(false);assert.equal(RTGLegadoAnfitrion.estado().objetivo.estado,'fallido');assert.equal(RTGLegadoAnfitrion.estado().objetivo.intentos.length,4);assert.equal(RTGLegadoAnfitrion.estructural('FRA','atletismo'),-1);assert.equal(RTGGuardado.importar(JSON.stringify(estadoCarrera)).legadoAnfitrion.objetivo.estado,'fallido');`);
 const e2=cargarSave(neutralSave,154),q=e2.ejecutar;instalarControl(q);q(`assert(RTGLegadoAnfitrion.decidir('exigir'));var ref=RTGLegadoAnfitrion.estado().objetivo.referencia;jugarControlado(true,{oros:ref.oros+1,platas:0,bronces:0});assert.equal(RTGLegadoAnfitrion.estado().objetivo.estado,'completado');assert.equal(RTGLegadoAnfitrion.estructural('FRA','atletismo'),1);`);
 console.log('Neutral / exigir: cuatro oportunidades fallidas, penalización estructural una vez; más oro prevalece sobre total: OK');
}
// Host substitutes the country carrying a legacy state; do not delete the latter.
{
 const e=cargarSave(buenoSave,155),r=e.ejecutar;
 r(`RTGLegadoAnfitrion.resolverPrueba();assert.equal(obtenerSedeSiguienteCarrera().anio,1928);var ps=[...new Set([...estadoCarrera.paisesDesbloqueados,'NED','CAN'])];var base=obtenerPlantillaCarrera().filter(k=>k!=='NED');if(!base.includes('FRA'))base[0]='FRA';while(base.length<10)base.push(ps.find(k=>!base.includes(k)&&k!=='NED'));guardarCambiosPlantillaC214({paisesDesbloqueados:ps,plantillaActiva:base,fasePlantillaC214:'activa'});resolverRecompensasPrueba();RTGRetrocesoCarrera.preparar();deportesPartida=seleccionarDeportesCarrera();var idx=obtenerPlantillaCarrera().indexOf('FRA'),primero=true,rng=()=>{if(primero){primero=false;return (idx+.1)/10;}return Math.random();};var p=RTGLegadoAnfitrion.prepararEdicion(deportesPartida,rng);assert.equal(p.reemplazado,'FRA');assert(!p.plantilla.includes('FRA'));assert.equal(RTGLegadoAnfitrion.estructural('FRA','atletismo'),1);assert.equal(RTGLegadoAnfitrion.estado().temporales.length,2);simularEdicionPruebaCarrera();assert(estadoCarrera.plantillaActiva.includes('FRA'));assert.equal(RTGLegadoAnfitrion.estructural('FRA','atletismo'),1);assert.equal(RTGLegadoAnfitrion.estado().temporales.find(t=>t.deporte==='atletismo').valores.length,5);assert.equal(RTGLegadoAnfitrion.estado().temporales.find(t=>t.deporte===null).valores.length,1);assert(RTGRetrocesoCarrera.retroceder());assert.equal(RTGLegadoAnfitrion.estado().temporales.find(t=>t.deporte==='atletismo').valores.length,6);assert.equal(RTGLegadoAnfitrion.estado().temporales.find(t=>t.deporte===null).valores.length,2);`);
 console.log('Sustitución del país con modificadores + retroceso: conserva estado y consume solo la oportunidad elegible: OK');
}

// C2.1.39: secrets remain hidden, consequences revealed only after committing.
for (const opcion of ['exigir','cerrar']) {
 const e=cargarSave(neutralSave,2139),r=e.ejecutar;
 const texto=e.ids.get('textoLegadoAnfitrionC2138'),acciones=e.ids.get('accionesLegadoAnfitrionC2138');
 r('assert(RTGLegadoAnfitrion.mostrarFinalPendiente())');
 assert(!/oportunidades|desarrollo|retroceso|[+−]1/i.test(texto.textContent));
 assert.deepEqual(acciones.children.map(x=>x.textContent),['Exigir resultados','Cerrar el ciclo']);
 acciones.children[opcion==='exigir'?0:1].click();
 assert.match(e.ids.get('detalleLegadoC2141').textContent,opcion==='exigir'?/cuatro oportunidades.*desarrollo \+1.*desarrollo −1/:/−1 durante dos oportunidades/);
 r(`assert.equal(RTGLegadoAnfitrion.estado().evento.decision,'${opcion}');assert.equal(RTGLegadoAnfitrion.estado().evento.consecuenciaVista,false);`);
 const rec=cargarSave(r('JSON.stringify(estadoCarrera)'),2140),q=rec.ejecutar;
 q('assert(RTGLegadoAnfitrion.mostrarFinalPendiente())');
 assert.equal(rec.ids.get('textoLegadoAnfitrionC2138').textContent,texto.textContent);assert.equal(rec.ids.get('detalleLegadoC2141').textContent,e.ids.get('detalleLegadoC2141').textContent);
 rec.ids.get('accionesLegadoAnfitrionC2138').children[0].click();
 q('assert.equal(RTGLegadoAnfitrion.estado().evento.consecuenciaVista,true);assert(!RTGLegadoAnfitrion.mostrarFinalPendiente());');
 console.log('C2.1.39 · '+opcion+': elección ciega, consecuencia persistente, recarga y cierre: OK');
}
{
 const e=cargarEspecial(2139),r=e.ejecutar;
 r('RTGLegadoAnfitrion.mostrarIntro(()=>{})');
 assert(!/tres primer|top.?3|posici[oó]n/i.test(e.ids.get('textoLegadoAnfitrionC2138').textContent));
 r(`assert.equal(RTGLegadoAnfitrion.clasificarLegado(0,{oros:5,platas:0,bronces:0},'tenismesa'),'bueno');assert.equal(RTGLegadoAnfitrion.clasificarLegado(0,{oros:4,platas:1,bronces:0},'tenismesa'),'neutral');assert.equal(RTGLegadoAnfitrion.clasificarLegado(2,{oros:5,platas:0,bronces:0},'tenismesa'),'muy_bueno');`);
 // Synthetic neutral index models a possible future recalibration, not the current motor.
 r(`Object.assign(host,{oros:dep.tamanoSimulacion,platas:0,bronces:0,fortuna:{...host.fortuna,indice:0,...clasificarFortuna(0)},noticia:null,historiaFinal:null});RTGLegadoAnfitrion.guardarResultados(resultadosJuegos);registrarResultadosCarrera();var l=RTGLegadoAnfitrion.estado();assert.equal(l.evento.resultado,'bueno');assert.equal(l.evento.decision,null);assert.equal(l.objetivo,null);assert.equal(JSON.stringify(l.temporales[0].valores),'[2,2,2,1,1,1]');assert.equal(RTGGuardado.importar(JSON.stringify(estadoCarrera)).legadoAnfitrion.evento.resultado,'bueno');`);
 console.log('C2.1.39 · Top-3 oculto, pleno neutral hipotético se premia, resultado positivo importable: OK');
}
{
 const e=entorno(2139),r=e.ejecutar;
 const informe=r(`(()=>{let s=2139;const anterior=Math.random;Math.random=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296};try{const d=DEPORTES.find(x=>x.codigo==='tenismesa'),n=PAISES.find(x=>x.codigo==='CHN').notas[d.codigo],efectiva=RTGAnfitrion.mejorar(n,d.codigo);let plenos=0,neutros=0,casos=0,minimo=Infinity;for(let i=0;i<200000;i++){const m=simularDeporte(efectiva,d.tamanoSimulacion,d.variabilidad);if(m.oros===d.tamanoSimulacion){plenos++;if(calcularFortunaResultado(n,d.tamanoSimulacion,d.variabilidad,m).clase==='fortuna-neutral')neutros++;}}for(const deporte of DEPORTES.filter(d=>d.activo))for(let nota=0;nota<=10;nota++){const f=calcularFortunaResultado(nota,deporte.tamanoSimulacion,deporte.variabilidad,{oros:deporte.tamanoSimulacion,platas:0,bronces:0});casos++;minimo=Math.min(minimo,f.indice);assert(f.indice>=.75);}return {plenos,neutros,casos,minimo,indice:calcularFortunaResultado(n,d.tamanoSimulacion,d.variabilidad,{oros:d.tamanoSimulacion,platas:0,bronces:0}).indice};}finally{Math.random=anterior;}})()`);
 assert.equal(informe.plenos,5842);assert.equal(informe.neutros,0);assert.equal(informe.casos,253);
 console.log('C2.1.39 · Simulación China/tenis de mesa y barrido de plenos:',JSON.stringify(informe));
}
