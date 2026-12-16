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






// Reproducir la portada aportada por el jugador con los resultados publicados.
{
 const e=entorno(47),r=e.ejecutar;
 r(`var ed={edicion:1,anio:1896,ciudad:'Atenas',nombreDelegacion:'',oros:9,platas:6,bronces:12,total:27};
 var filas=[['CUB','esgrima',1,1,1,3.92,'naranja','entrenador'],['EGY','gimnasia',0,1,0,5.43,'rojo','tapado'],['GER','natacion',1,2,2,.31,'amarillo','inversion'],['JAM','atletismo',6,2,6,-.06,'azul',null],['AUT','ciclismo',1,0,2,1.14,'amarillo',null],['SMR','tiro',0,0,1,-.48,'amarillo',null],['BIH','tenis',0,0,0,0,'naranja',null]];
 var rows=filas.map(([k,d,o,p,b,i,color,id])=>({pais:PAISES.find(x=>x.codigo===k),deporte:DEPORTES.find(x=>x.codigo===d),oros:o,platas:p,bronces:b,fortuna:{indice:i},color,...(id?{noticia:{id,texto:'Una preparación diferente.',titulo:'Una preparación diferente'}}:{})}));
 var anterior={paises:{},deportes:{},globales:{},historial:[]};var portada=RTGPeriodico.generar(ed,rows,anterior,[],[]);assert.equal(portada.noticias[0].titular,'El olimpismo vuelve a la vida');assert.equal(portada.noticias.length,3);assert(portada.noticias[0].texto.includes('Jamaica'));assert(portada.noticias[0].texto.includes('Egipto'));assert(portada.noticias[0].texto.includes('9 oros'));assert.deepEqual(JSON.stringify(portada.noticias.slice(1).map(n=>n.paisCodigo)),JSON.stringify(['EGY','CUB']));assert(!portada.noticias.some(n=>/primer metal en la historia|primera vez que el país|Nunca antes había ganado|Hasta hoy ni siquiera/.test(n.texto)));assert.equal(RTGPeriodico.generar({...ed,anio:'1896'},rows,anterior,[],[]).noticias[0].enfoque,'inaugural');
 var primera={...ed,resultados:rows.map(x=>({paisCodigo:x.pais.codigo,paisNombre:x.pais.nombre,deporteCodigo:x.deporte.codigo,deporteNombre:x.deporte.nombre,color:x.color,fortunaIndice:x.fortuna.indice,oros:x.oros,platas:x.platas,bronces:x.bronces})),periodico:{leido:true,noticias:[{titular:'Jamaica descubre el sabor del oro'}],historias:portada.historias}};
 var c=crearEstadoInicialCarrera();c.historialEdiciones=[primera];var original=JSON.stringify(primera.resultados);assert(RTGPeriodico.repararInaugural(c));assert(!RTGPeriodico.repararInaugural(c));assert.equal(c.historialEdiciones[0].periodico.noticias.length,3);assert(c.historialEdiciones[0].periodico.leido);assert.equal(JSON.stringify(c.historialEdiciones[0].resultados),original);`);
 console.log('Atenas de Bosnia: 27 medallas, portada + Egipto y Cuba; archivo antiguo reparado una sola vez.');
}
function nuevo(seed=47){const e=entorno(seed);e.ejecutar(require('./inicio-historico.cjs'));return e;}
// Edición dirigida: Bosnia logra una medalla excepcional, dos candidatos al premio.
{
 const e=nuevo(2147),r=e.ejecutar,ui=id=>e.ids.get(id),boton=ui('continuarCelebracionC2147');
 r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('ESP');estadoCarrera.tutorialInicialVisto=true;estadoCarrera.nivel=2;estadoCarrera.logrosDesbloqueados=true;estadoCarrera.nombreDelegacion='Prueba';modoJuegoActual=MODO_CARRERA;
 // Angola es un candidato ficticio de prueba: no modificar el catálogo distribuido.
 if(!PAISES.some(p=>p.codigo==='ANG'))PAISES.push({...structuredClone(PAISES.find(p=>p.codigo==='SMR')),codigo:'ANG',nombre:'Angola',sin_medalla_olimpica:true,sin_oro_olimpico:true});
 guardarCarrera(estadoCarrera);RTGRetrocesoCarrera.preparar();deportesPartida=seleccionarDeportesCarrera();RTGLegadoAnfitrion.prepararEdicion(deportesPartida);
 var paises=[PAISES.find(p=>p.codigo==='BIH'),...RTGLegadoAnfitrion.orden().filter(p=>p.codigo!=='BIH')].slice(0,7);var deportes=[DEPORTES.find(d=>d.codigo==='esgrima'),...deportesPartida.filter(d=>d.codigo!=='esgrima')];asignaciones=RTGLegadoAnfitrion.asignarAutomatico(paises,deportes);resultadosJuegos=calcularResultadosEdicion();for(const x of resultadosJuegos){x.oros=0;x.platas=0;x.bronces=0;x.fortuna={...x.fortuna,...clasificarFortuna(0),indice:0};}
 var bosnia=resultadosJuegos.find(a=>a.pais.codigo==='BIH');bosnia.bronces=1;bosnia.fortuna={...bosnia.fortuna,...clasificarFortuna(8),indice:8};assert.equal(bosnia.deporte.codigo,'esgrima');
 var antes=JSON.stringify(estadoCarrera);`);
 const key=r('CLAVE_CARRERA');e.fallos.write=key;assert.throws(()=>r('registrarResultadosCarrera()'));r('assert.equal(JSON.stringify(estadoCarrera),antes)');e.fallos.write=null;
 r(`registrarResultadosCarrera();assert.equal(estadoCarrera.juegosDisputados,1);assert.equal(estadoCarrera.paisesDesbloqueados.length,11);assert.equal(estadoCarrera.fasePlantillaC214,'confirmacion');assert(desbloqueoPlantillaPendienteC214());assert.equal(RTGLegadoAnfitrion.estructural('BIH','esgrima'),1);assert.equal(RTGCelebracionesCarrera.pendientes()[0].tipo,'mejora');assert(RTGCelebracionesCarrera.pendientes().filter(p=>p.tipo==='logro').length>=2);assert(estadoCarrera.premioMedalleroC2140b.candidatos.length>=2);var ganador=estadoCarrera.premioMedalleroC2140b.pais;var colaInicial=JSON.stringify(RTGCelebracionesCarrera.pendientes());registrarResultadosCarrera();assert.equal(JSON.stringify(RTGCelebracionesCarrera.pendientes()),colaInicial);mostrarPantalla(pantallaResultados);assert(RTGCelebracionesCarrera.mostrar());`);
 assert.equal(ui('tituloCelebracionC2147').textContent,'El éxito inspira a una generación');assert(ui('detalleCelebracionC2147').textContent.includes('+1'));assert(ui('textoCelebracionC2147').textContent.includes('bronce'));
 e.fallos.write=key;boton.click();assert.equal(r('JSON.stringify(RTGCelebracionesCarrera.pendientes())'),r('colaInicial'));e.fallos.write=null;
 boton.click();assert.equal(r('RTGCelebracionesCarrera.pendientes()[0].tipo'),'logro');
 r(`RTGCelebracionesCarrera.cerrarModal();estadoCarrera=cargarCarrera();iniciarModoCarrera();`);
 assert(!ui('modalCelebracionC2147').classList.contains('oculto'));
 // Avanzar logros hasta llegar a la recompensa histórica.
 let pasos=0;while(boton.textContent!=='Desbloquear país'&&pasos++<20)boton.click();assert.equal(boton.textContent,'Desbloquear país');assert.equal(ui('tituloCelebracionC2147').textContent,'Rompiendo el medallero');
 e.fallos.write=key;boton.click();assert.equal(r('RTGCelebracionesCarrera.pendientes()[0].revelado'),false);e.fallos.write=null;
 boton.click();assert(boton.disabled);e.ruleta(7);r(`RTGCelebracionesCarrera.cerrarModal();estadoCarrera=cargarCarrera();iniciarModoCarrera();assert.equal(estadoCarrera.premioMedalleroC2140b.pais,ganador);assert(RTGCelebracionesCarrera.pendientes()[0].revelado);`);
 assert(!boton.disabled);assert(ui('detalleCelebracionC2147').textContent.includes(r('PAISES.find(p=>p.codigo===ganador).nombre')));
 pasos=0;while(r('RTGCelebracionesCarrera.pendientes().length')&&pasos++<30)boton.click();assert.equal(r('RTGCelebracionesCarrera.pendientes().length'),0);assert(!ui('pantallaDesbloqueoPlantillaC214').classList.contains('oculto'));assert(ui('textoDesbloqueoC214').textContent.includes('11'));
 r(`assert.equal(estadoCarrera.paisesDesbloqueados.filter(k=>k===ganador).length,1);assert.equal(RTGLegadoAnfitrion.estructural('BIH','esgrima'),1);assert(!RTGCelebracionesCarrera.mostrar());assert(confirmarPlantillaCarreraC214(obtenerPlantillaCarrera()));assert.equal(estadoCarrera.fasePlantillaC214,'activa');estadoCarrera=cargarCarrera();assert.equal(estadoCarrera.fasePlantillaC214,'activa');assert(!RTGCelebracionesCarrera.pendientes().length);assert(RTGRetrocesoCarrera.retroceder());assert.equal(estadoCarrera.juegosDisputados,0);assert.equal(estadoCarrera.paisesDesbloqueados.length,10);assert.equal(estadoCarrera.fasePlantillaC214,'atenas');assert(!RTGCelebracionesCarrera.pendientes().length);assert.equal(RTGLegadoAnfitrion.estructural('BIH','esgrima'),0);`);
 console.log('Mejora +1, logros consecutivos, sorteo de dos candidatos, recarga en ruleta, fallo de escritura, tutorial de 11 países y retroceso: OK.');
}
// Guardados antiguos: ninguna alerta retrospectiva si el premio ya se entregó,
// pero plantilla disponible al pasar de diez países; nivel 3 sin premio no activa.
{
 const e=nuevo(42),r=e.ejecutar;
 r(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialHistoricoPruebaC2146('ESP');estadoCarrera.nivel=2;estadoCarrera.paisesDesbloqueados.push('SMR');estadoCarrera.fasePlantillaC214='atenas';RTGGuardado.escribir(estadoCarrera);estadoCarrera=cargarCarrera();assert.equal(estadoCarrera.fasePlantillaC214,'confirmacion');assert(desbloqueoPlantillaPendienteC214());assert(!RTGCelebracionesCarrera.pendientes().length);var c=crearEstadoInicialCarrera();c.nivel=3;c.potenciaInicial='ESP';c.paisesDesbloqueados=['ESP',...PAISES_COMUNES_C201];c.plantillaActiva=[...c.paisesDesbloqueados];c.progresionC2117.resueltas[3]='sin_opciones';estadoCarrera=RTGGuardado.importar(JSON.stringify(c));assert.equal(estadoCarrera.fasePlantillaC214,'atenas');assert(!desbloqueoPlantillaPendienteC214());`);
 console.log('Migración de plantilla por número de países y nivel 3 sin incorporación: OK.');
}
