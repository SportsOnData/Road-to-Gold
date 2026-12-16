/* Comparación pareada: mismo draft y misma secuencia aleatoria del motor. */
const {entorno}=require('./c2159.cjs');
const e=entorno(59123);
const resultados=e.ejecutar(`
const c=crearEstadoInicialCarrera();estadoCarrera=c;modoJuegoActual=MODO_CARRERA;c.potenciaInicial='BIH';c.fasePlantillaC214='activa';c.juegosDisputados=SEDES_HISTORICAS.length;
c.sedesFuturas=[{...SEDES_CANDIDATAS.find(s=>s.codigoPais==='EGY'),anio:SEDES_HISTORICAS.at(-1).anio+4}];
const africa=PAISES.filter(p=>estaActivo(p)&&p.continente==='África'),resto=PAISES.filter(p=>estaActivo(p)&&p.continente!=='África'),deportes=DEPORTES.filter(estaActivo);
const stats=()=>({ediciones:0,participantes:0,base:0,bonus:0,recompensas:0,recompensas2:0,recompensas3:0,todos:0,todos3:0,ediciones3:0,conAfricanos:0});
const grupos={},disciplinas={}; const medalla=x=>x.oros+x.platas+x.bronces>0;
for(const estrategia of ['aleatoria','priorizarPodio'])for(let n=1;n<=africa.length;n++){
 const t=grupos[estrategia+'_'+n]=stats();
 for(let i=0;i<500;i++){
  const seleccion=mezclar(africa).slice(0,n), plantilla=[...seleccion,...mezclar(resto).slice(0,10-n)];c.paisesDesbloqueados=plantilla.map(p=>p.codigo);c.plantillaActiva=c.paisesDesbloqueados.slice();c.deportesDesbloqueados=deportes.map(d=>d.codigo);
  c.porFinGlobalesC2159={consumido:false,edicion:c.juegosDisputados+1};
  const programa=seleccionarDeportesCarrera(),host=RTGLegadoAnfitrion.oportunidad(c,programa);let orden=mezclar(plantilla.filter(p=>p.codigo!==host?.codigo));if(host)orden.splice(Math.floor(Math.random()*7),0,host);orden=orden.slice(0,7);
  let libres=programa.slice(),b=0,a=0,part=0;
  for(const p of orden){
   let d=libres[0];if(estrategia==='priorizarPodio'){
    const score=d=>{const q=calcularProbabilidadesPruebaExperimental(RTGAnfitrion.nota(p,d.codigo));return 1-Math.pow(1-q.oro-q.plata-q.bronce,d.tamanoSimulacion);};d=libres.slice().sort((x,y)=>score(y)-score(x))[0];}
   libres=libres.filter(x=>x!==d);if(!RTGPorFinGlobales.africano(p))continue;part++;
   const comp=RTGAnfitrion.componentesCompeticion(p,d.codigo),sem=semillaPrueba;
   const rb=medalla(simularDeporteExperimentalDetallado(comp.sinContinental,Number(d.tamanoSimulacion),Number(d.variabilidad)));semillaPrueba=sem;
   const ra=medalla(simularDeporteExperimentalDetallado(comp.notaCompeticion,Number(d.tamanoSimulacion),Number(d.variabilidad)));b+=+rb;a+=+ra;
   const k=estrategia+'_'+(['atletismo','natacion'].includes(d.codigo)?d.codigo:'otros'),s=disciplinas[k]??={n:0,base:0,bonus:0};s.n++;s.base+=+rb;s.bonus+=+ra;
  }
  const premio=Math.min(a,africa.length-n);t.ediciones++;t.participantes+=part;t.base+=b;t.bonus+=a;t.recompensas+=premio;t.recompensas2+=+(premio>=2);t.recompensas3+=+(premio>=3);t.conAfricanos+=+(part>0);t.todos+=+(part>0&&part===a);t.ediciones3+=+(part>=3);t.todos3+=+(part>=3&&part===a);
 }
}
JSON.stringify({semilla:59123,edicionesPorGrupo:500,grupos,disciplinas})
`);console.log(JSON.stringify(JSON.parse(resultados),null,2));
