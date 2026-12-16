/*
  ROAD TO GOLD · DRAFT

  Selección de deportes y países, asignaciones, reroll y afinidades.
*/

// Los deportes vetados globalmente se muestran, pero no consumen plazas de draft.
function cantidadPlazasDraft(){return modoJuegoActual===MODO_CARRERA?(RTGLegadoAnfitrion.plan()?.plazas??deportesPartida.length):deportesPartida.length;}
function programaVisibleDraftC2140b(){
  if(modoJuegoActual!==MODO_CARRERA)return deportesPartida;
  return [...DEPORTES.filter(d=>RTGSanLuis.banGlobal(d.codigo)&&!deportesPartida.includes(d)),...deportesPartida];
}
function mostrarPresentacionDeportes() {
  const visibles=programaVisibleDraftC2140b();
  tituloPresentacionDeportes.textContent =
    modoJuegoActual===MODO_CARRERA&&RTGLegadoAnfitrion.plan()?.deporteExtra?`${cantidadPlazasDraft()} plazas · ${visibles.length} deportes disponibles`:`Los ${visibles.length} deportes de estos JJOO son...`;

  presentacionDeportes.innerHTML = "";
  const especial = RTGSanLuis.activa();
  document.querySelector("#avisoProgramaSanLuis1904").classList.toggle("oculto", !especial);

  visibles.forEach((deporte, indice) => {
    const tarjeta = document.createElement("div");

    tarjeta.className = "tarjeta-presentacion-deporte";
    const excluido=modoJuegoActual===MODO_CARRERA&&RTGSanLuis.banGlobal(deporte.codigo);
    if(excluido)tarjeta.classList.add("exclusion-global-c2140b");
    tarjeta.innerHTML = `
  <strong>${deporte.nombre}</strong>
  <span>${excluido?"Excluido":deporte.tamanoSimulacion+" pruebas"}${especial && !estadoCarrera.deportesDesbloqueados.includes(deporte.codigo) ? " · Invitado en 1904" : ""}${modoJuegoActual===MODO_CARRERA&&RTGLegadoAnfitrion.plan()?.deporteExtra===deporte.codigo?" · Alternativa de entrenamiento":""}</span>
`;

    presentacionDeportes.appendChild(tarjeta);

    setTimeout(() => {
      tarjeta.classList.add("visible");
    }, indice * 180);
  });

  const tiempoTotal =
    visibles.length * 180 + 250;

  setTimeout(() => {
    botonComenzarDraft.disabled = false;
  }, tiempoTotal);
}


function actualizarInformacionDelegacionDraft() {
  if (
    modoJuegoActual !== MODO_CARRERA ||
    !estadoCarrera
  ) {
    informacionDelegacionDraft.classList.add(
      "oculto"
    );

    return;
  }

  informacionDelegacionDraft.classList.remove(
    "oculto"
  );

  nombreDelegacionDraft.textContent =
    estadoCarrera.nombreDelegacion ||
    "Tu delegación";

  datosDelegacionDraft.textContent =
    `Nivel ${estadoCarrera.nivel}` +
    ` · ${obtenerPlantillaCarrera().length} países disponibles` +
    ` · ${estadoCarrera.deportesDesbloqueados.length} deportes` +
    ` · ${estadoCarrera.juegosDisputados} JJOO disputados`;
}

function comenzarDraft() {
  cambiarEtapaAnalitica("draft", "draft_start", {
    sports_count: deportesPartida.length
  });
  if (RTGSanLuis.activa()) {
    if (!RTGSanLuis.enPrograma()) return;
    paisesPendientes = RTGLegadoAnfitrion.orden();
    RTGSanLuis.iniciarDraft();
  }
  mostrarPantalla(pantallaJuego);
  actualizarInformacionDelegacionDraft();
  renderizarDeportes();
  RTGEntrenamiento.actualizarDraft();
  sacarSiguientePais();
}

function obtenerPaisesDisponiblesPartida() {
  const paisesActivos = PAISES.filter(
    (pais) => estaActivo(pais)
  );

  if (modoJuegoActual === MODO_DESAFIO_DIARIO) {
    const paisesDesafio = obtenerPaisesConfiguradosDesafio();

    if (paisesDesafio.length < deportesPartida.length) {
      console.error(
        "El Desafío diario no tiene suficientes países configurados.",
        {
          paisesDisponibles: paisesDesafio.length,
          paisesNecesarios: cantidadPlazasDraft(),
          desafio: configuracionDesafioEnCurso?.desafioId || "desconocido"
        }
      );
    }

    return paisesDesafio;
  }

  if (modoJuegoActual !== MODO_CARRERA) {
    return paisesActivos;
  }

  const codigosDesbloqueados =
    RTGLegadoAnfitrion.pool();

  const paisesCarrera =
    paisesActivos.filter((pais) =>
      codigosDesbloqueados.includes(
        pais.codigo
      )
    );

  if (
    paisesCarrera.length <
    cantidadPlazasDraft()
  ) {
    console.error(
      "La plantilla activa no tiene suficientes países.",
      {
        paisesDisponibles:
          paisesCarrera.length,

        paisesNecesarios:
          deportesPartida.length
      }
    );
  }

  return paisesCarrera;
}

function seleccionarDeportesCarrera() {
  if (RTGSanLuis.proxima()) return RTGSanLuis.programa();
  const disponibles = DEPORTES.filter(d => estaActivo(d) && estadoCarrera.deportesDesbloqueados.includes(d.codigo));
  const cantidad = estadoCarrera.ochoParticipantesDesbloqueados ? 8 : 7;
  const obligatorio=RTGDesarrolloCarrera.deporteObligatorio();
  const entrenado=RTGEntrenamiento.deporteObligatorio();
  const fijos = disponibles.filter(d => d.codigo === "atletismo" || d.codigo === "natacion" || d.codigo===obligatorio);
  const resto = disponibles.filter(d => !fijos.includes(d));
  const orden=resto.some(d=>RTGDesarrolloCarrera.pesoDeporte(d.codigo)>1)?RTGDesarrolloCarrera.ordenarPonderado(resto,d=>RTGDesarrolloCarrera.pesoDeporte(d.codigo)):mezclar(resto);
  const programa=[...fijos,...orden.slice(0,cantidad-fijos.length)];
  const h=RTGLegadoAnfitrion.oportunidad();
  if(h&&!RTGLegadoAnfitrion.oportunidad(estadoCarrera,programa)){
    const alternativa=mezclar(resto.filter(d=>!RTGSanLuis.banDeporte(h.codigo,d.codigo))).find(d=>!programa.includes(d));
    if(alternativa&&programa.length>fijos.length)programa[programa.length-1]=alternativa;
  }
  const natural=programa.filter(d=>!RTGSanLuis.banGlobal(d.codigo));
  const extra=disponibles.find(d=>d.codigo===entrenado&&!natural.includes(d)&&!RTGSanLuis.banGlobal(d.codigo));
  if(extra){const plazas=natural.length;natural.push(extra);natural.plazasEntrenamiento=plazas;natural.deporteExtraEntrenamiento=extra.codigo;}
  return natural;
}

function seleccionarDeportes() {
  const deportesFijos = DEPORTES.filter(
    (deporte) =>
      deporte.grupo === "fijo" &&
      estaActivo(deporte)
  );

  const deporteFijoAlternativo =
    seleccionarUnoAleatorio(
      "fijo_alternativo"
    );

  const deportesGrandes = seleccionarPonderados(
    "grande",
    2
  );

  const deportesMedianos = seleccionarPonderados(
    "mediano",
    1
  );

  const deportesPequenos = seleccionarPonderados(
    "pequeno",
    1
  );

  return [
    ...deportesFijos,
    ...deporteFijoAlternativo,
    ...deportesGrandes,
    ...deportesMedianos,
    ...deportesPequenos
  ];
}

function seleccionarUnoAleatorio(
  grupo,
  codigosPermitidos = null
) {
  const candidatos = DEPORTES.filter(
    (deporte) =>
      deporte.grupo === grupo &&
      estaActivo(deporte) &&
      (
        !codigosPermitidos ||
        codigosPermitidos.includes(
          deporte.codigo
        )
      )
  );

  if (candidatos.length === 0) {
    console.warn(
      `No hay deportes activos en el grupo: ${grupo}`
    );

    return [];
  }

  const indiceAleatorio = Math.floor(
    Math.random() * candidatos.length
  );

  return [candidatos[indiceAleatorio]];
}

function seleccionarPonderados(
  grupo,
  cantidad,
  codigosPermitidos = null
) {
  const candidatos = DEPORTES
    .filter(
      (deporte) =>
        deporte.grupo === grupo &&
        estaActivo(deporte) &&
        (
          !codigosPermitidos ||
          codigosPermitidos.includes(
            deporte.codigo
          )
        )
    )
    .map((deporte) => ({ ...deporte }));

  const elegidos = [];

  while (
    elegidos.length < cantidad &&
    candidatos.length > 0
  ) {
    const pesoTotal = candidatos.reduce(
      (total, deporte) =>
        total + Number(deporte.pesoAparicion),
      0
    );

    let numeroSorteado = Math.random() * pesoTotal;
    let indiceElegido = 0;

    for (
      let indice = 0;
      indice < candidatos.length;
      indice += 1
    ) {
      numeroSorteado -= Number(
        candidatos[indice].pesoAparicion
      );

      if (numeroSorteado <= 0) {
        indiceElegido = indice;
        break;
      }
    }

    const deporteElegido = candidatos.splice(
      indiceElegido,
      1
    )[0];

    elegidos.push(deporteElegido);
  }

  return elegidos;
}


function obtenerDeportesLibresDraft() {
  const codigosOcupados = new Set(
    asignaciones.map(
      (asignacion) =>
        asignacion.deporte.codigo
    )
  );

  return deportesPartida.filter(
    (deporte) =>
      !codigosOcupados.has(
        deporte.codigo
      )
  );
}

function calcularPesoPaisCondicionado(
  pais,
  deportesLibres
) {
  if (deportesLibres.length === 0) {
    return 1;
  }

  const notasLibres =
    deportesLibres
      .map((deporte) =>
        obtenerNotaPais(
          pais,
          deporte.codigo
        )
      )
      .sort((a, b) => b - a);

  const mejorNota =
    notasLibres[0] || 0;

  const segundaNota =
    notasLibres[1] || 0;

  let peso = 1;

  /*
    Buena coincidencia general.
  */
  if (mejorNota >= 9) {
    peso *= 1.22;
  } else if (mejorNota >= 7) {
    peso *= 1.10;
  }

  /*
    Especialista claro:
    al menos un 7 y como máximo un 3
    como segunda mejor opción.

    Esto incluye, por ejemplo:
    Jamaica o Kenia con Atletismo libre.
  */
  const esEspecialistaClaro =
    mejorNota >= 7 &&
    segundaNota <= 3;

  /*
    Especialista extremo:
    al menos un 9 y como máximo un 2
    como segunda mejor opción.

    Por ejemplo:
    Fiji con Rugby libre.
  */
  const esEspecialistaExtremo =
    mejorNota >= 9 &&
    segundaNota <= 2;

  if (esEspecialistaClaro) {
    peso *= 1.38;
  }

  if (esEspecialistaExtremo) {
    peso *= 1.22;
  }

  /*
    Si el país no tiene una opción mínimamente
    útil entre los deportes libres, aparece
    algo menos, pero nunca desaparece.
  */
  if (mejorNota <= 2) {
    peso *= 0.58;
  } else if (mejorNota <= 4) {
    peso *= 0.82;
  }

  return Math.max(0.20, peso);
}

function extraerSiguientePaisCondicionado() {
  if (paisesPendientes.length === 0) {
    return null;
  }

  const deportesLibres =
    obtenerDeportesLibresDraft();

  const pesos =
    paisesPendientes.map((pais) =>
      calcularPesoPaisCondicionado(
        pais,
        deportesLibres
      )
    );

  const pesoTotal =
    pesos.reduce(
      (total, peso) =>
        total + peso,
      0
    );

  let sorteo =
    Math.random() * pesoTotal;

  let indiceElegido = 0;

  for (
    let indice = 0;
    indice < pesos.length;
    indice += 1
  ) {
    sorteo -= pesos[indice];

    if (sorteo <= 0) {
      indiceElegido = indice;
      break;
    }
  }

  return paisesPendientes.splice(
    indiceElegido,
    1
  )[0];
}


let intervaloSorteoSanLuis1904 = null;
function detenerSorteoSanLuis1904() {
  if(intervaloSorteoSanLuis1904!==null){clearInterval(intervaloSorteoSanLuis1904);intervaloSorteoSanLuis1904=null;sorteoEnCurso=false;}
}

function actualizarPendientesDraftC2127(pendientes=paisesPendientes) {
  const bloque=document.getElementById('pendientesDraftC2127'),lista=document.getElementById('listaPendientesDraftC2127');
  bloque.classList.toggle('oculto',modoJuegoActual!==MODO_CARRERA);lista.replaceChildren();
  if(modoJuegoActual!==MODO_CARRERA)return;
  // Orden estable y visible de la plantilla, nunca el orden interno del sorteo.
  const codigos=new Set(pendientes.map(p=>p.codigo));
  const orden=obtenerPaisesDisponiblesPartida().sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));
  document.getElementById('tituloPendientesDraftC2127').textContent=`Plantilla del draft · ${codigos.size} países por salir`;
  for(const p of orden){
    const t=document.createElement('span'),n=document.createElement('span'),usado=!codigos.has(p.codigo);
    t.className='pendiente-pais-c2127'+(usado?' pais-ya-sorteado-c2127':'');
    t.setAttribute('aria-label',`${p.nombre} · ${usado?'Ya sorteado':'Por salir'}`);
    t.title=usado?'Ya sorteado':'Por salir';n.textContent=p.nombre;
    t.append(crearBanderaC201(p),n);const objetivo=RTGRegresoEmblema.indicador(p.codigo);if(objetivo){const marca=document.createElement('span');marca.className='objetivo-emblema-c2155';marca.textContent='★';marca.setAttribute('aria-hidden','true');t.append(marca);t.title+=` · ${objetivo.detalle}`;t.setAttribute('aria-label',`${p.nombre} · ${usado?'Ya sorteado':'Por salir'} · ${objetivo.detalle}`);}
    lista.append(t);
  }
}
function sacarSiguientePais(
  mensajeFinal = "Elige el deporte donde quieres colocar este país."
) {
  // Evitar un último turno sin una asignación válida por sanción.
  if (!RTGLegadoAnfitrion.plan() && RTGSanLuis.restringidoDraft() && obtenerDeportesLibresDraft().length === 1) {
    const libre = obtenerDeportesLibresDraft()[0];
    const i = paisesPendientes.findIndex(p => !RTGSanLuis.bloqueado(p.codigo,libre.codigo));
    if(i>0) paisesPendientes.unshift(...paisesPendientes.splice(i,1));
  }
  const paisSeleccionado =
    modoJuegoActual === MODO_PARTIDA_RAPIDA
      ? extraerSiguientePaisCondicionado()
      : paisesPendientes.shift();

  if (!paisSeleccionado) {
    console.error("No quedan países disponibles.");
    return;
  }

  if (RTGSanLuis.activa()) {
    if(esperandoPaisReroll){codigoPaisRerollEnEdicion=paisSeleccionado.codigo;esperandoPaisReroll=false;}
    RTGSanLuis.guardarDraft(paisSeleccionado);
  }
  if(RTGLegadoAnfitrion.persistente()){
    if(esperandoPaisReroll){codigoPaisRerollEnEdicion=paisSeleccionado.codigo;esperandoPaisReroll=false;}
    RTGLegadoAnfitrion.snapshot(paisSeleccionado);
  }
  actualizarPendientesDraftC2127([paisSeleccionado,...paisesPendientes]);
  RTGAnfitrion.limpiarDraft();
  sorteoEnCurso = true;
  paisActual = null;
  textoPaisActual.textContent = "";

  botonReroll.disabled = true;
  botonDraftAleatorio.disabled = true;

  mensajeJuego.textContent = "Sorteando país...";

  const candidatosVisuales = [
    paisSeleccionado,
    ...paisesPendientes
  ];

  let cambiosRealizados = 0;
  const totalCambios = 10;
  const velocidadSorteo = 70;

  const intervaloSorteo = setInterval(() => {
    const indiceAleatorio = Math.floor(
      Math.random() * candidatosVisuales.length
    );

    const paisProvisional =
      candidatosVisuales[indiceAleatorio];

    mostrarPaisEnCarta(paisProvisional);
    animarCartaPais();

    cambiosRealizados += 1;

    if (cambiosRealizados >= totalCambios) {
      clearInterval(intervaloSorteo);
      if(intervaloSorteoSanLuis1904===intervaloSorteo)intervaloSorteoSanLuis1904=null;

      paisActual = paisSeleccionado;

      if (esperandoPaisReroll) {
        codigoPaisRerollEnEdicion =
          paisSeleccionado.codigo;

        esperandoPaisReroll = false;
      }

      mostrarPaisActual();
      animarCartaPais();
      textoPaisActual.textContent = "Elige un deporte libre.";

      sorteoEnCurso = false;

      botonReroll.disabled = !rerollDisponible || !RTGLegadoAnfitrion.puedeReroll(paisActual) || ((RTGSanLuis.activa()||RTGSanLuis.restringidoDraft()) && paisesPendientes.length < cantidadPlazasDraft()-asignaciones.length);
      actualizarRestriccionesDraft();

      botonDraftAleatorio.disabled =
        asignaciones.length > 0;

      mensajeJuego.textContent = mensajeFinal;
      RTGAnfitrion.mostrarDraft(paisActual);
      RTGAnfitrion.tutorialDraft(paisActual);
    }
  }, velocidadSorteo);
  if(RTGSanLuis.activa()||RTGLegadoAnfitrion.persistente())intervaloSorteoSanLuis1904=intervaloSorteo;
}

function mostrarPaisActual() {
  mostrarPaisEnCarta(paisActual);
  const objetivo=modoJuegoActual===MODO_CARRERA?RTGRegresoEmblema.indicador(paisActual.codigo):null;
  const marca=document.getElementById('objetivoEmblemaDraftC2155');marca.textContent=objetivo?`${objetivo.corto} · ${objetivo.detalle}`:'';marca.classList.toggle('oculto',!objetivo);
  actualizarPendientesDraftC2127();
}

function mostrarPaisEnCarta(pais) {
  document.getElementById('objetivoEmblemaDraftC2155').classList.add('oculto');
  nombrePaisActual.textContent = pais.nombre;

  cargarBandera(
    banderaActual,
    banderaAlternativa,
    pais
  );
}

function animarCartaPais() {
  cartaPais.classList.remove("sorteando");

  void cartaPais.offsetWidth;

  cartaPais.classList.add("sorteando");
}

function renderizarDeportes() {
  tableroDeportes.innerHTML = "";

  programaVisibleDraftC2140b().forEach((deporte) => {
    const tarjeta = document.createElement("button");

    tarjeta.type = "button";
    tarjeta.className = "tarjeta-deporte";
    tarjeta.dataset.codigo = deporte.codigo;
    if(modoJuegoActual===MODO_CARRERA&&RTGLegadoAnfitrion.plan()?.deporteExtra===deporte.codigo)tarjeta.classList.add("ent56-deporte-extra");
    const excluido=modoJuegoActual===MODO_CARRERA&&RTGSanLuis.banGlobal(deporte.codigo);
    if(excluido){tarjeta.classList.add("exclusion-global-c2140b");tarjeta.disabled=true;}

    tarjeta.innerHTML = `
  <h3>${deporte.nombre}</h3>

  <p class="numero-pruebas">
    ${deporte.tamanoSimulacion} pruebas${modoJuegoActual===MODO_CARRERA&&RTGLegadoAnfitrion.plan()?.deporteExtra===deporte.codigo?" · Alternativa de entrenamiento":""}
  </p>

  <div class="hueco">
    ${excluido?"Excluido":"Pulsa para asignar"}
  </div>
`;

    tarjeta.addEventListener("click", () => {
      colocarPais(deporte, tarjeta);
    });

    tableroDeportes.appendChild(tarjeta);
  });
}

function actualizarRestriccionesDraft() {
  if (!RTGSanLuis.restringidoDraft() && !(modoJuegoActual===MODO_CARRERA&&RTGLegadoAnfitrion.plan())) return;
  for(const t of Array.from(tableroDeportes.children)) {
    if(t.classList.contains("exclusion-global-c2140b")){t.disabled=true;continue;}
    const ocupada=t.classList.contains("ocupada");
    const sancion=Boolean(paisActual&&RTGSanLuis.bloqueado(paisActual.codigo,t.dataset.codigo));
    const bloqueada=Boolean(!ocupada&&paisActual&&(sancion||!RTGLegadoAnfitrion.viable(paisActual,t.dataset.codigo)));
    t.disabled=ocupada||bloqueada;
    t.classList.toggle("sancion-deporte-1904",bloqueada&&!ocupada);
    if(!ocupada){const hueco=t.querySelector(".hueco");if(hueco)hueco.textContent=bloqueada?(sancion?"Sanción vigente · no disponible":"Asignación incompatible con las sanciones de esta edición"):"Pulsa para asignar";}
  }
}

function colocarPais(deporte, tarjeta) {
  if (!deporte || !tarjeta || sorteoEnCurso || !paisActual || RTGAnfitrion.bloquearDraft()) {
    return;
  }

  if (tarjeta.classList.contains("ocupada") || RTGSanLuis.bloqueado(paisActual.codigo,deporte.codigo) || !RTGLegadoAnfitrion.viable(paisActual,deporte)) {
    return;
  }

  const nota = RTGAnfitrion.nota(
    paisActual,
    deporte.codigo
  );

  const color = obtenerColor(
  nota,
  deporte.codigo
);

  const paisColocado = paisActual;

  asignaciones.push({
    deporte: deporte,
    pais: paisColocado,
    color: color
  });

  registrarEventoAnalitica("draft_pick", {
    pick_number: asignaciones.length,
    country_code: paisColocado.codigo,
    sport_code: deporte.codigo,
    pick_color: color,
    auto_draft: false
  });

  pintarAsignacionDraft(deporte, tarjeta, paisColocado, color);

  RTGLegadoAnfitrion.snapshot(null);
  if (RTGSanLuis.asignada(asignaciones.at(-1))) return;
  if (asignaciones.length === cantidadPlazasDraft()) {
    terminarPartida();
    return;
  }
  sacarSiguientePais();
}

function pintarAsignacionDraft(deporte, tarjeta, paisColocado, color) {
  const vista=tarjeta.querySelector(".transicion-anfitrion-c2134");if(vista)vista.remove();
  tarjeta.classList.add("ocupada");
  const sancionado=RTGSanLuis.excluido1904(paisColocado.codigo,deporte.codigo);
  tarjeta.classList.add(sancionado?"negro":color);

  tarjeta.disabled = true;

  tarjeta.querySelector(".hueco").outerHTML = `
    <div class="pais-colocado">

      <div class="marco-bandera">

        <img
          src=""
          alt="Bandera de ${paisColocado.nombre}"
        >

        <span class="bandera-alternativa">
          ${paisColocado.codigo}
        </span>

      </div>

      <strong>${paisColocado.nombre}${sancionado?" · Sancionado":""}</strong>

    </div>
  `;

  const bloquePais = tarjeta.querySelector(
    ".pais-colocado"
  );

  const imagen = bloquePais.querySelector("img");

  const alternativa = bloquePais.querySelector(
    ".bandera-alternativa"
  );

  cargarBandera(
    imagen,
    alternativa,
    paisColocado
  );

}

function usarReroll() {
  if (
    sorteoEnCurso ||
    RTGAnfitrion.bloquearDraft() ||
    !rerollDisponible ||
    !paisActual || !RTGLegadoAnfitrion.puedeReroll(paisActual) || ((RTGSanLuis.activa()||RTGSanLuis.restringidoDraft()) && paisesPendientes.length < cantidadPlazasDraft()-asignaciones.length)
  ) {
    return;
  }

  const paisDescartado = paisActual;

  registrarEventoAnalitica("reroll_use", {
    pick_number: asignaciones.length + 1,
    country_before: paisDescartado.codigo
  });

  rerollDisponible = false;
  rerollUsadoEnEdicion = true;
  esperandoPaisReroll = true;

  botonReroll.disabled = true;
  botonReroll.textContent = "↻ Reroll utilizado";

  sacarSiguientePais(
    `${paisDescartado.nombre} ha sido descartado.`
  );
}

function hacerDraftAleatorio() {
  if (
    sorteoEnCurso ||
    RTGAnfitrion.bloquearDraft() ||
    asignaciones.length > 0 ||
    !paisActual
  ) {
    return;
  }

  botonDraftAleatorio.disabled = true;
  botonReroll.disabled = true;
  if (RTGSanLuis.iniciarAutomatico()) return;

  /*
    El país que acaba de salir es el primero
    del draft automático.
  */
  const paisesDraftAleatorio = [
    paisActual
  ];

  /*
    Tomamos los seis siguientes países
    del orden que ya fue sorteado al comenzar.
  */
  while (
    paisesDraftAleatorio.length <
      cantidadPlazasDraft() &&
    paisesPendientes.length > 0
  ) {
    paisesDraftAleatorio.push(
      paisesPendientes.shift()
    );
  }

  if(modoJuegoActual===MODO_CARRERA&&RTGLegadoAnfitrion.plan()) asignaciones=RTGLegadoAnfitrion.asignarAutomatico(paisesDraftAleatorio,deportesPartida);
  else {
    if (RTGSanLuis.restringidoDraft()) {
      const i = deportesPartida.findIndex(d=>d.codigo==="atletismo");
      if(i>=0 && RTGSanLuis.bloqueado(paisesDraftAleatorio[i].codigo,"atletismo")) {
        const j=paisesDraftAleatorio.findIndex((p,j)=>j!==i&&!RTGSanLuis.bloqueado(p.codigo,"atletismo"));
        if(j>=0) [paisesDraftAleatorio[i],paisesDraftAleatorio[j]]=[paisesDraftAleatorio[j],paisesDraftAleatorio[i]];
      }
    }
    asignaciones=deportesPartida.map((deporte,i)=>({deporte,pais:paisesDraftAleatorio[i],color:RTGAnfitrion.color(paisesDraftAleatorio[i],deporte.codigo)}));
  }

  asignaciones.forEach((asignacion, indice) => {
    registrarEventoAnalitica("draft_pick", {
      pick_number: indice + 1,
      country_code: asignacion.pais.codigo,
      sport_code: asignacion.deporte.codigo,
      pick_color: asignacion.color,
      auto_draft: true
    });
  });

  paisActual = null;
  RTGLegadoAnfitrion.snapshot(null);

  terminarPartida();
}

function terminarPartida() {
  cambiarEtapaAnalitica("draft_complete", "draft_complete", {
    picks_count: asignaciones.length,
    blue_picks: asignaciones.filter(a => a.color === "azul").length,
    green_picks: asignaciones.filter(a => a.color === "verde").length,
    yellow_picks: asignaciones.filter(a => a.color === "amarillo").length,
    orange_picks: asignaciones.filter(a => a.color === "naranja").length,
    red_picks: asignaciones.filter(a => a.color === "rojo").length
  });

  resumenFinal.innerHTML = asignaciones
    .map(({ deporte, pais, color }) => {
      return `
        <div class="resumen-item ${RTGSanLuis.excluido1904(pais.codigo,deporte.codigo)?"negro":color}">
          <strong>${deporte.nombre}</strong>
          <span>${pais.nombre}${RTGSanLuis.excluido1904(pais.codigo,deporte.codigo)?" · Sancionado":""}</span>
        </div>
      `;
    })
    .join("");

  RTGEntrenamiento.actualizarDraft(true);
  mostrarPantalla(pantallaFinal);
}

function obtenerNotaPais(pais, codigoDeporte) {
  const nota = Number(
    pais.notas?.[codigoDeporte]
  );

  if (Number.isNaN(nota)) {
    console.warn(
      `No se encontró la nota de ${pais.nombre} para ${codigoDeporte}.`,
      pais
    );

    return 0;
  }

  return nota;
}

function obtenerLimitesColor(codigoDeporte) {
  return codigoDeporte === "atletismo" ? [1,3,5,7] : codigoDeporte === "natacion" ? [1,4,6,8] : [2,4,7,9];
}
function obtenerColor(nota, codigoDeporte) {
  const limites = obtenerLimitesColor(codigoDeporte);
  if (nota >= limites[3]) return "azul";
  if (nota >= limites[2]) return "verde";
  if (nota >= limites[1]) return "amarillo";
  if (nota >= limites[0]) return "naranja";
  return "rojo";
}
