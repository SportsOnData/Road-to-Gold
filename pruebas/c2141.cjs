/* C2.1.41 · Pruebas de desarrollo, crisis y recurrencia. */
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





function nuevo(seed=38){const e=entorno(seed),r=e.ejecutar;r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('FRA');estadoCarrera.tutorialInicialVisto=true;modoJuegoActual=MODO_CARRERA;guardarCarrera(estadoCarrera);var db=JSON.stringify(PAISES);`);return e;}
function paris(e){const r=e.ejecutar;r(`assert(!RTGLegadoAnfitrion.oportunidad());simularEdicionPruebaCarrera();assert.equal(estadoCarrera.juegosDisputados,1);assert.equal(RTGLegadoAnfitrion.estado().oportunidades.length,0);assert.equal(RTGAnfitrion.oportunidad().codigo,'FRA');`);}



// Pruebas de frontera exacta, sorteo y límites estructurales.
{
 const e=nuevo(2141),r=e.ejecutar;
 r(`var f=RTGDesarrolloCarrera.sortearMejora;assert.equal(f(4.999,()=>0),0);assert.equal(f(5,()=>.49999),1);assert.equal(f(5.999,()=>.5),0);assert.equal(f(6,()=>.79999),1);assert.equal(f(7.999,()=>.8),0);assert.equal(f(8,()=>.9999),1);assert.equal(f(14.999,()=>.99),1);assert.equal(f(15,()=>.89999),2);assert.equal(f(19.999,()=>.9),1);assert.equal(f(20,()=>.999),2);var l=structuredClone(RTGLegadoAnfitrion.estado());assert.equal(RTGLegadoAnfitrion.cambiarEstructura(l,'COL','tiro',2),2);assert.equal(l.desarrollo.COL.tiro,2);assert.equal(RTGLegadoAnfitrion.cambiarEstructura(l,'COL','tiro',20),7);assert.equal(l.desarrollo.COL.tiro,9);assert.equal(RTGLegadoAnfitrion.cambiarEstructura(l,'COL','tiro',2),0);assert.equal(RTGLegadoAnfitrion.cambiarEstructura(l,'COL','tiro',-1),-1);assert.equal(JSON.stringify(PAISES),db);`);
 console.log('Umbrales 5/6/8/15/20 y límites estructurales: OK');
}
// Escenarios dirigidos de cierre, con historial mínimo sintético explícito.
function instalarCierre(r){r(`var fixture=structuredClone(estadoCarrera);fixture.paisesDesbloqueados=[...new Set([...fixture.paisesDesbloqueados,'NED'])];fixture.plantillaActiva[9]='NED';fixture.fasePlantillaC214='activa';fixture.juegosDisputados=4;fixture.historialEdiciones=Array.from({length:4},(_,i)=>({edicion:i+1,resultados:[]}));fixture.legadoAnfitrion={version:1,oportunidades:[],estado:'no_disponible',aplazamientos:[],evento:null,plan:null,desarrollo:{},temporales:[],objetivo:null};function resultado(k,d,f,oros=0,platas=0,bronces=0){return {paisCodigo:k,deporteCodigo:d,fortunaIndice:f,fortunaClase:clasificarFortuna(f).clase,oros,platas,bronces};}function cerrar(rows){const anterior=structuredClone(fixture),n=++fixture.juegosDisputados,reg={edicion:n,anio:SEDES_HISTORICAS[n-1]?.anio||2036,ciudad:SEDES_HISTORICAS[n-1]?.ciudad||'Prueba',resultados:rows};RTGDesarrolloCarrera.cierre(fixture,reg,anterior,()=>0);fixture.historialEdiciones.push(reg);RTGDesarrolloCarrera.validar(fixture);return reg;}`);}
{
 const e=nuevo(2141),r=e.ejecutar;instalarCierre(r);
 r(`cerrar([resultado('NED','ciclismo',1,5,4),resultado('FRA','esgrima',1,3,2)]);cerrar([resultado('NED','ciclismo',-1,2),resultado('FRA','esgrima',-1,1)]);cerrar([resultado('NED','ciclismo',0,3),resultado('FRA','esgrima',0,2)]);cerrar([resultado('NED','ciclismo',-2,1),resultado('FRA','esgrima',-2,1)]);assert.equal(RTGDesarrolloCarrera.estado(fixture).rachas.NED_ciclismo.negativas,2);cerrar([resultado('NED','ciclismo',0,3),resultado('FRA','esgrima',0,2)]);var reg= cerrar([resultado('NED','ciclismo',-1,2),resultado('FRA','esgrima',-1,1)]);var o=RTGDesarrolloCarrera.activa(fixture);assert.equal(o.pais,'NED');assert.equal(o.recordOros,5);assert.equal(o.recordMedallas,9);assert.equal(o.limite,o.inicio+5);assert.equal(o.racha.length,5);assert(!RTGDesarrolloCarrera.estado(fixture).rachas.FRA_esgrima);assert.equal(reg.periodico.noticias.filter(n=>n.tipo==='crisis_deportiva').length,1);estadoCarrera=fixture;assert.equal(RTGDesarrolloCarrera.pesoPais('NED'),1.5);assert.equal(RTGDesarrolloCarrera.pesoPais('FRA'),1);assert.equal(RTGDesarrolloCarrera.deporteObligatorio(),'ciclismo');assert(seleccionarDeportesCarrera().some(d=>d.codigo==='ciclismo'));actualizarHubCarrera;RTGDesarrolloCarrera.actualizarHub();assert.equal(document.getElementById('rachaCrisisC2141').children.length,5);var copia=structuredClone(fixture);copia.plantillaActiva[9]='COL';assert.equal(RTGDesarrolloCarrera.pesoPais('NED',copia),1);copia.careerSanctions=[{type:'country_ban_editions',countryId:'NED',startEdition:copia.juegosDisputados+1,remainingEditions:1,source:'prueba'}];assert.equal(RTGDesarrolloCarrera.pesoPais('NED',copia),1);copia.careerSanctions=[{type:'delegation_sport_event_ban',countryId:'NED',sportId:'ciclismo',year:SEDES_HISTORICAS[copia.juegosDisputados].anio,source:'prueba'}];assert.equal(RTGDesarrolloCarrera.deporteObligatorio(copia),null);var r0=cerrar([]);assert.equal(RTGDesarrolloCarrera.activa(fixture).intentos.length,1);var r1=cerrar([resultado('NED','ciclismo',0,4,6)]);assert.equal(RTGDesarrolloCarrera.activa(fixture),null);assert.equal(RTGDesarrolloCarrera.estado(fixture).historialCrisis[0].estado,'completado');assert.equal(RTGLegadoAnfitrion.estructural('NED','ciclismo',fixture),0);assert(r1.periodico.noticias.some(n=>n.tipo==='crisis_resuelta'));`);
 // UI aislada con la misma racha, sin alterar la prueba de cierre.
 r(`var ui=structuredClone(fixture);ui.desarrolloC2141.crisis=structuredClone(ui.desarrolloC2141.historialCrisis[0]);ui.desarrolloC2141.crisis.introVista=false;estadoCarrera=ui;assert(RTGDesarrolloCarrera.mostrarResolucion());var panel=document.getElementById('contenidoCrisisC2158'),acciones=document.getElementById('accionesLegadoAnfitrionC2138');assert.equal(panel.children[2].children.length,5);assert.equal(panel.children[2].children[1].children[2].textContent,'Rendimiento esperado');assert.equal(panel.children[2].children[0].children[0].children[0].className,'bandera-c201');assert.equal(ui.desarrolloC2141.crisis.introVista,false);acciones.children[0].click();assert.equal(document.getElementById('tituloLegadoAnfitrionC2138').textContent,'Salvar la tradición');assert.equal(panel.children[2].children[0].children[0].textContent,'5');assert.equal(panel.children[2].children[2].children[0].textContent,'9');assert.equal(ui.desarrolloC2141.crisis.introVista,false);acciones.children[1].click();assert.equal(panel.children[2].children.length,5);RTGLegadoAnfitrion.cerrarModalResolucion();RTGLegadoAnfitrion.modalResolucion('Otro','Otro','Otro',[]);assert.equal(panel.children.length,0);RTGLegadoAnfitrion.cerrarModalResolucion();estadoCarrera=fixture;`);
 console.log('Crisis: neutrales intermedias, segunda ignorada, programa/peso, sanciones y éxito por medallas: OK');
}
{
 const e=nuevo(2142),r=e.ejecutar;instalarCierre(r);
 r(`cerrar([resultado('NED','ciclismo',-1,2)]);cerrar([resultado('NED','ciclismo',1,4)]);cerrar([resultado('NED','ciclismo',-1,2)]);cerrar([resultado('NED','ciclismo',-1,1)]);assert(!RTGDesarrolloCarrera.activa(fixture));cerrar([resultado('NED','ciclismo',-2,0)]);assert(RTGDesarrolloCarrera.activa(fixture));for(let i=0;i<5;i++)cerrar([]);var o=RTGDesarrolloCarrera.estado(fixture).historialCrisis[0];assert.equal(o.estado,'fallido');assert.equal(o.intentos.length,5);assert.equal(o.desarrollo,-1);assert.equal(RTGLegadoAnfitrion.estructural('NED','ciclismo',fixture),-1);assert.equal(obtenerColor(8,'ciclismo'),'verde');cerrar([resultado('NED','ciclismo',-2,0)]);assert(!RTGDesarrolloCarrera.activa(fixture));assert(!RTGDesarrolloCarrera.estado(fixture).rachas.NED_ciclismo);var max=DEPORTES.find(d=>d.codigo==='ciclismo').tamanoSimulacion;assert(RTGDesarrolloCarrera.supera({deporte:'ciclismo',recordOros:max,recordMedallas:max},resultado('NED','ciclismo',1,max)));assert(RTGDesarrolloCarrera.supera({deporte:'ciclismo',recordOros:5,recordMedallas:8},resultado('NED','ciclismo',1,5,3)));`);
 console.log('Crisis: positiva reinicia, cinco fechas sin competir, −1 único, pierde azul, récord máximo igualable: OK');
}
{
 const e=nuevo(2143),r=e.ejecutar;instalarCierre(r);
 r(`var reg=cerrar([resultado('COL','tiro',28.6,1,2,2)]);assert.equal(RTGDesarrolloCarrera.estado(fixture).mejoras[0].desarrollo,2);assert.equal(RTGLegadoAnfitrion.estructural('COL','tiro',fixture),2);assert(reg.periodico.noticias.some(n=>n.tipo==='desarrollo_espontaneo'&&n.desarrollo===2));assert.equal(JSON.stringify(PAISES),db);fixture.legadoAnfitrion.evento={edicion:fixture.juegosDisputados+1,pais:'COL',deporte:'tiro'};cerrar([resultado('COL','tiro',28.6,1,2,2)]);assert.equal(RTGDesarrolloCarrera.estado(fixture).mejoras.length,1);assert.equal(RTGLegadoAnfitrion.estructural('COL','tiro',fixture),2);fixture.legadoAnfitrion.evento=null;fixture.legadoAnfitrion.temporales=[{pais:'NED',deporte:'ciclismo',desde:fixture.juegosDisputados+1,valores:[2,1]},{pais:'FRA',deporte:'ciclismo',desde:fixture.juegosDisputados+1,valores:[1]}];assert.equal(RTGDesarrolloCarrera.pesoDeporte('ciclismo',fixture),1.5);fixture.legadoAnfitrion.temporales.forEach(t=>t.valores=[-1]);assert.equal(RTGDesarrolloCarrera.pesoDeporte('ciclismo',fixture),1);`);
 console.log('Desarrollo +2, noticia, base intacta, prioridad de legado y peso deportivo sin acumulación: OK');
}
// Prueba real de los botones: los resultados no se fuerzan.
{
 const e=nuevo(2141),r=e.ejecutar;
 e.ids.get('simularMejoraC2141').click();
 r(`assert(RTGDesarrolloCarrera.estado().mejoras.length>0,document.getElementById('estadoSimular25Carrera').textContent);var m=RTGDesarrolloCarrera.estado().mejoras.at(-1);assert.equal(m.edicion,estadoCarrera.juegosDisputados);var raw=JSON.stringify(estadoCarrera);estadoCarrera=RTGGuardado.importar(raw);assert.equal(JSON.stringify(RTGDesarrolloCarrera.estado().mejoras),JSON.stringify(JSON.parse(raw).desarrolloC2141.mejoras));assert(RTGRetrocesoCarrera.retroceder());assert(!RTGDesarrolloCarrera.estado().mejoras.some(x=>x.edicion===m.edicion));`);
 console.log('Botón mejora: parada en edición real, exportación/importación y retroceso: OK');
}
{
 const e=nuevo(2142),r=e.ejecutar;
 e.ids.get('simularCrisisC2141').click();
 r(`assert(RTGDesarrolloCarrera.activa(),document.getElementById('estadoSimular25Carrera').textContent);var o=RTGDesarrolloCarrera.activa();assert.equal(o.inicio,estadoCarrera.juegosDisputados);assert.equal(o.intentos.length,0);var raw=JSON.stringify(estadoCarrera);estadoCarrera=RTGGuardado.importar(raw);assert.equal(JSON.stringify(RTGDesarrolloCarrera.activa()),JSON.stringify(JSON.parse(raw).desarrolloC2141.crisis));for(let i=0;i<5&&RTGDesarrolloCarrera.activa();i++)simularEdicionPruebaCarrera();assert(RTGDesarrolloCarrera.estado().historialCrisis.length);assert.equal(JSON.stringify(PAISES),db);estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));`);
 console.log('Botón crisis: parada al activarse, plazo íntegro, importación y resolución real: OK');
}
// Segunda aparición real, con los mismos estados y validadores que una Carrera normal.
{
 const e=nuevo(2144),r=e.ejecutar;
 r(`for(let i=0;i<35&&(estadoCarrera.nivel<7||estadoCarrera.objetivoNivel7?.estado==='activo');i++)simularEdicionPruebaCarrera();resolverRecompensasPrueba();assert.equal(estadoCarrera.nivel,7);assert(!RTGLegadoAnfitrion.enCurso());guardarCambiosPlantillaC214({paisesDesbloqueados:PAISES.filter(estaActivo).map(p=>p.codigo),deportesDesbloqueados:DEPORTES.filter(estaActivo).map(d=>d.codigo)});var encontrado=false;for(let i=0;i<100;i++){assert(resolverSedeParaJugarCarrera());const l=RTGLegadoAnfitrion.estado();if(l.estado==='consumido'&&RTGLegadoAnfitrion.candidato()&&!RTGSanLuis.proxima()){encontrado=true;break;}simularEdicionPruebaCarrera();}assert(encontrado);var l=RTGLegadoAnfitrion.estado(),actual=l.evento.edicion,previo=JSON.stringify(l.evento),oportunidades=l.oportunidades.length;assert(l.oportunidades.filter(o=>o.edicion>actual).length>=2);assert.equal(l.temporales.length,0);var copia=structuredClone(estadoCarrera);copia.legadoAnfitrion.oportunidades=copia.legadoAnfitrion.oportunidades.filter(o=>o.edicion<=actual);assert(!RTGLegadoAnfitrion.candidato(copia));copia=structuredClone(estadoCarrera);copia.legadoAnfitrion.temporales=[{pais:l.evento.pais,deporte:l.evento.deporte,desde:1,valores:[1]}];assert(!RTGLegadoAnfitrion.candidato(copia));copia=structuredClone(estadoCarrera);copia.careerSanctions=[...copia.careerSanctions,{type:'country_ban_editions',countryId:RTGLegadoAnfitrion.oportunidad().codigo,startEdition:copia.juegosDisputados+1,remainingEditions:1,source:'prueba'}];assert(!RTGLegadoAnfitrion.candidato(copia));var raw=JSON.stringify(estadoCarrera);`);
 const raw=r('raw');
 // Frontera exacta: 18 % no activa; 17,999 % sí. La sustitución puede consumir
 // una tirada antes, por eso el RNG constante se usa únicamente en este test.
 r(`RTGRetrocesoCarrera.preparar();var programa=seleccionarDeportesCarrera(),p=RTGLegadoAnfitrion.prepararEdicion(programa,()=>.18);assert(!p.especial);assert.equal(RTGLegadoAnfitrion.estado().estado,'consumido');`);
 r(`estadoCarrera=RTGGuardado.importar(${JSON.stringify(raw)});RTGRetrocesoCarrera.preparar();deportesPartida=seleccionarDeportesCarrera();p=RTGLegadoAnfitrion.prepararEdicion(deportesPartida,()=>.17999);assert(p.especial);assert(p.orden.slice(0,3).includes(p.anfitrion));assert.equal(JSON.stringify(RTGLegadoAnfitrion.estado().eventosAnteriores.at(-1).evento),previo);assert.equal(RTGLegadoAnfitrion.estado().oportunidades.length,oportunidades+1);assert.equal(RTGLegadoAnfitrion.estado().objetivo,null);var plan=JSON.stringify(p);estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert.equal(JSON.stringify(RTGLegadoAnfitrion.plan()),plan);simularEdicionPruebaCarrera();assert.equal(RTGLegadoAnfitrion.estado().estado,'consumido');assert(RTGLegadoAnfitrion.estado().evento.edicion>actual);assert.equal(JSON.stringify(RTGLegadoAnfitrion.estado().eventosAnteriores.at(-1).evento),previo);estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert(RTGRetrocesoCarrera.retroceder());assert.equal(JSON.stringify(RTGLegadoAnfitrion.estado().evento),previo);`);
 console.log('Legado recurrente: descanso, efectos activos, sanción total, frontera 18 %, top-3, archivo, recarga y retroceso: OK');
}
// Sorteo estructural estable incluso ante fallo de escritura y reintento.
{
 const e=nuevo(2145),r=e.ejecutar;
 r(`RTGRetrocesoCarrera.preparar();deportesPartida=seleccionarDeportesCarrera();RTGLegadoAnfitrion.prepararEdicion(deportesPartida);paisesPendientes=RTGLegadoAnfitrion.orden();asignaciones=RTGLegadoAnfitrion.asignarAutomatico(paisesPendientes.slice(0,deportesPartida.length),deportesPartida);resultadosJuegos=calcularResultadosEdicion();var objetivo=resultadosJuegos.find(r=>r.notaBase<7);assert(objetivo);objetivo.fortuna={...objetivo.fortuna,indice:5.5,...clasificarFortuna(5.5)};var escribirOriginal=RTGGuardado.escribir,captura;RTGGuardado.escribir=c=>{captura=JSON.stringify(c.desarrolloC2141);return escribirOriginal(c)};var inicial=JSON.stringify(estadoCarrera);`);
 e.fallos.write=r('CLAVE_CARRERA');r(`assert.throws(()=>registrarResultadosCarrera());assert.equal(JSON.stringify(estadoCarrera),inicial);var esperado=captura;`);e.fallos.write=null;
 r(`for(let i=0;i<100;i++)Math.random();registrarResultadosCarrera();assert.equal(captura,esperado);RTGGuardado.escribir=escribirOriginal;var n=estadoCarrera.juegosDisputados;registrarResultadosCarrera();assert.equal(estadoCarrera.juegosDisputados,n);assert(RTGRetrocesoCarrera.retroceder());assert.equal(estadoCarrera.juegosDisputados,0);assert.equal(RTGDesarrolloCarrera.estado().mejoras.length,0);`);
 console.log('Fallo de almacenamiento: misma tirada estructural, registro único y retroceso: OK');
}
