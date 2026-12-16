/* C2.1.23: visor EXP y consultas de recompensa (DOM simulado). */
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


const e=entorno(223),r=e.ejecutar,ui=id=>e.ids.get(id);
r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialC201('ESP');estadoCarrera.experiencia=125;actualizarHubCarrera()`);
assert.equal(ui('progresoExperienciaCarrera').value,125);
assert.equal(ui('progresoExperienciaCarrera').max,500);
assert.equal(ui('expRestanteC2123').textContent,'375 EXP para el nivel 2');
assert.match(ui('siguienteRecompensaC2123').textContent,/Identidad.*logros/);
r(`estadoCarrera.nivel=4;aplicarRecompensaNivelCarrera(4);RTGProgresionCarrera.cerrarNombre('Prueba');const o=RTGProgresionCarrera.preparar(3);assert(RTGProgresionCarrera.resolver(3,o[0]));assert(confirmarPlantillaCarreraC214(obtenerPlantillaCarrera()));mostrarSiguienteRecompensaPendiente()`);
function consultar(cantidad,titulo){
 const d=ui('consultaRecompensaC2123'), t=ui('tituloConsultaC2123');
 assert(!d.classList.contains('oculto')); assert(!d.open);
 assert.equal(ui('contenidoConsultaC2123').children.length,cantidad);
 assert.match(t.textContent,titulo);
 const anterior=r('JSON.stringify(estadoCarrera)');
 const opciones=ui('opcionesProgresionC2117').children.slice();
 d.open=true;d.ontoggle();assert.match(t.textContent,/^Cerrar/);
 d.open=false;d.ontoggle();assert.match(t.textContent,/^Ver/);
 assert.equal(r('JSON.stringify(estadoCarrera)'),anterior);
 assert.deepEqual(ui('opcionesProgresionC2117').children,opciones);
}
consultar(11,/colección/);ui('opcionesProgresionC2117').children[0].click();
assert.equal(r('estadoCarrera.deportesDesbloqueados.length'),8);
r(`estadoCarrera.nivel=5;aplicarRecompensaNivelCarrera(5);mostrarSiguienteRecompensaPendiente()`);
consultar(8,/deportes desbloqueados/);ui('opcionesProgresionC2117').children[0].click();
assert.equal(r('estadoCarrera.paisesDesbloqueados.length'),12);
r(`estadoCarrera.nivel=6;aplicarRecompensaNivelCarrera(6);mostrarSiguienteRecompensaPendiente()`);
assert(ui('consultaRecompensaC2123').classList.contains('oculto'));
assert.match(ui('textoProgresionC2117').textContent,/Tendrás uno por cada edición/);
ui('continuarProgresionC2117').click();
assert.equal(ui('progresoExperienciaCarrera').value,1);assert.equal(ui('progresoExperienciaCarrera').max,1);
assert.match(ui('siguienteRecompensaC2123').textContent,/último nivel disponible/);
console.log('OK: visor EXP, siguiente recompensa, consulta sin alterar ofertas ni estado, recompensa de deporte/país y nivel máximo');
