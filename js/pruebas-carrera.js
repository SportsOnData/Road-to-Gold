/* Herramienta temporal de desarrollo. Avanza la partida real, sin animaciones ni analítica. */
let simulacionMasivaEnCurso = false;
function confirmarPlantillaPruebaPendiente() {
  if (desbloqueoPlantillaPendienteC214() && !confirmarPlantillaCarreraC214(obtenerPlantillaCarrera())) throw Error("Plantilla incompleta.");
}
function resolverRecompensasPrueba() {
  RTGCelebracionesCarrera.resolverPrueba();
  RTGPorFinGlobales.resolverPrueba();
  confirmarPlantillaPruebaPendiente();
  if(estadoCarrera.recompensasPendientes.includes('nombre_delegacion'))RTGProgresionCarrera.cerrarNombre('');
  let n; while((n=RTGProgresionCarrera.siguiente())){
    const oferta=RTGProgresionCarrera.preparar(n);
    if(!oferta)throw Error('Recompensa pendiente sin preparar.');
    const opciones=RTGProgresionCarrera.opcionesValidas(n,oferta);
    if(n===9&&!RTGProgresionCarrera.iniciarSorteoNivel9())throw Error('Sorteo pendiente sin iniciar.');
    const elegido=n===9?estadoCarrera.progresionC2117.sorteoNivel9.ganador:(opciones[0]||'');
    if(!RTGProgresionCarrera.resolver(n,elegido))throw Error('Recompensa pendiente sin resolver.');
    confirmarPlantillaPruebaPendiente();
  }
  if(estadoCarrera.objetivoNivel7?.estado==='premio'&&!RTGObjetivosCarrera.resolver(RTGObjetivosCarrera.opciones()[0]||''))throw Error('Objetivo pendiente sin resolver.');
}
function simularEdicionPruebaCarrera(resolverAlFinal=true) {
  if(RTGSanLuis.draftEnCurso()||RTGLegadoAnfitrion.plan()?.draft)throw Error("Termina primero el draft especial en curso.");
  RTGLegadoAnfitrion.resolverPrueba();
  for(const p of RTGDesarrolloCarrera.pendientesRendimiento())RTGDesarrolloCarrera.confirmarRendimiento(p);
  for(const p of RTGDesarrolloCarrera.pendientesResolucion())RTGDesarrolloCarrera.confirmarResolucion(p);
  modoJuegoActual=MODO_CARRERA;
  if(!resolverSedeParaJugarCarrera()) throw Error("No hay sede disponible.");
  actualizarProgresionTrasAtenasCarrera();
  // El piloto conserva la plantilla y confirma el desbloqueo al ampliar la colección.
  if (!validarPlantillaCarrera(obtenerPlantillaCarrera())) throw Error('Plantilla incompleta.');
  resolverRecompensasPrueba();
  RTGEntrenamiento.resolverPrueba();
  RTGPorFinGlobales.preparar();
  const crisis=RTGDesarrolloCarrera.activa();
  if(crisis&&!RTGLegadoAnfitrion.enCurso()&&!RTGSanLuis.banPais(crisis.pais)&&!obtenerPlantillaCarrera().includes(crisis.pais)&&estadoCarrera.fasePlantillaC214==='activa'){
    const plantilla=[...obtenerPlantillaCarrera()],h=RTGAnfitrion.oportunidad()?.codigo,i=plantilla.findLastIndex(k=>k!==h);if(i>=0){plantilla[i]=crisis.pais;confirmarPlantillaCarreraC214(plantilla);}
  }
  if(!RTGLegadoAnfitrion.enCurso())RTGRetrocesoCarrera.preparar();
  const plan=RTGLegadoAnfitrion.plan();
  deportesPartida=plan?plan.programa.map(k=>DEPORTES.find(d=>d.codigo===k)):seleccionarDeportesCarrera();
  RTGLegadoAnfitrion.prepararEdicion(deportesPartida);
  paisesPendientes=RTGLegadoAnfitrion.orden();
  if(paisesPendientes.length<cantidadPlazasDraft() || !deportesPartida.length)throw Error('Países o deportes insuficientes.');
  asignaciones=[];resultadosJuegos=[];paisActual=null;rerollUsadoEnEdicion=false;codigoPaisRerollEnEdicion='';esperandoPaisReroll=false;rerollDisponible=Boolean(estadoCarrera.rerollDesbloqueado);
  const colores=['rojo','naranja','amarillo','verde','azul'];
  const ordenar=p=>obtenerDeportesLibresDraft().filter(d=>!RTGSanLuis.bloqueado(p.codigo,d.codigo)&&RTGLegadoAnfitrion.viable(p,d)).sort((a,b)=>{
    if(crisis){const prioridad=d=>d.codigo===crisis.deporte?(p.codigo===crisis.pais?1:-1):0;const diferencia=prioridad(b)-prioridad(a);if(diferencia)return diferencia;}
    const t=RTGEntrenamiento.activo();if(t?.estado==='validacion'){const prioridad=d=>d.codigo===t.deporte?(p.codigo===t.pais?1:-1):0;const diferencia=prioridad(b)-prioridad(a);if(diferencia)return diferencia;}
    const na=RTGAnfitrion.nota(p,a.codigo),nb=RTGAnfitrion.nota(p,b.codigo);
    return colores.indexOf(obtenerColor(nb,b.codigo))-colores.indexOf(obtenerColor(na,a.codigo))||nb-na||b.tamanoSimulacion-a.tamanoSimulacion;
  });
  while(asignaciones.length<cantidadPlazasDraft()){
    let pais=paisesPendientes.shift(); // mismo sorteo uniforme que Carrera normal
    let libres=ordenar(pais),deporte=libres[0];
    if(!deporte){const i=paisesPendientes.findIndex(p=>ordenar(p).length);if(i<0)throw Error("No hay asignación permitida.");paisesPendientes.push(pais);pais=paisesPendientes.splice(i,1)[0];libres=ordenar(pais);deporte=libres[0];}
    // El piloto automático usa un reroll si no encuentra una asignación aceptable.
    const buscaCrisis=crisis&&libres.length===1&&libres[0].codigo===crisis.deporte&&pais.codigo!==crisis.pais&&paisesPendientes.some(p=>p.codigo===crisis.pais);
    if(estadoCarrera.rerollDesbloqueado&&!rerollUsadoEnEdicion&&RTGLegadoAnfitrion.puedeReroll(pais)&&paisesPendientes.length>=cantidadPlazasDraft()-asignaciones.length&&(buscaCrisis||(!crisis&&colores.indexOf(RTGAnfitrion.color(pais,deporte.codigo))<2))){
      pais=paisesPendientes.shift();rerollUsadoEnEdicion=true;rerollDisponible=false;codigoPaisRerollEnEdicion=pais.codigo;libres=ordenar(pais);deporte=libres[0];
    }
    asignaciones.push({pais,deporte,color:RTGAnfitrion.color(pais,deporte.codigo)});
  }
  RTGSanLuis.resolverPrueba();
  resultadosJuegos=calcularResultadosEdicion();
  registrarResultadosCarrera();
  RTGLegadoAnfitrion.resolverPrueba();
  if(resolverAlFinal)resolverRecompensasPrueba();
}
async function simular25JuegosCarrera(){
  if(simulacionMasivaEnCurso||!estadoCarrera?.potenciaInicial)return;
  if(!confirm('PRUEBAS: se guardarán 25 ediciones en esta Carrera. El draft, el primer desbloqueo de plantilla y las recompensas de nivel serán automáticos. Se conservará la plantilla actual. Puedes retroceder hasta las diez últimas ediciones guardadas. ¿Continuar?'))return;
  const boton=document.querySelector('#botonSimular25Carrera'),estado=document.querySelector('#estadoSimular25Carrera'),jugar=document.querySelector('#botonJugarCarrera');
  const inicio=estadoCarrera.juegosDisputados;
  simulacionMasivaEnCurso=true;boton.disabled=true;jugar.disabled=true;
  // Evitar que se borre o navegue la carrera entre las iteraciones. No se cede al navegador durante el lote.
  estado.textContent='Simulando 25 ediciones…';
  await new Promise(resolve=>setTimeout(resolve,30));
  try{
    for(let i=0;i<25;i++)simularEdicionPruebaCarrera();
    estado.textContent='25 ediciones guardadas. Consulta el periódico, logros y estadísticas.';
  }catch(error){
    console.error(error);estadoCarrera=cargarCarrera();estado.textContent=`Prueba interrumpida: ${(estadoCarrera?.juegosDisputados ?? inicio)-inicio} ediciones guardadas. ${error.message}`;
  }finally{
    simulacionMasivaEnCurso=false;boton.disabled=false;jugar.disabled=false;if(estadoCarrera)actualizarHubCarrera();else mostrarPantalla(pantallaInicio);
  }
}

function subirUnNivelCarreraDesdeHub() {
  if (simulacionMasivaEnCurso || !estadoCarrera?.potenciaInicial || estadoCarrera.nivel >= RTGProgresionCarrera.CONFIG.nivelMaximo) return;
  if (desbloqueoPlantillaPendienteC214() || estadoCarrera.recompensasPendientes.length) { mostrarSiguienteRecompensaPendiente(); return; }
  const anterior = estadoCarrera;
  estadoCarrera = structuredClone(anterior);
  try {
    estadoCarrera.nivel++;
    estadoCarrera.experiencia = 0;
    aplicarRecompensaNivelCarrera(estadoCarrera.nivel);
    guardarCarrera(estadoCarrera);
  } catch (_) { estadoCarrera = anterior; return; }
  actualizarHubCarrera();
  mostrarSiguienteRecompensaPendiente();
}

function irSanLuis1904Prueba(){
  if(simulacionMasivaEnCurso||!estadoCarrera?.potenciaInicial||estadoCarrera.juegosDisputados>=3)return false;
  if(!RTGSanLuis.proxima()&&!window.confirm('PRUEBAS: se simularán y guardarán las ediciones anteriores a San Luis 1904. ¿Continuar?'))return false;
  try{while(!RTGSanLuis.proxima())simularEdicionPruebaCarrera();resolverRecompensasPrueba();iniciarPartidaCarrera();return true;}
  catch(error){console.error(error);estadoCarrera=cargarCarrera();actualizarHubCarrera();document.querySelector('#estadoSimular25Carrera').textContent=error.message;return false;}
}

function actualizarPanelPruebasC2127(){
  const accion=document.getElementById('accionPruebasC2127').value,campo=document.getElementById('cantidadPruebasC2127'),etiqueta=document.getElementById('etiquetaCantidadPruebasC2127');
  const sede=accion==='sanluis'||accion==='anfitrion'||accion==='sedes'||accion==='legadoAnfitrion';campo.classList.toggle('oculto',sede);etiqueta.classList.toggle('oculto',sede);
  campo.max=accion==='nivel'?RTGProgresionCarrera.CONFIG.nivelMaximo:100;campo.value=accion==='nivel'?RTGProgresionCarrera.CONFIG.nivelMaximo:3;etiqueta.textContent=accion==='nivel'?'Nivel de destino':'Número de ediciones';
}
function ejecutarPanelPruebasC2127(){
  if(simulacionMasivaEnCurso||!estadoCarrera?.potenciaInicial||RTGSanLuis.draftEnCurso()||RTGLegadoAnfitrion.plan()?.draft)return;
  const accion=document.getElementById('accionPruebasC2127').value;
  if(accion==='sanluis'){irSanLuis1904Prueba();return;}
  if(accion==='anfitrion'){irAnfitrionPruebaC2134();return;}
  if(accion==='legadoAnfitrion'){irLegadoAnfitrionPruebaC2138();return;}
  if(accion==='sedes'){irEleccionSedesPruebaC2136();return;}
  const campo=document.getElementById('cantidadPruebasC2127'),n=Math.floor(Number(campo.value)),estado=document.getElementById('estadoSimular25Carrera');
  if(!Number.isFinite(n)||n<1||n>(accion==='nivel'?RTGProgresionCarrera.CONFIG.nivelMaximo:100)){estado.textContent='Introduce una cantidad válida.';return;}
  if(accion==='nivel'&&RTGLegadoAnfitrion.enCurso()){estado.textContent='Termina primero la edición ya preparada.';return;}
  if(accion==='nivel'&&n<=estadoCarrera.nivel){estado.textContent='Ese nivel ya está alcanzado.';mostrarSiguienteRecompensaPendiente();return;}
  if(!window.confirm('PRUEBAS: esta acción modifica y guarda la Carrera actual. Las recompensas intermedias se resolverán automáticamente. ¿Continuar?'))return;
  simulacionMasivaEnCurso=true;
  try{
    if(accion==='nivel'){
      resolverRecompensasPrueba();
      while(estadoCarrera.nivel<n){estadoCarrera.nivel++;estadoCarrera.experiencia=0;aplicarRecompensaNivelCarrera(estadoCarrera.nivel);guardarCarrera(estadoCarrera);if(estadoCarrera.nivel<n)resolverRecompensasPrueba();}
      estado.textContent=`Nivel ${n} alcanzado. Resuelve la recompensa de destino.`;
    }else if(accion==='ediciones'){
      let i=0;for(;i<n;){simularEdicionPruebaCarrera(false);i++;if(estadoCarrera.recompensasPendientes.includes(RTGObjetivosCarrera.PREMIO)||RTGProgresionCarrera.siguiente()===7)break;if(i<n)resolverRecompensasPrueba();}estado.textContent=`${i} ediciones simuladas y guardadas.${i<n?" Prueba detenida para mostrar el objetivo o su recompensa.":""}`;
    }
    actualizarHubCarrera();mostrarSiguienteRecompensaPendiente();
  }catch(error){console.error(error);estadoCarrera=cargarCarrera();if(estadoCarrera)actualizarHubCarrera();estado.textContent=error.message;}
  finally{simulacionMasivaEnCurso=false;}
}

function irAnfitrionPruebaC2134(){
  if(!estadoCarrera?.potenciaInicial||simulacionMasivaEnCurso||RTGSanLuis.draftEnCurso()||RTGLegadoAnfitrion.plan()?.draft)return false;
  if(!window.confirm('PRUEBAS: se simularán y guardarán hasta 100 ediciones de la Carrera actual hasta encontrar un anfitrión de tu colección. Exporta una copia antes. ¿Continuar?'))return false;
  const estado=document.getElementById('estadoSimular25Carrera');let i=0;
  simulacionMasivaEnCurso=true;
  try{resolverRecompensasPrueba();while(!RTGAnfitrion.oportunidad()&&i<100){simularEdicionPruebaCarrera();i++;}actualizarHubCarrera();mostrarPantalla(pantallaCarrera);const p=RTGAnfitrion.oportunidad();estado.textContent=p?`${i} ediciones simuladas. Próxima sede: ${formatearSedeCarrera(obtenerSedeSiguienteCarrera())}. Anfitrión: ${p.nombre}. Revisa la plantilla antes de jugar.`:`${i} ediciones simuladas; no se encontró anfitrión disponible.`;return Boolean(p);}
  catch(error){console.error(error);estadoCarrera=cargarCarrera();if(estadoCarrera)actualizarHubCarrera();estado.textContent=error.message;return false;}
  finally{simulacionMasivaEnCurso=false;}
}

function irEleccionSedesPruebaC2136(){
  if(!estadoCarrera?.potenciaInicial||simulacionMasivaEnCurso||RTGSanLuis.draftEnCurso()||RTGLegadoAnfitrion.plan()?.draft)return false;
  if(!window.confirm('PRUEBAS: se simularán las ediciones necesarias hasta una sede futura sin confirmar y se habilitará la elección de sedes en esta partida, sin conceder el logro. Exporta una copia antes. ¿Continuar?'))return false;
  const mensaje=document.getElementById('estadoSimular25Carrera');
  simulacionMasivaEnCurso=true;
  try{
    resolverRecompensasPrueba();
    guardarCambiosPlantillaC214({pruebaEleccionSedes:true});
    let i=0;
    while((anioSiguienteCarreraC2136()<=obtenerSedesHistoricasCarrera().at(-1).anio || estadoCarrera.sedesFuturas.some(s=>s.anio===anioSiguienteCarreraC2136())) && i<100){simularEdicionPruebaCarrera();i++;}
    actualizarHubCarrera();mostrarPantalla(pantallaCarrera);
    mensaje.textContent=`${i} ediciones simuladas. Elige la próxima sede en el hub. Modo de prueba habilitado.`;
    return Boolean(estadoCarrera.candidaturasSede);
  }catch(error){console.error(error);estadoCarrera=cargarCarrera();if(estadoCarrera)actualizarHubCarrera();mensaje.textContent=error.message;return false;}
  finally{simulacionMasivaEnCurso=false;}
}

// Encuentra el evento natural, sin fabricar oportunidades ni alterar las sanciones.
function irLegadoAnfitrionPruebaC2138(){
  if(!estadoCarrera?.potenciaInicial||simulacionMasivaEnCurso||RTGSanLuis.draftEnCurso()||RTGLegadoAnfitrion.plan()?.draft)return false;
  const mensaje=document.getElementById('estadoSimular25Carrera');
  if(!window.confirm('PRUEBAS: se simularán hasta 100 ediciones hasta encontrar la oportunidad del legado. Se guardarán las ediciones; exporta tu Carrera antes. ¿Continuar?'))return false;
  simulacionMasivaEnCurso=true;let i=0;
  try{
    const lista=()=>RTGLegadoAnfitrion.plan()?.especial;
    resolverRecompensasPrueba();RTGLegadoAnfitrion.resolverPrueba();
    while(!lista()&&i<100){if(!resolverSedeParaJugarCarrera())throw Error('No hay sede disponible.');if(!RTGLegadoAnfitrion.enCurso()&&RTGLegadoAnfitrion.candidato()&&!RTGSanLuis.proxima()){RTGRetrocesoCarrera.preparar();RTGLegadoAnfitrion.prepararEdicion(seleccionarDeportesCarrera());}if(lista())break;simularEdicionPruebaCarrera();i++;}
    resolverRecompensasPrueba();actualizarHubCarrera();mostrarPantalla(pantallaCarrera);
    const ok=Boolean(lista());mensaje.textContent=ok?`${i} ediciones simuladas. El acontecimiento de legado está preparado para ${formatearSedeCarrera(obtenerSedeSiguienteCarrera())}. Pulsa Jugar.`:`${i} ediciones simuladas sin encontrar una oportunidad de legado.`;return ok;
  }catch(error){console.error(error);estadoCarrera=cargarCarrera();if(estadoCarrera)actualizarHubCarrera();mensaje.textContent=error.message;return false;}
  finally{simulacionMasivaEnCurso=false;}
}

function simularHastaDesarrolloC2141(tipo,max=150){
  if(simulacionMasivaEnCurso||!estadoCarrera?.potenciaInicial||RTGSanLuis.draftEnCurso()||RTGLegadoAnfitrion.plan()?.draft)return false;
  if(!window.confirm('PRUEBAS: se simularán hasta '+max+' ediciones reales y se guardarán los avances. Exporta una copia antes. ¿Continuar?'))return false;
  const mensaje=document.getElementById('estadoSimular25Carrera'),inicio=estadoCarrera.juegosDisputados;
  const mejoras=RTGDesarrolloCarrera.estado().mejoras.length, encontrado=()=>tipo==='crisis'?RTGDesarrolloCarrera.activa():RTGDesarrolloCarrera.estado().mejoras.length>mejoras?RTGDesarrolloCarrera.estado().mejoras.at(-1):null;
  simulacionMasivaEnCurso=true;
  try{while(!encontrado()&&estadoCarrera.juegosDisputados-inicio<max)simularEdicionPruebaCarrera();const o=encontrado();actualizarHubCarrera();mostrarPantalla(pantallaCarrera);mensaje.textContent=`${estadoCarrera.juegosDisputados-inicio} ediciones simuladas. `+(o?`${tipo==='crisis'?'Crisis activa':'Desarrollo +'+o.desarrollo}: ${PAISES.find(p=>p.codigo===o.pais).nombre} · ${DEPORTES.find(d=>d.codigo===o.deporte).nombre}. ${tipo==='crisis'?'Consulta el objetivo en el hub.':'Consulta el último periódico.'}`:'No se encontró el acontecimiento dentro del límite.');if(o&&tipo==='mejora')RTGPeriodico.abrir();else if(o)document.getElementById('crisisDeportivaC2141')?.scrollIntoView({block:'center'});return Boolean(o);}
  catch(error){console.error(error);estadoCarrera=cargarCarrera();if(estadoCarrera)actualizarHubCarrera();mensaje.textContent=error.message;return false;}
  finally{simulacionMasivaEnCurso=false;}
}
document.getElementById('simularCrisisC2141')?.addEventListener('click',()=>simularHastaDesarrolloC2141('crisis'));
document.getElementById('simularMejoraC2141')?.addEventListener('click',()=>simularHastaDesarrolloC2141('mejora'));
