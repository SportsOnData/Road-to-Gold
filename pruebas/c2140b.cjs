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


// Escándalo real por el camino automático; elegir semilla hasta obtener la rama.
let partida;
for(let seed=1;seed<=50;seed++){
  const e=nuevo(seed),r=e.ejecutar;
  r(`simularEdicionPruebaCarrera();simularEdicionPruebaCarrera();simularEdicionPruebaCarrera();`);
  if(r(`RTGSanLuis.evento().sancion==='atletismo'`)){partida=e;break;}
}
assert(partida,'No se encontró el escándalo');
{
 const e=partida,r=e.ejecutar;
 r(`assert.equal(estadoCarrera.juegosDisputados,3);assert.equal(RTGSanLuis.evento().alcanceSancion,'delegacion');assert(RTGSanLuis.banGlobal('atletismo'));assert(RTGSanLuis.bloqueado('FRA','atletismo'));assert(RTGSanLuis.bloqueado('BIH','atletismo'));assert(!RTGSanLuis.bloqueado('FRA','natacion'));assert(estadoCarrera.historialEdiciones[2].periodico.noticias.some(n=>n.tipo==='sanluis_final'&&n.texto.includes('Toda nuestra delegación')));var londres=JSON.stringify(estadoCarrera);estadoCarrera=RTGGuardado.importar(londres);assert.equal(seleccionarDeportesCarrera().length,6);`);
 // El formato previo, sin alcance, conserva el veto individual.
 r(`var anterior=JSON.parse(londres);delete anterior.eventoSanLuis1904.alcanceSancion;anterior.careerSanctions[0].type='country_sport_event_ban';estadoCarrera=RTGGuardado.importar(JSON.stringify(anterior));assert(!RTGSanLuis.banGlobal('atletismo'));assert.equal(seleccionarDeportesCarrera().length,7);assert(RTGSanLuis.banDeporte(anterior.eventoSanLuis1904.pais,'atletismo'));estadoCarrera=RTGGuardado.importar(londres);`);
 // Preparación persistida y tarjeta visible, bloqueada incluso tras cambiar de país.
 r(`resolverRecompensasPrueba();RTGSanLuis.marcarFinal();iniciarPartidaCarrera();assert.equal(deportesPartida.length,6);assert.equal(programaVisibleDraftC2140b().length,7);renderizarDeportes();assert.equal(tableroDeportes.children.length,7);var tarjeta=tableroDeportes.children.find(t=>t.dataset.codigo==='atletismo');assert(tarjeta.disabled);assert(tarjeta.classList.contains('exclusion-global-c2140b'));actualizarRestriccionesDraft();assert(tarjeta.disabled);assert.equal(RTGLegadoAnfitrion.plan().programa.length,6);estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));simularEdicionPruebaCarrera();assert.equal(estadoCarrera.historialEdiciones.at(-1).resultados.length,6);assert(!estadoCarrera.historialEdiciones.at(-1).resultados.some(a=>a.deporteCodigo==='atletismo'));assert.equal(estadoCarrera.careerSanctions.length,0);simularEdicionPruebaCarrera();assert.equal(estadoCarrera.historialEdiciones.at(-1).resultados.length,7);assert(estadoCarrera.historialEdiciones.at(-1).resultados.some(a=>a.deporteCodigo==='atletismo'));`);
 console.log('San Luis / Londres: sanción global, migración individual, seis plazas, tarjeta negra, importación y expiración OK');
}
// Logros y recompensa retroactiva: historial real de una edición registrada, con resultado controlado.
{
 const e=nuevo(111),r=e.ejecutar;
 r(`simularEdicionPruebaCarrera();var ed=estadoCarrera.historialEdiciones[0];var fila=ed.resultados.find(x=>x.paisCodigo==='BIH');if(!fila){fila=ed.resultados.find(x=>x.paisCodigo!=='FRA');fila.paisCodigo='BIH';fila.paisNombre=PAISES.find(p=>p.codigo==='BIH').nombre;}fila.oros=1;fila.platas=0;fila.bronces=0;for(const k of ['oros','platas','bronces'])ed[k]=estadoCarrera.medalleroTotal[k]=ed.resultados.reduce((a,x)=>a+x[k],0);ed.total=ed.oros+ed.platas+ed.bronces;estadoCarrera.logrosDesbloqueados=true;estadoCarrera.logrosConseguidos=estadoCarrera.logrosConseguidos.filter(k=>![LOGRO_SIN_ORO_C2140B,LOGRO_SIN_MEDALLA_C2140B].includes(k));delete estadoCarrera.premioMedalleroC2140b;var raw=JSON.stringify(estadoCarrera);estadoCarrera=RTGGuardado.importar(raw);assert(estadoCarrera.logrosConseguidos.includes(LOGRO_SIN_ORO_C2140B));assert(estadoCarrera.logrosConseguidos.includes(LOGRO_SIN_MEDALLA_C2140B));var premio=estadoCarrera.premioMedalleroC2140b.pais;assert(PAISES.some(p=>p.codigo===premio&&p.sin_oro_olimpico===true&&RTGInicioCarrera.desbloqueoPorLogro(p,LOGRO_SIN_MEDALLA_C2140B)));assert(!JSON.parse(raw).paisesDesbloqueados.includes(premio));assert(estadoCarrera.paisesDesbloqueados.includes(premio));assert(!estadoCarrera.plantillaActiva.includes(premio));var c0=estadoCarrera.paisesDesbloqueados.length;estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert.equal(estadoCarrera.paisesDesbloqueados.length,c0);assert.equal(estadoCarrera.logrosConseguidos.filter(x=>x===LOGRO_SIN_MEDALLA_C2140B).length,1);var vacio=JSON.parse(raw);vacio.paisesDesbloqueados.push(...PAISES.filter(p=>RTGInicioCarrera.desbloqueoPorLogro(p,LOGRO_SIN_MEDALLA_C2140B)&&p.sin_oro_olimpico===true&&!vacio.paisesDesbloqueados.includes(p.codigo)).map(p=>p.codigo));estadoCarrera=RTGGuardado.importar(JSON.stringify(vacio));assert.equal(estadoCarrera.premioMedalleroC2140b.estado,'pendiente');assert.equal(estadoCarrera.premioMedalleroC2140b.pais,null);assert(cumpleLogroHistoricoC2140b(LOGRO_SIN_ORO_C2140B,{paisCodigo:'SMR',oros:1,platas:0,bronces:0}));assert(!cumpleLogroHistoricoC2140b(LOGRO_SIN_MEDALLA_C2140B,{paisCodigo:'SMR',oros:1,platas:0,bronces:0}));assert(!cumpleLogroHistoricoC2140b(LOGRO_SIN_MEDALLA_C2140B,{paisCodigo:'BIH',oros:1,platas:0,bronces:0,sancionado:true}));`);
 console.log('Logros históricos: doble logro, premio único, importación retroactiva, plantilla intacta y lista vacía OK');
}
// La recompensa también se aplica al registrar una edición real, de forma transaccional.
{
  let e;
  for(let seed=500;seed<520;seed++){
    const candidato=nuevo(seed),r=candidato.ejecutar;
    r(`estadoCarrera.logrosDesbloqueados=true;guardarCarrera(estadoCarrera);RTGRetrocesoCarrera.preparar();deportesPartida=seleccionarDeportesCarrera();RTGLegadoAnfitrion.prepararEdicion(deportesPartida);paisesPendientes=RTGLegadoAnfitrion.orden();asignaciones=RTGLegadoAnfitrion.asignarAutomatico(paisesPendientes.slice(0,deportesPartida.length),deportesPartida);`);
    if(r(`asignaciones.some(a=>a.pais.codigo==='BIH')`)){e=candidato;break;}
  }
  assert(e,'No se encontró Bosnia en el draft de prueba');
  const r=e.ejecutar;
  r(`resultadosJuegos=calcularResultadosEdicion();var bosnia=resultadosJuegos.find(a=>a.pais.codigo==='BIH');bosnia.oros=1;bosnia.platas=0;bosnia.bronces=0;`);
  const clave=r('CLAVE_CARRERA');e.fallos.write=clave;
  assert.throws(()=>r('registrarResultadosCarrera()'));
  r(`assert.equal(estadoCarrera.juegosDisputados,0);assert(!estadoCarrera.premioMedalleroC2140b);assert(!estadoCarrera.logrosConseguidos.includes(LOGRO_SIN_MEDALLA_C2140B));`);
  e.fallos.write=null;
  r(`registrarResultadosCarrera();assert.equal(estadoCarrera.juegosDisputados,1);var premio=estadoCarrera.premioMedalleroC2140b.pais;assert(PAISES.some(p=>p.codigo===premio&&p.sin_oro_olimpico===true&&RTGInicioCarrera.desbloqueoPorLogro(p,LOGRO_SIN_MEDALLA_C2140B)));assert(estadoCarrera.paisesDesbloqueados.includes(premio));assert(!estadoCarrera.plantillaActiva.includes(premio));assert(estadoCarrera.historialEdiciones[0].logros.includes(LOGRO_SIN_ORO_C2140B));assert(estadoCarrera.historialEdiciones[0].logros.includes(LOGRO_SIN_MEDALLA_C2140B));registrarResultadosCarrera();assert.equal(estadoCarrera.juegosDisputados,1);assert(RTGRetrocesoCarrera.retroceder());assert.equal(estadoCarrera.juegosDisputados,0);assert(!estadoCarrera.premioMedalleroC2140b);assert(!estadoCarrera.logrosConseguidos.includes(LOGRO_SIN_MEDALLA_C2140B));assert(!estadoCarrera.premioMedalleroC2140b);`);
  console.log('Logro en registro real: fallo de almacenamiento, reintento, doble registro y retroceso OK');
}
