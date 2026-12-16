/*
  ROAD TO GOLD · SIMULACION

  Ceremonia, resultados y conexión con el motor olímpico.
*/


// Previa olímpica: selección informativa independiente de los resultados.
const RELEVANCIA_MINIMA_PREVIA = 30;

function calcularRelevanciaPrevia(nota, notaEfectiva, variabilidad) {
  const cambio = Math.abs(notaEfectiva - nota);
  const sigma = DESVIACION_FORMA_OLIMPICA[variabilidad] ?? 0.55;
  const totalMedalla = n => interpolarCurvaMotor(CURVA_MEDALLA_EXPERIMENTAL, n);
  const impacto = Math.abs(totalMedalla(notaEfectiva) - totalMedalla(nota));
  return Math.round(100 * (
    0.4 * Math.min(1, cambio / sigma / 2.5) +
    0.2 * Math.min(1, cambio / 2) +
    0.4 * Math.min(1, impacto / 0.2)
  ));
}

function prepararPreviaOlimpica(elecciones) {
  const usados = new Set();
  const recientes=RTGNoticias.recientes(modoJuegoActual===MODO_CARRERA?estadoCarrera?.historialEdiciones:[]);
  return elecciones.map(({ deporte, pais, color }) => {
    if(modoJuegoActual===MODO_CARRERA&&RTGSanLuis.bloqueado(pais.codigo,deporte.codigo))throw Error("Asignación prohibida por sanción vigente.");
    const notaBase = obtenerNotaPais(pais, deporte.codigo);
    const componentes=RTGAnfitrion.componentesCompeticion(pais,deporte.codigo);
    const notaPreAnfitrion=componentes?.previa??notaBase;
    const anfitrion = RTGAnfitrion.enDraft(pais);
    const nota = componentes?.notaCompeticion??notaBase;
    if(modoJuegoActual===MODO_CARRERA) color=obtenerColor(nota,deporte.codigo);
    const numeroPruebas = Number(deporte.tamanoSimulacion);
    const variabilidad = RTGSanLuis.variabilidadEdicion(deporte);
    const notaEfectiva = generarNotaEfectivaExperimental(nota, variabilidad);
    const relevancia = calcularRelevanciaPrevia(nota, notaEfectiva, variabilidad);
    const noticiaPublicada = !RTGSanLuis.afectado(pais,deporte) && relevancia >= RELEVANCIA_MINIMA_PREVIA &&
      RTGNoticias.publicarPrevia(relevancia, undefined, modoJuegoActual===MODO_CARRERA && relevancia<80);
    const fila = { deporte, pais, color, nota, notaBase, notaPreAnfitrion, componentes, anfitrion, numeroPruebas, variabilidad,
      notaEfectiva, relevancia, noticiaPublicada, anioCarrera: modoJuegoActual === MODO_CARRERA ? obtenerSedeEdicionEnCursoCarrera()?.anio : null };
    fila.noticia = noticiaPublicada ? RTGNoticias.seleccionarPrevia(fila, usados, undefined, recientes) : null;
    fila.noticiaPublicada = Boolean(fila.noticia);
    return fila;
  });
}

function comenzarJuegos() {
  if (modoJuegoActual !== MODO_PARTIDA_RAPIDA && modoJuegoActual !== MODO_CARRERA) {
    ejecutarJuegos();
    return;
  }
  const preparacion = prepararPreviaOlimpica(asignaciones);
  const noticias = preparacion.filter(fila => fila.noticiaPublicada)
    .sort((a, b) => b.relevancia - a.relevancia);
  if (!noticias.length) {
    ejecutarJuegos(preparacion);
    return;
  }
  const pantalla = document.querySelector("#pantallaPreviaOlimpica");
  const lista = document.querySelector("#listaNoticiasPrevia");
  const boton = document.querySelector("#botonContinuarPrevia");
  lista.replaceChildren();
  noticias.forEach(fila => {
    const tarjeta = document.createElement("article");
    tarjeta.className = "noticia-previa";
    const identidad = document.createElement("p");
    identidad.className = "identidad-noticia-previa";
    identidad.textContent = `${fila.pais.nombre} · ${fila.deporte.nombre}`;
    const titular = document.createElement("h2");
    titular.textContent = fila.noticia.titulo;
    const cuerpo = document.createElement("p");
    cuerpo.className = "cuerpo-noticia-previa";
    cuerpo.textContent = fila.noticia.texto;
    const texto = document.createElement("div");
    texto.append(identidad, titular, cuerpo);
    const marco = document.createElement("div");
    marco.className = "bandera-noticia-previa";
    const bandera = document.createElement("img");
    const alternativa = document.createElement("span");
    marco.append(bandera, alternativa);
    cargarBandera(bandera, alternativa, fila.pais);
    tarjeta.append(texto, marco);
    lista.append(tarjeta);
  });
  boton.disabled = false;
  boton.onclick = () => {
    boton.disabled = true;
    boton.onclick = null;
    ejecutarJuegos(preparacion);
  };
  mostrarPantalla(pantalla);
  pantalla.scrollIntoView({ block: "start" });
  boton.focus({ preventScroll: true });
}

function ejecutarJuegos(preparacion = null) {
  cambiarEtapaAnalitica("simulation", "simulation_start");

  resumenLogrosConseguidos.classList.add("oculto");
  resumenLogrosConseguidos.open = false;
  listaLogrosConseguidos.innerHTML = "";
  resumenRecordsCarrera.classList.add("oculto");
  resumenRecordsCarrera.open = false;
  listaRecordsCarrera.innerHTML = "";

  resultadosJuegos = calcularResultadosEdicion(preparacion);
  RTGSanLuis.guardarResultados(resultadosJuegos);
  RTGLegadoAnfitrion.guardarResultados(resultadosJuegos);
  iniciarCeremoniaJuegos();
}

// Compartido por la partida normal y la simulación de pruebas.
function calcularResultadosEdicion(preparacion = null) {
  // Motor 2.1 único. Narrativa en Partida rápida y Carrera.
  const conNoticias = modoJuegoActual === MODO_PARTIDA_RAPIDA || modoJuegoActual === MODO_CARRERA;
  const filas = conNoticias
    ? (preparacion ?? prepararPreviaOlimpica(asignaciones))
    : asignaciones.map(({ deporte, pais, color }) => ({
        deporte, pais, color,
        nota: obtenerNotaPais(pais, deporte.codigo),
        numeroPruebas: Number(deporte.tamanoSimulacion),
        variabilidad: Number(deporte.variabilidad)
      }));
  const historiasFinalesUsadas = new Set();
  const recientes=RTGNoticias.recientes(modoJuegoActual===MODO_CARRERA?estadoCarrera?.historialEdiciones:[]);
  return filas.map(({ deporte, pais, color, nota, numeroPruebas, variabilidad, notaEfectiva, noticia, anfitrion, notaBase, notaPreAnfitrion, componentes }) => {
    if(modoJuegoActual===MODO_CARRERA&&RTGSanLuis.bloqueado(pais.codigo,deporte.codigo))throw Error("Asignación prohibida por sanción vigente.");
    const medallas = RTGSanLuis.simular(pais,deporte,nota,numeroPruebas,variabilidad,notaEfectiva) ?? simularDeporteExperimentalDetallado(nota, numeroPruebas, variabilidad, notaEfectiva);
    const retirado = RTGSanLuis.afectado(pais,deporte) && RTGSanLuis.evento().resultado === "retirada";
    const notaReferencia=modoJuegoActual===MODO_CARRERA&&estadoCarrera
      ? Math.max(0,Math.min(10,obtenerNotaPais(pais,deporte.codigo)+RTGLegadoAnfitrion.estructural(pais.codigo,deporte.codigo,estadoCarrera))) : nota;
    const fortuna = medallas.sancionado || retirado ? RTGSanLuis.fortunaExclusion(Boolean(medallas.sancionado)) : calcularFortunaResultado(notaReferencia, numeroPruebas, variabilidad, medallas);
    const historiaFinal = conNoticias && !RTGSanLuis.afectado(pais,deporte) ? RTGNoticias.seleccionarFinal(
      { deporte, pais, nota, numeroPruebas, anioCarrera:modoJuegoActual===MODO_CARRERA?obtenerSedeEdicionEnCursoCarrera()?.anio:null, resultado: { ...medallas, fortuna } }, noticia, historiasFinalesUsadas, undefined, recientes
    ) : null;
    return { deporte, pais, color, ...(anfitrion?{anfitrion:true,notaBase,notaAnfitrion:componentes?.sinContinental??nota}:{}), ...(componentes?{notaBase,notaPreAnfitrion,notaCompeticion:nota,notaReferencia,componentes}:{}), ...medallas, ...(retirado?{retirado:true}:{}), fortuna, noticia, historiaFinal };
  });

}

function obtenerSedeEdicionEnCursoCarrera() {
  if (modoJuegoActual !== MODO_CARRERA || typeof obtenerSedeSiguienteCarrera !== "function") {
    return null;
  }

  return obtenerSedeSiguienteCarrera();
}

function cargarBanderaSedeCarrera(imagen, alternativa, sede) {
  if (!imagen || !alternativa || !sede) return;

  imagen.style.display = "none";
  alternativa.style.display = "grid";
  alternativa.textContent = sede.codigoPais || "?";

  imagen.onload = function () {
    imagen.style.display = "block";
    alternativa.style.display = "none";
  };

  imagen.onerror = function () {
    imagen.style.display = "none";
    alternativa.style.display = "grid";
  };

  imagen.alt = `Bandera de ${sede.pais}`;
  imagen.src = rutaBandera(sede.pais);
}

function actualizarIdentidadSedeCeremonia() {
  const sede = obtenerSedeEdicionEnCursoCarrera();
  const esCarreraConSede = modoJuegoActual === MODO_CARRERA && Boolean(sede);

  solapaSedeCeremonia?.classList.toggle("oculto", !esCarreraConSede);

  if (!esCarreraConSede) return;

  if (textoSolapaSedeCeremonia) {
    textoSolapaSedeCeremonia.textContent = `${sede.ciudad.toUpperCase()} ${sede.anio}`;
  }

  if (paisSolapaSedeCeremonia) {
    paisSolapaSedeCeremonia.textContent = sede.pais;
  }

  cargarBanderaSedeCarrera(
    banderaSolapaSedeCeremonia,
    banderaSolapaSedeCeremoniaAlternativa,
    sede
  );
}

function mostrarPresentacionSedeCarrera() {
  const sede = obtenerSedeEdicionEnCursoCarrera();

  if (!sede || !pantallaSedeCarrera) {
    comenzarCeremoniaTrasPresentacionSede();
    return;
  }

  nombreSedeCarrera.textContent = `${sede.ciudad} ${sede.anio}`;
  paisSedeCarrera.textContent = sede.pais;
  cargarBanderaSedeCarrera(
    banderaSedeCarrera,
    banderaSedeCarreraAlternativa,
    sede
  );

  mostrarPantalla(pantallaSedeCarrera);
}

function comenzarCeremoniaTrasPresentacionSede() {
  actualizarMedalleroAcumuladoCeremonia();
  mostrarDeporteCeremonia();
}

function iniciarCeremoniaJuegos() {
  resultadosCeremonia =
    ordenarResultadosCeremonia(resultadosJuegos);

  indiceCeremonia = 0;

  medalleroAcumuladoCeremonia = {
    oros: 0,
    platas: 0,
    bronces: 0
  };

  if (modoJuegoActual === MODO_CARRERA) {
    mostrarPresentacionSedeCarrera();
    return;
  }

  comenzarCeremoniaTrasPresentacionSede();
}

function ordenarResultadosCeremonia(resultados) {
  const orden = ordenarResultadosCeremoniaBase(resultados);
  if (modoJuegoActual !== MODO_CARRERA) return orden;
  const i = orden.findIndex(r => r.anfitrion === true && !r.sancionado && !r.retirado);
  if (i > 0) orden.unshift(...orden.splice(i, 1));
  return orden;
}

function ordenarResultadosCeremoniaBase(resultados) {
  const resultadosGrandes = resultados.filter(
    (resultado) => {
      const codigo = resultado.deporte.codigo;
      const grupo = resultado.deporte.grupo;

      return (
        codigo === "atletismo" ||
        codigo === "natacion" ||
        grupo === "fijo_alternativo"
      );
    }
  );

  const resultadosRestantes = resultados.filter(
    (resultado) =>
      !resultadosGrandes.includes(resultado)
  );

  const grandesMezclados = mezclar(
    resultadosGrandes
  );

  const restantesMezclados = mezclar(
    resultadosRestantes
  );

  /*
    Caso normal:
    - un deporte grande abre;
    - otro deporte grande cierra;
    - el tercero aparece entre las posiciones 3 y 5.
  */
  if (grandesMezclados.length >= 3) {
    const deporteInicial =
      grandesMezclados[0];

    const deporteCentral =
      grandesMezclados[1];

    const deporteFinal =
      grandesMezclados[2];

    const orden = [
      deporteInicial,
      ...restantesMezclados,
      // Carrera puede incluir más de tres deportes grandes.
      ...grandesMezclados.slice(3),
      deporteFinal
    ];

    const posicionCentral =
      2 + Math.floor(Math.random() * 3);

    orden.splice(
      posicionCentral,
      0,
      deporteCentral
    );

    return orden;
  }

  /*
    Protección por si en el futuro cambia
    la estructura de deportes.
  */
  return mezclar(resultados);
}

function mostrarDeporteCeremonia() {
  limpiarTemporizadoresCeremonia();

  const resultado =
    resultadosCeremonia[indiceCeremonia];

  if (!resultado) {
    mostrarResultadosJuegos();
    return;
  }

  mostrarPantalla(pantallaCeremonia);
  actualizarIdentidadSedeCeremonia();
  document.getElementById("contenidoCeremoniaC2131").scrollTop = 0;

  progresoCeremonia.textContent =
    `DEPORTE ${indiceCeremonia + 1} DE ` +
    `${resultadosCeremonia.length}`;

  nombreDeporteCeremonia.textContent =
    resultado.deporte.nombre.toUpperCase();

  nombrePaisCeremonia.textContent =
    resultado.pais.nombre;

  pruebasCeremonia.textContent =
    `${resultado.deporte.tamanoSimulacion} pruebas`;

  cargarBandera(
    banderaCeremonia,
    banderaCeremoniaAlternativa,
    resultado.pais
  );

  marcoCeremonia.className =
    `marco-ceremonia eleccion-${resultado.sancionado?"negro":resultado.color}`;

  resultadoCeremonia.classList.add("oculto");

  textoActuacionCeremonia.className =
    "texto-actuacion-ceremonia oculto";

  textoActuacionCeremonia.textContent = "";

  orosCeremonia.textContent = "0";
  platasCeremonia.textContent = "0";
  broncesCeremonia.textContent = "0";

  botonSiguienteDeporte.disabled = true;

  botonSiguienteDeporte.textContent =
    indiceCeremonia ===
    resultadosCeremonia.length - 1
      ? "Ver medallero final"
      : "Siguiente deporte";

  temporizadorRevelarCeremonia = setTimeout(
    revelarResultadoCeremonia,
    TIEMPO_PRESENTACION_CEREMONIA
  );
}

function revelarResultadoCeremonia() {
  const resultado =
    resultadosCeremonia[indiceCeremonia];

  if (!resultado) {
    return;
  }

  orosCeremonia.textContent =
    resultado.oros;

  platasCeremonia.textContent =
    resultado.platas;

  broncesCeremonia.textContent =
    resultado.bronces;

  resultadoCeremonia.classList.remove("oculto");

  if(resultado.sancionado||resultado.retirado){textoActuacionCeremonia.textContent=resultado.fortuna.texto;textoActuacionCeremonia.className="texto-actuacion-ceremonia";}else mostrarValoracionCeremonia(resultado.fortuna);

  medalleroAcumuladoCeremonia.oros +=
    resultado.oros;

  medalleroAcumuladoCeremonia.platas +=
    resultado.platas;

  medalleroAcumuladoCeremonia.bronces +=
    resultado.bronces;

  actualizarMedalleroAcumuladoCeremonia();

  botonSiguienteDeporte.disabled = false;

  temporizadorAvanzarCeremonia = setTimeout(
    avanzarCeremonia,
    TIEMPO_LECTURA_CEREMONIA
  );
}

function mostrarValoracionCeremonia(fortuna) {
  const texto =
    obtenerFraseActuacion(fortuna.clase);

  if (!texto) {
    textoActuacionCeremonia.classList.add(
      "oculto"
    );

    return;
  }

  textoActuacionCeremonia.textContent =
    texto;

  textoActuacionCeremonia.className =
    `texto-actuacion-ceremonia ${fortuna.clase}`;
}

function saltarCeremonia() {
  limpiarTemporizadoresCeremonia();
  mostrarResultadosJuegos();
}

function obtenerFraseActuacion(clase) {
  const frases = {
    "fortuna-positiva": [
      "Gran actuación",
      "Por encima de las expectativas",
      "Excelente rendimiento",
      "Mejorando las predicciones"
    ],

    "fortuna-muy-positiva": [
      "Actuación extraordinaria",
      "Juegos inolvidables",
      "Una hazaña histórica",
      "Resultado excepcional"
    ],

    "fortuna-negativa": [
      "Actuación decepcionante",
      "Por debajo de las expectativas",
      "Resultado insuficiente",
      "No estuvo a la altura"
    ],

    "fortuna-muy-negativa": [
      "Fracaso absoluto",
      "Debacle deportiva",
      "Unos Juegos para olvidar",
      "Hundimiento inesperado"
    ]
  };

  const opciones = frases[clase];

  /*
    Si la actuación ha sido normal,
    no mostramos ningún mensaje.
  */
  if (!opciones) {
    return "";
  }

  const indiceAleatorio = Math.floor(
    Math.random() * opciones.length
  );

  return opciones[indiceAleatorio];
}

function actualizarMedalleroAcumuladoCeremonia() {
  const {
    oros,
    platas,
    bronces
  } = medalleroAcumuladoCeremonia;

  orosAcumuladosCeremonia.textContent =
    oros;

  platasAcumuladasCeremonia.textContent =
    platas;

  broncesAcumuladosCeremonia.textContent =
    bronces;

  totalAcumuladoCeremonia.textContent =
    oros + platas + bronces;
}

function avanzarCeremonia() {
  limpiarTemporizadoresCeremonia();

  botonSiguienteDeporte.disabled = true;

  const esUltimoDeporte =
    indiceCeremonia >=
    resultadosCeremonia.length - 1;

  if (esUltimoDeporte) {
    mostrarResultadosJuegos();
    return;
  }

  indiceCeremonia += 1;

  mostrarDeporteCeremonia();
}

function limpiarTemporizadoresCeremonia() {
  clearTimeout(
    temporizadorRevelarCeremonia
  );

  clearTimeout(
    temporizadorAvanzarCeremonia
  );

  temporizadorRevelarCeremonia = null;
  temporizadorAvanzarCeremonia = null;
}

function escaparTextoHistoria(texto) {
  return String(texto).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

function mostrarResultadosJuegos() {
  let orosAcumulados = 0;
  let platasAcumuladas = 0;
  let broncesAcumulados = 0;

  resultadosPorDeporte.innerHTML = resultadosJuegos
    .map((resultado) => {
      orosAcumulados += resultado.oros;
      platasAcumuladas += resultado.platas;
      broncesAcumulados += resultado.bronces;

      const indiceFortuna =
  resultado.fortuna.indice >= 0
    ? `+${resultado.fortuna.indice.toFixed(2)}`
    : resultado.fortuna.indice.toFixed(2);

return `
  <div class="fila-resultado eleccion-${resultado.sancionado?"negro":resultado.color}">

    <strong>${resultado.deporte.nombre}</strong>

    <span>${resultado.pais.nombre}${resultado.sancionado?" · Sancionado":resultado.retirado?" · Excluido":""}</span>

    <span class="cantidad-medalla">
      ${resultado.oros}
    </span>

    <span class="cantidad-medalla">
      ${resultado.platas}
    </span>

    <span class="cantidad-medalla">
      ${resultado.bronces}
    </span>

    ${resultado.sancionado||resultado.retirado?`<span class="indicador-fortuna"><small>${resultado.fortuna.texto}</small></span>`:`<span
      class="indicador-fortuna
      ${resultado.fortuna.clase}"
      title="
        Esperado:
        ${resultado.fortuna.puntuacionEsperada.toFixed(1)}
        puntos.
        Obtenido:
        ${resultado.fortuna.puntuacionReal}
        puntos.
      "
    >
      <strong>
        ${resultado.fortuna.simbolo}
        ${indiceFortuna}
      </strong>

      <small>
        ${resultado.fortuna.texto}
      </small>
    </span>`}

    ${resultado.historiaFinal ? `<p class="historia-resultado">${escaparTextoHistoria(resultado.historiaFinal.texto)}</p>` : ""}
  </div>
`;
    })
    .join("");

  totalOros.textContent = orosAcumulados;
  totalPlatas.textContent = platasAcumuladas;
  totalBronces.textContent = broncesAcumulados;

    const numeroTotalMedallas =
    orosAcumulados +
    platasAcumuladas +
    broncesAcumulados;

  totalMedallas.textContent =
    numeroTotalMedallas;

  completarRunAnalitica({
    medals_total: numeroTotalMedallas,
    gold_total: orosAcumulados,
    silver_total: platasAcumuladas,
    bronze_total: broncesAcumulados
  });

  resumenResultadoDesafio.classList.add("oculto");

  if (
    modoJuegoActual === MODO_CARRERA &&
    estadoCarrera
  ) {
    tituloResultadosJuegos.textContent =
      "Medallero de la delegación";

    nombreDelegacionResultados.textContent =
      estadoCarrera.nombreDelegacion ||
      "Tu delegación";

    nombreDelegacionResultados.classList.remove(
      "oculto"
    );
  } else {
    tituloResultadosJuegos.textContent =
      "Tu medallero";

    nombreDelegacionResultados.classList.add(
      "oculto"
    );
  }

  if (typeof esDesafioDiarioEnCurso === "function" && esDesafioDiarioEnCurso()) {
    modoJuegoActual = MODO_DESAFIO_DIARIO;
    limpiarCelebracionRecords();
    zonaRecords.classList.add("oculto");
    resumenProgresoCarrera.classList.add("oculto");
    resumenLogrosConseguidos.classList.add("oculto");
    resumenRecordsCarrera.classList.add("oculto");

    tituloResultadosJuegos.textContent = "Resultado del desafío";
    nombreDelegacionResultados.classList.add("oculto");
    botonNuevaPartida.textContent = "Volver al desafío";
    botonCompartirResultado.classList.add("oculto");
    botonVolverInicioResultados.classList.add("oculto");
    mensajeCompartirResultado.classList.add("oculto");

    const evaluacion = evaluarResultadoDesafio(resultadosJuegos);
    mostrarResumenResultadoDesafio(evaluacion);
    mostrarPantalla(pantallaResultados);
    return;
  }

  pantallaResultados.classList.remove("resultado-modo-desafio");

  if (
  modoJuegoActual === MODO_CARRERA
) {
  limpiarCelebracionRecords();

  zonaRecords.classList.add("oculto");

  botonNuevaPartida.textContent =
    "Volver a Carrera";

  botonCompartirResultado.classList.add(
    "oculto"
  );

  botonVolverInicioResultados.classList.add(
    "oculto"
  );

  mensajeCompartirResultado.classList.add(
    "oculto"
  );

  let resumenCarrera;
  try { resumenCarrera = registrarResultadosCarrera(); }
  catch (error) {
    avisarErrorGuardado(error);
    // Mantener la edición calculada en memoria para permitir reintentar el guardado.
    mostrarPantalla(pantallaResultados);
    resumenProgresoCarrera.classList.add('oculto');
    botonNuevaPartida.textContent = 'Reintentar guardado de Carrera';
    botonNuevaPartida.addEventListener('click', reintentarRegistroCarrera, {once:true, capture:true});
    return;
  }

  registrarEventoAnalitica("career_edition_complete", {
    edition_number: estadoCarrera.juegosDisputados || 0,
    career_level: estadoCarrera.nivel || 1,
    medals_total: numeroTotalMedallas,
    gold_total: orosAcumulados
  });

  if (resumenCarrera && resumenCarrera.nivelActual > resumenCarrera.nivelAnterior) {
    registrarEventoAnalitica("career_level_up", {
      level_from: resumenCarrera.nivelAnterior,
      level_to: resumenCarrera.nivelActual
    });
  }

  mostrarProgresoResultadoCarrera(
    resumenCarrera
  );

  mostrarPantalla(pantallaResultados);
  if(!RTGCelebracionesCarrera.mostrar()&&!RTGLegadoAnfitrion.mostrarFinalPendiente()&&desbloqueoPlantillaPendienteC214()) {if(!RTGSanLuis.mostrarFinalPendiente())abrirDesbloqueoPlantillaC214();}

  return;
}
/*
  La pantalla de resultados se reutiliza en ambos modos.
  Antes de mostrar una Partida rápida limpiamos por
  completo cualquier información conservada de Carrera.
*/
resumenProgresoCarrera.classList.add(
  "oculto"
);

resumenLogrosConseguidos.classList.add(
  "oculto"
);

resumenLogrosConseguidos.open = false;

listaLogrosConseguidos.innerHTML = "";

resumenRecordsCarrera.classList.add(
  "oculto"
);

resumenRecordsCarrera.open = false;

listaRecordsCarrera.innerHTML = "";

zonaRecords.classList.remove("oculto");

botonNuevaPartida.textContent =
  "Nueva partida";

botonCompartirResultado.classList.remove(
  "oculto"
);

botonVolverInicioResultados.classList.remove(
  "oculto"
);
botonVolverInicioResultados.textContent = "Volver al menú";

mensajeCompartirResultado.classList.add(
  "oculto"
);

const estadoRecords =
  guardarRecordsPartida(
    orosAcumulados,
    platasAcumuladas,
    broncesAcumulados
  );

actualizarTarjetasRecords();

mostrarPantalla(pantallaResultados);

mostrarCelebracionRecords(
  estadoRecords,
  orosAcumulados,
  numeroTotalMedallas
);
}

function reintentarRegistroCarrera(evento) {
  evento.stopImmediatePropagation();
  mostrarResultadosJuegos();
}
