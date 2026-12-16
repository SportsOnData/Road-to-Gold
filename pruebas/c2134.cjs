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





const e=entorno(34),r=e.ejecutar,ui=id=>e.ids.get(id);
r(`for(const [d,esperado] of [['tenis',[2,2,4,4,7,7,7,9,9,10,10]],['atletismo',[1,3,3,5,5,7,7,8,9,10,10]],['natacion',[1,4,4,4,6,6,8,8,9,10,10]]])for(let n=0;n<=10;n++)assert.equal(RTGAnfitrion.mejorar(n,d),esperado[n]);
 estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('FRA');estadoCarrera.tutorialInicialVisto=true;guardarCarrera(estadoCarrera);var db=JSON.stringify(PAISES);simularEdicionPruebaCarrera();assert.equal(obtenerSedeSiguienteCarrera().anio,1900);assert.equal(RTGAnfitrion.oportunidad().codigo,'FRA');assert(!estadoCarrera.anfitrionPreviaVista);mostrarPantalla(pantallaCarrera);`);
assert(!ui('modalAnfitrionC2134').classList.contains('oculto'));ui('continuarAnfitrionC2134').click();r(`assert(estadoCarrera.anfitrionPreviaVista);assert(!estadoCarrera.anfitrionDraftVisto);estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert(estadoCarrera.anfitrionPreviaVista);modoJuegoActual=MODO_CARRERA;var f=PAISES.find(p=>p.codigo==='FRA'),d=DEPORTES.find(d=>d.codigo==='atletismo');var base=obtenerNotaPais(f,d.codigo),bonus=RTGAnfitrion.mejorar(base,d.codigo);assert.equal(RTGAnfitrion.nota(f,d.codigo),bonus);assert.equal(RTGAnfitrion.color(f,d.codigo),obtenerColor(bonus,d.codigo));assert(RTGAnfitrion.tutorialDraft(f));`);
assert(!ui('modalAnfitrionC2134').classList.contains('oculto'));ui('continuarAnfitrionC2134').click();
r(`assert(estadoCarrera.anfitrionDraftVisto);assert(!RTGAnfitrion.tutorialDraft(f));asignaciones=[{pais:f,deporte:d,color:obtenerColor(base,d.codigo)}];var fila=prepararPreviaOlimpica(asignaciones)[0];assert.equal(fila.nota,bonus);assert.equal(fila.notaBase,base);assert.equal(fila.color,obtenerColor(bonus,d.codigo));var res=calcularResultadosEdicion([fila])[0];assert(res.anfitrion);assert.equal(res.notaAnfitrion,bonus);assert.equal(res.fortuna.indice,calcularFortunaResultado(bonus,d.tamanoSimulacion,d.variabilidad,res).indice);assert.equal(JSON.stringify(PAISES),db);modoJuegoActual=MODO_PARTIDA_RAPIDA;assert.equal(RTGAnfitrion.nota(f,d.codigo),base);assert(!prepararPreviaOlimpica(asignaciones)[0].anfitrion);modoJuegoActual=MODO_CARRERA;
 var ant={paises:{},deportes:{},globales:{},historial:[]},ed={edicion:2,anio:1900,ciudad:'París',oros:0,platas:0,bronces:0,total:0};var fracaso={...res,oros:0,platas:0,bronces:0,fortuna:{indice:-3},noticia:null,historiaFinal:null};var papel=RTGPeriodico.generar(ed,[fracaso],ant,[],[]);assert(papel.noticias.some(n=>n.fuentes.includes('anfitrión')&&n.hechos.anfitrion.indice===-3&&n.enfoque==='anfitrion'));var exito={...fracaso,oros:5,fortuna:{indice:3}};papel=RTGPeriodico.generar({...ed,oros:5,total:5},[exito],ant,[],[]);assert(papel.noticias.some(n=>n.fuentes.includes('anfitrión')&&n.hechos.anfitrion.indice===3));var normal={...fracaso,fortuna:{indice:0},color:'naranja'};assert(!RTGPeriodico.generar(ed,[normal],{...ant,deportes:{[d.codigo]:{apariciones:1}}},[],[]).noticias.some(n=>n.paisCodigo==='FRA'));assert.equal(JSON.stringify(PAISES),db);`);
console.log('33 niveles de color, tutoriales separados, importación, motor, fortuna, periódico y aislamiento de Partida rápida: OK');
// Actual draft uses the normal shuffle. Controlled ordering only in this test.
r(`iniciarPartidaCarrera();paisesPendientes=obtenerPaisesDisponiblesPartida();paisesPendientes.sort((a,b)=>(b.codigo==='FRA')-(a.codigo==='FRA'));comenzarDraft();`);e.ruleta();r(`assert.equal(paisActual.codigo,'FRA');assert(cartaPais.classList.contains('anfitrion-c2134'));var dep=deportesPartida[0],tarjeta=tableroDeportes.children[0];colocarPais(dep,tarjeta);assert.equal(asignaciones[0].color,RTGAnfitrion.color(f,dep.codigo));`);e.ruleta();r(`assert(!cartaPais.classList.contains('anfitrion-c2134'));`);
console.log('Draft manual: color de asignación bonificado, marco retirado en el siguiente país.');
const e2=entorno(36),r2=e2.ejecutar;r2(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('FRA');estadoCarrera.tutorialInicialVisto=true;guardarCarrera(estadoCarrera);assert(irAnfitrionPruebaC2134());assert.equal(estadoCarrera.juegosDisputados,1);assert.equal(obtenerSedeSiguienteCarrera().anio,1900);assert.equal(RTGAnfitrion.oportunidad().codigo,'FRA');`);console.log('Panel de pruebas: Atenas simulada, París lista y anfitrión disponible.');
const archivo=process.argv[2];if(archivo){const guardado=JSON.parse(fs.readFileSync(archivo,'utf8'));const e3=entorno(37),r3=e3.ejecutar;r3(`var original=${JSON.stringify(guardado)};estadoCarrera=RTGGuardado.importar(JSON.stringify(original));assert.equal(estadoCarrera.juegosDisputados,24);assert.equal(JSON.stringify(estadoCarrera.historialEdiciones),JSON.stringify(original.historialEdiciones));assert(!estadoCarrera.anfitrionDraftVisto);assert(!estadoCarrera.anfitrionPreviaVista);`);console.log('Importación de THE BIG MARISCALES: historial intacto, tutoriales pendientes.');}

// C2.1.35: presentación del anfitrión y desafíos monocromáticos.
r(`modoJuegoActual=MODO_CARRERA;
var pruebaOrden=[{deporte:{codigo:'atletismo'},pais:f},{deporte:{codigo:'tenis'},pais:f,anfitrion:true},{deporte:{codigo:'natacion'},pais:f},{deporte:{codigo:'gimnasia',grupo:'fijo_alternativo'},pais:f}];
for(let i=0;i<100;i++){var orden=ordenarResultadosCeremonia(pruebaOrden);assert.equal(orden[0],pruebaOrden[1]);assert.equal(new Set(orden).size,4);assert.equal(pruebaOrden[0].deporte.codigo,'atletismo');}
var sinHost=pruebaOrden.filter(x=>!x.anfitrion);assert.equal(ordenarResultadosCeremonia(sinHost).length,3);
modoJuegoActual=MODO_PARTIDA_RAPIDA;assert(Array.from({length:100},()=>ordenarResultadosCeremonia(pruebaOrden)[0]).some(x=>!x.anfitrion));
assert.equal(DESAFIOS_DIARIOS.length,11);
for(const desafio of DESAFIOS_DIARIOS.slice(7)){
 assert.equal(desafio.paises.length,10);assert.equal(new Set(desafio.paises).size,10);assert.equal(desafio.deportes.length,7);assert.equal(new Set(desafio.deportes).size,7);
 assert(desafio.paises.every(c=>PAISES.some(p=>p.codigo===c&&estaActivo(p))));assert(desafio.deportes.every(c=>DEPORTES.some(d=>d.codigo===c&&estaActivo(d))));
 configuracionDesafioEnCurso=crearConfiguracionPartidaDesafio(desafio);assert(!configuracionDesafioEnCurso.permiteReroll);
 for(let n=0;n<=7;n++){const resultados=Array.from({length:7},(_,i)=>({color:i<n?desafio.colorObjetivo:'azul',oros:i,platas:0,bronces:0}));const ev=evaluarResultadoDesafio(resultados);assert.equal(ev.desafioId,desafio.id);assert.equal(ev.nivel,n===7?'oro':n===6?'plata':n===5?'bronce':'sin_medalla');assert.equal(ev.asignacionesColorObjetivo,n);assert.equal(ev.claveDesempate[0],n);}
}
assert.equal(obtenerIndiceDesafioParaFecha('2026-12-08'),(convertirClaveFechaADias('2026-12-08')-convertirClaveFechaADias(FECHA_INICIO_CICLO_DESAFIOS))%7);
assert.equal(obtenerDesafioDelDia('2026-12-09').id,'tocando_fondo');assert.equal(obtenerDesafioDelDia('2026-12-12').id,'luz_verde');assert.equal(obtenerIndiceDesafioParaFecha('2026-12-20'),7);
configuracionDesafioEnCurso=null;var hoy=obtenerClaveFechaLocal();var gd=crearGuardadoDesafiosVacio();gd.dias[hoy]=crearEstadoDiaDesafio(hoy,DESAFIOS_DIARIOS[0]);gd.dias[hoy].intentosUtilizados=2;guardarEstadoDesafios(gd);var actual=obtenerEstadoDesafioActual({cerrarAbandonado:false});assert.equal(actual.desafio.id,'europeos');assert.equal(actual.estadoDia.intentosUtilizados,2);`);
assert(html.includes('notaPreviaAnfitrionC2135'));assert(!fs.readFileSync(path.join(raiz,'js/anfitrion-carrera.js'),'utf8').includes("info.className='transicion-anfitrion-c2134'"));
console.log('C2.1.35: orden de ceremonia, cuatro desafíos, umbrales, calendario y conservación de intentos: OK');
