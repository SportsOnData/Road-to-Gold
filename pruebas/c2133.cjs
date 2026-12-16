/* C2.1.32: medallero histórico de deporte. */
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




const e=entorno(32), r=e.ejecutar;
const archivo=process.argv[2];
const partida=archivo ? JSON.parse(fs.readFileSync(archivo,'utf8')) : null;
r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('ESP')`);
if(partida) r(`estadoCarrera=${JSON.stringify(partida)}`);
else r(`estadoCarrera.historialEdiciones=[{edicion:1,ciudad:'Atenas',anio:1896,resultados:[{paisCodigo:'ETH',deporteCodigo:'atletismo',oros:2,platas:1,bronces:0}]},{edicion:2,ciudad:'París',anio:1900,resultados:[{paisCodigo:'BIH',deporteCodigo:'atletismo',oros:0,platas:0,bronces:0}]},{edicion:3,resultados:[{paisCodigo:'ESP',deporteCodigo:'atletismo',oros:1,platas:0,bronces:0}]},{edicion:4,resultados:[{paisCodigo:'COL',deporteCodigo:'atletismo',oros:0,platas:1,bronces:0}]}]`);
const antes=r('JSON.stringify(estadoCarrera)');
const filas=JSON.parse(r(`JSON.stringify(obtenerMedalleroHistoricoDeporte('atletismo'))`));
assert(filas.length>3);assert(filas.some(f=>f.total===0&&f.ediciones>0));
if(partida){for(const [codigo,p] of Object.entries(partida.progresoDeportes)){const fs=JSON.parse(r(`JSON.stringify(obtenerMedalleroHistoricoDeporte(${JSON.stringify(codigo)}))`));for(const k of ['oros','platas','bronces'])assert.equal(fs.reduce((a,f)=>a+f[k],0),p[k],codigo+' '+k);assert.equal(fs.reduce((a,f)=>a+f.ediciones,0),p.apariciones,codigo);}}
let htmlDetalle=r(`renderizarDetalleDeporteEstadisticas('atletismo')`);assert.equal((htmlDetalle.match(/scope="row"/g)||[]).length,3);assert.match(htmlDetalle,/Ver medallero completo/);
if(partida){assert.match(htmlDetalle,/San Luis 1904/);assert.match(htmlDetalle,/Montreal 1976/);assert.match(htmlDetalle,/assets\/banderas\/Etiopía.png/);}
r('medalleroDeporteAmpliado=true');htmlDetalle=r(`renderizarDetalleDeporteEstadisticas('atletismo')`);assert.equal((htmlDetalle.match(/scope="row"/g)||[]).length,filas.length);assert.match(htmlDetalle,/Mostrar solo el top 3/);
r(`ordenEstadisticas.medalleroDeporte={clave:'total',direccion:'asc'}`);assert.match(r(`renderizarMedalleroHistoricoDeporte('atletismo')`),/<td>0<\/td><td>0<\/td><td>0<\/td>/);
r('reiniciarMedalleroDeporte()');assert.equal(r('medalleroDeporteAmpliado'),false);assert.match(r(`renderizarDetalleDeporteEstadisticas('baloncesto')`),/Sin participaciones todavía/);assert.equal(r('JSON.stringify(estadoCarrera)'),antes);
console.log('Medallero: totales, participaciones, cero medallas, top 3, expansión, orden, récords, deporte vacío y guardado intacto.');
console.log(filas);
if(partida){
 r('codigoDeporteEstadisticasSeleccionado="";renderizarDeportesEstadisticas()');
 assert.match(r('contenidoEstadisticas.innerHTML'),/data-codigo-deporte-estadisticas="atletismo"/);
 assert.match(r('contenidoEstadisticas.innerHTML'),/Ver medallero →/);
 r(`seleccionarDeporteEstadisticas('atletismo')`);
 assert.match(r('contenidoEstadisticas.innerHTML'),/Medallero histórico/);
 assert.match(r('contenidoEstadisticas.innerHTML'),/Ocultar medallero/);
 r(`seleccionarDeporteEstadisticas('remo')`);
 assert.equal(r('codigoDeporteEstadisticasSeleccionado'),'remo');
 assert.match(r('contenidoEstadisticas.innerHTML'),/Nueva Zelanda/);
 r(`seleccionarDeporteEstadisticas('remo')`);
 assert.equal(r('codigoDeporteEstadisticasSeleccionado'),'');
 assert.equal(r('JSON.stringify(estadoCarrera)'),antes);
 console.log('Acceso desde lista, cambio de deporte, cierre y guardado intacto: OK');
}
