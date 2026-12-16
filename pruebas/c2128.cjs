/* C2.1.28: ruleta de recompensa de nivel 3. */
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




function nuevo(e){e.ejecutar(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('ESP');estadoCarrera.tutorialInicialVisto=true;guardarCarrera(estadoCarrera);iniciarModoCarrera();`);}

for(const potencia of ['ESP','FRA','JPN']){
 const e=entorno(128),r=e.ejecutar,ui=id=>e.ids.get(id),boton=ui('continuarProgresionC2117'),lista=ui('opcionesProgresionC2117');
 r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('${potencia}');estadoCarrera.nivel=3;RTGProgresionCarrera.sincronizar(estadoCarrera);RTGProgresionCarrera.cerrarNombre('');var poolEsperado=RTGProgresionCarrera.candidatos(estadoCarrera,RTGProgresionCarrera.CONFIG.nivel3).slice(0,3).map(p=>p.codigo);guardarCarrera(estadoCarrera);RTGProgresionCarrera.mostrar();assert.equal(JSON.stringify(estadoCarrera.progresionC2117.sorteoNivel3.pool),JSON.stringify(poolEsperado));var ganador=estadoCarrera.progresionC2117.ofertas[3][0];var nombreGanador=PAISES.find(p=>p.codigo===ganador).nombre;`);
 assert.equal(lista.children.length,3);assert.equal(boton.textContent,'Iniciar sorteo');assert(!lista.children.some(t=>t.classList.contains('sorteo-nivel3-ganador')));
 r('estadoCarrera=cargarCarrera();RTGProgresionCarrera.mostrar();assert.equal(estadoCarrera.progresionC2117.ofertas[3][0],ganador);');assert.equal(boton.textContent,'Iniciar sorteo');
 boton.click();assert(boton.disabled);assert.equal(boton.textContent,'Sorteando…');r('assert(estadoCarrera.progresionC2117.sorteoNivel3.iniciado);');
 e.ruleta(24);assert(boton.disabled);e.ruleta(1);assert(!boton.disabled);assert.equal(boton.textContent,'Continuar');assert.equal(lista.children.filter(t=>t.classList.contains('sorteo-nivel3-ganador')).length,1);assert.equal(lista.children.find(t=>t.classList.contains('sorteo-nivel3-ganador')).children[1].textContent,r('nombreGanador'));
 r('estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));RTGProgresionCarrera.mostrar();');assert.equal(boton.textContent,'Continuar');assert.equal(lista.children.find(t=>t.classList.contains('sorteo-nivel3-ganador')).children[1].textContent,r('nombreGanador'));
 boton.click();r('assert.equal(estadoCarrera.progresionC2117.resueltas[3],ganador);assert.equal(estadoCarrera.paisesDesbloqueados.length,11);assert.equal(estadoCarrera.fasePlantillaC214,"confirmacion");assert(!RTGProgresionCarrera.resolver(3,ganador));');
 console.log(potencia+': pool, 2.5 s, recarga, importación y concesión única correctos.');
}
{
 const e=entorno(129),r=e.ejecutar; nuevo(e);r(`estadoCarrera.nivel=3;RTGProgresionCarrera.sincronizar(estadoCarrera);RTGProgresionCarrera.cerrarNombre('');RTGProgresionCarrera.mostrar();var g=estadoCarrera.progresionC2117.ofertas[3][0];`);e.ids.get('continuarProgresionC2117').click();e.ruleta(5);r('estadoCarrera=cargarCarrera();RTGProgresionCarrera.mostrar();');assert.equal(e.ids.get('continuarProgresionC2117').textContent,'Continuar');e.ruleta(30);r('assert.equal(estadoCarrera.progresionC2117.ofertas[3][0],g);');console.log('Recarga en mitad de la ruleta: mismo ganador, sin repetir tirada.');
}
{
 const e=entorno(130),r=e.ejecutar; nuevo(e);r(`estadoCarrera.nivel=3;RTGProgresionCarrera.sincronizar(estadoCarrera);RTGProgresionCarrera.cerrarNombre('');var o=RTGProgresionCarrera.preparar(3);delete estadoCarrera.progresionC2117.sorteoNivel3;guardarCarrera(estadoCarrera);estadoCarrera=cargarCarrera();RTGProgresionCarrera.mostrar();`);assert.equal(e.ids.get('continuarProgresionC2117').textContent,'Continuar');assert.equal(e.ids.get('opcionesProgresionC2117').children.length,1);console.log('Guardado anterior con oferta pendiente: se conserva el resultado.');
}
{
 const e=entorno(131),r=e.ejecutar;nuevo(e);r(`var cfg=RTGProgresionCarrera.CONFIG.nivel3;var pool=RTGProgresionCarrera.candidatos(estadoCarrera,cfg).slice(0,3).map(p=>p.codigo);for(const [v,i] of [[0,0],[.09999,0],[.1,1],[.54999,1],[.55,2],[.99999,2]])assert.equal(RTGProgresionCarrera.automatico(estadoCarrera,cfg,()=>v)[0],pool[i]);`);console.log('Probabilidades 10/45/45 intactas.');
}
