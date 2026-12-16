/* Node: pruebas de consolidación y equivalencia con la versión anterior.
   Uso: node pruebas/c210.cjs [ruta a la versión original] [ediciones por partida]
   No requiere navegador ni toca el almacenamiento real. */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert/strict'), crypto = require('crypto');
const actual = path.resolve(__dirname, '..');
const original = process.argv[2] && path.resolve(process.argv[2]);
const cantidad = Number(process.argv[3] || 100);
function entorno(raiz, semilla = 20261205) {
  const storage = new Map(), fallos = {get:false, write:null};
  const dummy = {addEventListener(){},classList:{add(){},remove(){},toggle(){},contains(){return false}},style:{},replaceChildren(){},querySelector(){return dummy},querySelectorAll(){return []},append(){},appendChild(){},setAttribute(){},children:[]};
  const document = {querySelector(){return dummy},querySelectorAll(){return []},getElementById(){return dummy},createElement(){return {...dummy,style:{},children:[]}},addEventListener(){}};
  const avisos=[];
  const ctx=vm.createContext({console:{...console,error(){},warn(){}},structuredClone,document,window:{addEventListener(){},alert(x){avisos.push(x)}},localStorage:{getItem:k=>{if(fallos.get)throw Error('Storage bloqueado');return storage.get(k)??null},setItem:(k,v)=>{if(fallos.write===k)throw Error('QuotaExceededError');storage.set(k,v)},removeItem:k=>storage.delete(k)},setTimeout(){},clearTimeout(){},assert});
  const ejecutar = s => vm.runInContext(s,ctx);
  ejecutar(`let semillaPrueba=${semilla}>>>0;Math.random=()=>{semillaPrueba=(Math.imul(1664525,semillaPrueba)+1013904223)>>>0;return semillaPrueba/4294967296}; const FechaReal=Date; Date=class extends FechaReal{constructor(...a){super(...(a.length?a:['2026-12-05T12:00:00Z']))}static now(){return 1796472000000}};`);
  for(const f of ['datos/deportes.js','datos/paises.js','datos/sedes.js','js/base.js','js/utilidades.js','js/motor.js','js/records.js','js/logros.js','js/redaccion.js','js/periodico.js','js/guardado-carrera.js','js/carrera.js','js/desafios.js','js/draft.js','js/noticias.js','js/simulacion.js','js/pruebas-carrera.js']) {
    if(f==='js/guardado-carrera.js'&&!fs.existsSync(path.join(raiz,f)))continue;
    vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
  }
  return {ejecutar,storage,fallos,avisos};
}
const clave='rtg_c201_estadoCarrera', respaldo=clave+'_respaldo';
function iniciar(e,p='ESP'){e.ejecutar(`estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialC201('${p}');`);}
function snapshot(e){const c=JSON.parse(e.ejecutar('JSON.stringify(estadoCarrera)'));delete c.version;return c;}
function firma(e){return crypto.createHash('sha256').update(JSON.stringify(snapshot(e))).digest('hex')}
const e=entorno(actual);iniciar(e);
e.ejecutar('simularEdicionPruebaCarrera()');
assert.equal(snapshot(e).juegosDisputados,1);
const inicial=e.storage.get(clave);
assert.equal(JSON.parse(inicial).version,3);
assert(e.storage.has(respaldo));
// La misma llamada de registro no vuelve a conceder medallas o XP.
e.ejecutar('registrarResultadosCarrera()');assert.equal(e.storage.get(clave),inicial);
// Error editorial: se guarda el resultado sin portada, no se pierden datos.
e.ejecutar(`const generarOriginal=RTGPeriodico.generar;RTGPeriodico.generar=()=>{throw Error('fallo editorial deliberado')};simularEdicionPruebaCarrera();RTGPeriodico.generar=generarOriginal;`);
assert.equal(snapshot(e).juegosDisputados,2);assert(snapshot(e).historialEdiciones[1].periodicoError);assert(!snapshot(e).historialEdiciones[1].periodico);
// Error al escribir: estado en memoria y disco vuelven a la última edición válida.
const antes=e.storage.get(clave);e.fallos.write=clave;
assert.throws(()=>e.ejecutar('simularEdicionPruebaCarrera()'),/Quota/);assert.equal(e.storage.get(clave),antes);assert.equal(snapshot(e).juegosDisputados,2);e.fallos.write=null;
e.ejecutar('registrarResultadosCarrera()');assert.equal(snapshot(e).juegosDisputados,3);
const bueno=e.storage.get(clave);
// Error de copia por cuota: no se pisa la partida anterior.
e.fallos.write=respaldo;assert.throws(()=>e.ejecutar('RTGGuardado.escribir({...estadoCarrera,nombreDelegacion:"Prueba"})'),/Quota/);assert.equal(e.storage.get(clave),bueno);e.fallos.write=null;
// JSON corrupto, versión futura, objeto incompleto y manipulación del historial.
for(const roto of ['{', '{}',JSON.stringify({...JSON.parse(bueno),version:999}), JSON.stringify({...JSON.parse(bueno),historialEdiciones:[]})]){
  e.storage.set(clave,roto);assert.equal(e.ejecutar('cargarCarrera()'),null);assert.equal(e.storage.get(clave),roto);
  assert.throws(()=>e.ejecutar('RTGGuardado.escribir(estadoCarrera)'));assert.equal(e.storage.get(clave),roto);
}
e.storage.set(clave,bueno);e.fallos.get=true;assert.equal(e.ejecutar('cargarCarrera()'),null);e.fallos.get=false;assert.equal(e.storage.get(clave),bueno);
// Validación/importación, sin reemplazar el original si hay errores.
for(const roto of ['{}','{"__proto__":{}}',JSON.stringify({...JSON.parse(bueno),nombreDelegacion:'<img onerror=alert(1)>'})]){
  assert.throws(()=>e.ejecutar(`RTGGuardado.importar(${JSON.stringify(roto)})`));assert.equal(e.storage.get(clave),bueno);
}
const anterior=JSON.parse(bueno);anterior.version=2;anterior.nombreDelegacion='Delegación de prueba';anterior.cabecerasPeriodico={pioneros:'Mi periódico'};
e.ejecutar(`estadoCarrera=RTGGuardado.importar(${JSON.stringify(JSON.stringify(anterior))})`);
assert.equal(snapshot(e).nombreDelegacion,'Delegación de prueba');assert.equal(snapshot(e).cabecerasPeriodico.pioneros,'Mi periódico');assert.equal(JSON.parse(e.storage.get(clave)).version,3);assert.equal(e.storage.get(respaldo),bueno);
e.storage.set(clave,'dañado');e.ejecutar('estadoCarrera=RTGGuardado.recuperar()');assert.equal(snapshot(e).juegosDisputados,3);assert.equal(e.storage.get(respaldo),bueno);
console.log('OK: migración v2, importación, recuperación, lectura bloqueada, cuota principal y de respaldo, JSON inválido, historial incoherente, fallo editorial y registro duplicado.');
// Comparación exacta de estados completos con las mismas semillas. El guardado
// conserva la misma clave, y se excluye solamente el número de versión.
let total=0,max=0;
for(let i=0;i<10;i++){
  const p=['ESP','FRA','JPN'][i%3], a=entorno(actual,12345+i), b=original?entorno(original,12345+i):null;
  iniciar(a,p);if(b)iniciar(b,p);
  for(let j=0;j<cantidad;j++){
    a.ejecutar('simularEdicionPruebaCarrera()');if(b){b.ejecutar('simularEdicionPruebaCarrera()');assert.equal(firma(a),firma(b),`Diferencia en semilla ${i}, edición ${j+1}`);assert.equal(a.ejecutar('semillaPrueba'),b.ejecutar('semillaPrueba'));}
    total++;
  }
  const c=snapshot(a);assert.equal(c.juegosDisputados,cantidad);assert.equal(c.historialEdiciones.length,cantidad);assert(c.historialEdiciones.every(x=>x.periodico?.noticias.length));
  max=Math.max(max,Buffer.byteLength(a.storage.get(clave),'utf8'));
  assert(a.ejecutar('cargarCarrera()'));console.log(`Partida ${i+1} (${p}): ${cantidad} ediciones, ${c.medalleroTotal.oros} oros, ${c.logrosConseguidos.length} logros.`);
}
console.log(`${total} ediciones ${original?'idénticas a la versión original':'comprobadas sin referencia'}. Mayor guardado UTF-8: ${max} bytes.`);
// Otros modos: mismo draft/resultado rápido y desafío, con semillas fijas.
if(original){
  for(const modo of ['MODO_PARTIDA_RAPIDA','MODO_DESAFIO_DIARIO']){
    const a=entorno(actual,6789),b=entorno(original,6789);
    const codigo=`modoJuegoActual=${modo};deportesPartida=seleccionarDeportes();paisesPendientes=mezclar(PAISES.filter(estaActivo));asignaciones=[];for(const deporte of deportesPartida){const pais=paisesPendientes.shift();asignaciones.push({pais,deporte,color:obtenerColor(obtenerNotaPais(pais,deporte.codigo),deporte.codigo)});} JSON.stringify(calcularResultadosEdicion())`;
    assert.equal(a.ejecutar(codigo),b.ejecutar(codigo));assert.equal(a.ejecutar('semillaPrueba'),b.ejecutar('semillaPrueba'));console.log('Resultado exacto '+modo);
  }
}
