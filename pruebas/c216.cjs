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
    click() { if (!this.disabled) for (const f of this.eventos.click || []) f({target:this,preventDefault(){},stopPropagation(){}}); }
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

const {ejecutar:run}=entorno();
run(`
let casos=0;
for(let n=0;n<=12;n++) for(let grandes=0;grandes<=n;grandes++) for(let repeticion=0;repeticion<20;repeticion++) {
 const filas=Array.from({length:n},(_,i)=>({deporte:{codigo:'prueba'+i,grupo:i<grandes?'fijo_alternativo':'otro'}}));
 const orden=ordenarResultadosCeremonia(filas);
 assert.equal(orden.length,n);assert.equal(new Set(orden).size,n);assert(filas.every(f=>orden.includes(f)));casos++;
}
console.log('Permutaciones comprobadas:',casos);
for(const potencia of ['ESP','FRA','JPN']) {
 estadoCarrera=crearEstadoInicialCarrera();assert(elegirPackInicialC201(potencia));modoJuegoActual=MODO_CARRERA;
 for(let i=0;i<100;i++) {
  const deportes=seleccionarDeportesCarrera();const filas=deportes.map(deporte=>({deporte,pais:PAISES[0],color:'verde',fortuna:{clase:''},oros:1,platas:2,bronces:3}));
  resultadosJuegos=filas;iniciarCeremoniaJuegos();assert.equal(resultadosCeremonia.length,filas.length);
  assert(filas.every(f=>resultadosCeremonia.includes(f)));
  for(let j=0;j<filas.length;j++){indiceCeremonia=j;mostrarDeporteCeremonia();assert.equal(progresoCeremonia.textContent,'DEPORTE '+(j+1)+' DE '+filas.length);revelarResultadoCeremonia();}
  assert.equal(medalleroAcumuladoCeremonia.oros,filas.length);assert.equal(medalleroAcumuladoCeremonia.platas,filas.length*2);assert.equal(medalleroAcumuladoCeremonia.bronces,filas.length*3);
 }
}
console.log('300 ceremonias de Carrera: contador y medallero completos');
`);
