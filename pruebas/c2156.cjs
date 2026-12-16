/* C2.1.54 · Entrenamiento. */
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

const e=entorno(2156),r=e.ejecutar;
r(`estadoCarrera=crearEstadoInicialCarrera();assert(elegirPackInicialC201('BIH'));RTGInicioCarrera.avanzar('paises');RTGInicioCarrera.avanzar('deportes');RTGInicioCarrera.avanzar('completo');estadoCarrera.tutorialInicialVisto=true;modoJuegoActual=MODO_CARRERA;`);
e.ids.get('desbloquearEntrenamientoC2154').click();
for(let i=0;i<6&&e.ids.get('contenidoEntrenamientoC2154').classList.contains('ent-tutorial-c2155');i++)e.ids.get('contenidoEntrenamientoC2154').children.at(-1).onclick();
r(`assert(RTGEntrenamiento.estado().tutorial);var q=RTGEntrenamiento.asegurarOfertas();assert.equal(q.length,3);assert.equal(new Set(q.map(x=>x.pais)).size,3);assert.equal(JSON.stringify(q),JSON.stringify(RTGEntrenamiento.asegurarOfertas()));RTGGuardado.validar(estadoCarrera);assert(RTGEntrenamiento.iniciar(q[0].pais,q[0].deporte));assert(RTGEntrenamiento.abandonar());assert.equal(RTGEntrenamiento.penalizacion(q[0].pais,q[0].deporte),-1);RTGGuardado.validar(estadoCarrera);`);
console.log('Tutorial, ofertas persistentes, aceptación, abandono antes de Atenas: OK');
if(process.argv[2]){
const raw=fs.readFileSync(process.argv[2],'utf8'),s=entorno(2156),v=s.ejecutar;
v(`estadoCarrera=RTGGuardado.importar(${JSON.stringify(raw)});modoJuegoActual=MODO_CARRERA;guardarCambiosPlantillaC214({entrenamientoC2154:{version:1,prueba:true,tutorial:true,activo:null,anteriores:[]}});RTGEntrenamiento.migrar(estadoCarrera);RTGGuardado.validar(estadoCarrera);var extras=0,base=estadoCarrera.juegosDisputados;`);
for(let i=0;i<60;i++){
 try {v(`simularEdicionPruebaCarrera();RTGGuardado.validar(estadoCarrera);var h=estadoCarrera.historialEdiciones.at(-1);assert.equal(new Set(h.resultados.map(r=>r.paisCodigo)).size,h.resultados.length);assert(h.paisesSorteados.length>=h.resultados.length);if(deportesPartida.length>h.resultados.length)extras++;`);}catch(err){console.error('Fallo edición',i,v('JSON.stringify(RTGEntrenamiento.estado())'));throw err;}
}
console.log(v(`JSON.stringify({ediciones:estadoCarrera.juegosDisputados-base,extras,programas:RTGEntrenamiento.estado().anteriores.map(p=>({pais:p.pais,deporte:p.deporte,estado:p.estado,extra:p.extraordinario,desastre:p.desastroso,participaciones:p.intentos.length}))})`));
v(`var t=JSON.stringify(RTGEntrenamiento.estado());estadoCarrera=RTGGuardado.importar(RTGGuardado.textoGuardado());assert.equal(JSON.stringify(RTGEntrenamiento.estado()),t);assert(RTGRetrocesoCarrera.retroceder());RTGGuardado.validar(estadoCarrera);`);
console.log('Exportación, importación y retroceso: OK');
}
// Directed rule tests; synthetic outcomes, no modification of the sports engine.
const d=entorno(21561),u=d.ejecutar;
u(`estadoCarrera=crearEstadoInicialCarrera();assert(elegirPackInicialC201('BIH'));RTGInicioCarrera.avanzar('paises');RTGInicioCarrera.avanzar('deportes');RTGInicioCarrera.avanzar('completo');estadoCarrera.tutorialInicialVisto=true;modoJuegoActual=MODO_CARRERA;RTGLegadoAnfitrion.migrar(estadoCarrera);var origen=structuredClone(estadoCarrera), c;
function caso(hibrido,descuento=false){c=estadoCarrera=structuredClone(origen);c.juegosDisputados=18;c.historialEdiciones=Array.from({length:18},(_,i)=>({edicion:i+1,anio:SEDES_HISTORICAS[i].anio,ciudad:SEDES_HISTORICAS[i].ciudad,resultados:[]}));c.paisesDesbloqueados=PAISES.filter(estaActivo).map(p=>p.codigo);c.deportesDesbloqueados=DEPORTES.filter(estaActivo).map(d=>d.codigo);var p=PAISES.flatMap(p=>DEPORTES.filter(estaActivo).map(d=>RTGEntrenamiento.programa(c,p.codigo,d.codigo))).find(p=>p&&p.hibrido===hibrido&&(hibrido||p.deporte==='atletismo'&&p.destino>=7));c.plantillaActiva=[p.pais,...c.plantillaActiva.filter(k=>k!==p.pais)].slice(0,10);c.entrenamientoC2154={version:2,prueba:true,tutorial:true,activo:{...p,id:'training:test:'+p.pais+':'+p.deporte,inicio:18-p.preparacion,estado:'validacion',restantes:0,intentos:[],pausas:[],validacion:18,fin:null,aplicado:0,provisional:p.destino-p.base,decisionExcelencia:null,esperaDecision:false,extraordinario:false,desastroso:false,resolucionVista:true,descuento},anteriores:[],ofertas:null,ofertasVistas:false,memoria:[],esperaHasta:0,recompensa:null};return c.entrenamientoC2154.activo;}
function cerrar(participa,aparece,m=0){const prev=structuredClone(c),p=RTGEntrenamiento.activo(c),n=++c.juegosDisputados,reg={edicion:n,anio:SEDES_HISTORICAS[n-1]?.anio??2096,ciudad:'Prueba',resultados:participa?[{paisCodigo:p.pais,deporteCodigo:p.deporte,oros:m,platas:0,bronces:0,notaCompeticion:p.destino}]:[],plantillaGestion:[...prev.plantillaActiva],paisesSorteados:aparece?[p.pais]:[]};c.historialEdiciones.push(reg);RTGEntrenamiento.cerrar(c,reg,prev);RTGEntrenamiento.validar(c);return RTGEntrenamiento.activo(c);}
var p=caso(true);for(let i=0;i<5;i++)cerrar(false,false);assert.equal(RTGEntrenamiento.activo().intentos.length,0);assert.equal(RTGEntrenamiento.activo().pausas.length,5);for(let i=0;i<5;i++)cerrar(false,true);assert.equal(c.entrenamientoC2154.anteriores[0].estado,'fallido');assert(!c.entrenamientoC2154.anteriores[0].desastroso);
p=caso(true);cerrar(false,true);cerrar(false,false);assert(!RTGEntrenamiento.advertenciaMitad(RTGEntrenamiento.activo()));cerrar(false,true);assert(RTGEntrenamiento.advertenciaMitad(RTGEntrenamiento.activo()));cerrar(true,true);cerrar(false,false);cerrar(false,true);cerrar(false,true);assert.equal(c.entrenamientoC2154.anteriores[0].estado,'completado');
p=caso(true);cerrar(true,true,1);assert.equal(c.entrenamientoC2154.anteriores[0].estado,'completado');assert.equal(c.entrenamientoC2154.anteriores[0].intentos.length,1);
p=caso(false);for(let i=0;i<3;i++)cerrar(false,true);assert(c.entrenamientoC2154.anteriores[0].desastroso);assert(RTGEntrenamiento.bloqueo(c,p.pais,'natacion').includes('100'));assert.equal(RTGLegadoAnfitrion.estructural(p.pais,p.deporte,c),0);
p=caso(false,true);for(let i=0;i<3;i++)cerrar(false,true);assert(c.entrenamientoC2154.anteriores[0].desastroso);
p=caso(false);c.plantillaActiva=c.plantillaActiva.filter(k=>k!==p.pais);cerrar(false,false);assert.equal(RTGEntrenamiento.activo().intentos.length,1);assert(RTGEntrenamiento.activo().intentos[0].fueraPlantilla);RTGEntrenamiento.migrar(c);assert.equal(RTGEntrenamiento.activo().intentos.length,1);assert(RTGEntrenamiento.actualidad(c).detalleRojo);c.plantillaActiva.push(p.pais);cerrar(false,false);assert.equal(RTGEntrenamiento.activo().intentos.length,1);console.log('Omisión voluntaria consume, migración conserva y ausencia en draft pausa: OK');
p=caso(false);cerrar(false,false);cerrar(false,true);cerrar(false,true);assert.equal(RTGEntrenamiento.activo().intentos.length,2);cerrar(false,true);assert(c.entrenamientoC2154.anteriores[0].desastroso);
p=caso(false);var max=DEPORTES.find(x=>x.codigo===p.deporte).tamanoSimulacion;cerrar(true,true,max);if(!RTGEntrenamiento.activo().esperaDecision)cerrar(true,true,max);assert(RTGEntrenamiento.activo().esperaDecision);RTGEntrenamiento.activo().esperaDecision=false;RTGEntrenamiento.activo().decisionExcelencia='excelencia';while(RTGEntrenamiento.activo())cerrar(true,true,max);assert(c.entrenamientoC2154.anteriores[0].extraordinario);assert(c.entrenamientoC2154.recompensa);assert(RTGEntrenamiento.especiales(c).every(q=>q.descuento&&(q.pais===p.pais||q.deporte===p.deporte)&&q.preparacion===Math.max(1,Math.floor(RTGEntrenamiento.programa(c,q.pais,q.deporte).preparacion/2))));
console.log('Reglas dirigidas: mejora mínima, avisos, primera medalla, desastre con omisiones, descuento, ausencia sin consumo, excelencia y recompensa OK');
p=caso(false);var k=obtenerPlantillaCarrera(c)[0],q=RTGEntrenamiento.programa(c,k,'tenis_mesa')||RTGEntrenamiento.programa(c,k,'tiro');var candidato=DEPORTES.find(d=>estaActivo(d)&&!['atletismo','natacion'].includes(d.codigo)&&RTGEntrenamiento.programa(c,k,d.codigo));q=RTGEntrenamiento.programa(c,k,candidato.codigo);Object.assign(c.entrenamientoC2154.activo,q,{inicio:18-q.preparacion,provisional:q.destino-q.base});assert.equal(RTGEntrenamiento.peso(k,c),2);var ds;for(let i=0;i<100;i++){ds=seleccionarDeportesCarrera();if(ds.deporteExtraEntrenamiento)break;}assert(ds.deporteExtraEntrenamiento);assert.equal(ds.length,ds.plazasEntrenamiento+1);var pl=obtenerPlantillaCarrera(c).slice(0,ds.plazasEntrenamiento);assert.equal(RTGLegadoAnfitrion.emparejar(c,pl,ds.map(d=>d.codigo)).size,ds.plazasEntrenamiento);console.log('Alternativa adicional: '+ds.length+' deportes / '+ds.plazasEntrenamiento+' plazas, emparejamiento legal OK');`);
