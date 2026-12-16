/* C2.1.63 · Historial de marcas absolutas y celebración persistente. */
const assert=require('assert/strict'),fs=require('fs');
const {entorno}=require('./c2159.cjs');
const e=entorno(2163),r=e.ejecutar;
r(`
function fila(i,o,p,b){return {edicion:i,ciudad:'Sede '+i,anio:1896+4*(i-1),sede:{ciudad:'Sede '+i,anio:1896+4*(i-1),pais:'España',codigoPais:'ESP'},oros:o,platas:p,bronces:b,total:o+p+b,resultados:[]};}
var hist=[fila(1,2,2,2),fila(2,2,3,2),fila(3,3,2,2),fila(4,1,1,1),fila(5,0,1,1),fila(6,0,0,0),fila(7,4,3,3),fila(8,5,4,4),fila(9,6,5,5),fila(10,6,5,5),fila(11,7,5,5)];
var c={historialEdiciones:hist,juegosDisputados:hist.length},antes=JSON.stringify(c),a=historialRecordsDelegacionC2163(c);
assert.deepEqual(Array.from(a.medallas,x=>x.valor),[6,7,10,13,16,17]);
assert.deepEqual(Array.from(a.oros,x=>x.valor),[2,3,4,5,6,7]);
assert.deepEqual(Array.from(a.menosMedallas,x=>x.valor),[6,3,2,0]);
assert.deepEqual(Array.from(a.menosOros,x=>x.valor),[2,1,0]);
assert.deepEqual(Array.from(recordsDelegacionBatidosC2163(c,1)),[]);assert.deepEqual(Array.from(recordsDelegacionBatidosC2163(c,2)),['medallas']);assert.deepEqual(Array.from(recordsDelegacionBatidosC2163(c,3)),['oros']);assert.deepEqual(Array.from(recordsDelegacionBatidosC2163(c,7)),['medallas','oros']);assert.deepEqual(Array.from(recordsDelegacionBatidosC2163(c,10)),[]);
assert.equal(historialRecordsDelegacionC2163(c,8).medallas.at(-1).valor,13);
assert.equal(JSON.stringify(c),antes);
assert.equal(historialRecordsDelegacionC2163({juegosDisputados:0,historialEdiciones:[]}).medallas.length,0);
var h=renderizarLineaRecordDelegacionC2163('medallas',a.medallas,c,11,true);assert(h.includes('carrusel-records-c2163'));assert(h.includes('1 de 6'));assert(h.indexOf('Sede 1 1896')<h.indexOf('Sede 11 1936'));assert(h.includes('Nuevo récord'));assert(h.includes('por 1 medalla'));
var cinco=historialRecordsDelegacionC2163(c,9).medallas;assert.equal(cinco.length,5);h=renderizarLineaRecordDelegacionC2163('medallas',cinco,c,9,true);assert(h.includes('pila-records-c2163'));assert(!h.includes('navegacion-records-c2163'));
// C2.1.64: menú limpio, sin alterar las celebraciones.
estadoCarrera=c;
for(const k of Object.keys(a)){
  const menu=renderizarLineaRecordDelegacionC2163(k,a[k],c,11,false);
  assert(menu.includes('<span>Evolución histórica</span>'));
  for(const texto of ['Primera marca','Marca histórica','Referencia inicial','respecto a la marca anterior','de la primera marca a la vigente','Desliza o usa las flechas','data-contador-record-c2163'])assert(!menu.includes(texto),texto);
  assert(menu.includes('data-anterior-record-c2163'));assert(menu.includes('data-siguiente-record-c2163'));
}
// Controles: las flechas, el desplazamiento manual y los extremos comparten índice.
var controles={prev:{},next:{},contador:{}},linea={querySelector:s=>s.includes('anterior')?controles.prev:s.includes('siguiente')?controles.next:s.includes('contador')?controles.contador:pista};
var pista={children:new Array(6),clientWidth:320,scrollLeft:0,closest:()=>linea,scrollTo(o){this.scrollLeft=o.left;actualizarCarruselRecordsC2163(this);}},boton={closest:()=>linea};
actualizarCarruselRecordsC2163(pista);assert(controles.prev.disabled);assert(!controles.next.disabled);moverCarruselRecordsC2163(boton,1);assert.equal(pista.scrollLeft,320);assert.equal(controles.contador.textContent,'2 de 6');pista.scrollLeft=1600;actualizarCarruselRecordsC2163(pista);assert(controles.next.disabled);moverCarruselRecordsC2163(boton,1);assert.equal(pista.scrollLeft,1600);moverCarruselRecordsC2163(boton,-1);assert.equal(pista.scrollLeft,1280);linea.querySelector=s=>s.includes('anterior')?controles.prev:s.includes('siguiente')?controles.next:s.includes('contador')?null:pista;moverCarruselRecordsC2163(boton,-1);assert.equal(pista.scrollLeft,960);
`);
console.log('Cuatro líneas estrictas, empate, cero, primera marca, corte histórico, 5/6 tarjetas, navegación y extremos: OK');
// Caso dirigido de dos récords y dos logros simultáneos, sin modificar la recompensa.
r(`
estadoCarrera=crearEstadoInicialCarrera();estadoCarrera.historialEdiciones=hist;estadoCarrera.juegosDisputados=11;estadoCarrera.logrosDesbloqueados=true;estadoCarrera.celebracionesC2147=[];
var ids=['record_oros_tres_veces','record_medallas_tres_veces','tres_records_edicion'];for(const id of ids){estadoCarrera.logrosConseguidos.push(id);estadoCarrera.detalleLogros[id]={edicion:11};}
RTGCelebracionesCarrera.registrar(estadoCarrera,new Set(),null,11,[],[{tipo:'record_global_oros'},{tipo:'record_global_medallas'}]);
assert.equal(RTGCelebracionesCarrera.pendientes().length,1);assert.equal(RTGCelebracionesCarrera.pendientes()[0].tipo,'record');assert.deepEqual(Array.from(RTGCelebracionesCarrera.pendientes()[0].logros),ids);RTGCelebracionesCarrera.validar(estadoCarrera);
var cola=structuredClone(RTGCelebracionesCarrera.pendientes()),bad=structuredClone(estadoCarrera);bad.celebracionesC2147[0].edicion=10;assert.throws(()=>RTGCelebracionesCarrera.validar(bad));bad=structuredClone(estadoCarrera);bad.celebracionesC2147.push({tipo:'logro',edicion:11,id:ids[0]});assert.throws(()=>RTGCelebracionesCarrera.validar(bad));
assert(RTGCelebracionesCarrera.mostrar());assert.equal(document.getElementById('marcaCelebracionC2147').textContent,'★ RÉCORD HISTÓRICO ★');h=document.getElementById('recordCelebracionC2150').innerHTML;assert(h.includes('Cada vez más dorados'));assert(h.includes('Sin techo'));assert(h.includes('Reescribiendo la historia'));assert.equal((h.match(/class="carrusel-records-c2163"/g)||[]).length,2);assert.equal(h.split("Recompensa: +600 EXP").length-1,2);
RTGCelebracionesCarrera.cerrarModal();estadoCarrera.celebracionesC2147=[];
var noLogros=new Set(estadoCarrera.logrosConseguidos);RTGCelebracionesCarrera.registrar(estadoCarrera,noLogros,null,10,[],[{tipo:'record_global_oros'},{tipo:'record_global_medallas'}]);assert.equal(RTGCelebracionesCarrera.pendientes().length,0);
RTGCelebracionesCarrera.registrar(estadoCarrera,noLogros,null,11,[],[{tipo:'record_global_medallas'}]);assert.equal(RTGCelebracionesCarrera.pendientes().length,1);assert.equal(RTGCelebracionesCarrera.pendientes()[0].logros.length,0);
seleccionarRecordsC2163('delegacion');h=contenidoEstadisticas.innerHTML;assert(h.includes('Más medallas')&&h.includes('Más oros')&&h.includes('Menos medallas')&&h.includes('Menos oros'));assert.equal((h.match(/class="carrusel-records-c2163"/g)||[]).length,4);seleccionarRecordsC2163('deportes');assert(contenidoEstadisticas.innerHTML.includes('Todavía no hay récords deportivos.'));assert(!contenidoEstadisticas.innerHTML.includes('historial-records-delegacion-c2163'));
`);
console.log('Aviso independiente, doble récord agrupado, integración de logros y recompensas, validación y pestañas: OK');
// Cierre completo mediante el motor, escritura, recarga y retroceso reales.
const x=entorno(63),run=x.ejecutar;
run(require('./inicio-historico.cjs'));
run(`estadoCarrera=crearEstadoInicialCarrera();assert(elegirPackInicialHistoricoPruebaC2146('ESP'));estadoCarrera.tutorialInicialVisto=true;modoJuegoActual=MODO_CARRERA;var vistos=0;var previa=0;var colaVista=false;`);
for(let i=0;i<14;i++){
 run(`simularEdicionPruebaCarrera(false);var c=estadoCarrera,n=c.juegosDisputados;var esperados=recordsDelegacionBatidosC2163(c,n);var aviso=RTGCelebracionesCarrera.pendientes().find(p=>p.tipo==='record'&&p.edicion===n);assert.deepEqual(Array.from(aviso?.marcas||[]),Array.from(esperados));if(aviso)vistos++;RTGGuardado.validar(c);`);
 if(run('Boolean(aviso)&&!colaVista')){
  run(`var previo=JSON.stringify(RTGCelebracionesCarrera.pendientes());estadoCarrera=RTGGuardado.importar(RTGGuardado.textoGuardado());assert.equal(JSON.stringify(RTGCelebracionesCarrera.pendientes()),previo);var totalAntes=JSON.stringify(estadoCarrera.medalleroTotal);var expAntes=estadoCarrera.experiencia;var nAntes=estadoCarrera.juegosDisputados;RTGCelebracionesCarrera.cerrarModal();mostrarPantalla(pantallaCarrera);assert(RTGCelebracionesCarrera.mostrar());`);
  let pasos=0;
  while(run('RTGCelebracionesCarrera.pendientes().length')&&pasos++<40){const b=x.ids.get('continuarCelebracionC2147');b.click();x.ruleta(30);}
  run(`assert(!RTGCelebracionesCarrera.pendientes().length);assert.equal(JSON.stringify(estadoCarrera.medalleroTotal),totalAntes);assert.equal(estadoCarrera.experiencia,expAntes);assert.equal(estadoCarrera.juegosDisputados,nAntes);estadoCarrera=RTGGuardado.importar(RTGGuardado.textoGuardado());assert(!RTGCelebracionesCarrera.pendientes().length);colaVista=true;`);
 }
 run('resolverRecompensasPrueba();');
}
run(`assert(vistos>0);assert(colaVista);assert.equal(estadoCarrera.juegosDisputados,14);var antesRetro=historialRecordsDelegacionC2163(estadoCarrera,13);assert(RTGRetrocesoCarrera.retroceder());assert.equal(estadoCarrera.juegosDisputados,13);assert.equal(JSON.stringify(historialRecordsDelegacionC2163(estadoCarrera)),JSON.stringify(antesRetro));assert(!RTGCelebracionesCarrera.pendientes().some(p=>p.edicion>13));`);
console.log('Motor: 14 ediciones, '+run('vistos')+' avisos, exportación/importación, aceptación sin duplicar EXP ni resultados y retroceso: OK');
if(process.argv[2]){
 const s=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
 const salida=r(`historialRecordsDelegacionC2163(${JSON.stringify({historialEdiciones:s.historialEdiciones.map(({edicion,sede,anio,ciudad,oros,platas,bronces})=>({edicion,sede,anio,ciudad,oros,platas,bronces})),juegosDisputados:s.juegosDisputados})})`);
 for(const [k,l] of Object.entries(salida)){let valor;let marcas=[];for(const e of s.historialEdiciones){const v=k.toLowerCase().includes('oros')?e.oros:e.total;if(valor===undefined||(k.startsWith('menos')?v<valor:v>valor)){valor=v;marcas.push([e.edicion,v]);}}assert.deepEqual(Array.from(l,m=>[m.edicion,m.valor]),marcas);console.log('Historial real '+k+': '+l.map(m=>m.sede.ciudad+' '+m.sede.anio+' ('+m.valor+')').join(' → '));}
}
