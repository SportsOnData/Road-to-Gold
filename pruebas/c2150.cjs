/* C2.1.47 · Periódico, celebraciones persistentes y desbloqueo por colección. */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert/strict');
const raiz = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
function entorno(semilla = 214, reglas = null) {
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
  const ctx=vm.createContext({console:{...console,error(){},warn(){}},structuredClone,document,window:{addEventListener(){},alert(){},confirm(){return true;}},navigator:{},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(fallos.write===k)throw Error('QuotaExceededError');storage.set(k,v)},removeItem:k=>storage.delete(k)},setTimeout(){},clearTimeout(){},setInterval(f){const id=siguienteIntervalo++;intervalos.set(id,f);return id;},clearInterval(id){intervalos.delete(id);},requestAnimationFrame(){},assert});
  const ejecutar=s=>vm.runInContext(s,ctx);
  ejecutar(`let semillaPrueba=${semilla}>>>0;Math.random=()=>{semillaPrueba=(Math.imul(1664525,semillaPrueba)+1013904223)>>>0;return semillaPrueba/4294967296};`);
  // Carga del mismo conjunto de scripts, incluido principal.js para probar eventos reales.
  for(const [,f] of html.matchAll(/<script\s+src="([^"]+)"/g)) {
    if(!f.startsWith('datos/')&&!f.startsWith('js/'))continue;
    let fuente=fs.readFileSync(path.join(raiz,f),'utf8');
    if(reglas&&f==='js/inicio-carrera.js')fuente=fuente.replace('REGLAS_PAISES = Object.freeze({})','REGLAS_PAISES = Object.freeze('+JSON.stringify(reglas)+')');
    vm.runInContext(fuente,ctx,{filename:f});
  }
  return {ejecutar,storage,fallos,ids,ruleta(pasos=10){for(let j=0;j<pasos;j++){for(const [id,f] of [...intervalos])if(intervalos.has(id))f();}}};
}







const e=entorno(2150),r=e.ejecutar;
if(!process.argv[2])throw Error('Indica la ruta de un guardado de 18 ediciones con la crisis de Jamaica descrita en C2.1.50.');
const raw=fs.readFileSync(process.argv[2],'utf8');
r(`estadoCarrera=RTGGuardado.importar(${JSON.stringify(raw)});assert.equal(estadoCarrera.juegosDisputados,18);assert.equal(RTGDesarrolloCarrera.activa().pais,'JAM');assert.equal(RTGDesarrolloCarrera.fecha(RTGDesarrolloCarrera.activa()),'Barcelona 1992');iniciarModoCarrera();assert(RTGDesarrolloCarrera.mostrarResolucion());`);
assert(e.ids.get('textoLegadoAnfitrionC2138').textContent.includes('Múnich 1972'));
assert(e.ids.get('detalleLegadoC2141').textContent.includes('11 oros o 20 medallas'));
assert(e.ids.get('detalleLegadoC2141').textContent.includes('4 ediciones restantes'));
const boton=e.ids.get('accionesLegadoAnfitrionC2138').children[0];
e.fallos.write=r('CLAVE_CARRERA');boton.click();assert.notEqual(r('RTGDesarrolloCarrera.activa().introVista'),true);e.fallos.write=null;boton.click();
r(`assert.equal(RTGDesarrolloCarrera.activa().introVista,true);estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert(!RTGDesarrolloCarrera.mostrarResolucion());assert(descripcionRecordLogroC2142(LOGROS.find(l=>l.id==='record_deportivo_10')).includes('<summary>Ver récord</summary>'));`);
// Reproduce expiration using the actual saved historical sanction metadata.
r(`var prev=[{type:'country_ban_editions',countryId:'KEN',remainingEditions:1,startEdition:4,source:'san_luis_1904'}];var c=structuredClone(estadoCarrera);c.celebracionesC2147=[];RTGCelebracionesCarrera.registrar(c,new Set(c.logrosConseguidos),c.premioMedalleroC2140b?.estado,7,prev);RTGCelebracionesCarrera.validar(c);estadoCarrera=c;mostrarPantalla(pantallaResultados);assert(!RTGCelebracionesCarrera.mostrar());mostrarPantalla(pantallaCarrera);assert(RTGCelebracionesCarrera.mostrar());`);
assert(e.ids.get('textoCelebracionC2147').textContent.includes('Kenia'));assert(e.ids.get('textoCelebracionC2147').textContent.includes('San Luis 1904'));
e.ids.get('continuarCelebracionC2147').click();r('assert(!RTGCelebracionesCarrera.pendientes().length)');
console.log('Guardado real: crisis Jamaica, fecha, persistencia, récord desplegable y aviso de sanción en hub: OK');
