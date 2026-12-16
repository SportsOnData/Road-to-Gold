/* C2.1.45 · Escalas, anfitrión, retos monocromáticos y guardados anteriores. */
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





const e=entorno(2145), r=e.ejecutar;
r(`var nombresColores=['rojo','naranja','amarillo','verde','azul'];
for(const d of DEPORTES.filter(estaActivo)){
 const limites=d.codigo==='atletismo'?[1,3,5,7]:d.codigo==='natacion'?[1,4,6,8]:[2,4,7,9];
 assert.equal(JSON.stringify(obtenerLimitesColor(d.codigo)),JSON.stringify(limites));
 for(let n=0;n<=10;n++){
  assert.equal(obtenerColor(n,d.codigo),nombresColores[limites.filter(x=>x<=n).length]);
  const mejora=limites.find(x=>x>n)??Math.min(10,n+1);
  assert.equal(RTGAnfitrion.mejorar(n,d.codigo),mejora);
  assert.equal(obtenerColor(mejora,d.codigo),nombresColores[Math.min(4,limites.filter(x=>x<=n).length+1)]);
 }
}
assert.equal(obtenerColor(4,'balonmano'),'amarillo');assert.equal(obtenerColor(3,'balonmano'),'naranja');
assert.equal(RTGAnfitrion.mejorar(4,'balonmano'),7);assert.equal(RTGAnfitrion.mejorar(2,'balonmano'),4);
assert.equal(DESAFIOS_DIARIOS.length,11);
assert.equal(obtenerDesafioDelDia('2026-12-09').id,'tocando_fondo');assert.equal(obtenerDesafioDelDia('2026-12-10').id,'contra_todo_pronostico');assert.equal(obtenerDesafioDelDia('2026-12-11').id,'el_termino_medio');assert.equal(obtenerDesafioDelDia('2026-12-12').id,'luz_verde');
for(const d of DESAFIOS_DIARIOS.filter(d=>d.tipoEvaluacion==='monocromatico'||d.id==='cielo_es_limite')){
 assert.equal(d.paises.length,10);assert.equal(new Set(d.paises).size,10);assert.equal(d.deportes.length,7);assert.equal(new Set(d.deportes).size,7);assert(d.paises.every(k=>PAISES.some(p=>p.codigo===k&&estaActivo(p))));assert(d.deportes.every(k=>DEPORTES.some(p=>p.codigo===k&&estaActivo(p))));
 configuracionDesafioEnCurso=crearConfiguracionPartidaDesafio(d);assert(!configuracionDesafioEnCurso.permiteReroll);
 for(let n=0;n<=7;n++){const color=d.colorObjetivo||'azul',otro=color==='rojo'?'azul':'rojo';const resultados=Array.from({length:7},(_,i)=>({color:i<n?color:otro,oros:0,platas:0,bronces:0}));assert.equal(evaluarResultadoDesafio(resultados).nivel,n===7?'oro':n===6?'plata':n===5?'bronce':'sin_medalla');}
}
configuracionDesafioEnCurso=null;`);
console.log('Todos los deportes y 11 notas: colores y localía; calendario, catálogos y umbrales de retos OK.');
// Enumeración exacta de orden uniforme sin reemplazo, y elección uniforme entre
// deportes libres del color solicitado. Si no hay ninguno, elegir libre al azar.
// Política alternativa: priorizar el deporte objetivo con menos países compatibles
// todavía pendientes (empates uniformes). No es una tasa humana ni un óptimo.
const data=JSON.parse(r(`JSON.stringify({paises:PAISES.filter(estaActivo),desafios:DESAFIOS_DIARIOS})`));
const antiguos={contra_todo_pronostico:['ROU','GER','CHI','MEX','GBR','AUT','BUL','KEN','HUN','CHN'],el_termino_medio:['CHI','EGY','BUL','CUB','HUN','ITA','FRA','JPN','CZE','GBR']};
const pop=Array.from({length:1024},(_,i)=>i.toString(2).replace(/0/g,'').length);
function distribucion(pool,sports,color,actual,escasez){
 const masks=pool.map(k=>sports.reduce((m,d,i)=>{
  const n=data.paises.find(p=>p.codigo===k).notas[d];
  const c=actual?r(`obtenerColor(${n},${JSON.stringify(d)})`):['rojo','naranja','amarillo','verde','azul'][(d==='atletismo'?[1,3,5,7]:d==='natacion'?[1,4,6,8]:[2,5,7,9]).filter(x=>n>=x).length];
  return m|((c===color?1:0)<<i);
 },0));
 const memo=new Map();
 function rec(p,d){
  if(!d)return [1,0,0,0,0,0,0,0];
  const k=p*128+d;if(memo.has(k))return memo.get(k);
  const out=Array(8).fill(0),numP=pop[p];
  for(let i=0;i<10;i++)if(p>>i&1){
   let opts=masks[i]&d;const hit=opts?1:0,next=p^(1<<i);
   if(!opts)opts=d;
   else if(escasez){let min=11,chosen=0;for(let j=0;j<7;j++)if(opts>>j&1){let count=0;for(let l=0;l<10;l++)if((next>>l&1)&&(masks[l]>>j&1))count++;if(count<min){min=count;chosen=1<<j;}else if(count===min)chosen|=1<<j;}opts=chosen;}
   const factor=1/(numP*pop[opts]);
   for(let j=0;j<7;j++)if(opts>>j&1){const sub=rec(next,d^(1<<j));for(let a=0;a<=pop[d]-1;a++)out[a+hit]+=sub[a]*factor;}
  }
  memo.set(k,out);return out;
 }
 const d=rec(1023,127);assert(Math.abs(d.reduce((a,b)=>a+b,0)-1)<1e-10);return [d.slice(5).reduce((a,b)=>a+b,0),d[6]+d[7],d[7]];
}
for(const d of data.desafios.filter(d=>d.tipoEvaluacion==='monocromatico'||d.id==='cielo_es_limite')){
 const color=d.colorObjetivo||'azul',oldPool=antiguos[d.id]||d.paises;
 const anterior=distribucion(oldPool,d.deportes,color,false,false),sinAjuste=distribucion(oldPool,d.deportes,color,true,false),nuevo=distribucion(d.paises,d.deportes,color,true,false);
 const anteriorE=distribucion(oldPool,d.deportes,color,false,true),nuevoE=distribucion(d.paises,d.deportes,color,true,true);
 assert(Math.abs(anterior[2]-nuevo[2])<0.001);assert(Math.abs(anteriorE[2]-nuevoE[2])<.01);
 console.log(JSON.stringify({id:d.id,orden:'bronce o mejor, plata o mejor, oro',anterior,sinAjuste,nuevo,anteriorE,nuevoE}));
}
console.log('Calibración exacta del oro de los cinco colores: OK.');
// Guardados: producir un historial real, marcar una combinación anterior con su
// color histórico y asegurar que no se reescriba al importarlo.
r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('FRA');estadoCarrera.tutorialInicialVisto=true;modoJuegoActual=MODO_CARRERA;guardarCarrera(estadoCarrera);var db=JSON.stringify(PAISES);simularEdicionPruebaCarrera();var h0=JSON.stringify(estadoCarrera.historialEdiciones);estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert.equal(JSON.stringify(estadoCarrera.historialEdiciones),h0);simularEdicionPruebaCarrera();assert.equal(estadoCarrera.juegosDisputados,2);assert.equal(JSON.stringify(PAISES),db);`);
console.log('Carrera, importación de historial y datos de países sin mutaciones: OK.');
// Fixture cruzada: producir una edición especial con la escala anterior,
// cambiar de versión antes o después de simular y reanudar sin alterar metales.
{
 const e=entorno(41),r=e.ejecutar;
 r(`var limitesNuevos=obtenerLimitesColor;obtenerLimitesColor=d=>d==='atletismo'?[1,3,5,7]:d==='natacion'?[1,4,6,8]:[2,5,7,9];
 estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('FRA');estadoCarrera.tutorialInicialVisto=true;modoJuegoActual=MODO_CARRERA;guardarCarrera(estadoCarrera);simularEdicionPruebaCarrera();
 guardarCambiosPlantillaC214({paisesDesbloqueados:[...new Set([...estadoCarrera.paisesDesbloqueados,'GBR'])],anfitrionReglaVista:true,anfitrionPreviaVista:true,anfitrionDraftVisto:true});
 while(obtenerSedeSiguienteCarrera().anio<1924)simularEdicionPruebaCarrera();RTGSanLuis.marcarFinal();modoJuegoActual=MODO_CARRERA;RTGRetrocesoCarrera.preparar();deportesPartida=seleccionarDeportesCarrera();var p=RTGLegadoAnfitrion.prepararEdicion(deportesPartida);assert(p.especial);
 var participantes=p.orden.slice(0,p.programa.length).map(k=>PAISES.find(x=>x.codigo===k));var frontera;
 for(const a of participantes)for(const d of deportesPartida){if(['atletismo','natacion'].includes(d.codigo))continue;const n=RTGLegadoAnfitrion.componentes(a,d.codigo).previa;if(n!==4)continue;const m=RTGLegadoAnfitrion.emparejar(estadoCarrera,participantes.filter(x=>x!==a).map(x=>x.codigo),deportesPartida.filter(x=>x!==d).map(x=>x.codigo));if(m){frontera={a,d,m};break;}}
 assert(frontera,'Debe existir una asignación de frontera real');
 asignaciones=participantes.map(a=>{const d=a===frontera.a?frontera.d:DEPORTES.find(x=>x.codigo===frontera.m.get(a.codigo));return {pais:a,deporte:d,color:RTGAnfitrion.color(a,d.codigo)};});paisesPendientes=p.orden.slice(p.programa.length).map(k=>PAISES.find(x=>x.codigo===k));paisActual=null;rerollUsadoEnEdicion=false;rerollDisponible=Boolean(estadoCarrera.rerollDesbloqueado);esperandoPaisReroll=false;codigoPaisRerollEnEdicion='';RTGLegadoAnfitrion.snapshot(null);
 var borradorAntiguo=JSON.stringify(estadoCarrera);resultadosJuegos=calcularResultadosEdicion();RTGLegadoAnfitrion.guardarResultados(resultadosJuegos);var resultadoAntiguo=JSON.stringify(estadoCarrera),filasAntiguas=JSON.stringify(resultadosJuegos),histAntiguo=JSON.stringify(estadoCarrera.historialEdiciones),coloresAntiguos=JSON.stringify(asignaciones.map(x=>x.color));
 obtenerLimitesColor=limitesNuevos;estadoCarrera=RTGGuardado.importar(borradorAntiguo);assert(RTGLegadoAnfitrion.reanudar());assert(asignaciones.every(a=>a.color===RTGAnfitrion.color(a.pais,a.deporte.codigo)));assert.notEqual(JSON.stringify(asignaciones.map(x=>x.color)),coloresAntiguos);resultadosJuegos=calcularResultadosEdicion();RTGLegadoAnfitrion.guardarResultados(resultadosJuegos);estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert(RTGLegadoAnfitrion.plan().draft.resultados);
 estadoCarrera=RTGGuardado.importar(resultadoAntiguo);assert(RTGLegadoAnfitrion.reanudar());assert.equal(JSON.stringify(resultadosJuegos),filasAntiguas);assert.equal(JSON.stringify(asignaciones.map(x=>x.color)),coloresAntiguos);assert.equal(JSON.stringify(estadoCarrera.historialEdiciones),histAntiguo);`);
 console.log('Legado: actualización cruzada desde escala anterior con draft sin simular y ceremonia ya calculada: OK.');
}
{
 const e=entorno(425),r=e.ejecutar;
 r(`var limitesNuevos=obtenerLimitesColor;obtenerLimitesColor=d=>d==='atletismo'?[1,3,5,7]:d==='natacion'?[1,4,6,8]:[2,5,7,9];estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('ESP');estadoCarrera.tutorialInicialVisto=true;guardarCarrera(estadoCarrera);simularEdicionPruebaCarrera();simularEdicionPruebaCarrera();assert.equal(obtenerSedeSiguienteCarrera().anio,1904);iniciarPartidaCarrera();RTGSanLuis.aceptarPrevia();comenzarDraft();`);e.ruleta();
 r(`hacerDraftAleatorio();assert(RTGSanLuis.pendienteDecision());assert(RTGSanLuis.decidir('retirada'));assert(RTGSanLuis.continuar());assert.equal(asignaciones.length,8);if(!asignaciones.some(a=>!['atletismo','natacion'].includes(a.deporte.codigo)&&RTGLegadoAnfitrion.componentes(a.pais,a.deporte.codigo).previa===4)){var cambio=false;for(const a of asignaciones){if(cambio||a.deporte.codigo==='atletismo')continue;for(const b of asignaciones){if(a===b||['atletismo','natacion'].includes(b.deporte.codigo)||RTGLegadoAnfitrion.componentes(a.pais,b.deporte.codigo).previa!==4)continue;[a.deporte,b.deporte]=[b.deporte,a.deporte];a.color=RTGAnfitrion.color(a.pais,a.deporte.codigo);b.color=RTGAnfitrion.color(b.pais,b.deporte.codigo);cambio=true;break;}}assert(cambio,'Frontera real para San Luis');RTGSanLuis.guardarDraft(null);}var borradorAntiguo=JSON.stringify(estadoCarrera),coloresAntiguos=JSON.stringify(asignaciones.map(a=>a.color));resultadosJuegos=calcularResultadosEdicion();RTGSanLuis.guardarResultados(resultadosJuegos);var resultadoAntiguo=JSON.stringify(estadoCarrera),filasAntiguas=JSON.stringify(resultadosJuegos);obtenerLimitesColor=limitesNuevos;
 estadoCarrera=RTGGuardado.importar(borradorAntiguo);assert(RTGSanLuis.reanudar());assert(asignaciones.every(a=>a.color===RTGAnfitrion.color(a.pais,a.deporte.codigo)));assert.notEqual(JSON.stringify(asignaciones.map(a=>a.color)),coloresAntiguos);resultadosJuegos=calcularResultadosEdicion();RTGSanLuis.guardarResultados(resultadosJuegos);estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert(estadoCarrera.eventoSanLuis1904.draft.resultados);
 estadoCarrera=RTGGuardado.importar(resultadoAntiguo);assert(RTGSanLuis.reanudar());assert.equal(JSON.stringify(asignaciones.map(a=>a.color)),coloresAntiguos);assert.equal(JSON.stringify(resultadosJuegos.map(a=>[a.color,a.oros,a.platas,a.bronces,a.notaEfectiva])),JSON.stringify(JSON.parse(filasAntiguas).map(a=>[a.color,a.oros,a.platas,a.bronces,a.notaEfectiva])));estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));`);
 console.log('San Luis: recarga de draft antiguo y ceremonia previa a la actualización, colores y medallas conservados: OK.');
}
