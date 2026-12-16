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

for(const potencia of ['ESP','FRA','JPN']){
 const e=entorno(),r=e.ejecutar,ui=id=>e.ids.get(id),visible=id=>!ui(id).classList.contains('oculto');
 r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialC201('${potencia}');estadoCarrera.tutorialInicialVisto=true;guardarCarrera(estadoCarrera);simularEdicionPruebaCarrera();`);
 r(`assert.equal(estadoCarrera.juegosDisputados,1);assert.equal(estadoCarrera.paisesDesbloqueados.length,10);assert.equal(estadoCarrera.fasePlantillaC214,'atenas');`);
 // Reproduce a saved game stuck in the removed Paris screen.
 r(`estadoCarrera.fasePlantillaC214='sorteo';guardarCarrera(estadoCarrera);iniciarModoCarrera();assert.equal(estadoCarrera.fasePlantillaC214,'atenas');assert.equal(estadoCarrera.paisesDesbloqueados.length,10);`);
 assert(visible('pantallaCarrera'));assert(!visible('botonPlantillaC201'));
 r(`resolverRecompensasPrueba();iniciarPartidaCarrera();`);
 assert(visible('pantallaDeportes'));
 r(`estadoCarrera=cargarCarrera();estadoCarrera.nivel=3;aplicarRecompensaNivelCarrera(3);RTGProgresionCarrera.cerrarNombre('');guardarCarrera(estadoCarrera);mostrarSiguienteRecompensaPendiente();assert.equal(estadoCarrera.paisesDesbloqueados.length,11);`);
 assert(visible('modalProgresionC2117'));
 r(`estadoCarrera=cargarCarrera();mostrarSiguienteRecompensaPendiente();assert.equal(estadoCarrera.paisesDesbloqueados.length,11);`);
 ui('continuarProgresionC2117').click();assert(visible('pantallaDesbloqueoPlantillaC214'));ui('elegirPlantillaParisC214').click();ui('guardarPlantillaC201').click();assert(visible('pantallaCarrera'));
 r(`assert.equal(estadoCarrera.fasePlantillaC214,'activa');assert.equal(estadoCarrera.paisesDesbloqueados.length,11);assert(!RTGProgresionCarrera.resolver(3,''));`);
 for(let i=0;i<24;i++)r('simularEdicionPruebaCarrera()');
 r(`assert.equal(estadoCarrera.juegosDisputados,25);assert.equal(estadoCarrera.nivel,6);assert.equal(estadoCarrera.paisesDesbloqueados.length,12);assert.equal(estadoCarrera.deportesDesbloqueados.length,8);assert(estadoCarrera.rerollDesbloqueado);estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert.equal(estadoCarrera.paisesDesbloqueados.length,12);assert.equal(estadoCarrera.fasePlantillaC214,'activa');`);
 console.log(potencia+': recuperación de sorteo obsoleto, navegación, nivel 3, recarga, 25 ediciones e importación OK');
}
for(const potencia of ['ESP','FRA','JPN']){
 const r=entorno(222).ejecutar;
 r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialC201('${potencia}');for(let i=0;i<25;i++){simularEdicionPruebaCarrera();assert.equal(estadoCarrera.paisesDesbloqueados.length,10+Number(!!estadoCarrera.progresionC2117.resueltas[3])+Number(!!estadoCarrera.progresionC2117.resueltas[5]));assert.equal(estadoCarrera.fasePlantillaC214,estadoCarrera.nivel>=3?'activa':'atenas');estadoCarrera=cargarCarrera();}assert.equal(estadoCarrera.juegosDisputados,25);assert.equal(estadoCarrera.nivel,6);`);
 console.log(potencia+': 25 ediciones con progresión natural y recarga tras cada edición OK');
}
