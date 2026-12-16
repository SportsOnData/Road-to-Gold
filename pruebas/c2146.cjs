/* C2.1.46 · Inicio procedural, UI, persistencia y Carrera real. */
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





const e=entorno(2146),r=e.ejecutar;
r(`var dbAntes=JSON.stringify(PAISES),deportesAntes=JSON.stringify(DEPORTES);
var activos=PAISES.filter(estaActivo), programa=RTGInicioCarrera.prepararCatalogo(), porId=new Map(programa.map(x=>[x.p.codigo,x]));
var resultados=[];for(const p of activos){const distintos=new Set();let min=Infinity,max=-Infinity;
  for(let i=0;i<60;i++){let pack=RTGInicioCarrera.generar(p.codigo);assert(pack,'Sin pack para '+p.codigo);assert.equal(pack[0],p.codigo);let q=RTGInicioCarrera.evaluar(pack.map(k=>porId.get(k)));assert(q.valido,JSON.stringify(q));assert.equal(pack.length,10);assert.equal(new Set(pack).size,10);distintos.add(pack.slice(1).sort().join(','));min=Math.min(min,q.g);max=Math.max(max,q.g);}
  assert(distintos.size>=45,p.codigo+' diversidad insuficiente');resultados.push({id:p.codigo,distintos:distintos.size,min,max});}
assert.equal(JSON.stringify(PAISES),dbAntes);assert.equal(JSON.stringify(DEPORTES),deportesAntes);
assert(!RTGInicioCarrera.generar('ZZZ'));assert(RTGInicioCarrera.buscar('espana').some(p=>p.codigo==='ESP'));assert(RTGInicioCarrera.buscar('JPN').some(p=>p.codigo==='JPN'));assert(!RTGInicioCarrera.buscar('ZZZ').length);
assert.equal(RTGInicioCarrera.complementariedad(Array.from({length:10},()=>({utiles:[true,false,false,false,false,false,false]}))).asignaciones,1);
assert.equal(RTGInicioCarrera.complementariedad(Array.from({length:7},(_,i)=>({utiles:Array.from({length:7},(_,j)=>i===j)}))).asignaciones,7);
`);
const resultados=JSON.parse(r('JSON.stringify(resultados)'));console.log(`${resultados.length} emblemas × 60 packs: ${resultados.length*60} válidos; diversidad mínima ${Math.min(...resultados.map(x=>x.distintos))}/60. Fuerzas dentro de bandas; catálogo intacto.`);
// Nueva Carrera desde el menú: búsqueda, confirmación, cartas y persistencia de etapas.
r(`iniciarModoCarrera();assert.equal(estadoCarrera.potenciaInicial,'');assert(!estadoCarrera.inicioProceduralC2146);assert(!document.getElementById('pantallaPackC201').classList.contains('oculto'));document.getElementById('buscarEmblemaC2146').value='espana';`);
e.ids.get('buscarEmblemaC2146').eventos.input[0]();assert.equal(e.ids.get('opcionesPackC201').children.length,1);
e.ids.get('opcionesPackC201').children[0].click();assert.equal(e.ids.get('confirmarEmblemaNombre').textContent,'España');
e.ids.get('confirmarEmblemaNo').click();assert.equal(r('estadoCarrera.potenciaInicial'),'');
e.ids.get('opcionesPackC201').children[0].click();
e.fallos.write='rtg_c201_estadoCarrera';e.ids.get('confirmarEmblemaSi').click();assert.equal(r('estadoCarrera.potenciaInicial'),'');assert.equal(r('estadoCarrera.paisesDesbloqueados.length'),0);e.fallos.write=null;
e.ids.get('confirmarEmblemaSi').click();r(`assert.equal(estadoCarrera.emblemCountryId,'ESP');assert.equal(estadoCarrera.inicioProceduralC2146.fase,'oculto');var packGuardado=JSON.stringify(estadoCarrera.paisesDesbloqueados);assert(!RTGInicioCarrera.elegir('USA'));assert(!RTGInicioCarrera.avanzar('deportes'));`);
assert.equal(e.ids.get('inicioColeccionCartas').children.length,10);assert.equal(e.ids.get('inicioColeccionCartas').children.filter(c=>c.classList.contains('revelada')).length,1);
r(`iniciarModoCarrera();assert.equal(JSON.stringify(estadoCarrera.paisesDesbloqueados),packGuardado);assert.equal(estadoCarrera.inicioProceduralC2146.fase,'oculto');`);
e.ids.get('revelarPaisesC2146').click();assert.equal(e.ids.get('inicioColeccionCartas').children.filter(c=>c.classList.contains('revelada')).length,10);
r(`iniciarModoCarrera();assert.equal(estadoCarrera.inicioProceduralC2146.fase,'paises');assert.equal(JSON.stringify(estadoCarrera.paisesDesbloqueados),packGuardado);`);
e.ids.get('revelarDeportesC2146').click();assert.equal(e.ids.get('inicioDeportesCartas').children.length,7);
r(`estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));iniciarModoCarrera();assert.equal(estadoCarrera.inicioProceduralC2146.fase,'deportes');assert.equal(JSON.stringify(estadoCarrera.paisesDesbloqueados),packGuardado);`);
e.ids.get('inicioComenzarC2146').click();r(`assert(estadoCarrera.tutorialInicialVisto);assert.equal(estadoCarrera.inicioProceduralC2146.fase,'completo');assert.equal(estadoCarrera.emblemCountryId,'ESP');assert.equal(JSON.stringify(estadoCarrera.paisesDesbloqueados),packGuardado);assert.equal(estadoCarrera.juegosDisputados,0);`);
console.log('Pantalla real con DOM simulado: búsqueda sin tildes, cancelar, fallo de guardado, confirmación, revelaciones, importación y comienzo sin reroll OK.');
// Nuevas Carreras: logros personalizados y compatibilidad histórica.
const x=entorno(31),rx=x.ejecutar;
rx(`estadoCarrera=crearEstadoInicialCarrera();assert(elegirPackInicialC201('EGY'));assert(RTGInicioCarrera.avanzar('paises'));assert(RTGInicioCarrera.avanzar('deportes'));assert(RTGInicioCarrera.avanzar('completo'));var logro=obtenerLogroPorId('cien_medallas_espana');assert.equal(logro.pais,'EGY');assert(logro.descripcion.includes('Egipto'));assert.equal(logro.experiencia,600);assert.equal(logro.objetivo,100);estadoCarrera.estadisticasLogros.medallasPorPais={ESP:150,EGY:99};assert(!comprobarLogroActivo(logro,{}));estadoCarrera.estadisticasLogros.medallasPorPais.EGY=100;assert(comprobarLogroActivo(logro,{}));assert.equal(calcularProgresoLogro(logro,{}).actual,100);`);
rx(`var nueva=JSON.stringify(estadoCarrera);var vieja=crearEstadoInicialCarrera();vieja.potenciaInicial='ESP';vieja.paisesDesbloqueados=['ESP',...PAISES_COMUNES_C201];vieja.plantillaActiva=[...vieja.paisesDesbloqueados];delete vieja.emblemCountryId;delete vieja.inicioProceduralC2146;estadoCarrera=RTGGuardado.importar(JSON.stringify(vieja));assert.equal(estadoCarrera.emblemCountryId,'ESP');assert.equal(JSON.stringify(estadoCarrera.paisesDesbloqueados),JSON.stringify(vieja.paisesDesbloqueados));assert.equal(obtenerLogroPorId('cien_medallas_espana').nombre,'La Roja olímpica');estadoCarrera=RTGGuardado.importar(nueva);assert.equal(obtenerLogroPorId('cien_medallas_espana').pais,'EGY');`);
console.log('Logro del emblema y guardado anterior intactos.');
// Una Carrera real por país frontera, 5 ediciones con San Luis y recompensas.
for(const codigo of ['ESP','USA','CHN','AUS','EGY','ARG','JAM','ETH','SMR']){
 const t=entorno(2146),run=t.ejecutar;
 run(`estadoCarrera=crearEstadoInicialCarrera();assert(elegirPackInicialC201('${codigo}'));RTGInicioCarrera.avanzar('paises');RTGInicioCarrera.avanzar('deportes');RTGInicioCarrera.avanzar('completo');var inicial=JSON.stringify(estadoCarrera.inicioProceduralC2146.pack),db=JSON.stringify(PAISES);for(let i=0;i<5;i++){simularEdicionPruebaCarrera();assert.equal(estadoCarrera.juegosDisputados,i+1);estadoCarrera=RTGGuardado.importar(JSON.stringify(estadoCarrera));assert.equal(estadoCarrera.emblemCountryId,'${codigo}');assert.equal(JSON.stringify(estadoCarrera.inicioProceduralC2146.pack),inicial);assert.equal(JSON.stringify(PAISES),db);}assert(estadoCarrera.eventoSanLuis1904?.completado);`);
 console.log('5 ediciones reales y exportación/importación: '+codigo);
}

const reservados=entorno(222,{BIH:{tipo:'reservado',logroId:'rompiendo_medallero',recompensaAlternativa:'Otra incorporación'},SMR:{tipo:'exclusivo',logroId:'evento_futuro'}}),rr=reservados.ejecutar;
rr(`assert(RTGInicioCarrera.buscar('bosnia').length===1);assert(!RTGInicioCarrera.buscar('san marino').length);assert(RTGInicioCarrera.aviso(PAISES.find(p=>p.codigo==='BIH')).includes('Otra incorporación'));assert(!RTGInicioCarrera.generar('SMR'));assert(RTGInicioCarrera.generar('BIH')[0]==='BIH');for(let i=0;i<30;i++){const p=RTGInicioCarrera.generar('ESP');assert(p&&!p.includes('BIH')&&!p.includes('SMR'));}estadoCarrera=crearEstadoInicialCarrera();assert(elegirPackInicialC201('ESP'));assert(!RTGProgresionCarrera.candidatos(estadoCarrera).some(p=>['BIH','SMR'].includes(p.codigo)));assert(RTGInicioCarrera.desbloqueoPorLogro(PAISES.find(p=>p.codigo==='BIH'),'rompiendo_medallero'));assert(!RTGInicioCarrera.desbloqueoPorLogro(PAISES.find(p=>p.codigo==='SMR'),'rompiendo_medallero'));`);
console.log('Tipos futuros de país: selección, exclusión de compañeros, progresión normal y aviso de logro verificados con datos ficticios.');
rx(`estadoCarrera=RTGGuardado.importar(nueva);simularEdicionPruebaCarrera();assert(RTGRetrocesoCarrera.retroceder());assert.equal(estadoCarrera.emblemCountryId,'EGY');assert.equal(estadoCarrera.inicioProceduralC2146.fase,'completo');assert.equal(estadoCarrera.juegosDisputados,0);`);
console.log('Retroceso a antes de Atenas conserva emblema y colección.');
