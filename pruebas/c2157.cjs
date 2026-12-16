/* C2.1.57 · Progresión hasta nivel 10. */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert/strict');
const raiz = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
function entorno(semilla = 214, reglas = null) {
  const storage = new Map(), fallos = {write: null}, intervalos=new Map(), tiempos=[];let siguienteIntervalo=1;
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
    prepend(...hijos) {this.children.unshift(...hijos);}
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
  const ctx=vm.createContext({console:{...console,error(){},warn(){}},structuredClone,document,window:{addEventListener(){},alert(){},confirm(){return true;}},navigator:{},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(fallos.write===k)throw Error('QuotaExceededError');storage.set(k,v)},removeItem:k=>storage.delete(k)},setTimeout(f,ms){tiempos.push({f,ms});return tiempos.length;},clearTimeout(){},setInterval(f){const id=siguienteIntervalo++;intervalos.set(id,f);return id;},clearInterval(id){intervalos.delete(id);},requestAnimationFrame(){},assert});
  const ejecutar=s=>vm.runInContext(s,ctx);
  ejecutar(`let semillaPrueba=${semilla}>>>0;Math.random=()=>{semillaPrueba=(Math.imul(1664525,semillaPrueba)+1013904223)>>>0;return semillaPrueba/4294967296};`);
  // Carga del mismo conjunto de scripts, incluido principal.js para probar eventos reales.
  for(const [,f] of html.matchAll(/<script\s+src="([^"]+)"/g)) {
    if(!f.startsWith('datos/')&&!f.startsWith('js/'))continue;
    let fuente=fs.readFileSync(path.join(raiz,f),'utf8');
    if(reglas&&f==='js/inicio-carrera.js')fuente=fuente.replace('REGLAS_PAISES = Object.freeze({})','REGLAS_PAISES = Object.freeze('+JSON.stringify(reglas)+')');
    vm.runInContext(fuente,ctx,{filename:f});
  }
  return {ejecutar,storage,fallos,ids,tiempos,ruleta(pasos=10){for(let j=0;j<pasos;j++){for(const [id,f] of [...intervalos])if(intervalos.has(id))f();}}};
}

const e=entorno(2157),r=e.ejecutar;
r(`estadoCarrera=crearEstadoInicialCarrera();assert(elegirPackInicialC201('BIH'));RTGInicioCarrera.avanzar('paises');RTGInicioCarrera.avanzar('deportes');RTGInicioCarrera.avanzar('completo');estadoCarrera.tutorialInicialVisto=true;modoJuegoActual=MODO_CARRERA;
var c=estadoCarrera;c.nivel=7;c.nombreDelegacion='Prueba';c.progresionC2117.resueltas={2:'nombre',3:'legacy',4:'legacy',5:'legacy',6:'reroll',7:'objetivo'};c.recompensasPendientes=[];c.experiencia=9300;procesarSubidasNivelCarrera();assert.equal(c.nivel,10);assert.equal(c.experiencia,0);assert.deepEqual(Array.from(c.recompensasPendientes),['c2117_nivel8','c2117_nivel9','c2117_nivel10']);RTGGuardado.validar(c);
var o=RTGProgresionCarrera.preparar(8);assert.equal(o.length,2);assert.equal(new Set(o).size,2);assert(o.every(k=>!c.deportesDesbloqueados.includes(k)));assert.equal(JSON.stringify(o),JSON.stringify(RTGProgresionCarrera.preparar(8)));assert(!RTGProgresionCarrera.resolver(9,'XXX'));assert(!RTGProgresionCarrera.resolver(8,'XXX'));assert(RTGProgresionCarrera.resolver(8,o[0]));assert(c.deportesDesbloqueados.includes(o[0]));
var b=RTGProgresionCarrera.preparar(9),g=c.progresionC2117.sorteoNivel9.ganador;assert.equal(b.length,5);assert.equal(new Set(b).size,5);assert(b.every(k=>!c.paisesDesbloqueados.includes(k)));assert(b.includes(g));assert(!RTGProgresionCarrera.resolver(9,g));RTGGuardado.validar(c);var antes=JSON.stringify(c.progresionC2117);estadoCarrera=RTGGuardado.importar(RTGGuardado.textoGuardado());c=estadoCarrera;assert.equal(JSON.stringify(c.progresionC2117),antes);RTGProgresionCarrera.mostrar();`);
e.ids.get('continuarProgresionC2117').click();e.ruleta(10);
r(`assert(c.progresionC2117.sorteoNivel9.iniciado);assert(!c.paisesDesbloqueados.includes(g));var antes=JSON.stringify(c.progresionC2117);estadoCarrera=RTGGuardado.importar(RTGGuardado.textoGuardado());c=estadoCarrera;assert.equal(JSON.stringify(c.progresionC2117),antes);RTGProgresionCarrera.mostrar();`);
e.ids.get('continuarProgresionC2117').click();
r(`assert(c.paisesDesbloqueados.includes(g));assert.equal(RTGProgresionCarrera.siguiente(),10);if(desbloqueoPlantillaPendienteC214())assert(confirmarPlantillaCarreraC214(obtenerPlantillaCarrera(c)));assert(RTGProgresionCarrera.preparar(10)!==null,JSON.stringify({fase:c.fasePlantillaC214,pend:c.recompensasPendientes}));assert(RTGProgresionCarrera.resolver(10));RTGGuardado.validar(c);assert.equal(RTGProgresionCarrera.siguiente(),0);
var agotado=structuredClone(c);agotado.paisesDesbloqueados=PAISES.filter(estaActivo).map(p=>p.codigo);agotado.deportesDesbloqueados=DEPORTES.filter(estaActivo).map(d=>d.codigo);assert.equal(RTGProgresionCarrera.deportesNivel8(agotado).length,0);assert.equal(RTGProgresionCarrera.paisesNivel9(agotado).length,0);agotado.deportesDesbloqueados.pop();agotado.paisesDesbloqueados.pop();assert.equal(RTGProgresionCarrera.deportesNivel8(agotado).length,1);assert.equal(RTGProgresionCarrera.paisesNivel9(agotado).length,1);
var copia=structuredClone(c);copia.nivel=9;assert(!RTGEntrenamiento.estado(copia).prueba);assert(RTGEntrenamiento.bloqueo(copia,g,'atletismo').includes('nivel 10'));`);
console.log('C2.1.57: EXP, secuencia 8/9/10, ofertas, recarga antes y durante sorteo, incorporación única, escasez y acceso: OK');
