const fs=require('fs'), vm=require('vm'), assert=require('assert');
process.chdir(require('path').join(__dirname, '..'));
const storage=new Map([['roadToGold_estadoCarrera','beta-preservada']]);
const dummy={addEventListener(){},classList:{add(){},remove(){},toggle(){},contains(){return false}},style:{},replaceChildren(){},querySelector(){return dummy},querySelectorAll(){return []},append(){},appendChild(){},setAttribute(){},children:[]};
const document={querySelector(){return dummy},querySelectorAll(){return []},createElement(){return {...dummy,style:{},children:[]}},addEventListener(){}};
const ctx=vm.createContext({console,structuredClone,document,window:{addEventListener(){}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},setTimeout(){},clearTimeout(){},assert});
for(const f of ['datos/deportes.js','datos/paises.js','datos/sedes.js','js/base.js','js/utilidades.js','js/motor.js','js/logros.js','js/redaccion.js','js/periodico.js','js/carrera.js','js/draft.js']) vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
vm.runInContext(`
for(const codigo of POTENCIAS_INICIALES_C201){
 estadoCarrera=crearEstadoInicialCarrera();
 assert.equal(estadoCarrera.paisesDesbloqueados.length,0);
 assert(elegirPackInicialC201(codigo));
 assert(!elegirPackInicialC201('ESP'));
 assert.equal(estadoCarrera.paisesDesbloqueados.length,10);
 assert(validarPlantillaCarrera(estadoCarrera.plantillaActiva));
 const restaurada=cargarCarrera();
 assert.equal(restaurada.potenciaInicial,codigo);
 assert.equal(restaurada.plantillaActiva.length,10);
 modoJuegoActual=MODO_CARRERA;
 deportesPartida=seleccionarDeportesCarrera();
 assert.equal(deportesPartida.length,7);
 const antes=obtenerPaisesDisponiblesPartida().map(p=>p.codigo);
 estadoCarrera.paisesDesbloqueados.push('USA');
 assert.deepEqual(obtenerPaisesDisponiblesPartida().map(p=>p.codigo),antes);
 assert(!validarPlantillaCarrera([...estadoCarrera.plantillaActiva,'USA']));
 assert(!validarPlantillaCarrera(estadoCarrera.plantillaActiva.slice(1)));
 assert(!validarPlantillaCarrera([...estadoCarrera.plantillaActiva.slice(1),'CHN']));
 seleccionPlantillaC201=[...estadoCarrera.plantillaActiva.slice(1),'USA'];
 assert(validarPlantillaCarrera(seleccionPlantillaC201));
 assert(guardarPlantillaC201());
 estadoCarrera=cargarCarrera();
 assert(obtenerPaisesDisponiblesPartida().some(p=>p.codigo==='USA'));
 assert(!obtenerPaisesDisponiblesPartida().some(p=>p.codigo===codigo));
 // Actual weighted draw and actual engine; one edition, including historical result recording.
 paisesPendientes=mezclar(obtenerPaisesDisponiblesPartida());asignaciones=[];
 for(const deporte of deportesPartida){const pais=extraerSiguientePaisCondicionado();asignaciones.push({pais,deporte,color:obtenerColor(obtenerNotaPais(pais,deporte.codigo),deporte.codigo)});}
 assert.equal(new Set(asignaciones.map(a=>a.pais.codigo)).size,7);
 resultadosJuegos=asignaciones.map(a=>{let nota=obtenerNotaPais(a.pais,a.deporte.codigo);let resultado=simularDeporteExperimentalDetallado(nota,a.deporte.tamanoSimulacion,a.deporte.variabilidad);return {...a,...resultado,fortuna:calcularFortunaResultado(nota,a.deporte.tamanoSimulacion,a.deporte.variabilidad,resultado)}});
 const resumen=registrarResultadosCarrera();
 assert.equal(estadoCarrera.juegosDisputados,1);
 assert.equal(cargarCarrera().juegosDisputados,1); assert(cargarCarrera().historialEdiciones[0].periodico.noticias.length>0);
 assert.equal(estadoCarrera.historialEdiciones[0].plantillaActiva.length,10);
 // progression size
 estadoCarrera.deportesDesbloqueados.push('remo','futbol','piraguismo','escalada');estadoCarrera.ochoParticipantesDesbloqueados=true;
 assert.equal(seleccionarDeportesCarrera().length,8);
 console.log('Pack',codigo,': OK (persistencia, reemplazo, motor, registro, 8 deportes)');
}
assert.equal(localStorage.getItem('roadToGold_estadoCarrera'),'beta-preservada');
modoJuegoActual=MODO_PARTIDA_RAPIDA;assert.equal(obtenerPaisesDisponiblesPartida().length,PAISES.filter(estaActivo).length);assert.equal(seleccionarDeportes().length,7);
console.log('Producción intacta; modo rápido mantiene pool completo.');
`,ctx);
vm.runInContext(`
const ed={edicion:1,anio:1896,ciudad:'Atenas',oros:1,platas:0,bronces:0,total:1};
const r={pais:PAISES.find(p=>p.codigo==='FIJ'),deporte:DEPORTES.find(d=>d.codigo==='atletismo'),color:'rojo',oros:1,platas:0,bronces:0,fortuna:{indice:3},noticia:{titulo:'Preparación',texto:'Una previa'},historiaFinal:{texto:'Un desenlace'}};
const portada=RTGPeriodico.generar(ed,[r],{paises:{},deportes:{}},[{tipo:'record_deporte_oros',paisNombre:'Fiji',nombre:'Récord de oros',valor:1}],[{nombre:'Logro de prueba'}]);
assert.equal(portada.noticias.length,2);assert.equal(portada.noticias[0].relevancia,100);assert(portada.noticias[0].fuentes.includes('narrativa'));assert(portada.noticias[0].fuentes.includes('récord'));assert(portada.noticias[1].fuentes.includes('logro'));
assert.equal(RTGPeriodico.era(1972),'renacimiento');assert.equal(RTGPeriodico.era(1976),'expansion');assert.equal(RTGPeriodico.era(2028),'futuro');
RTGPeriodico.abrir();RTGPeriodico.mover(-1);RTGPeriodico.mover(1);assert(cargarCarrera().historialEdiciones[0].periodico.leido);
console.log('Periódico: fuentes, agrupación, eras, navegación y lectura persistente OK');
`,ctx);
// Reproducible sample of initial pack balance using actual draft selection weights and motor, greedy colour/note selection.
vm.runInContext(`
let semilla=28112026; Math.random=()=>{semilla=(Math.imul(1664525,semilla)+1013904223)>>>0;return semilla/4294967296};
modoJuegoActual=MODO_CARRERA;
for(const codigo of POTENCIAS_INICIALES_C201){
 estadoCarrera=crearEstadoInicialCarrera();elegirPackInicialC201(codigo);
 let total=0, oros=0, rojos=0, sinMedalla=0;
 const muestras=2000;
 for(let i=0;i<muestras;i++){
  deportesPartida=seleccionarDeportesCarrera();paisesPendientes=mezclar(obtenerPaisesDisponiblesPartida());asignaciones=[];
  let med=0;
  while(asignaciones.length<7){let pais=extraerSiguientePaisCondicionado();const orden=['rojo','naranja','amarillo','verde','azul'];let deporte=obtenerDeportesLibresDraft().sort((a,b)=>{let na=obtenerNotaPais(pais,a.codigo),nb=obtenerNotaPais(pais,b.codigo);return orden.indexOf(obtenerColor(nb,b.codigo))-orden.indexOf(obtenerColor(na,a.codigo))||nb-na||b.tamanoSimulacion-a.tamanoSimulacion})[0];let nota=obtenerNotaPais(pais,deporte.codigo);let color=obtenerColor(nota,deporte.codigo);asignaciones.push({pais,deporte,color});if(color==='rojo')rojos++;let r=simularDeporte(nota,deporte.tamanoSimulacion,deporte.variabilidad);med+=r.oros+r.platas+r.bronces;oros+=r.oros;}
  total+=med;if(!med)sinMedalla++;
 }
 console.log(JSON.stringify({codigo,muestras,medallas:total/muestras,oros:oros/muestras,rojos:rojos/muestras,sinMedalla}));
}
`,ctx);
