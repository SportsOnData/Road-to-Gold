/* Almacenamiento local de Carrera. La clave principal no cambia. */
const RTGGuardado = (() => {
  const VERSION = 3;
  const respaldo = CLAVE_CARRERA + '_respaldo';
  const objeto = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const entero = x => Number.isSafeInteger(x) && x >= 0;
  const exigir = (ok, mensaje) => { if (!ok) throw new Error(mensaje); };
  const metales = x => objeto(x) && ['oros','platas','bronces'].every(k => entero(x[k]));
  const total = x => x.oros + x.platas + x.bronces;
  const listas = ['paisesDesbloqueados','deportesDesbloqueados','logrosConseguidos','recompensasPendientes','plantillaActiva'];
  const mapas = ['progresoPaises','progresoDeportes','recordsGlobales','detalleLogros','progresoLogros','estadisticasLogros','mejorEdicion','cabecerasPeriodico'];
  // Rechazar objetos peligrosos antes de cualquier migración o mezcla de datos.
  function revisarArbol(x, importado, profundidad = 0) {
    exigir(profundidad < 80, 'Estructura demasiado profunda.');
    if (typeof x === 'string') {
      if (importado) exigir(!x.includes('<'), 'El archivo contiene texto con marcado HTML.');
    } else if (typeof x === 'number') exigir(Number.isFinite(x), 'Número no válido.');
    else if (x && typeof x === 'object') {
      for (const [k,v] of Object.entries(x)) {
        exigir(!['__proto__','constructor','prototype'].includes(k), 'Clave no permitida.');
        if (importado) exigir(!/[<>"'\s]/.test(k), 'Clave de datos no válida.');
        revisarArbol(v, importado, profundidad + 1);
      }
    }
  }
  // Estados históricos aditivos: los guardados anteriores no necesitan migración destructiva.
  function validarEventos(c) {
    const sanciones = c.careerSanctions ?? [];
    const pais = k => typeof k==='string' && c.paisesDesbloqueados.includes(k) && PAISES.some(p=>p.codigo===k);
    const deporte = k => typeof k==='string' && DEPORTES.some(d=>d.codigo===k);
    const bool = x => typeof x==='boolean';
    const listaUnica = (a,p) => Array.isArray(a)&&a.every(p)&&new Set(a).size===a.length;
    exigir(Array.isArray(sanciones), 'Sanciones de Carrera no válidas.');
    for (const s of sanciones) {
      exigir(objeto(s)&&pais(s.countryId)&&typeof s.source==='string'&&s.source.length>0, 'Sanción no válida.');
      if(s.type==='country_ban_editions') exigir(entero(s.startEdition)&&s.startEdition>0&&entero(s.remainingEditions)&&s.remainingEditions>0,'Duración de sanción no válida.');
      else exigir(['country_sport_event_ban','delegation_sport_event_ban'].includes(s.type)&&deporte(s.sportId)&&entero(s.year)&&s.year>=1896,'Sanción deportiva no válida.');
    }
    const e=c.eventoSanLuis1904;
    const propias=sanciones.filter(s=>s.source==='st_louis_1904_marathon');
    if(e==null){exigir(!propias.length,'Sanción de San Luis sin evento.');return;}
    exigir(objeto(e)&&entero(e.edicion)&&SEDES_HISTORICAS[e.edicion-1]?.anio===1904,'Evento de San Luis no válido.');
    exigir(listaUnica(e.programa,deporte)&&e.programa.length===8&&['atletismo','natacion','boxeo','saltos'].every(k=>e.programa.includes(k))&&e.programa.every(k=>['atletismo','natacion','boxeo','saltos'].includes(k)||c.deportesDesbloqueados.includes(k)),'Programa de San Luis no válido.');
    exigir(['previaLeida','previaAceptada','continuado','completado','noticiaFinalMostrada'].every(k=>bool(e[k]))&&objeto(e.previa)&&e.previa.tipo==='sanluis_previa'&&typeof e.previa.titular==='string'&&typeof e.previa.texto==='string'&&metales(e.previa.resultado),'Previa histórica no válida.');
    exigir(e.pais===null||pais(e.pais),'País de la maratón no válido.');
    exigir([null,'retirada','preparacion'].includes(e.decision)&&[null,'retirada','exito','escandalo','agotamiento'].includes(e.resultado)&&[null,'plantilla','atletismo'].includes(e.sancion),'Decisión histórica no válida.');
    exigir((e.decision===null&&e.resultado===null)||(e.decision==='retirada'&&e.resultado==='retirada')||(e.decision==='preparacion'&&['exito','escandalo','agotamiento'].includes(e.resultado)),'Resultado de la maratón incoherente.');
    exigir((e.decision===null||e.pais!==null)&&(!e.sancion||e.resultado==='escandalo')&&(!e.continuado||(e.resultado&&(e.resultado!=='escandalo'||e.sancion)))&&(!e.noticiaFinalMostrada||e.completado),'Estado de la maratón incoherente.');
    exigir(e.alcanceSancion===undefined||(e.alcanceSancion==='delegacion'&&e.sancion==='atletismo'),'Alcance de sanción no válido.');
    if(e.sancion==='plantilla') {
      const restantes=4-Math.max(0,c.juegosDisputados-e.edicion);
      exigir(restantes>0?propias.length===1&&propias[0].type==='country_ban_editions'&&propias[0].countryId===e.pais&&propias[0].startEdition===e.edicion+1&&propias[0].remainingEditions===restantes:!propias.length,'Sanción de cuatro ediciones incoherente.');
    } else if(e.sancion==='atletismo') {
      const cumplida=c.historialEdiciones.some(r=>r.anio===1908);
      exigir(cumplida?!propias.length:propias.length===1&&propias[0].type===(e.alcanceSancion==='delegacion'?'delegation_sport_event_ban':'country_sport_event_ban')&&propias[0].countryId===e.pais&&propias[0].sportId==='atletismo'&&propias[0].year===1908,'Sanción de Londres incoherente.');
    } else exigir(!propias.length,'Sanción histórica sin decisión.');
    if(e.completado){
      const reg=c.historialEdiciones[e.edicion-1];
      exigir(e.continuado&&e.draft===null&&reg?.anio===1904&&reg.resultados?.length===8&&reg.periodico?.noticias?.filter(n=>n.tipo==='sanluis_final').length===1&&reg.periodico?.noticias?.filter(n=>n.tipo==='sanluis_previa').length===1,'San Luis completado sin historial coherente.');
      const a=reg.resultados.find(r=>r.deporteCodigo==='atletismo');
      exigir(a?.paisCodigo===e.pais&&(e.resultado!=='retirada'||total(a)===0)&&(e.resultado!=='exito'||a.oros>0),'Resultado histórico incoherente.');
      return;
    }
    exigir(c.juegosDisputados===e.edicion-1,'Evento de San Luis fuera de su edición.');
    if(e.draft===null){exigir(e.pais===null,'Maratón iniciada sin draft.');return;}
    const d=e.draft;
    exigir(e.previaAceptada&&objeto(d)&&Array.isArray(d.asignaciones)&&d.asignaciones.every(a=>objeto(a)&&pais(a.pais)&&e.programa.includes(a.deporte)&&['rojo','naranja','amarillo','verde','azul'].includes(a.color)),'Asignaciones históricas no válidas.');
    exigir(listaUnica(d.asignaciones.map(a=>a.deporte),k=>e.programa.includes(k))&&listaUnica(d.pendientes,pais)&&(d.actual===null||pais(d.actual))&&listaUnica([...d.asignaciones.map(a=>a.pais),...d.pendientes,...(d.actual?[d.actual]:[])],pais),'Draft histórico duplicado.');
    exigir(d.asignaciones.length+d.pendientes.length+Number(!!d.actual)>=8&&['rerollUsado','rerollDisponible','esperandoReroll','automatico'].every(k=>bool(d[k]))&&typeof d.codigoReroll==='string','Estado del draft histórico no válido.');
    exigir((d.asignaciones.find(a=>a.deporte==='atletismo')?.pais??null)===e.pais,'País de Atletismo incoherente.');
    if(d.resultados!==undefined){
      exigir(e.continuado&&d.asignaciones.length===8&&Array.isArray(d.resultados)&&d.resultados.length===8&&listaUnica(d.resultados.map(r=>r.deporte),k=>e.programa.includes(k))&&d.resultados.every(r=>metales(r)&&d.asignaciones.some(a=>a.pais===r.pais&&a.deporte===r.deporte&&a.color===r.color)&&total(r)<=DEPORTES.find(x=>x.codigo===r.deporte).tamanoSimulacion&&Number.isFinite(r.notaEfectiva)&&r.notaEfectiva>=0&&r.notaEfectiva<=10&&objeto(r.fortuna)),'Resultados históricos en curso no válidos.');
      const a=d.resultados.find(r=>r.deporte==='atletismo');
      exigir((e.resultado!=='retirada'||total(a)===0)&&(e.resultado!=='exito'||a.oros>0),'Resultado de la maratón en curso incoherente.');
    }
  }
  function validar(c, importado = false) {
    exigir(objeto(c), 'No es una Carrera.');
    exigir([1,2,VERSION].includes(c.version), 'Versión de Carrera no compatible.');
    exigir(entero(c.juegosDisputados) && entero(c.experiencia) && entero(c.nivel) && c.nivel >= 1 && c.nivel <= 11, 'Progreso no válido.');
    exigir(Array.isArray(c.historialEdiciones) && c.historialEdiciones.length === c.juegosDisputados, 'Historial incompleto.');
    exigir(metales(c.medalleroTotal), 'Medallero no válido.');
    for (const k of listas) if (c[k] !== undefined || ['paisesDesbloqueados','deportesDesbloqueados','logrosConseguidos'].includes(k)) {
      exigir(Array.isArray(c[k]) && c[k].every(v => typeof v === 'string'), 'Lista no válida: ' + k);
    }
    for (const k of mapas) if (c[k] !== undefined || ['progresoPaises','progresoDeportes'].includes(k)) exigir(objeto(c[k]), 'Datos no válidos: ' + k);
    if (c.sedesFuturas !== undefined) exigir(Array.isArray(c.sedesFuturas) && c.sedesFuturas.every(s => objeto(s) && entero(s.anio) && typeof s.ciudad === 'string'), 'Calendario no válido.');
    for (const k of ['nombreDelegacion','potenciaInicial','emblemCountryId','deporteColectivoElegido']) if (c[k] !== undefined) exigir(typeof c[k] === 'string', 'Campo no válido: ' + k);
    if(c.emblemCountryId) exigir(c.emblemCountryId===c.potenciaInicial&&PAISES.some(p=>p.codigo===c.emblemCountryId), 'País emblema no válido.');
    if(c.inicioProceduralC2146!=null){
      const i=c.inicioProceduralC2146;
      exigir(objeto(i)&&['oculto','paises','deportes','completo'].includes(i.fase)&&Array.isArray(i.pack)&&i.pack.length===10&&new Set(i.pack).size===10&&i.pack[0]===c.emblemCountryId&&i.pack.every(k=>PAISES.some(p=>p.codigo===k)&&c.paisesDesbloqueados.includes(k)), 'Colección inicial procedural no válida.');
      exigir(i.fase==='completo'?c.tutorialInicialVisto===true:c.juegosDisputados===0&&!c.tutorialInicialVisto, 'Fase de inicio no válida.');
    }
    if(c.progresionC2117!==undefined){
      const p=c.progresionC2117;
      exigir(objeto(p)&&objeto(p.resueltas)&&objeto(p.ofertas),'Progresión de recompensas no válida.');
      for(const [n,v] of Object.entries(p.resueltas))exigir(['2','3','4','5','6','7','8','9','10','11'].includes(n)&&typeof v==='string'&&v.length>0,'Recompensa resuelta no válida.');
      for(const [n,v] of Object.entries(p.ofertas))exigir(['3','4','5','6','7','8','9','10','11'].includes(n)&&Array.isArray(v)&&v.every(k=>typeof k==='string'&&/^[a-zA-Z0-9_-]+$/.test(k))&&new Set(v).size===v.length,'Oferta de recompensa no válida.');
      if(p.sorteoNivel3!==undefined){const t=p.sorteoNivel3;exigir(objeto(t)&&typeof t.iniciado==='boolean'&&Array.isArray(t.pool)&&t.pool.length<=3&&new Set(t.pool).size===t.pool.length&&t.pool.every(k=>typeof k==='string'&&/^[A-Z0-9_-]+$/.test(k))&&Array.isArray(p.ofertas[3])&&p.ofertas[3].length<=1&&p.ofertas[3].every(k=>t.pool.includes(k)), 'Sorteo de nivel 3 no válido.');}
      if(p.ofertas[11]!==undefined)exigir(p.ofertas[11].length<=3&&p.ofertas[11].every(k=>DEPORTES.some(d=>d.codigo===k)),'Oferta de nivel 11 no válida.');
      if(p.ofertas[8]!==undefined)exigir(p.ofertas[8].length<=2&&p.ofertas[8].every(k=>DEPORTES.some(d=>d.codigo===k)),'Oferta de nivel 8 no válida.');
      if(p.ofertas[9]!==undefined||p.sorteoNivel9!==undefined){const t=p.sorteoNivel9,o=p.ofertas[9];exigir(objeto(t)&&typeof t.iniciado==='boolean'&&Array.isArray(o)&&o.length<=5&&o.every(k=>PAISES.some(x=>x.codigo===k))&&(o.length?o.includes(t.ganador):t.ganador===''),'Sorteo de nivel 9 no válido.');}
    }
    const suma = {oros:0,platas:0,bronces:0};
    for (const [i,e] of c.historialEdiciones.entries()) {
      exigir(metales(e) && e.edicion === i + 1 && e.total === total(e) && Array.isArray(e.resultados), 'Edición no válida: ' + (i+1));
      const parcial = {oros:0,platas:0,bronces:0};
      const paises = new Set(), deportes = new Set();
      for (const r of e.resultados) {
        exigir(metales(r) && /^[A-Z0-9_-]+$/.test(r.paisCodigo || '') && /^[a-zA-Z0-9_-]+$/.test(r.deporteCodigo || ''), 'Resultado no válido.');
        exigir(!paises.has(r.paisCodigo) && !deportes.has(r.deporteCodigo), 'Asignación repetida.');
        paises.add(r.paisCodigo); deportes.add(r.deporteCodigo);
        for (const k of Object.keys(parcial)) parcial[k] += r[k];
      }
      if(e.plantillaGestion!==undefined)exigir(Array.isArray(e.plantillaGestion)&&e.plantillaGestion.length<=10&&new Set(e.plantillaGestion).size===e.plantillaGestion.length&&e.plantillaGestion.every(k=>c.paisesDesbloqueados.includes(k)),'Plantilla gestionada no válida.');
      if(e.paisesSorteados!==undefined)exigir(Array.isArray(e.paisesSorteados)&&new Set(e.paisesSorteados).size===e.paisesSorteados.length&&e.paisesSorteados.length<=10&&e.paisesSorteados.every(k=>c.paisesDesbloqueados.includes(k))&&[...paises].every(k=>e.paisesSorteados.includes(k)),'Registro de draft no válido.');
      for (const k of Object.keys(suma)) { exigir(parcial[k] === e[k], 'Medallas de edición incoherentes.'); suma[k] += e[k]; }
      if (e.periodico != null) exigir(objeto(e.periodico) && Array.isArray(e.periodico.noticias) && e.periodico.noticias.every(n => objeto(n) && typeof n.titular === 'string' && typeof n.texto === 'string' && metales(n.resultado)), 'Periódico no válido.');
    }
    for (const k of Object.keys(suma)) exigir(suma[k] === c.medalleroTotal[k], 'Medallero histórico incoherente.');
    const equilibrio=c.detalleLogros?.equilibrio_perfecto;
    if(equilibrio?.experiencia!==undefined){const e=c.historialEdiciones[equilibrio.edicion-1];exigir(c.logrosConseguidos.includes('equilibrio_perfecto')&&e&&e.logros?.includes('equilibrio_perfecto')&&e.oros>0&&e.oros===e.platas&&e.platas===e.bronces&&equilibrio.experiencia===e.oros*100,'Recompensa de Equilibrio perfecto incoherente.');}
    for (const mapa of [c.progresoPaises,c.progresoDeportes]) for (const v of Object.values(mapa)) exigir(metales(v), 'Estadística no válida.');
    const o=c.objetivoNivel7;
    if(o!=null){
      exigir(objeto(o)&&o.id==='diversidad_nivel7'&&c.nivel>=7&&entero(o.inicio)&&o.inicio<=c.juegosDisputados&&Array.isArray(o.intentos)&&o.intentos.length<=3&&['activo','premio','completado','fallido'].includes(o.estado),'Objetivo de Carrera no válido.');
      exigir(o.intentos.every((i,n)=>objeto(i)&&i.edicion===o.inicio+n+1&&i.edicion<=c.juegosDisputados&&entero(i.cantidad)&&i.cantidad===new Set(c.historialEdiciones[i.edicion-1].resultados.filter(r=>total(r)>0).map(r=>r.paisCodigo)).size),'Intentos del objetivo incoherentes.');
      const exito=o.intentos.at(-1)?.cantidad>=6;
      exigir(o.intentos.slice(0,-1).every(i=>i.cantidad<6)&& (o.estado==='activo'?(!exito&&o.intentos.length<3):o.estado==='fallido'?(!exito&&o.intentos.length===3):exito),'Resultado del objetivo incoherente.');
      exigir(Array.isArray(o.oferta)&&o.oferta.length<=3&&new Set(o.oferta).size===o.oferta.length&&o.oferta.every(k=>PAISES.some(p=>p.codigo===k))&&(o.elegido===null||(o.estado==='completado'&&o.oferta.includes(o.elegido)&&c.paisesDesbloqueados.includes(o.elegido))),'Oferta de objetivo no válida.');
      exigir((o.estado==='premio')===Boolean(c.recompensasPendientes?.includes('objetivo_diversidad_nivel7')),'Recompensa de objetivo incoherente.');
    }
    if(c.pruebaEleccionSedes!==undefined) exigir(typeof c.pruebaEleccionSedes==="boolean",'Modo de prueba de sedes no válido.');
    if(c.candidaturasSede!=null){
      const o=c.candidaturasSede,h=obtenerSedesHistoricasCarrera();
      exigir(objeto(o)&&entero(o.anio)&&o.anio>h.at(-1).anio&&o.anio===anioSiguienteCarreraC2136(c)&&Array.isArray(o.opciones)&&o.opciones.length===3&&new Set(o.opciones.map(s=>s?.ciudad)).size===3&&!c.sedesFuturas?.some(s=>s.anio===o.anio),'Candidaturas de sede no válidas.');
      exigir(o.opciones.every(s=>objeto(s)&&s.anio===o.anio&&obtenerSedesCandidatasCarrera().some(d=>d.ciudad===s.ciudad&&d.codigoPais===s.codigoPais&&d.pais===s.pais&&d.continente===s.continente)&&!['Panem','Hogwarts'].includes(s.ciudad)),'Candidatura desconocida.');
      exigir(o.seleccion===undefined || (Number.isInteger(o.seleccion)&&o.seleccion>=0&&o.seleccion<o.opciones.length),'Selección provisional de sede no válida.');
      exigir(derechoElegirSedeCarrera(c),'Elección de sedes no desbloqueada.');
    }
    for(const k of ["anfitrionPreviaVista","anfitrionDraftVisto","anfitrionReglaVista"]) if(c[k]!==undefined) exigir(typeof c[k]==="boolean","Tutorial de anfitrión no válido.");
    if(c.premioMedalleroC2140b!==undefined){
      const p=c.premioMedalleroC2140b;
      exigir(objeto(p)&&c.logrosConseguidos.includes(LOGRO_SIN_MEDALLA_C2140B)&&((p.estado==='pendiente'&&p.pais===null)||(p.estado==='entregado'&&c.paisesDesbloqueados.includes(p.pais)&&PAISES.some(x=>x.codigo===p.pais&&x.sin_oro_olimpico===true))),'Recompensa histórica no válida.');
    }
    if(c.premioMedalleroC2140b?.candidatos!==undefined){const p=c.premioMedalleroC2140b;exigir(p.estado==='entregado'&&Array.isArray(p.candidatos)&&new Set(p.candidatos).size===p.candidatos.length&&p.candidatos.includes(p.pais)&&p.candidatos.every(k=>PAISES.some(x=>x.codigo===k&&x.sin_oro_olimpico===true)),'Candidatos del premio histórico no válidos.');}
    if(c.premioPolivalenciaC2165!==undefined){
      const p=c.premioPolivalenciaC2165;
      exigir(objeto(p)&&c.logrosConseguidos.includes(LOGRO_POLIVALENCIA_MEDALLAS_C2165)&&Array.isArray(p.candidatos)&&p.candidatos.length<=3&&new Set(p.candidatos).size===p.candidatos.length&&p.candidatos.every(k=>DEPORTES.some(d=>d.codigo===k&&d.categoria==='equipo'))&&['pendiente','entregado','agotado'].includes(p.estado),'Sorteo de deporte colectivo no válido.');
      exigir(p.estado==='agotado'?p.candidatos.length===0&&p.ganador==='':p.candidatos.includes(p.ganador)&&(p.estado!=='entregado'||c.deportesDesbloqueados.includes(p.ganador)),'Ganador de deporte colectivo no válido.');
      if(p.estado==='pendiente')exigir(c.celebracionesC2147?.some(x=>x.tipo==='logro'&&x.id===LOGRO_POLIVALENCIA_MEDALLAS_C2165),'Sorteo colectivo pendiente sin celebración.');
    }
    for(const id of [LOGRO_POLIVALENCIA_MEDALLAS_C2165,LOGRO_POLIVALENCIA_OROS_C2165])if(c.logrosConseguidos.includes(id)){
      const q=c.detalleLogros?.[id],l=LOGROS.find(x=>x.id===id);
      exigir(objeto(q)&&entero(q.edicion)&&q.edicion>0&&q.edicion<=c.juegosDisputados&&c.paisesDesbloqueados.includes(q.pais)&&Array.isArray(q.deportes)&&q.deportes.length>=10&&new Set(q.deportes).size===q.deportes.length,'Logro de polivalencia no válido.');
      const ds=new Set(c.historialEdiciones.slice(0,q.edicion).flatMap(e=>e.resultados.filter(r=>r.paisCodigo===q.pais&&!r.sancionado&&!r.retirado&&(l.oros?r.oros>0:total(r)>0)).map(r=>r.deporteCodigo)));
      exigir(q.deportes.every(d=>ds.has(d)),'Disciplinas del logro de polivalencia incoherentes.');
    }
    RTGCelebracionesCarrera.validar(c);
    validarEventos(c);
    revisarArbol(c, importado);
    RTGPorFinGlobales.validar(c);
    RTGLegadoAnfitrion.validar(c);
    RTGDesarrolloCarrera.validar(c);
    RTGDesarrolloCarrera.validarRecuperaciones(c);
    RTGRegresoEmblema.validar(c);
    RTGHistorialDesarrollo.validar(c);
    RTGEntrenamiento.validar(c);
    RTGRetrocesoCarrera.validar(c, importado);
    return c;
  }
  function leerTexto(texto, importado = false) {
    exigir(typeof texto === 'string' && texto.length > 0, 'No hay datos guardados.');
    return validar(JSON.parse(texto), importado);
  }
  function preparar(texto, importado = false) {
    const c = completarEstadoCarrera(leerTexto(texto, importado));
    c.version = VERSION;
    return validar(c, importado);
  }
  function escribir(c, {reemplazarDanado = false} = {}) {
    validar(c);
    const nuevo = JSON.stringify(c);
    const anterior = localStorage.getItem(CLAVE_CARRERA);
    if (anterior === nuevo) return;
    if (anterior !== null) {
      let valido = false;
      try { leerTexto(anterior); valido = true; } catch (_) {}
      exigir(valido || reemplazarDanado, 'La Carrera guardada no es válida. Recupérala desde Ajustes antes de continuar.');
      // Si falla por cuota, no tocar la clave principal. No duplicar si ya existe la misma copia.
      if (valido && localStorage.getItem(respaldo) !== anterior) localStorage.setItem(respaldo, anterior);
    }
    localStorage.setItem(CLAVE_CARRERA, nuevo);
  }
  function cargar() {
    const texto = localStorage.getItem(CLAVE_CARRERA);
    if (texto === null) {
      exigir(localStorage.getItem(respaldo) === null, 'Hay una copia de seguridad sin partida principal. Recupérala desde Ajustes.');
      const nueva = crearEstadoInicialCarrera(); escribir(nueva); return nueva;
    }
    const c = preparar(texto);
    escribir(c);
    return c;
  }
  function importar(texto) {
    const c = preparar(texto, true);
    escribir(c, {reemplazarDanado:true});
    return c;
  }
  function recuperar() {
    const texto = localStorage.getItem(respaldo);
    const c = preparar(texto);
    escribir(c, {reemplazarDanado:true});
    return c;
  }
  function textoGuardado(esRespaldo = false) { return localStorage.getItem(esRespaldo ? respaldo : CLAVE_CARRERA); }
  return {VERSION, respaldo, validar, preparar, escribir, cargar, importar, recuperar, textoGuardado};
})();

function avisarErrorGuardado(error) {
  console.error('Carrera: operación no guardada.', error);
  if (typeof window.alert === 'function') window.alert('No se pudo guardar o abrir la Carrera. No se ha borrado el guardado principal. Usa Ajustes → Copias de Carrera para exportar o recuperar tus datos.\n\n' + (error?.message || error));
}
