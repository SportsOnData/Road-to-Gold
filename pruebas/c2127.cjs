/* C2.1.27: objetivo, ofertas, persistencia, panel y países pendientes. */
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
  return {ejecutar,storage,fallos,ids,ruleta(){for(let j=0;j<10;j++){for(const [id,f] of [...intervalos])if(intervalos.has(id))f();}}};
}




function nuevo(e){e.ejecutar(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('ESP');estadoCarrera.tutorialInicialVisto=true;guardarCarrera(estadoCarrera);iniciarModoCarrera();`);}
// Llegar a nivel 7 con el panel y sin registrar ediciones artificiales.
{
 const e=entorno(127),r=e.ejecutar; nuevo(e);
 e.ids.get('accionPruebasC2127').value='nivel';e.ids.get('cantidadPruebasC2127').value='7';e.ids.get('ejecutarPruebasC2127').click();
 assert.equal(r('estadoCarrera.nivel'),7);assert.equal(r('estadoCarrera.juegosDisputados'),0);assert.equal(r('RTGProgresionCarrera.siguiente()'),7);assert.equal(r('estadoCarrera.objetivoNivel7'),null);
 assert.equal(e.ids.get('tituloProgresionC2117').textContent,'Una delegación polivalente');e.ids.get('continuarProgresionC2117').click();
 assert.equal(r('estadoCarrera.objetivoNivel7.estado'),'activo');assert.equal(r('estadoCarrera.objetivoNivel7.inicio'),0);assert.equal(r('estadoCarrera.paisesDesbloqueados.length'),12);
 assert.equal(r('estadoCarrera.deportesDesbloqueados.length'),8);assert.equal(r('estadoCarrera.recompensasPendientes.length'),0);
 r('estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert.equal(estadoCarrera.objetivoNivel7.estado,"activo");');
 console.log('Panel: nivel 7, activación y guardado correctos.');
 // Draft manual: toda la plantilla permanece en orden alfabético, con los ya sorteados sombreados.
 r('iniciarPartidaCarrera();comenzarDraft()');e.ruleta();
 assert.equal(e.ids.get('listaPendientesDraftC2127').children.length,10);
 r(`var lista=()=>document.getElementById('listaPendientesDraftC2127').children;var sombreados=()=>lista().filter(x=>x.classList.contains('pais-ya-sorteado-c2127'));assert(!document.getElementById('pendientesDraftC2127').classList.contains('oculto'));assert.equal(JSON.stringify(lista().map(x=>x.children[1].textContent)),JSON.stringify(obtenerPaisesDisponiblesPartida().sort((a,b)=>a.nombre.localeCompare(b.nombre,'es')).map(p=>p.nombre)));assert.equal(sombreados().length,1);assert.equal(sombreados()[0].children[1].textContent,paisActual.nombre);var descartado=paisActual.nombre;usarReroll();`);e.ruleta();
 assert.equal(e.ids.get('listaPendientesDraftC2127').children.length,10);r(`assert.equal(sombreados().length,2);assert(sombreados().some(x=>x.children[1].textContent===descartado));var d=obtenerDeportesLibresDraft()[0];colocarPais(d,Array.from(tableroDeportes.children).find(t=>t.dataset.codigo===d.codigo));`);e.ruleta();r(`assert.equal(lista().length,10);assert.equal(sombreados().length,3);`);
 r('modoJuegoActual=MODO_PARTIDA_RAPIDA;actualizarPendientesDraftC2127();assert(document.getElementById("pendientesDraftC2127").classList.contains("oculto"));');
 console.log('Lista del draft: sorteo, reroll y aislamiento de modo correctos.');
}
// Forzar resultados deportivos válidos para recorrer exactamente éxito, fracaso y límite temporal, usando registro real.
for(const exito of [true,false]){
 const e=entorno(exito?777:778),r=e.ejecutar;nuevo(e);
 r(`for(let i=0;i<3;i++)simularEdicionPruebaCarrera();resolverRecompensasPrueba();estadoCarrera.nivel=6;estadoCarrera.experiencia=2299;RTGProgresionCarrera.sincronizar(estadoCarrera);resolverRecompensasPrueba();simularEdicionPruebaCarrera(false);assert.equal(estadoCarrera.nivel,7);assert.equal(estadoCarrera.objetivoNivel7,null);resolverRecompensasPrueba();var inicioObjetivo=estadoCarrera.juegosDisputados;assert.equal(estadoCarrera.objetivoNivel7.inicio,inicioObjetivo);`);
 for(let intento=1;intento<= (exito?2:3);intento++){
  const medallistas=exito&&intento===2?6:5;
  r(`modoJuegoActual=MODO_CARRERA;deportesPartida=seleccionarDeportesCarrera();paisesPendientes=mezclar(obtenerPaisesDisponiblesPartida());asignaciones=deportesPartida.map((deporte,i)=>({deporte,pais:paisesPendientes[i],color:obtenerColor(obtenerNotaPais(paisesPendientes[i],deporte.codigo),deporte.codigo)}));rerollUsadoEnEdicion=false;resultadosJuegos=calcularResultadosEdicion();resultadosJuegos.forEach((v,i)=>{v.oros=i<${medallistas}?1:0;v.platas=0;v.bronces=0;});registrarResultadosCarrera();registrarResultadosCarrera();assert.equal(estadoCarrera.objetivoNivel7.intentos.length,${intento});assert.equal(estadoCarrera.objetivoNivel7.intentos.at(-1).cantidad,${medallistas});estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));`);
 }
 if(exito){
  r(`assert.equal(estadoCarrera.objetivoNivel7.estado,'premio');var totalAntesPremio=estadoCarrera.paisesDesbloqueados.length;var oferta=JSON.stringify(estadoCarrera.objetivoNivel7.oferta);assert.equal(estadoCarrera.objetivoNivel7.oferta.length,3);assert.equal(new Set(estadoCarrera.objetivoNivel7.oferta).size,3);assert(!estadoCarrera.objetivoNivel7.oferta.some(k=>estadoCarrera.paisesDesbloqueados.includes(k)));assert(estadoCarrera.objetivoNivel7.oferta.every(k=>RTGFuerzaPais.calcularCareerStrength(PAISES.find(p=>p.codigo===k)).careerStrength<=7));estadoCarrera=cargarCarrera();assert.equal(JSON.stringify(estadoCarrera.objetivoNivel7.oferta),oferta);RTGCelebracionesCarrera.resolverPrueba();mostrarSiguienteRecompensaPendiente();`);
  assert.equal(e.ids.get('opcionesProgresionC2117').children.length,3);e.ids.get('opcionesProgresionC2117').children[1].click();
  r(`assert.equal(estadoCarrera.objetivoNivel7.estado,'completado');assert.equal(estadoCarrera.paisesDesbloqueados.length,totalAntesPremio+1);assert.equal(estadoCarrera.plantillaActiva.length,10);assert(!RTGObjetivosCarrera.resolver(estadoCarrera.objetivoNivel7.elegido));estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert.equal(estadoCarrera.objetivoNivel7.estado,'completado');`);
 }else r(`assert.equal(estadoCarrera.objetivoNivel7.estado,'fallido');assert.equal(estadoCarrera.objetivoNivel7.oferta.length,0);simularEdicionPruebaCarrera();assert.equal(estadoCarrera.objetivoNivel7.intentos.length,3);assert.equal(estadoCarrera.objetivoNivel7.estado,'fallido');`);
 console.log(exito?'Éxito en segunda oportunidad: oferta persistente, recompensa única y plantilla intacta.':'Fracaso tras tres intentos: no se repite ni se penaliza.');
}
// Algoritmo A/B/C exacto con muchos sorteos y los 16 contextos posibles.
{
 const e=entorno(999),r=e.ejecutar;nuevo(e);r(`estadoCarrera.nivel=7;RTGProgresionCarrera.sincronizar(estadoCarrera);resolverRecompensasPrueba();var baseDeportes=estadoCarrera.deportesDesbloqueados.slice(0,7);for(const d of DEPORTES.filter(d=>!baseDeportes.includes(d.codigo))){var c={...estadoCarrera,deportesDesbloqueados:[...baseDeportes,d.codigo]};var pool=RTGProgresionCarrera.candidatos(c,{careerMax:7});var top=pool.slice(0,4).map(x=>x.codigo);var resto=pool.filter(x=>!top.includes(x.codigo));var max=k=>Math.max(...c.deportesDesbloqueados.map(s=>PAISES.find(p=>p.codigo===k).notas[s]));var mejor=Math.max(...resto.map(x=>max(x.codigo)));for(let i=0;i<100;i++){var [a,b,z]=RTGObjetivosCarrera.generarOferta(c);assert(top.includes(a));assert(!top.includes(b));assert.equal(max(b),mejor);assert(new Set([a,b,z]).size===3);assert(pool.filter(x=>x.codigo!==a&&x.codigo!==b).sort((x,y)=>y.global.careerStrength-x.global.careerStrength||x.codigo.localeCompare(y.codigo)).slice(0,3).some(x=>x.codigo===z));}}`);console.log('1.600 ofertas: categorías A/B/C y corte 7 verificados.');
}
// Regresión natural, con importación al terminar cada edición.
for(const p of ['ESP','FRA','JPN']){const r=entorno(123).ejecutar;r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('${p}');for(let i=0;i<35;i++){simularEdicionPruebaCarrera();estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert.equal(estadoCarrera.juegosDisputados,i+1);}assert.equal(estadoCarrera.nivel,7);assert(['completado','fallido','activo'].includes(estadoCarrera.objetivoNivel7.estado));`);console.log('35 ediciones con guardado/importación: '+p);}
