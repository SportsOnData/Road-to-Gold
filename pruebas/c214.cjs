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
for(const potencia of ['ESP','FRA','JPN']) {
  const e=entorno();const run=e.ejecutar;const ui=id=>e.ids.get(id);const visible=id=>!ui(id).classList.contains('oculto');
  run(`estadoCarrera=crearEstadoInicialCarrera();assert(elegirPackInicialC201('${potencia}'));modoJuegoActual=MODO_CARRERA;`);
  run(`assert.equal(estadoCarrera.paisesDesbloqueados.length,10);assert.equal(obtenerPlantillaCarrera().length,10);assert(!confirmarPlantillaCarreraC214(obtenerPlantillaCarrera()));`);
  run('simularEdicionPruebaCarrera()');
  run(`assert.equal(estadoCarrera.juegosDisputados,1);assert.equal(estadoCarrera.paisesDesbloqueados.length,10);assert.equal(estadoCarrera.fasePlantillaC214,'atenas');assert.equal(estadoCarrera.historialEdiciones[0].sede.anio,1896);`);
  run('estadoCarrera.tutorialInicialVisto=true;guardarCarrera(estadoCarrera);iniciarModoCarrera()');assert(visible('pantallaCarrera'));assert(!visible('botonPlantillaC201'));
  if(run('estadoCarrera.nivel')===1)ui('botonSubirNivelCarrera').click();
  run("RTGProgresionCarrera.cerrarNombre('');actualizarHubCarrera()");
  const antes=e.storage.get(clave);e.fallos.write=clave;ui('botonSubirNivelCarrera').click();assert.equal(e.storage.get(clave),antes);assert.equal(run('estadoCarrera.nivel'),2);e.fallos.write=null;
  ui('botonSubirNivelCarrera').click();assert.equal(run('estadoCarrera.nivel'),3);assert(visible('modalProgresionC2117'));ui('continuarProgresionC2117').click();assert(visible('pantallaDesbloqueoPlantillaC214'));
  run(`assert.equal(estadoCarrera.paisesDesbloqueados.length,11);assert.equal(estadoCarrera.incorporacionesParisC214.length,0);assert.equal(estadoCarrera.fasePlantillaC214,'confirmacion');`);
  const revelado=e.storage.get(clave);run('iniciarModoCarrera()');assert.equal(e.storage.get(clave),revelado);assert(visible('ayudaPlantillaC214'));
  ui('elegirPlantillaParisC214').click();assert(visible('pantallaPlantillaC201'));assert.equal(ui('activosPlantillaC201').children.length,10);assert.equal(ui('reservasPlantillaC201').children.length,11);
  ui('vaciarPlantillaC215').click();assert.equal(run('seleccionPlantillaC201.length'),0);assert(ui('guardarPlantillaC201').disabled);assert(ui('vaciarPlantillaC215').disabled);assert.equal(ui('contadorPlantillaC201').textContent,'0 / 10 plazas');assert.equal(e.storage.get(clave),revelado);assert.equal(ui('activosPlantillaC201').children.length,10);for(let i=0;i<10;i++)ui('reservasPlantillaC201').children[i].click();assert(!ui('guardarPlantillaC201').disabled);assert(!ui('vaciarPlantillaC215').disabled);
  ui('activosPlantillaC201').children[0].click();assert(ui('guardarPlantillaC201').disabled);assert.equal(ui('activosPlantillaC201').children.length,10);assert.equal(run('seleccionPlantillaC201.length'),9);
  ui('cancelarPlantillaC201').click();assert(visible('pantallaDesbloqueoPlantillaC214'));assert.equal(e.storage.get(clave),revelado);
  ui('elegirPlantillaParisC214').click();assert.equal(run('seleccionPlantillaC201.length'),10);
  ui('activosPlantillaC201').children[0].click();ui('reservasPlantillaC201').children[10].click();assert(!ui('guardarPlantillaC201').disabled);
  run(`assert.equal(seleccionPlantillaC201.length,10);assert(!seleccionPlantillaC201.includes('${potencia}'));assert(seleccionPlantillaC201.includes(estadoCarrera.progresionC2117.resueltas[3]));assert(!validarPlantillaCarrera(Array(10).fill('FIJ')));assert(!validarPlantillaCarrera(seleccionPlantillaC201.slice(1)));const bloqueado=PAISES.find(p=>estaActivo(p)&&!estadoCarrera.paisesDesbloqueados.includes(p.codigo));assert(!alternarPaisPlantillaC214(bloqueado.codigo));`);
  ui('guardarPlantillaC201').click();assert(visible('pantallaCarrera'));assert(visible('botonPlantillaC201'));
  const plantilla=run('JSON.stringify(estadoCarrera.plantillaActiva)');run('estadoCarrera=cargarCarrera()');assert.equal(run('JSON.stringify(estadoCarrera.plantillaActiva)'),plantilla);
  run(`assert.equal(estadoCarrera.fasePlantillaC214,'activa');modoJuegoActual=MODO_CARRERA;assert.equal(obtenerPaisesDisponiblesPartida().length,10);assert(obtenerPaisesDisponiblesPartida().every(p=>estadoCarrera.plantillaActiva.includes(p.codigo)));`);
  for(let i=0;i<24;i++)run('simularEdicionPruebaCarrera()');
  run(`assert.equal(estadoCarrera.juegosDisputados,25);assert.equal(estadoCarrera.nivel,6);assert.equal(estadoCarrera.paisesDesbloqueados.length,12);assert.equal(estadoCarrera.deportesDesbloqueados.length,8);assert.equal(estadoCarrera.historialEdiciones[1].sede.anio,1900);assert(estadoCarrera.historialEdiciones.slice(1).every(e=>e.plantillaActiva.length===10&&e.resultados.every(r=>e.plantillaActiva.includes(r.paisCodigo))));assert(estadoCarrera.historialEdiciones.every(e=>e.periodico?.noticias.length));`);assert.equal(run('JSON.stringify(estadoCarrera.plantillaActiva)'),plantilla);
  const nuevo=JSON.parse(e.storage.get(clave));const antiguo={...nuevo,paisesDesbloqueados:JSON.parse(run('JSON.stringify(PAISES.filter(estaActivo).map(p=>p.codigo))')),plantillaActiva:[]};delete antiguo.fasePlantillaC214;delete antiguo.incorporacionesParisC214;delete antiguo.progresionC2117;e.storage.set(clave,JSON.stringify(antiguo));run('estadoCarrera=cargarCarrera()');assert.equal(run('estadoCarrera.paisesDesbloqueados.length'),antiguo.paisesDesbloqueados.length);assert.equal(run('estadoCarrera.plantillaActiva.length'),10);assert.equal(run('estadoCarrera.fasePlantillaC214'),'activa');assert.equal(run('JSON.stringify(estadoCarrera.historialEdiciones)'),JSON.stringify(antiguo.historialEdiciones));
  run('modoJuegoActual=MODO_PARTIDA_RAPIDA;assert.equal(obtenerPaisesDisponiblesPartida().length,PAISES.filter(estaActivo).length);');
  run(`configuracionDesafioEnCurso=crearConfiguracionPartidaDesafio(obtenerDesafioDelDia('2026-12-05'));modoJuegoActual=MODO_DESAFIO_DIARIO;deportesPartida=obtenerDeportesConfiguradosDesafio();assert.equal(JSON.stringify(obtenerPaisesDisponiblesPartida().map(p=>p.codigo)),JSON.stringify(obtenerPaisesConfiguradosDesafio().map(p=>p.codigo)));assert(obtenerPaisesDisponiblesPartida().length>=deportesPartida.length);`);
  console.log(`${potencia}: Atenas → nivel 3 → confirmación, clics, cuota, recarga, 25 ediciones, plantilla persistente, migración, modo rápido y desafío OK`);
}
