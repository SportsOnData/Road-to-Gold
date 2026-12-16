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
  const timers=new Map();let tid=0,now=0;
  const schedule=(f,ms,repeat=false)=>{const id=++tid;timers.set(id,{f,ms,at:now+ms,repeat});return id;};
  function avanzar(ms){const end=now+ms;while(true){const next=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;const [id,t]=next;now=t.at;if(t.repeat)t.at+=t.ms;else timers.delete(id);t.f();}now=end;}
  const ctx=vm.createContext({console:{...console,error(){},warn(){}},structuredClone,document,window:{addEventListener(){},alert(){},confirm(){return true;}},navigator:{},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(fallos.write===k)throw Error('QuotaExceededError');storage.set(k,v)},removeItem:k=>storage.delete(k)},setTimeout:(f,ms)=>schedule(f,ms),clearTimeout:id=>timers.delete(id),setInterval:(f,ms)=>schedule(f,ms,true),clearInterval:id=>timers.delete(id),requestAnimationFrame(){},assert});
  const ejecutar=s=>vm.runInContext(s,ctx);
  ejecutar(`let semillaPrueba=${semilla}>>>0;Math.random=()=>{semillaPrueba=(Math.imul(1664525,semillaPrueba)+1013904223)>>>0;return semillaPrueba/4294967296};`);
  // Carga del mismo conjunto de scripts, incluido principal.js para probar eventos reales.
  for(const [,f] of html.matchAll(/<script\s+src="([^"]+)"/g)) {
    if(!f.startsWith('datos/')&&!f.startsWith('js/'))continue;
    vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
  }
  return {ejecutar,storage,fallos,ids,avanzar,timers};
}
const e=entorno(),run=e.ejecutar,ui=id=>e.ids.get(id),visible=id=>!ui(id).classList.contains('oculto');
run("estadoCarrera=crearEstadoInicialCarrera(); elegirPackInicialC201('ESP'); guardarCarrera(estadoCarrera)");
const antes=JSON.stringify([...e.storage]);
ui('botonBatallaRapida').click();assert(visible('pantallaBatalla'));assert(!visible('hubNavegacionC217'));
ui('batallaNombre1').value='Padre';ui('batallaNombre2').value='Hijo';
ui('batallaConfig').eventos.submit[0]({preventDefault(){}});
assert(!visible('batallaConfig'));
function botones(n){return [...(n.eventos.click?.length?[n]:[]),...n.children.flatMap(botones)];}
const contenido=ui('batallaContenido');
function nodos(n){return [n,...n.children.flatMap(nodos)];}
for(let i=0;i<14;i++){assert(!nodos(contenido).some(n=>n.classList.contains('batalla-selector-pais')));assert(!botones(contenido).some(b=>b.classList.contains('tarjeta-deporte')&&!b.disabled));e.avanzar(699);assert(!botones(contenido).some(b=>b.classList.contains('tarjeta-deporte')&&!b.disabled));e.avanzar(1);const d=botones(contenido).find(b=>b.classList.contains('tarjeta-deporte')&&!b.disabled);assert(d);d.click();}
assert.equal(botones(contenido)[0].textContent,'Disputar JJOO');botones(contenido)[0].click();
const previa=botones(contenido).find(b=>b.textContent==='Continuar a los JJOO');if(previa)previa.click();
for(let i=0;i<7;i++){const b=botones(contenido).find(b=>b.textContent==='Siguiente deporte'||b.textContent==='Ver medallero final');assert(b.disabled);e.avanzar(1499);assert(b.disabled);e.avanzar(1);assert(!b.disabled);if(i%2)b.click();else e.avanzar(5500);}
assert(botones(contenido).some(b=>b.textContent==='Nueva batalla'));assert.equal(nodos(contenido).filter(n=>n.classList.contains('indicador-fortuna')).length,14);assert(!nodos(contenido).some(n=>String(n.textContent).includes('criterio olímpico')));assert.equal(JSON.stringify([...e.storage]),antes);ui('batallaSalir').click();assert(visible('pantallaInicio'));
run(`{
 const B=window.RTGBatalla;
 const activos=DEPORTES.filter(estaActivo), max=Math.min(activos.length,Math.floor(PAISES.filter(estaActivo).length/2));
 assert.throws(()=>B.crear('A','B',[]));assert.throws(()=>B.crear('A','B',[activos[0].codigo,activos[0].codigo]));
 if(activos.length>max)assert.throws(()=>B.crear('A','B',activos.map(d=>d.codigo)));
 let previas=0,historias=0;
 for(let t=0;t<500;t++){
  const cantidad=1+t%max, manual=t%2?activos.slice(0,cantidad).map(d=>d.codigo):null;
  const s=B.crear('A','B',manual),n=s.deportes.length;
  assert.equal(n,manual?cantidad:7);assert.equal(new Set(s.deportes).size,n);
  assert.equal(B.turno(s),s.primero);
  if(t%3===0){assert(B.draftAleatorio(s));assert.equal(s.fase,'listo');assert(!B.draftAleatorio(s));}else {
  for(let i=0;i<2*n;i++){const jugador=B.turno(s), anterior=s.seleccion;
  if(B.puedeReroll(s)){const otro=s.jugadores[1-jugador].rerollDisponible;assert(B.usarReroll(s));assert.notEqual(s.seleccion,anterior);assert.equal(B.turno(s),jugador);assert(!s.jugadores[jugador].rerollDisponible);assert.equal(s.jugadores[1-jugador].rerollDisponible,otro);assert(!B.usarReroll(s));}
  const codigo=s.seleccion;assert(codigo);assert.equal(B.sortearPais(s),codigo);const esperado=[s.primero,1-s.primero,1-s.primero,s.primero][i%4];assert.equal(B.turno(s),esperado);const j=s.jugadores[esperado],d=s.deportes.find(d=>!j.asignaciones.some(a=>a.deporte===d));assert(!B.asignar(s,'INVALIDO',d.codigo));assert(B.asignar(s,codigo,d.codigo));assert(!B.asignar(s,codigo,d.codigo));}
  }
  assert.equal(new Set(s.jugadores.flatMap(j=>j.paises)).size,2*n);
  assert(s.jugadores.every(j=>j.paises.every(p=>!s.descartados.includes(p.codigo))));
  assert.equal(s.fase,'listo');assert(B.preparar(s));assert(!B.preparar(s));assert.equal(s.fase,'previa');for(const j of s.jugadores)for(const f of j.preparacion){assert.equal(f.anioCarrera,null);if(f.noticia)previas++;}assert(B.simular(s));for(const j of s.jugadores){for(const a of j.asignaciones){const f=j.preparacion.find(f=>f.deporte===a.deporte);assert.equal(a.medallas.notaEfectiva,f.notaEfectiva);assert(Number.isFinite(a.fortuna.indice));if(a.historiaFinal)historias++;if(f.noticia)assert.equal(a.historiaFinal.id,f.noticia.id);}}assert(!B.simular(s));assert.equal(new Set(s.orden).size,n);
  for(let i=0;i<n;i++)assert(B.revelar(s));assert.equal(s.fase,'final');assert(!B.revelar(s));
  for(const j of s.jugadores)for(const k of ['oros','platas','bronces'])assert.equal(j.total[k],j.asignaciones.reduce((acc,a)=>acc+a.medallas[k],0));
 }
 assert(previas>0);assert(historias>=previas);console.log({previas,historias});
 assert.equal(B.comparar({oros:1,platas:0,bronces:0},{oros:0,platas:99,bronces:99}),1);
 assert.equal(B.comparar({oros:1,platas:1,bronces:1},{oros:1,platas:1,bronces:1}),0);
}`);
assert.equal(JSON.stringify([...e.storage]),antes);
ui('botonBatallaRapida').click();ui('batallaConfig').eventos.submit[0]({preventDefault(){}});
let rer=()=>botones(contenido).find(b=>b.textContent.includes('reroll')||b.textContent.includes('Reroll'));
let auto=()=>botones(contenido).find(b=>b.textContent.includes('Draft aleatorio'));
assert(rer().disabled&&auto().disabled);e.avanzar(700);assert(!rer().disabled&&!auto().disabled);rer().click();assert(rer().disabled&&auto().disabled);e.avanzar(700);assert(rer().disabled&&!auto().disabled);auto().click();assert(botones(contenido).some(b=>b.textContent==='Disputar JJOO'));ui('batallaSalir').click();
ui('botonBatallaRapida').click();ui('batallaConfig').eventos.submit[0]({preventDefault(){}});e.avanzar(200);ui('batallaSalir').click();e.avanzar(1000);assert(visible('pantallaInicio'));
console.log('OK: previas y desenlaces coherentes, indicadores, temporizadores de sorteo y ceremonia, salida durante sorteo, 500 batallas, draft serpiente, países únicos y cantidad variable, asignaciones, medalleros, empate, flujo completo de botones y guardado intacto (DOM simulado).');
