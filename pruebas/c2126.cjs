/* C2.1.26: cinco desenlaces de San Luis, persistencia, sanciones y regresión (DOM simulado). */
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




const ramas=[['retirada',null,null],['exito',0.10,null],['escandalo',0.55,'plantilla'],['escandalo',0.79,'atletismo'],['agotamiento',0.95,null]];
const json=(r,expr)=>JSON.parse(r(`JSON.stringify(${expr})`));
function buscar(n,fn){if(fn(n))return n;for(const c of n.children){const res=buscar(c,fn);if(res)return res;}return null;}
for(const [resultado,numero,sancion] of ramas){
  const e=entorno(425),r=e.ejecutar,ui=id=>e.ids.get(id),visible=id=>!ui(id).classList.contains('oculto');
  r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('ESP');estadoCarrera.tutorialInicialVisto=true;guardarCarrera(estadoCarrera);simularEdicionPruebaCarrera();simularEdicionPruebaCarrera();assert.equal(obtenerSedeSiguienteCarrera().anio,1904);assert(!estadoCarrera.deportesDesbloqueados.includes('boxeo'));assert(!estadoCarrera.deportesDesbloqueados.includes('saltos'));`);
  const deportesOriginales=json(r,'estadoCarrera.deportesDesbloqueados');
  const notasOriginales=r('JSON.stringify(PAISES.map(p=>p.notas))');
  r('iniciarPartidaCarrera();');assert(visible('pantallaPeriodico'));assert(visible('continuarPreviaSanLuis1904'));
  const programa=json(r,'RTGSanLuis.evento().programa');assert.equal(programa.length,8);assert.equal(new Set(programa).size,8);for(const d of ['atletismo','natacion','boxeo','saltos'])assert(programa.includes(d));for(const d of programa.slice(4))assert(deportesOriginales.includes(d));
  r('estadoCarrera=cargarCarrera();iniciarPartidaCarrera();');assert(visible('pantallaPeriodico'));assert.deepEqual(json(r,'RTGSanLuis.evento().programa'),programa);
  ui('continuarPreviaSanLuis1904').click();assert(visible('pantallaDeportes'));
  assert(!ui('editarPlantillaSanLuis1904'));
  assert(visible('pantallaDeportes'));assert.deepEqual(json(r,'deportesPartida.map(d=>d.codigo)'),programa);
  assert.equal(r('RTGSanLuis.variabilidadEdicion(DEPORTES.find(d=>d.codigo==="tiro"))'),6);
  r('comenzarDraft()');e.ruleta();assert(visible('pantallaJuego'));assert(r('paisActual!==null'));
  if(resultado==='agotamiento'){
    r('hacerDraftAleatorio()');assert(visible('pantallaSanLuis1904'));assert.equal(r('asignaciones.length'),1);
  }else{
    r(`colocarPais(deportesPartida.find(d=>d.codigo==='natacion'),Array.from(tableroDeportes.children).find(t=>t.dataset.codigo==='natacion'));assert.equal(RTGSanLuis.evento().pais,null);`);e.ruleta();assert(visible('pantallaJuego'));
    r(`colocarPais(deportesPartida.find(d=>d.codigo==='atletismo'),Array.from(tableroDeportes.children).find(t=>t.dataset.codigo==='atletismo'));`);assert(visible('pantallaSanLuis1904'));assert.equal(r('asignaciones.length'),2);
  }
  const afectado=r('RTGSanLuis.evento().pais');assert.equal(afectado,r("asignaciones.find(a=>a.deporte.codigo==='atletismo').pais.codigo"));
  r('assert(sorteoEnCurso);const nAntes=asignaciones.length;colocarPais(deportesPartida[0],tableroDeportes.children[0]);assert.equal(asignaciones.length,nAntes);');
  // Reabrir exactamente la decisión tras guardar/cargar e importar.
  r('estadoCarrera=cargarCarrera();iniciarPartidaCarrera();');assert(visible('pantallaSanLuis1904'));assert.equal(r('RTGSanLuis.evento().pais'),afectado);
  r('estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));iniciarPartidaCarrera();');assert(visible('pantallaSanLuis1904'));
  if(numero===null)ui('accionesSanLuis1904').children[0].click();
  else{r(`var randomAntes=Math.random;Math.random=()=>${numero};`);ui('accionesSanLuis1904').children[1].click();r('Math.random=randomAntes;');}
  assert.equal(r('RTGSanLuis.evento().resultado'),resultado);
  r('estadoCarrera=cargarCarrera();iniciarPartidaCarrera();assert(!RTGSanLuis.decidir("preparacion"));');assert(visible('pantallaSanLuis1904'));assert.equal(r('RTGSanLuis.evento().resultado'),resultado);
  if(sancion){ui('accionesSanLuis1904').children[sancion==='plantilla'?0:1].click();assert.equal(r('RTGSanLuis.evento().sancion'),sancion);assert(r('!RTGSanLuis.sancionar("atletismo")'));r('estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));iniciarPartidaCarrera();');assert(visible('pantallaSanLuis1904'));assert.equal(r('estadoCarrera.careerSanctions.length'),1);}
  const m=json(r,`RTGSanLuis.simular(PAISES.find(p=>p.codigo==='${afectado}'),DEPORTES.find(d=>d.codigo==='atletismo'),5,40,3,${resultado==='exito'?9.5:resultado==='agotamiento'?0.6:4})`);
  if(resultado==='retirada')assert.deepEqual(m,{oros:0,platas:0,bronces:0,notaEfectiva:0});
  if(resultado==='exito'){assert.equal(m.notaEfectiva,10);assert(m.oros>=1);r(`Math.random=()=>.999;const garantizado=RTGSanLuis.simular(PAISES.find(p=>p.codigo==='${afectado}'),DEPORTES.find(d=>d.codigo==='atletismo'),0,40,3,0);assert.equal(garantizado.notaEfectiva,2);assert.equal(garantizado.oros,1);Math.random=randomAntes;`);}
  if(resultado==='agotamiento')assert.equal(m.notaEfectiva,0);
  if(resultado==='escandalo'){assert.equal(m.notaEfectiva,0);assert(m.sancionado);assert.equal(m.oros+m.platas+m.bronces,0);}
  ui('accionesSanLuis1904').children[0].click();assert(r('!RTGSanLuis.continuar()'));
  if(resultado==='escandalo')assert(r('Array.from(tableroDeportes.children).find(t=>t.dataset.codigo==="atletismo").classList.contains("negro")'));
  if(resultado!=='agotamiento'){
    while(r('asignaciones.length<deportesPartida.length')){e.ruleta();r(`const depLibre=obtenerDeportesLibresDraft()[0];colocarPais(depLibre,Array.from(tableroDeportes.children).find(t=>t.dataset.codigo===depLibre.codigo));`.replace('const depLibre','var depLibre'));}
  }
  assert(visible('pantallaFinal'));assert.equal(r('asignaciones.length'),8);assert.equal(r('new Set(asignaciones.map(a=>a.pais.codigo)).size'),8);
  r('resultadosJuegos=calcularResultadosEdicion();RTGSanLuis.guardarResultados(resultadosJuegos);');
  const res=json(r,'resultadosJuegos.map(a=>[a.pais.codigo,a.deporte.codigo,a.oros,a.platas,a.bronces,a.notaEfectiva])');
  if(['retirada','escandalo'].includes(resultado))assert.deepEqual(res.find(a=>a[1]==='atletismo').slice(2,5),[0,0,0]);if(resultado==='exito')assert(res.find(a=>a[1]==='atletismo')[2]>=1);
  // Guardar también la simulación ya calculada y no volver a sortearla tras una recarga.
  r('iniciarCeremoniaJuegos=()=>{};estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));iniciarPartidaCarrera();');assert.deepEqual(json(r,'resultadosJuegos.map(a=>[a.pais.codigo,a.deporte.codigo,a.oros,a.platas,a.bronces,a.notaEfectiva])'),res);
  r('registrarResultadosCarrera();registrarResultadosCarrera();assert.equal(estadoCarrera.juegosDisputados,3);assert.equal(obtenerSedeSiguienteCarrera().anio,1908);assert(RTGSanLuis.evento().completado);assert.equal(RTGSanLuis.evento().draft,null);assert(!RTGSanLuis.activa());assert.equal(RTGSanLuis.variabilidadEdicion(DEPORTES.find(d=>d.codigo==="tiro")),5);');
  assert.deepEqual(json(r,'estadoCarrera.deportesDesbloqueados'),deportesOriginales);assert.equal(r('JSON.stringify(PAISES.map(p=>p.notas))'),notasOriginales);
  const noticias=json(r,'estadoCarrera.historialEdiciones[2].periodico.noticias');assert.equal(noticias.filter(n=>n.tipo==='sanluis_previa').length,1);assert.equal(noticias.filter(n=>n.tipo==='sanluis_final').length,1);assert.equal(noticias[0].paisCodigo,afectado);assert.equal(noticias.filter(n=>n.paisCodigo===afectado&&n.deporteCodigo==='atletismo').length,1);if(['retirada','escandalo'].includes(resultado))assert.equal(r('estadoCarrera.historialEdiciones[2].resultados.find(a=>a.deporteCodigo==="atletismo").fortunaIndice'),null);
  r('assert(RTGSanLuis.mostrarFinalPendiente());assert(!RTGSanLuis.mostrarFinalPendiente());');assert(visible('pantallaPeriodico'));const link=buscar(ui('portadaPeriodico'),n=>n.textContent==='Ver vídeo de Sports Data');assert(link);assert.equal(link.href,'https://www.youtube.com/watch?v=hAwbLsPlOSo&t=38s');assert.equal(link.target,'_blank');assert.equal(link.rel,'noopener noreferrer');
  if(sancion==='plantilla'){
    r(`assert(estadoCarrera.paisesDesbloqueados.includes('${afectado}'));assert(!obtenerPlantillaCarrera().includes('${afectado}'));assert.equal(RTGSanLuis.banPais('${afectado}').remainingEditions,4);`);
    for(let i=4;i>0;i--){r(`estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert.equal(RTGSanLuis.banPais('${afectado}').remainingEditions,${i});assert(!obtenerPaisesDisponiblesPartida().some(p=>p.codigo==='${afectado}'));simularEdicionPruebaCarrera();assert(!estadoCarrera.historialEdiciones.at(-1).resultados.some(a=>a.paisCodigo==='${afectado}'));`);}
    r(`assert(!RTGSanLuis.banPais('${afectado}'));assert(RTGSanLuis.elegibles().includes('${afectado}'));assert.equal(estadoCarrera.juegosDisputados,7);assert.equal(estadoCarrera.careerSanctions.length,0);`);
  }else if(sancion==='atletismo'){
    r(`resolverRecompensasPrueba();assert(RTGSanLuis.bloqueado('${afectado}','atletismo'));assert(!RTGSanLuis.bloqueado('${afectado}','natacion'));assert(RTGSanLuis.elegibles().includes('${afectado}'));iniciarPartidaCarrera();comenzarDraft();`);e.ruleta();
    // Forzar el país sancionado como carta actual para verificar ambas acciones de la UI.
    r(`paisActual=PAISES.find(p=>p.codigo==='${afectado}');sorteoEnCurso=false;actualizarRestriccionesDraft();assert(Array.from(tableroDeportes.children).find(t=>t.dataset.codigo==='atletismo').disabled);assert(!Array.from(tableroDeportes.children).find(t=>t.dataset.codigo==='natacion').disabled);assert(RTGSanLuis.banGlobal('atletismo'));assert(deportesPartida.every(d=>d.codigo!=='atletismo'));assert.equal(deportesPartida.length,6);colocarPais(DEPORTES.find(d=>d.codigo==='atletismo'),Array.from(tableroDeportes.children).find(t=>t.dataset.codigo==='atletismo'));assert.equal(asignaciones.length,0);`);
    r(`simularEdicionPruebaCarrera();assert.equal(estadoCarrera.historialEdiciones.at(-1).resultados.length,6);assert(!estadoCarrera.historialEdiciones.at(-1).resultados.some(a=>a.deporteCodigo==='atletismo'));assert(estadoCarrera.historialEdiciones.at(-1).periodico.noticias.some(n=>n.tipo==='sanluis_sancion_cumplida'));assert(!RTGSanLuis.bloqueado('${afectado}','atletismo'));assert.equal(estadoCarrera.careerSanctions.length,0);`);
  }else{r('simularEdicionPruebaCarrera();assert.equal(estadoCarrera.juegosDisputados,4);assert.equal(estadoCarrera.careerSanctions.length,0);');}
  assert.equal(r('JSON.stringify(PAISES.map(p=>p.notas))'),notasOriginales);
  console.log(resultado+(sancion?' / '+sancion:'')+': programa, plantilla, draft, recarga/importación, efectos, noticia, enlace y continuidad OK');
}
// Programa persistente incluso si los invitados ya son desbloqueos permanentes.
{
 const r=entorno(1904).ejecutar;
 r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('JPN');simularEdicionPruebaCarrera();simularEdicionPruebaCarrera();estadoCarrera.deportesDesbloqueados.push('boxeo','saltos');guardarCarrera(estadoCarrera);const desbloqueadosAntes=JSON.stringify(estadoCarrera.deportesDesbloqueados);assert.equal(new Set(seleccionarDeportesCarrera().map(d=>d.codigo)).size,8);simularEdicionPruebaCarrera();assert(estadoCarrera.deportesDesbloqueados.includes('boxeo'));assert(estadoCarrera.deportesDesbloqueados.includes('saltos'));`);
 console.log('Boxeo y Saltos ya desbloqueados: se conservan.');
}
// Acceso directo desde una Carrera nueva: conserva las dos ediciones anteriores.
{
 const e=entorno(425),r=e.ejecutar;
 r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('FRA');estadoCarrera.tutorialInicialVisto=true;guardarCarrera(estadoCarrera);iniciarModoCarrera();`);
 e.ids.get('botonIrSanLuis1904').click();
 assert.equal(r('estadoCarrera.juegosDisputados'),2);
 assert.equal(r('obtenerSedeSiguienteCarrera().anio'),1904);
 assert(!e.ids.get('pantallaPeriodico').classList.contains('oculto'));
 assert(r('RTGSanLuis.evento().previa.texto.includes("resultados más caóticos")'));
 console.log('Botón de desarrollo: Atenas y París guardados, previa de San Luis abierta.');
}
// Etiopía: favorito, singular/plural y exclusión sin fortuna ficticia.
{
 const e=entorno(426),r=e.ejecutar;
 r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('ESP');simularEdicionPruebaCarrera();simularEdicionPruebaCarrera();iniciarPartidaCarrera();RTGSanLuis.aceptarPrevia();comenzarDraft();`);
 e.ruleta();
 r(`if(paisActual.codigo!=='ETH'){const i=paisesPendientes.findIndex(p=>p.codigo==='ETH');assert(i>=0);const anterior=paisActual;paisActual=paisesPendientes[i];paisesPendientes[i]=anterior;}colocarPais(deportesPartida.find(d=>d.codigo==='atletismo'),Array.from(tableroDeportes.children).find(t=>t.dataset.codigo==='atletismo'));Math.random=()=>.1;RTGSanLuis.decidir('preparacion');RTGSanLuis.continuar();`);
 while(r('asignaciones.length<deportesPartida.length')){e.ruleta();r(`var depLibre=obtenerDeportesLibresDraft()[0];colocarPais(depLibre,Array.from(tableroDeportes.children).find(t=>t.dataset.codigo===depLibre.codigo));`);}
 r(`resultadosJuegos=calcularResultadosEdicion();const aETH=resultadosJuegos.find(a=>a.deporte.codigo==='atletismo');aETH.oros=1;aETH.platas=0;aETH.bronces=0;registrarResultadosCarrera();`);
 const n=json(r,'estadoCarrera.historialEdiciones[2].periodico.noticias[0]');
 assert.equal(n.paisCodigo,'ETH');assert(n.titular.includes('brilla'));assert(n.texto.includes('un oro'));assert(!n.titular.includes('contra todo pronóstico'));assert(!n.texto.includes('oro(s)'));assert(!n.texto.includes('Thomas Hicks'));
 console.log('Etiopía: titular de favorito y singular correctos.');
}
