/* C2.1.26 — Evento histórico de Carrera. No modifica datos deportivos. */
const RTGSanLuis = (() => {
  const ID = 'st_louis_1904_marathon', ANIO = 1904;
  const FIJOS = ['atletismo','natacion','boxeo','saltos'];
  const VIDEO = 'https://www.youtube.com/watch?v=hAwbLsPlOSo&t=38s';
  const metales = r => ({oros:r?.oros||0,platas:r?.platas||0,bronces:r?.bronces||0});
  const pais = codigo => PAISES.find(p=>p.codigo===codigo);
  const deporte = codigo => DEPORTES.find(d=>d.codigo===codigo);
  const sede = (c=estadoCarrera) => SEDES_HISTORICAS[c?.juegosDisputados];
  const anioSiguiente = (c=estadoCarrera) => sede(c)?.anio ?? (c && SEDES_HISTORICAS.length ? SEDES_HISTORICAS.at(-1).anio + 4*(c.juegosDisputados+1-SEDES_HISTORICAS.length) : null);
  const proxima = (c=estadoCarrera) => anioSiguiente(c)===ANIO;
  const activa = () => modoJuegoActual===MODO_CARRERA && proxima();
  const evento = () => estadoCarrera?.eventoSanLuis1904;
  const guardar = (cambios) => guardarCambiosPlantillaC214(cambios);
  const cambiar = cambios => guardar({eventoSanLuis1904:{...evento(),...cambios}});
  const previa = () => ({tipo:'sanluis_previa',pais:'Edición especial',deporte:'',titular:'San Luis anuncia unos Juegos fuera de lo habitual',texto:'La Exposición Universal marcará los Juegos de San Luis. Se anuncia el debut de dos deportes de exhibición en esta edición: boxeo y saltos de trampolín. Algunas delegaciones podrían tener problemas de última hora con sus viajes a San Luis. La expectación es máxima, el ambiente es tenso y Pierre de Coubertin podría no apoyar esta edición olímpica. Estos Juegos pueden producir resultados más caóticos en todos los deportes.',resultado:metales()});
  function preparar(){
    if(!proxima())return null;
    if(evento()){if(!evento().completado&&evento().previa.texto!==previa().texto)cambiar({previa:previa()});return evento();}
    const resto=mezclar(DEPORTES.filter(d=>estaActivo(d)&&estadoCarrera.deportesDesbloqueados.includes(d.codigo)&&!FIJOS.includes(d.codigo)));
    if(resto.length<4||FIJOS.some(k=>!deporte(k)||!estaActivo(deporte(k))))throw Error('Programa especial de San Luis incompleto.');
    const obligatorio=RTGDesarrolloCarrera.deporteObligatorio(),fijo=resto.find(d=>d.codigo===obligatorio);
    const programa=[...FIJOS,...(fijo?[fijo,...resto.filter(d=>d!==fijo).slice(0,3)]:resto.slice(0,4)).map(d=>d.codigo)];
    const h=RTGLegadoAnfitrion.oportunidad();
    if(h&&!RTGLegadoAnfitrion.oportunidad(estadoCarrera,programa)){const alternativa=resto.find(d=>!programa.includes(d.codigo)&&!banDeporte(h.codigo,d.codigo));if(alternativa)programa[programa.length-1]=alternativa.codigo;}
    const e={edicion:estadoCarrera.juegosDisputados+1,programa,previa:previa(),previaLeida:false,previaAceptada:false,draft:null,pais:null,decision:null,resultado:null,sancion:null,continuado:false,completado:false,noticiaFinalMostrada:false};
    guardar({eventoSanLuis1904:e});return e;
  }
  function portadaPrevia(){const e=evento();return proxima()&&e&&!e.completado?{edicion:e.edicion,anio:ANIO,ciudad:'San Luis',era:'pioneros',leido:e.previaLeida,previaSanLuis:true,noticias:[e.previa]}:null;}
  function leerPrevia(){if(!evento()?.previaLeida)cambiar({previaLeida:true});}
  function aceptarPrevia(){if(!proxima()||!evento()||evento().previaAceptada)return;modoJuegoActual=MODO_CARRERA;if(!evento()?.previaAceptada)cambiar({previaAceptada:true,previaLeida:true});iniciarPartidaCarrera();}
  function programa(){return preparar().programa.map(deporte);}
  function enPrograma(){return activa()&&evento()?.previaAceptada&&!evento().draft;}
  function sanciones(c=estadoCarrera){return Array.isArray(c?.careerSanctions)?c.careerSanctions:[];}
  function banPais(codigo,c=estadoCarrera){return sanciones(c).find(s=>s.type==='country_ban_editions'&&s.countryId===codigo&&s.remainingEditions>0&&c.juegosDisputados+1>=s.startEdition);}
  function banGlobal(dep,c=estadoCarrera){return sanciones(c).find(s=>s.type==='delegation_sport_event_ban'&&s.sportId===dep&&s.year===anioSiguiente(c));}
  function banDeporte(codigo,dep,c=estadoCarrera){return banGlobal(dep,c)||sanciones(c).find(s=>s.type==='country_sport_event_ban'&&s.countryId===codigo&&s.sportId===dep&&s.year===anioSiguiente(c));}
  function bloqueado(codigo,dep){return modoJuegoActual===MODO_CARRERA&&Boolean(banPais(codigo)||banDeporte(codigo,dep));}
  function etiqueta(codigo,c=estadoCarrera){const b=banPais(codigo,c);if(b)return `Sancionado · ${b.remainingEditions} edición(es) restantes`;const d=sanciones(c).find(s=>s.type==='country_sport_event_ban'&&s.countryId===codigo);return d?`No puede competir en ${deporte(d.sportId)?.nombre||d.sportId} en ${d.year===1908?'Londres ':''}${d.year}`:'';}
  function avisos(c=estadoCarrera){return sanciones(c).map(s=>{if(s.type==='delegation_sport_event_ban')return `Toda la delegación, excluida de ${deporte(s.sportId)?.nombre||s.sportId} en Londres ${s.year}.`;const t=etiqueta(s.countryId,c);return t?`${pais(s.countryId)?.nombre||s.countryId}: ${t}.`:'';}).filter(Boolean).join(' ');}
  function elegibles(c=estadoCarrera){return obtenerColeccionDisponibleCarrera(c).filter(k=>!banPais(k,c));}
  function hayBaja(c=estadoCarrera){return sanciones(c).some(s=>banPais(s.countryId,c));}
  function capacidad(c=estadoCarrera){return hayBaja(c)?Math.min(CAPACIDAD_C201,elegibles(c).length):CAPACIDAD_C201;}
  function plantilla(c,base){if(!hayBaja(c))return base;const permitidos=elegibles(c);return [...new Set([...base.filter(k=>permitidos.includes(k)),...permitidos])].slice(0,capacidad(c));}
  // Con menos de diez elegibles, conservar la plaza reservada del sancionado.
  function plantillaGuardar(codigos){return [...new Set([...codigos,...obtenerColeccionDisponibleCarrera().filter(k=>banPais(k))])].slice(0,CAPACIDAD_C201);}
  function draftEnCurso(){return proxima()&&Boolean(evento()?.draft);}
  function restringidoDraft(){return modoJuegoActual===MODO_CARRERA&&sanciones().some(s=>['country_sport_event_ban','delegation_sport_event_ban'].includes(s.type)&&s.year===anioSiguiente());}
  function snapshot(actual=null,automatico=evento()?.draft?.automatico||false){return {asignaciones:asignaciones.map(a=>({pais:a.pais.codigo,deporte:a.deporte.codigo,color:a.color})),pendientes:paisesPendientes.map(p=>p.codigo),actual:actual?.codigo||null,rerollUsado:rerollUsadoEnEdicion,rerollDisponible,esperandoReroll:esperandoPaisReroll,codigoReroll:codigoPaisRerollEnEdicion,automatico};}
  function guardarDraft(actual=null){if(activa())cambiar({draft:snapshot(actual)});}
  function iniciarDraft(){if(activa())cambiar({draft:snapshot(null)});}
  function pendienteDecision(){const e=evento();return activa()&&e?.pais&&!e.continuado;}
  function asignada(a,automatico=false){
    if(!activa())return false;
    const e=evento(), iniciar=a.deporte.codigo==='atletismo'&&!e.pais;
    cambiar({draft:snapshot(null,automatico||e.draft?.automatico),...(iniciar?{pais:a.pais.codigo}:{})});
    if(iniciar){mostrarDecision();return true;}return false;
  }
  function iniciarAutomatico(){
    if(!activa()||!paisActual||asignaciones.length)return false;
    const a=deportesPartida.find(d=>d.codigo==='atletismo');
    if(RTGLegadoAnfitrion.plan()&&!RTGLegadoAnfitrion.viable(paisActual,a)){
      const seleccion=[paisActual,...paisesPendientes].slice(0,deportesPartida.length);
      const resto=deportesPartida.filter(d=>d.codigo!==a.codigo).map(d=>d.codigo);
      const k=seleccion.find(p=>!bloqueado(p.codigo,a.codigo)&&RTGLegadoAnfitrion.emparejar(estadoCarrera,seleccion.filter(x=>x!==p).map(x=>x.codigo),resto));
      if(!k)throw Error('No hay asignación legal para la maratón.');
      if(k!==paisActual){const i=paisesPendientes.findIndex(p=>p.codigo===k.codigo);paisesPendientes[i]=paisActual;paisActual=k;}
    }
    asignaciones.push({pais:paisActual,deporte:a,color:RTGAnfitrion.color(paisActual,a.codigo)});
    registrarEventoAnalitica('draft_pick',{pick_number:1,country_code:paisActual.codigo,sport_code:a.codigo,pick_color:asignaciones[0].color,auto_draft:true});
    asignada(asignaciones[0],true);return true;
  }
  function terminarAutomatico(){
    if(!evento()?.draft?.automatico)return false;
    const libres=obtenerDeportesLibresDraft(),seleccion=paisesPendientes.splice(0,libres.length);
    if(seleccion.length!==libres.length)throw Error('Draft automático incompleto.');
    for(const a of RTGLegadoAnfitrion.asignarAutomatico(seleccion,libres)){
      asignaciones.push(a);
      registrarEventoAnalitica('draft_pick',{pick_number:asignaciones.length,country_code:a.pais.codigo,sport_code:a.deporte.codigo,pick_color:a.color,auto_draft:true});
    }
    paisActual=null;guardarDraft();terminarPartida();return true;
  }
  function continuarDraft(){
    if(excluido1904(evento()?.pais,"atletismo")){renderizarDeportes();for(const a of asignaciones){const t=Array.from(tableroDeportes.children).find(t=>t.dataset.codigo===a.deporte.codigo);if(t)pintarAsignacionDraft(a.deporte,t,a.pais,a.color);}}
    sorteoEnCurso=false;
    if(terminarAutomatico())return;
    paisActual=null;
    if(asignaciones.length===deportesPartida.length){terminarPartida();return;}
    mostrarPantalla(pantallaJuego);sacarSiguientePais();
  }
  function reanudar(){
    const e=evento();if(!activa()||!e?.draft)return false;
    detenerSorteoSanLuis1904();
    const d=e.draft;deportesPartida=e.programa.map(deporte);asignaciones=d.asignaciones.map(a=>({pais:pais(a.pais),deporte:deporte(a.deporte),color:d.resultados?a.color:RTGAnfitrion.color(pais(a.pais),a.deporte)}));
    paisesPendientes=d.pendientes.map(pais);paisActual=d.actual?pais(d.actual):null;
    rerollUsadoEnEdicion=d.rerollUsado;rerollDisponible=d.rerollDisponible;esperandoPaisReroll=d.esperandoReroll;codigoPaisRerollEnEdicion=d.codigoReroll;restaurarControlesDraft();
    resultadosJuegos=[];
    actualizarIndicadoresModo();actualizarInformacionDelegacionDraft();renderizarDeportes();
    for(const a of asignaciones){const t=Array.from(tableroDeportes.children).find(t=>t.dataset.codigo===a.deporte.codigo);if(t)pintarAsignacionDraft(a.deporte,t,a.pais,a.color);}
    if(d.resultados){resultadosJuegos=d.resultados.map(r=>{const fila={...r,pais:pais(r.pais),deporte:deporte(r.deporte)};if(r.pais===e.pais&&r.deporte==="atletismo"&&["escandalo","retirada"].includes(e.resultado)){const sancionado=e.resultado==="escandalo";Object.assign(fila,metales(),{notaEfectiva:0,sancionado,retirado:!sancionado,noticia:null,historiaFinal:null,fortuna:fortunaExclusion(sancionado)});}return fila;});guardarResultados(resultadosJuegos);iniciarCeremoniaJuegos();return true;}
    if(pendienteDecision()){mostrarDecision();return true;}
    if(d.automatico||asignaciones.length===deportesPartida.length){continuarDraft();return true;}
    mostrarPantalla(pantallaJuego);
    if(paisActual){mostrarPaisActual();textoPaisActual.textContent='Elige un deporte libre.';mensajeJuego.textContent='Elige el deporte donde quieres colocar este país.';botonReroll.disabled=!rerollDisponible||!RTGLegadoAnfitrion.puedeReroll()||paisesPendientes.length<obtenerDeportesLibresDraft().length;botonDraftAleatorio.disabled=asignaciones.length>0;actualizarRestriccionesDraft();RTGAnfitrion.mostrarDraft(paisActual);RTGAnfitrion.tutorialDraft(paisActual);}
    else sacarSiguientePais();return true;
  }
  function restaurarControlesDraft(){sorteoEnCurso=false;botonReroll.classList.toggle('oculto',!estadoCarrera.rerollDesbloqueado);botonReroll.textContent=rerollUsadoEnEdicion?'↻ Reroll utilizado':'↻ Usar reroll';}
  function decidir(opcion){
    if(!pendienteDecision()||evento().decision||!['retirada','preparacion'].includes(opcion))return false;
    let resultado='retirada';if(opcion==='preparacion'){const n=Math.random();resultado=n<2/5?'exito':n<4/5?'escandalo':'agotamiento';}
    cambiar({decision:opcion,resultado});mostrarDecision();return true;
  }
  function sancionar(opcion){
    const e=evento();if(!pendienteDecision()||e.resultado!=='escandalo'||e.sancion||!['plantilla','atletismo'].includes(opcion))return false;
    const s=opcion==='plantilla'?{type:'country_ban_editions',countryId:e.pais,remainingEditions:4,startEdition:e.edicion+1,source:ID}:{type:'delegation_sport_event_ban',countryId:e.pais,sportId:'atletismo',year:1908,source:ID};
    guardar({eventoSanLuis1904:{...e,sancion:opcion,...(opcion==='atletismo'?{alcanceSancion:'delegacion'}:{})},careerSanctions:[...sanciones(),s]});mostrarDecision();return true;
  }
  function continuar(){const e=evento();if(!pendienteDecision()||!e.resultado||(e.resultado==='escandalo'&&!e.sancion))return false;cambiar({continuado:true});continuarDraft();return true;}
  function mostrarDecision(){
    const e=evento();if(!pendienteDecision())return;
    sorteoEnCurso=true;botonDraftAleatorio.disabled=true;botonReroll.disabled=true;
    const nombre=pais(e.pais).nombre, root=document.querySelector('#contenidoSanLuis1904'), acciones=document.querySelector('#accionesSanLuis1904');
    root.replaceChildren();acciones.replaceChildren();
    const texto=(tag,t)=>{const el=document.createElement(tag);el.textContent=t;root.append(el);};
    const boton=(t,f,sec=false)=>{const b=document.createElement('button');b.type='button';b.className='boton '+(sec?'boton-secundario':'boton-principal');b.textContent=t;b.addEventListener('click',f);acciones.append(b);};
    texto('p',`${nombre} · Atletismo`);
    if(!e.decision){texto('h1','Una maratón al límite');texto('p','El calor sofocante, el polvo de los caminos y la escasez de agua despiertan alarma. La organización no ofrece garantías suficientes para proteger la salud de los corredores. La maratón de San Luis amenaza con convertirse en una prueba imprevisible. ¿Qué hará tu delegación?');boton('Retirarse de la maratón',()=>decidir('retirada'),true);boton('Redoblar la preparación',()=>decidir('preparacion'));}
    else if(e.resultado==='escandalo'&&!e.sancion){texto('h1','Una preparación bajo sospecha');texto('p',`La preparación ha ido demasiado lejos. Responsables médicos y deportivos detectan métodos que ponen en peligro la salud de los atletas. El conflicto llega al COI: ${nombre} queda excluido de las pruebas de Atletismo de San Luis. Debes elegir la sanción adicional.`);boton(`${nombre}, fuera de los próximos cuatro Juegos Olímpicos`,()=>sancionar('plantilla'),true);boton(`Toda la delegación, fuera de Atletismo en Londres 1908`,()=>sancionar('atletismo'));}
    else{const [titular,cuerpo]=e.resultado==='retirada'?['La organización responde','Los organizadores interpretan la retirada como un boicot y excluyen a la delegación de todas las pruebas de Atletismo de San Luis.']:e.resultado==='exito'?['Una preparación extraordinaria','Los corredores llegan a San Luis en una forma excepcional. La delegación afronta las pruebas con una confianza renovada.']:e.resultado==='agotamiento'?['Demasiado esfuerzo','La preparación extrema ha dejado a los atletas exhaustos antes incluso del inicio de los Juegos.']:['Sanción confirmada',e.sancion==='plantilla'?`${nombre} queda excluido de Atletismo en San Luis y de los Juegos Olímpicos durante las cuatro próximas ediciones. No podrá volver a competir hasta ${formatearSedeCarrera(obtenerSedeCarreraPorEdicion(e.edicion+5))}.`:e.alcanceSancion==='delegacion'?`${nombre} queda excluido de Atletismo en San Luis. Toda nuestra delegación queda excluida de Atletismo en Londres 1908.`:`${nombre} queda excluido de Atletismo en San Luis y no participará en Atletismo en Londres 1908. Podrá competir en los demás deportes de Londres.`];texto('h1',titular);texto('p',cuerpo);boton('Continuar el draft',continuar);}
    mostrarPantalla(document.querySelector('#pantallaSanLuis1904'));
  }
  function excluido1904(codigo,dep){return activa()&&evento()?.resultado==='escandalo'&&evento()?.pais===codigo&&dep==='atletismo';}
  function variabilidadEdicion(d){return Number(d.variabilidad)+(activa()?1:0);}
  function fortunaExclusion(sancionado){return {indice:0,puntuacionEsperada:0,puntuacionReal:0,desviacionTipica:0,clase:sancionado?'sancionado':'retirado',simbolo:'',texto:sancionado?'Sancionado':'Excluido tras la retirada'};}
  function afectado(p,d){return activa()&&evento()?.pais===p.codigo&&d.codigo==='atletismo'&&Boolean(evento()?.resultado);}
  function simular(p,d,nota,pruebas,variabilidad,efectiva){
    if(!afectado(p,d))return null;
    const r=evento().resultado;
    if(r==='retirada'||r==='escandalo')return {...metales(),notaEfectiva:0,...(r==='escandalo'?{sancionado:true}:{})};
    const delta=r==='exito'?2:r==='agotamiento'?-2:0;
    const n=limitarNotaMotor((efectiva??generarNotaEfectivaExperimental(nota,variabilidad))+delta);
    const m=simularDeporteExperimentalDetallado(nota,pruebas,variabilidad,n);
    if(r==='exito'&&!m.oros){if(m.bronces)m.bronces--;else if(m.platas)m.platas--;m.oros=1;}
    return m;
  }
  function guardarResultados(filas){if(activa()&&evento()?.draft){const previo=evento().draft;const d={...previo,asignaciones:previo.asignaciones.map(a=>{const r=filas.find(r=>r.pais.codigo===a.pais&&r.deporte.codigo===a.deporte);return r?{...a,color:r.color}:a;}),resultados:filas.map(r=>({...r,pais:r.pais.codigo,deporte:r.deporte.codigo}))};cambiar({draft:d});}}
  function noticiaFinal(registro){
    const e=evento(), p=pais(e?.pais);if(registro.anio!==ANIO||!p||!e.resultado)return null;
    const resultado=metales(registro.resultados.find(r=>r.paisCodigo===e.pais&&r.deporteCodigo==='atletismo'));
    const [titular,texto]=e.resultado==='retirada'?[`${p.nombre} se retira y San Luis responde con una exclusión`,`El calor y el polvo de los caminos llevaron a ${p.nombre} a renunciar a la maratón. Los organizadores interpretaron la retirada como un boicot y excluyeron a la delegación de todo el Atletismo. La maratón estuvo marcada por la escasez de agua y una organización muy discutida.`]:e.resultado==='exito'?[`${p.nombre} ${obtenerNotaPais(p,'atletismo')>=5?'brilla en el Atletismo de San Luis':'sorprende en el Atletismo de San Luis'}`,`La preparación extraordinaria de ${p.nombre} se tradujo en ${resultado.oros===1?"un oro":`${resultado.oros} oros`} en Atletismo. La extrema dureza de la maratón, con episodios como el trayecto en coche de Fred Lorz, no impidió que la delegación convirtiera la adversidad en un triunfo.`]:e.resultado==='agotamiento'?[`${p.nombre}, exhausta antes de la salida`,`El exceso de preparación pasó factura a ${p.nombre} en el Atletismo de San Luis. En la maratón, el polvo, el calor y la falta de agua castigaron a los corredores; el cubano Félix Carvajal llegó a detenerse durante la prueba. La delegación sufrió también las consecuencias de una preparación desmedida.`]:e.sancion==='plantilla'?[`Escándalo en San Luis: ${p.nombre} queda apartada de la plantilla`,`Responsables deportivos advirtieron unos métodos de preparación peligrosos en el equipo de ${p.nombre}. El país queda excluido de Atletismo en San Luis y de los Juegos Olímpicos durante las cuatro próximas ediciones. La maratón quedó marcada por episodios insólitos, como el trayecto en coche de Fred Lorz.`]:[e.alcanceSancion==='delegacion'?'San Luis deja a la delegación sin Atletismo en Londres':`San Luis sanciona el Atletismo de ${p.nombre} para Londres`,`Responsables deportivos advirtieron unos métodos de preparación peligrosos en el equipo de ${p.nombre}. El país queda excluido de Atletismo en San Luis. ${e.alcanceSancion==='delegacion'?'Toda nuestra delegación queda excluida de Atletismo en Londres 1908.':'El país tampoco podrá participar en Atletismo en Londres 1908.'} La maratón quedó marcada por episodios insólitos, como el trayecto en coche de Fred Lorz.`];
    return {tipo:'sanluis_final',pais:p.nombre,paisCodigo:p.codigo,deporte:'Atletismo',deporteCodigo:'atletismo',titular,texto,resultado};
  }
  function cerrarEdicion(registro){
    const e=evento(),n=noticiaFinal(registro);
    if(n){registro.periodico??={edicion:registro.edicion,anio:ANIO,ciudad:registro.ciudad,era:'pioneros',leido:false,noticias:[]};registro.periodico.noticias=[n,...registro.periodico.noticias.filter(x=>x.paisCodigo!==e.pais||x.deporteCodigo!=="atletismo"),e.previa];
      if(e.resultado==='escandalo')registro.periodico.noticias.push({tipo:'sanluis_sancion',pais:pais(e.pais).nombre,paisCodigo:e.pais,deporte:'',titular:'El COI confirma la sanción adicional',texto:e.sancion==='plantilla'?`${pais(e.pais).nombre}, ya excluido de Atletismo en San Luis, no podrá participar en los cuatro siguientes Juegos Olímpicos.`:e.alcanceSancion==='delegacion'?`${pais(e.pais).nombre} ha quedado excluido de Atletismo en San Luis. Además, ninguna representación de nuestra delegación podrá competir en Atletismo en Londres 1908.`:`${pais(e.pais).nombre} ha quedado excluido de Atletismo en San Luis y tampoco podrá disputar esa disciplina en Londres 1908.`,resultado:metales()});
      estadoCarrera.eventoSanLuis1904={...e,draft:null,completado:true};}
    if(registro.anio===1908&&sanciones().some(s=>s.type==='delegation_sport_event_ban'&&s.year===1908&&s.sportId==='atletismo')){
      registro.periodico??={edicion:registro.edicion,anio:registro.anio,ciudad:registro.ciudad,era:'pioneros',leido:false,noticias:[]};
      registro.periodico.noticias.push({tipo:'sanluis_sancion_cumplida',pais:'Delegación',deporte:'Atletismo',deporteCodigo:'atletismo',titular:'Londres, sin nuestra delegación en Atletismo',texto:'La sanción acordada tras las irregularidades de San Luis ha dejado a toda la delegación fuera de las pruebas de Atletismo de Londres. La prohibición termina con estos Juegos.',resultado:metales()});
    }
    if(sanciones().length)estadoCarrera.careerSanctions=sanciones().map(s=>s.type==='country_ban_editions'&&registro.edicion>=s.startEdition?{...s,remainingEditions:s.remainingEditions-1}:s).filter(s=>s.type==='country_ban_editions'?s.remainingEditions>0:registro.anio<s.year);
  }
  function marcarFinal(){if(evento()?.completado&&!evento().noticiaFinalMostrada)cambiar({noticiaFinalMostrada:true});}
  function mostrarFinalPendiente(){if(evento()?.completado&&!evento().noticiaFinalMostrada){RTGPeriodico.abrirSanLuisFinal();return true;}return false;}
  // El piloto de desarrollo no espera decisiones humanas; usa la rama B y la sanción específica si procede.
  function resolverPrueba(){if(!activa())return;const e=preparar();if(e.draft)throw Error('Termina primero el draft histórico en curso.');const a=asignaciones.find(a=>a.deporte.codigo==='atletismo');const n=Math.random(),r=n<.4?'exito':n<.8?'escandalo':'agotamiento';const s=r==='escandalo'?'atletismo':null;guardar({eventoSanLuis1904:{...e,previaLeida:true,previaAceptada:true,pais:a.pais.codigo,decision:'preparacion',resultado:r,sancion:s,...(s?{alcanceSancion:'delegacion'}:{}),continuado:true,draft:snapshot()},...(s?{careerSanctions:[...sanciones(),{type:'delegation_sport_event_ban',countryId:a.pais.codigo,sportId:'atletismo',year:1908,source:ID}]}:{})});}
  return {ID,VIDEO,proxima,activa,evento,preparar,plantillaGuardar,draftEnCurso,restringidoDraft,portadaPrevia,leerPrevia,aceptarPrevia,programa,enPrograma,banPais,banGlobal,banDeporte,bloqueado,etiqueta,avisos,elegibles,capacidad,plantilla,iniciarDraft,guardarDraft,asignada,iniciarAutomatico,pendienteDecision,reanudar,decidir,sancionar,continuar,excluido1904,variabilidadEdicion,fortunaExclusion,afectado,simular,guardarResultados,cerrarEdicion,marcarFinal,mostrarFinalPendiente,resolverPrueba};
})();
