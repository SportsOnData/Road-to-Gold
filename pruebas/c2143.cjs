/* C2.1.43 · Periódico, estrenos, narrativa independiente y persistencia. */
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
    vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
  }
  ejecutar(require("./inicio-historico.cjs"));
  return {ejecutar,storage,fallos,ids,ruleta(pasos=10){for(let j=0;j<pasos;j++){for(const [id,f] of [...intervalos])if(intervalos.has(id))f();}}};
}





function nuevo(seed=38){const e=entorno(seed),r=e.ejecutar;r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('FRA');estadoCarrera.tutorialInicialVisto=true;modoJuegoActual=MODO_CARRERA;guardarCarrera(estadoCarrera);var db=JSON.stringify(PAISES);`);return e;}
function paris(e){const r=e.ejecutar;r(`assert(!RTGLegadoAnfitrion.oportunidad());simularEdicionPruebaCarrera();assert.equal(estadoCarrera.juegosDisputados,1);assert.equal(RTGLegadoAnfitrion.estado().oportunidades.length,0);assert.equal(RTGAnfitrion.oportunidad().codigo,'FRA');`);}





{
 const e=nuevo(2143),r=e.ejecutar;
 r(`var N=RTGNoticias;assert.equal(N.catalogo.length,47);for(const id of ['enamoramiento','ruptura','insomnio','amuleto','prestado','abuela','horarios','viral_positivo','viral_negativo'])assert.equal(N.catalogo.find(h=>h.id===id).peso,20);assert.deepEqual(JSON.stringify(N.catalogo.filter(h=>h.peso===5).map(h=>h.id)),JSON.stringify(['dron','espionaje']));for(const id of ['mala_preparacion','rivalidad_interna','transicion_generacional','egos'])assert(N.catalogo.some(h=>h.id===id));var h=[1,2,3,4].map(i=>({periodico:{historias:[{previa:{id:'p'+i},final:{id:'f'+i}}]}}));var recent=N.recientes(h);assert(!recent.has('p1')&&recent.has('p2')&&recent.has('f4'));var lista=N.ponderar([{id:'p2',peso:100},{id:'p1',peso:100}],recent);assert.equal(lista[0].peso,35);assert.equal(lista[1].peso,100);assert(N.publicarPrevia(40,()=>.359));assert(!N.publicarPrevia(40,()=>.361));assert(N.publicarPrevia(40,()=>.39,false));var f=PAISES.find(p=>p.codigo==='FRA'),d=DEPORTES.find(d=>d.codigo==='ciclismo'),ctx={pais:f,deporte:d,nota:5,notaEfectiva:4,numeroPruebas:18,anioCarrera:1900,resultado:{oros:0,platas:0,bronces:0,fortuna:{indice:-3}}};assert.equal(N.seleccionarFinal(ctx,null,new Set(),()=>.95),null);ctx.resultado.fortuna.indice=-5;assert(N.seleccionarFinal(ctx,null,new Set(),()=>.95));var azar=Math.random;Math.random=()=>{throw Error('RNG deportivo usado por narrativa')};N.publicarPrevia(40);N.seleccionarPrevia(ctx);N.seleccionarFinal(ctx);Math.random=azar;`);
 console.log('Catálogo, pesos, ventana 3 ediciones, reducción relativa, protección de extremos y RNG independiente: OK');
}
{
 const e=nuevo(2143),r=e.ejecutar;
 r(`var f=PAISES.find(p=>p.codigo==='FRA'),d=DEPORTES.find(d=>d.codigo==='ciclismo');var res={pais:f,deporte:d,color:'verde',oros:2,platas:1,bronces:1,fortuna:{indice:0}};var anterior={paises:{},deportes:{},globales:{},historial:[],coleccion:[f]};var ed={edicion:1,anio:1896,ciudad:'Atenas',oros:2,platas:1,bronces:1,total:4};var p=RTGPeriodico.generar(ed,[res],anterior,[],[{id:'ceremonia_inauguracion'}]);assert.equal(p.noticias.length,1);assert.equal(p.noticias[0].titular,'El olimpismo vuelve a la vida');assert(p.noticias[0].texto.includes('quince siglos'));assert(!p.noticias[0].texto.includes('primera medalla del país'));for(const i of [4,5,8,15,20,28.6]){res.fortuna.indice=i;res.noticia={id:'entrenador',texto:'Una preparación nueva.',titulo:'Un nuevo entrenador'};var p=RTGPeriodico.generar({...ed,edicion:2,anio:1900,ciudad:'París'},[res],anterior,[],[]);var n=p.noticias.find(n=>n.enfoque==='extraordinaria');assert(n&&n.plantilla==='extraordinaria:'+(i>=20?20:i>=15?15:i>=8?8:i>=5?5:4));assert(n.texto.includes('2 oros'));}res.fortuna.indice=0;res.noticia=null;var p=RTGPeriodico.generar({...ed,edicion:2,anio:1900,ciudad:'París'},[res],anterior,[],[]);assert.equal(p.noticias.filter(n=>n.tipo==='estreno_deporte').length,1);assert(p.noticias.find(n=>n.tipo==='estreno_deporte').texto.includes('Francia'));anterior.historial=[{resultados:[{deporteCodigo:d.codigo,sancionado:true}]}];assert(RTGPeriodico.generar({...ed,edicion:3},[res],anterior,[],[]).noticias.some(n=>n.tipo==='estreno_deporte'));anterior.historial=[{resultados:[{deporteCodigo:d.codigo}]}];assert(!RTGPeriodico.generar({...ed,edicion:3},[res],anterior,[],[]).noticias.some(n=>n.tipo==='estreno_deporte'));anterior.historial=[];anterior.deportes[d.codigo]={apariciones:3};assert(!RTGPeriodico.generar({...ed,edicion:3},[res],anterior,[],[]).noticias.some(n=>n.tipo==='estreno_deporte'));`);
 console.log('Portada inaugural mínima, seis umbrales editoriales, estreno válido, veto y compatibilidad antigua: OK');
}
{
 const e=nuevo(43),r=e.ejecutar;
 r(`for(let i=0;i<15;i++)simularEdicionPruebaCarrera();assert.equal(estadoCarrera.juegosDisputados,15);var hist=estadoCarrera.historialEdiciones;assert(hist.every(e=>e.periodico?.noticias.length&&!e.periodicoError));assert.equal(hist[0].periodico.noticias[0].enfoque,'inaugural');assert(hist[2].periodico.noticias.some(n=>n.tipo==='sanluis_final'));var vistos=new Set();for(const e of hist){for(const n of e.periodico.noticias.filter(n=>n.tipo==='estreno_deporte'))assert(!vistos.has(n.deporteCodigo));for(const a of e.resultados.filter(x=>!x.sancionado&&!x.retirado))vistos.add(a.deporteCodigo);for(const n of e.periodico.noticias)assert(!/undefined|\{[a-zA-Z]+\}/.test(n.texto+n.titular));}var copia=JSON.stringify(hist.map(e=>e.periodico));estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert.equal(JSON.stringify(estadoCarrera.historialEdiciones.map(e=>e.periodico)),copia);assert(RTGRetrocesoCarrera.retroceder());assert.equal(estadoCarrera.juegosDisputados,14);assert(estadoCarrera.historialEdiciones.every(e=>e.periodico));simularEdicionPruebaCarrera();assert.equal(estadoCarrera.juegosDisputados,15);`);
 console.log('15 ediciones reales: periódico, San Luis, estrenos únicos, importación exacta y retroceso: OK');
}

// C2.1.49: probar el evento de clic que usa el jugador, no solo el piloto.
// Se controla únicamente la publicación narrativa para cubrir ambas rutas.
for (const previa of [false,true]) {
 const e=nuevo(2149),r=e.ejecutar;
 r(`RTGRetrocesoCarrera.preparar();iniciarPartida();
 asignaciones=RTGLegadoAnfitrion.asignarAutomatico(RTGLegadoAnfitrion.orden().slice(0,deportesPartida.length),deportesPartida);
 terminarPartida();
 ${previa?'RTGNoticias.publicarPrevia=()=>true; calcularRelevanciaPrevia=()=>100;':'RTGNoticias.publicarPrevia=()=>false;'}`);
 assert(!e.ids.get('pantallaFinal').classList.contains('oculto'));
 e.ids.get('botonComenzarJuegos').click();
 if(previa){assert(!e.ids.get('pantallaPreviaOlimpica').classList.contains('oculto'));e.ids.get('botonContinuarPrevia').click();}
 assert(!e.ids.get('pantallaSedeCarrera').classList.contains('oculto'));
 r('assert.equal(resultadosJuegos.length,deportesPartida.length)');
 e.ids.get('botonEntrarCeremoniaCarrera').click();
 e.ids.get('botonSaltarCeremonia').click();
 r('assert.equal(estadoCarrera.juegosDisputados,1);assert.equal(cargarCarrera().juegosDisputados,1);assert.equal(estadoCarrera.historialEdiciones[0].periodico.noticias[0].enfoque,"inaugural")');
 console.log('Clic Comenzar Juegos '+(previa?'con previa':'sin previa')+' → ceremonia → resultado y guardado: OK');
}
{
 const e=entorno(2150),r=e.ejecutar;
 r(`iniciarPartidaRapida();asignaciones=deportesPartida.map((deporte,i)=>({deporte,pais:paisesPendientes[i],color:obtenerColor(obtenerNotaPais(paisesPendientes[i],deporte.codigo),deporte.codigo)}));terminarPartida();RTGNoticias.publicarPrevia=()=>false;`);
 e.ids.get('botonComenzarJuegos').click();
 r('assert.equal(resultadosJuegos.length,deportesPartida.length)');
 e.ids.get('botonSaltarCeremonia').click();
 assert(!e.ids.get('pantallaResultados').classList.contains('oculto'));
 console.log('Clic Comenzar Juegos en partida rápida → resultados: OK');
}
