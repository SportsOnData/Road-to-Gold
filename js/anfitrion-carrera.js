/* C2.1.34 · Localía temporal de Carrera. No muta notas ni países. */
const RTGAnfitrion = (() => {
  const limites = d => obtenerLimitesColor(d);
  const mejorar = (nota,d) => limites(d).find(n => n > nota) ?? Math.min(10,nota+1);
  const sede = () => {if(!estadoCarrera)return null;const i=estadoCarrera.juegosDisputados;return SEDES_HISTORICAS[i] ?? estadoCarrera.sedesFuturas?.find(s=>s.anio===SEDES_HISTORICAS.at(-1).anio+4*(i+1-SEDES_HISTORICAS.length)) ?? obtenerSedeSiguienteCarrera();};
  const esAnfitrion = (p,s = sede()) => Boolean(p && s && (typeof p === 'string' ? p : p.codigo) === s.codigoPais);
  const enDraft = p => modoJuegoActual === MODO_CARRERA && esAnfitrion(p) && obtenerColeccionDisponibleCarrera().includes(typeof p==='string'?p:p.codigo) && !RTGSanLuis.banPais(typeof p==='string'?p:p.codigo);
  const componentesCompeticion = (p,d) => {
    if(modoJuegoActual!==MODO_CARRERA||!estadoCarrera)return null;
    const c=RTGLegadoAnfitrion.componentes(p,d),previa=c.previa;
    const sinContinental=enDraft(p)&&!RTGSanLuis.bloqueado(p.codigo,d)?mejorar(previa,d):previa;
    const continental=RTGPorFinGlobales.impulso(p,d,sinContinental);
    return {...c,...(RTGPorFinGlobales.activa()&&RTGPorFinGlobales.africano(p)?{continental,sinContinental}:{}),notaCompeticion:sinContinental+continental};
  };
  const nota=(p,d)=>componentesCompeticion(p,d)?.notaCompeticion??obtenerNotaPais(p,d);
  const color = (p,d) => obtenerColor(nota(p,d),d);
  const el = id => document.getElementById(id);
  const oportunidad = () => RTGLegadoAnfitrion.oportunidad();
  function pendientePrevia(){return !estadoCarrera?.anfitrionReglaVista && oportunidad();}
  function modal(tipo,p,continuar){
    const m=el('modalAnfitrionC2134'),b=el('continuarAnfitrionC2134');
    if(!m.classList.contains('oculto'))return true;
    const previa=tipo==='previa',clave=previa?'anfitrionPreviaVista':'anfitrionDraftVisto';
    el('tituloAnfitrionC2134').textContent=previa?'Una oportunidad en casa':'Efecto anfitrión';
    el('textoAnfitrionC2134').textContent=previa?`${p.nombre} organiza los próximos Juegos y forma parte de tu colección. El apoyo del público y una preparación reforzada mejoran temporalmente su rendimiento.`:`${p.nombre} compite en casa. Sus deportes ascienden al siguiente color; los que ya son azules mejoran un nivel de rendimiento, salvo si están al máximo. Las expectativas siguen basadas en el nivel consolidado del país.`;
    el('notaPreviaAnfitrionC2135').classList.toggle('oculto',!previa);
    el('ejemplosAnfitrionC2134').classList.toggle('oculto',previa);
    m.classList.remove('oculto');b.disabled=false;const app=document.querySelector('.aplicacion');if(app)app.inert=true;
    b.onclick=()=>{try{guardarCambiosPlantillaC214({[clave]:true,...(previa?{anfitrionReglaVista:true}:{})});}catch(_){return;}m.classList.add('oculto');if(app)app.inert=false;b.onclick=null;if(continuar)continuar();};
    b.focus();return true;
  }
  function previa(continuar){const p=pendientePrevia();return p?modal('previa',p,continuar):false;}
  function hub(){if(estadoCarrera&&RTGCelebracionesCarrera.mostrar())return true;if(!estadoCarrera||!estadoCarrera.tutorialInicialVisto)return false;if(RTGPorFinGlobales.mostrarFinalPendiente())return true;if(RTGLegadoAnfitrion.mostrarFinalPendiente())return true;if(desbloqueoPlantillaPendienteC214()||estadoCarrera.recompensasPendientes.length)return false;if(RTGPorFinGlobales.proxima()){RTGPorFinGlobales.preparar();actualizarHubCarrera();}if(RTGPorFinGlobales.mostrarIntro())return true;return previa(()=>{if(!pantallaCarrera.classList.contains("oculto"))mostrarSiguienteRecompensaPendiente();});}
  function bloquearDraft(){return !el('modalAnfitrionC2134').classList.contains('oculto');}
  function tutorialDraft(p){if(!enDraft(p)||estadoCarrera.anfitrionDraftVisto)return false;return modal('draft',p);}
  function mostrarDraft(p){
    RTGDesarrolloCarrera.rellenarAvisosDraft(p);
    const host=enDraft(p);cartaPais.classList.toggle('anfitrion-c2134',host);
    el('etiquetaAnfitrionC2134').classList.toggle('oculto',!host);
    for(const t of Array.from(tableroDeportes.children)){
      if(t.classList.contains('ocupada'))continue;
      const anterior=t.querySelector('.transicion-anfitrion-c2134');if(anterior)anterior.remove();

    }
  }
  function limpiarDraft(){RTGDesarrolloCarrera.rellenarAvisosDraft();cartaPais.classList.remove('anfitrion-c2134');el('etiquetaAnfitrionC2134').classList.add('oculto');for(const t of Array.from(tableroDeportes.children)){const a=t.querySelector('.transicion-anfitrion-c2134');if(a)a.remove();}}
  return {limites,mejorar,esAnfitrion,enDraft,nota,componentesCompeticion,color,oportunidad,previa,hub,tutorialDraft,bloquearDraft,mostrarDraft,limpiarDraft};
})();
