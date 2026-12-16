/* C2.1.24: nueva colección inicial, catálogo y compatibilidad de guardados (DOM simulado). */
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



const comunes=['ETH','IND','MEX','ROU','AUT','EGY','BUL','BIH','COL'];
const anteriores=['ETH','IND','MEX','ROU','AUT','TPE','BUL','FIJ','CUB'];
for(const potencia of ['ESP','FRA','JPN']){
 const e=entorno(224),r=e.ejecutar;
 r(`assert.equal(PAISES.length,33);assert.equal(new Set(PAISES.map(p=>p.codigo)).size,33);assert(PAISES.every(p=>estaActivo(p)&&Object.keys(p.notas).length===23));estadoCarrera=crearEstadoInicialCarrera();assert(elegirPackInicialC201('${potencia}'));`);
 const nuevo=[potencia,...comunes];
 assert.deepEqual(JSON.parse(r('JSON.stringify(estadoCarrera.paisesDesbloqueados)')),nuevo);
 assert.deepEqual(JSON.parse(r('JSON.stringify(estadoCarrera.plantillaActiva)')),nuevo);
 r(`estadoCarrera=cargarCarrera();assert(validarPlantillaCarrera(obtenerPlantillaCarrera()));`);
 assert.deepEqual(JSON.parse(r('JSON.stringify(estadoCarrera.paisesDesbloqueados)')),nuevo);
 r(`simularEdicionPruebaCarrera();assert.equal(estadoCarrera.juegosDisputados,1);assert.equal(estadoCarrera.paisesDesbloqueados.length,10);`);
 // Reproducir un guardado de C2.1.23, sin sustituir sus países.
 const antiguo=[potencia,...anteriores];
 r(`estadoCarrera=crearEstadoInicialCarrera();estadoCarrera.potenciaInicial='${potencia}';estadoCarrera.paisesDesbloqueados=${JSON.stringify(antiguo)};estadoCarrera.plantillaActiva=${JSON.stringify(antiguo)};estadoCarrera.fasePlantillaC214='atenas';guardarCarrera(estadoCarrera);estadoCarrera=cargarCarrera();assert(validarPlantillaCarrera(obtenerPlantillaCarrera()));`);
 assert.deepEqual(JSON.parse(r('JSON.stringify(estadoCarrera.paisesDesbloqueados)')),antiguo);
 assert.deepEqual(JSON.parse(r('JSON.stringify(estadoCarrera.plantillaActiva)')),antiguo);
 r(`simularEdicionPruebaCarrera();assert.equal(estadoCarrera.juegosDisputados,1);assert.equal(estadoCarrera.paisesDesbloqueados.length,10);`);
 console.log(potencia+': nuevo pack, recarga, Atenas y conservación de guardado antiguo OK');
}
for(const codigo of ['BIH','EGY','COL']){
 const r=entorno().ejecutar;const nombre=r(`PAISES.find(p=>p.codigo==='${codigo}').nombre`);
 assert(fs.existsSync(path.join(raiz,'assets','banderas',nombre+'.png')),'Bandera ausente '+codigo);
}
console.log('OK: 33 países, 23 notas, banderas y tres packs iniciales');
