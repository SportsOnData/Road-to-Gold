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
const e=entorno(); const run=e.ejecutar;const ui=id=>e.ids.get(id);const visible=id=>!ui(id).classList.contains('oculto');
run("estadoCarrera=crearEstadoInicialCarrera(); elegirPackInicialC201('ESP'); estadoCarrera.tutorialInicialVisto=true; guardarCarrera(estadoCarrera); iniciarModoCarrera()");
assert(visible('hubNavegacionC217'));assert(!visible('botonPlantillaC201'));assert.equal(ui('hubBanderasC217').children.length,10);assert.equal(ui('hubInicioC217').atributos['aria-current'],'page');
run('simularEdicionPruebaCarrera(); iniciarModoCarrera()');assert(visible('hubNavegacionC217'));run('estadoCarrera.nivel=3;aplicarRecompensaNivelCarrera(3);RTGProgresionCarrera.cerrarNombre("");mostrarSiguienteRecompensaPendiente()');ui('continuarProgresionC2117').click();assert(!visible('hubNavegacionC217'));ui('elegirPlantillaParisC214').click();assert(!visible('hubNavegacionC217'));ui('guardarPlantillaC201').click();assert(visible('hubNavegacionC217'));assert(visible('botonPlantillaC201'));assert.equal(ui('hubBanderasC217').children.length,10);assert(ui('hubTitularC217').textContent.length>0);
assert.equal(ui('botonAbrirLogros').disabled,!run('estadoCarrera.logrosDesbloqueados'));run("estadoCarrera.nivel=Math.max(2,estadoCarrera.nivel);aplicarRecompensaNivelCarrera(2);RTGProgresionCarrera.cerrarNombre('');actualizarHubCarrera()");assert(!ui('botonAbrirLogros').disabled);
for(const [boton,pantalla] of [['botonAbrirPaisesCarrera','pantallaCatalogoPaises'],['botonAbrirDeportesCarrera','pantallaCatalogoDeportes'],['botonPeriodico','pantallaPeriodico'],['botonAbrirEstadisticas','pantallaEstadisticas'],['hubRecordsC217','pantallaEstadisticas'],['botonAbrirLogros','pantallaLogros']]){ui(boton).click();assert(visible(pantalla),boton);assert(visible('hubNavegacionC217'),boton);assert.equal(ui(boton).atributos['aria-current'],'page',boton);}
ui('hubInicioC217').click();ui('hubEditarPlantillaC217').click();assert(!visible('hubNavegacionC217'));ui('vaciarPlantillaC215').click();ui('cancelarPlantillaC201').click();assert.equal(ui('hubBanderasC217').children.length,10);ui('hubMenuMovilC217').click();assert.equal(ui('hubMenuMovilC217').atributos['aria-expanded'],'true');ui('hubLeerPrensaC217').click();assert.equal(ui('hubMenuMovilC217').atributos['aria-expanded'],'false');ui('botonVolverInicioCarrera').click();assert(!visible('hubNavegacionC217'));assert(visible('pantallaInicio'));console.log('OK: navegación, estado activo, desbloqueo, prensa, plantilla, menú móvil y salida (DOM simulado)');

// Botón de pruebas: un nivel por clic, sin saltarse las elecciones pendientes.
const b=entorno();const br=b.ejecutar;const bu=id=>b.ids.get(id);
br("estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialC201('ESP');estadoCarrera.tutorialInicialVisto=true;guardarCarrera(estadoCarrera);iniciarModoCarrera()");
bu('botonSubirNivelCarrera').click();assert.equal(br('estadoCarrera.nivel'),2);bu('botonSubirNivelCarrera').click();assert.equal(br('estadoCarrera.nivel'),2);br("RTGProgresionCarrera.cerrarNombre('')");
bu('botonSubirNivelCarrera').click();assert.equal(br('estadoCarrera.nivel'),3);bu('continuarProgresionC2117').click();bu('elegirPlantillaParisC214').click();bu('guardarPlantillaC201').click();assert.equal(br('estadoCarrera.fasePlantillaC214'),'activa');
for(const n of [4,5,6]){bu('botonSubirNivelCarrera').click();assert.equal(br('estadoCarrera.nivel'),n);if(n===6)bu('continuarProgresionC2117').click();else bu('opcionesProgresionC2117').children[0].click();}
assert(bu('botonSubirNivelCarrera').disabled);bu('botonSubirNivelCarrera').click();assert.equal(br('estadoCarrera.nivel'),6);assert.equal(br('estadoCarrera.juegosDisputados'),0);assert.equal(br('estadoCarrera.paisesDesbloqueados.length'),12);
br(`let vieja=structuredClone(estadoCarrera);vieja.nivel=2;vieja.progresionC2117={resueltas:{2:'pospuesto'},ofertas:{}};vieja.fasePlantillaC214='sorteo';vieja.incorporacionesParisC214=[];assert.equal(completarEstadoCarrera(vieja).fasePlantillaC214,'atenas');vieja.fasePlantillaC214='activa';assert.equal(completarEstadoCarrera(vieja).fasePlantillaC214,'activa');`);
console.log('OK: botón de nivel 1–6, recompensas pendientes, límite y migración de fases antiguas.');
