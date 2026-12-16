/* C2.1.7: presentación y navegación; sin modificar estado ni RNG. */
window.RTGHubCarrera = (() => {
  const el = id => document.getElementById(id);
  const rutas = {pantallaCarrera:'hubInicioC217',pantallaCatalogoPaises:'botonAbrirPaisesCarrera',pantallaCatalogoDeportes:'botonAbrirDeportesCarrera',pantallaPeriodico:'botonPeriodico',pantallaEstadisticas:'botonAbrirEstadisticas',pantallaLogros:'botonAbrirLogros',pantallaDesarrolloC2152:'botonDesarrolloC2152',pantallaEntrenamientoC2154:'botonEntrenamientoC2154'};
  let abierta = false;
  function menu(valor){abierta=valor;el('hubEnlacesC217').classList.toggle('hub-menu-abierto',valor);el('hubMenuMovilC217').setAttribute('aria-expanded',String(valor));}
  function actualizar(){
    if(!estadoCarrera)return;
    const plantilla=obtenerPlantillaCarrera();
    const activa=estadoCarrera.fasePlantillaC214==='activa';
    const emblema=PAISES.find(p=>p.codigo===estadoCarrera.emblemCountryId);
    el('hubPlantillaTextoC217').textContent=(activa?`${plantilla.length} / ${CAPACIDAD_C201} países activos`:`Pack inicial · ${plantilla.length} países`)+(emblema?` · Emblema: ${emblema.nombre}`:'')+(RTGSanLuis.avisos()?` · ${RTGSanLuis.avisos()}`:'');
    el('hubEditarPlantillaC217').classList.toggle('oculto',!activa||(RTGSanLuis.draftEnCurso()||RTGLegadoAnfitrion.enCurso()));
    const banderas=el('hubBanderasC217');banderas.replaceChildren();
    plantilla.forEach(c=>{const p=PAISES.find(p=>p.codigo===c);if(p){const b=crearBanderaC201(p);b.setAttribute('title',p.nombre);banderas.append(b);}});
    el('hubEdicionC217').textContent=`Edición ${estadoCarrera.juegosDisputados+1} · ${RTGSanLuis.proxima()?"Histórica · 8":estadoCarrera.ochoParticipantesDesbloqueados?8:7} participantes`;
    const portada=(estadoCarrera.historialEdiciones||[]).filter(e=>e.periodico).at(-1)?.periodico;
    el('hubFechaPrensaC217').textContent=portada?`${portada.ciudad} ${portada.anio||''} · Nº ${portada.edicion}`:'CRÓNICAS OLÍMPICAS';
    el('hubTitularC217').textContent=portada?.noticias?.[0]?.titular||'Tu historia aún está por escribir';
  }
  function mostrar(pantalla){
    const ruta=pantalla?.id==='pantallaEstadisticas'&&seccionEstadisticasActual==='records'?'hubRecordsC217':rutas[pantalla?.id];
    el('hubNavegacionC217').classList.toggle('oculto',!ruta);menu(false);
    Object.values(rutas).concat('hubRecordsC217').forEach(id=>el(id).removeAttribute('aria-current'));
    if(ruta)el(ruta).setAttribute('aria-current','page');
    if(ruta==='hubInicioC217')actualizar();
  }
  el('hubMenuMovilC217').addEventListener('click',()=>menu(!abierta));
  el('hubInicioC217').addEventListener('click',iniciarModoCarrera);
  el('hubEditarPlantillaC217').addEventListener('click',()=>el('botonPlantillaC201').click());
  el('hubLeerPrensaC217').addEventListener('click',()=>el('botonPeriodico').click());
  el('hubRecordsC217').addEventListener('click',()=>abrirPantallaEstadisticas('records'));
  el('consultarEmblemaC2153').addEventListener('click',RTGRegresoEmblema.consultar);
  RTGHistorialDesarrollo.conectar();
  RTGEntrenamiento.conectar();
  return {mostrar,actualizar};
})();
