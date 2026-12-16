/*
  ROAD TO GOLD · MOTOR

  Motor matemático de simulación olímpica y cálculo de fortuna.
*/

/* ===================================================== */
/* MOTOR DE SIMULACIÓN OLÍMPICA               */
/* ===================================================== */

const PARAMETROS_VARIABILIDAD = {
  1: {
    probabilidadMaximaMedalla: 1,
    repartoPaisExcelente: {
      oro: 0.875,
      plata: 0.125,
      bronce: 0
    },
    exponenteCalidad: 2.4,
    probabilidadSorpresa: 0.00002
  },

  2: {
    probabilidadMaximaMedalla: 0.82,
    repartoPaisExcelente: {
      oro: 0.48,
      plata: 0.22,
      bronce: 0.12
    },
    exponenteCalidad: 2,
    probabilidadSorpresa: 0.00008
  },

  3: {
    probabilidadMaximaMedalla: 0.625,
    repartoPaisExcelente: {
      oro: 0.25,
      plata: 0.20,
      bronce: 0.175
    },
    exponenteCalidad: 1.68,
    probabilidadSorpresa: 0.00015
  },

  4: {
    probabilidadMaximaMedalla: 0.46,
    repartoPaisExcelente: {
      oro: 0.15,
      plata: 0.15,
      bronce: 0.16
    },
    exponenteCalidad: 1.55,
    probabilidadSorpresa: 0.00025
  },

  5: {
    probabilidadMaximaMedalla: 0.38,
    repartoPaisExcelente: {
      oro: 0.10,
      plata: 0.12,
      bronce: 0.16
    },
    exponenteCalidad: 1.45,
    probabilidadSorpresa: 0.0004
  }
};

function simularDeporteClasico(
  nota,
  numeroPruebas,
  variabilidad
) {
  const resultado = {
    oros: 0,
    platas: 0,
    bronces: 0
  };

  for (
    let prueba = 0;
    prueba < numeroPruebas;
    prueba += 1
  ) {
    const medalla = simularUnaPruebaClasica(
      nota,
      variabilidad
    );

    if (medalla === "oro") {
      resultado.oros += 1;
    }

    if (medalla === "plata") {
      resultado.platas += 1;
    }

    if (medalla === "bronce") {
      resultado.bronces += 1;
    }
  }

  return resultado;
}

function simularUnaPruebaClasica(nota, variabilidad) {
  const probabilidades = calcularProbabilidadesPruebaClasico(
    nota,
    variabilidad
  );

  const sorteo = Math.random();

  if (sorteo < probabilidades.oro) {
    return "oro";
  }

  if (
    sorteo <
    probabilidades.oro +
    probabilidades.plata
  ) {
    return "plata";
  }

  if (
    sorteo <
    probabilidades.oro +
    probabilidades.plata +
    probabilidades.bronce
  ) {
    return "bronce";
  }

  return null;
}

function calcularProbabilidadesPruebaClasico(
  nota,
  variabilidad
) {
  const parametros =
    PARAMETROS_VARIABILIDAD[variabilidad];

  if (!parametros) {
    console.error(
      `Variabilidad no válida: ${variabilidad}`
    );

    return {
      oro: 0,
      plata: 0,
      bronce: 0
    };
  }

  const notaLimitada = Math.max(
    0,
    Math.min(10, Number(nota))
  );

  /*
    La nota 1 representa el punto desde el que
    empieza a crecer de verdad la capacidad.

    Una nota 1 mantiene únicamente una posibilidad
    minúscula de sorpresa.
  */
  const calidadNormalizada = Math.max(
    0,
    (notaLimitada - 1) / 9
  );

  const fuerzaCalculada = Math.pow(
    calidadNormalizada,
    parametros.exponenteCalidad
  );

  /*
    Incluso una nota muy baja tiene una probabilidad
    diminuta de producir una sorpresa.
  */
  const probabilidadSorpresa =
    parametros.probabilidadSorpresa *
    ((notaLimitada + 1) / 11);

  const probabilidadTotalMedalla =
    probabilidadSorpresa +
    (
      parametros.probabilidadMaximaMedalla -
      probabilidadSorpresa
    ) *
    fuerzaCalculada;

  /*
    Un país débil, cuando consigue medalla,
    tiende principalmente al bronce.
  */
  const repartoPaisDebil = {
    oro: 0.10,
    plata: 0.20,
    bronce: 0.70
  };

  const repartoExcelente =
    normalizarReparto(
      parametros.repartoPaisExcelente
    );

  /*
    A medida que aumenta la nota,
    el reparto pasa de estar cargado hacia el bronce
    a parecerse al de un país dominante.
  */
  const pesoRepartoExcelente =
    Math.pow(calidadNormalizada, 1.2);

  const repartoFinal = {
    oro: mezclarValores(
      repartoPaisDebil.oro,
      repartoExcelente.oro,
      pesoRepartoExcelente
    ),

    plata: mezclarValores(
      repartoPaisDebil.plata,
      repartoExcelente.plata,
      pesoRepartoExcelente
    ),

    bronce: mezclarValores(
      repartoPaisDebil.bronce,
      repartoExcelente.bronce,
      pesoRepartoExcelente
    )
  };

  return {
    oro:
      probabilidadTotalMedalla *
      repartoFinal.oro,

    plata:
      probabilidadTotalMedalla *
      repartoFinal.plata,

    bronce:
      probabilidadTotalMedalla *
      repartoFinal.bronce
  };
}

/* ===================================================== */
/* MOTOR EXPERIMENTAL 2.1                                */
/* ===================================================== */

/*
  Primera versión jugable del nuevo enfoque:

  - La nota del Excel sigue siendo la fuerza real.
  - La variabilidad solo controla cuánto puede desviarse la
    "forma olímpica" de esa edición.
  - La forma se sortea una vez por país/deporte/edición y
    puede producir una nota efectiva decimal.
  - Después cada prueba mantiene una tirada independiente.
  - La fortuna se sigue comparando con la nota original,
    nunca con la forma oculta.

  Estos valores son deliberadamente experimentales y están
  pensados para poder comparar sensaciones jugando antes de
  cerrar el Motor 2.0 definitivo.
*/
const DESVIACION_FORMA_OLIMPICA = {
  1: 0.08,
  2: 0.25,
  3: 0.55,
  4: 1.05,
  5: 1.60,
  6: 2.15
};

/*
  La forma tiene también un límite duro por variabilidad.
  Así una edición extraordinaria sigue existiendo, pero no puede
  convertir un 5 en un 10 ni un 0 en una potencia mundial.
*/
const LIMITE_FORMA_OLIMPICA = {
  1: 0.25,
  2: 0.60,
  3: 1.25,
  4: 2.25,
  5: 3.50,
  6: 4.75
};

const CURVA_MEDALLA_EXPERIMENTAL = [
  0.001, 0.003, 0.012, 0.043, 0.080, 0.140,
  0.230, 0.350, 0.520, 0.700, 0.950
];

const CURVA_ORO_EXPERIMENTAL = [
  0.00005, 0.00020, 0.00100, 0.00600, 0.01800, 0.04000,
  0.08000, 0.13000, 0.20000, 0.32000, 0.50000
];

const CURVA_PLATA_EXPERIMENTAL = [
  0.00015, 0.00080, 0.00300, 0.01100, 0.02200, 0.04000,
  0.07000, 0.10000, 0.15000, 0.20000, 0.25000
];

function limitarNotaMotor(valor) {
  return Math.max(0, Math.min(10, Number(valor) || 0));
}

function interpolarCurvaMotor(curva, nota) {
  const notaLimitada = limitarNotaMotor(nota);
  const inferior = Math.floor(notaLimitada);

  if (inferior >= 10) {
    return curva[10];
  }

  const pesoSuperior = notaLimitada - inferior;

  return (
    curva[inferior] * (1 - pesoSuperior) +
    curva[inferior + 1] * pesoSuperior
  );
}

function generarNormalEstandarMotor() {
  // Box-Muller. Evitamos log(0) por seguridad.
  const u1 = Math.max(Number.EPSILON, Math.random());
  const u2 = Math.random();

  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function generarNotaEfectivaExperimental(notaBase, variabilidad) {
  const desviacion = DESVIACION_FORMA_OLIMPICA[variabilidad] ?? 0.55;
  const limite = LIMITE_FORMA_OLIMPICA[variabilidad] ?? 1.25;

  const formaSinLimitar = generarNormalEstandarMotor() * desviacion;
  const forma = Math.max(-limite, Math.min(limite, formaSinLimitar));

  return limitarNotaMotor(Number(notaBase) + forma);
}

function calcularProbabilidadesPruebaExperimental(nota) {
  const probabilidadTotalMedalla = interpolarCurvaMotor(
    CURVA_MEDALLA_EXPERIMENTAL,
    nota
  );

  const oro = interpolarCurvaMotor(
    CURVA_ORO_EXPERIMENTAL,
    nota
  );

  const plata = interpolarCurvaMotor(
    CURVA_PLATA_EXPERIMENTAL,
    nota
  );

  const bronce = Math.max(
    0,
    probabilidadTotalMedalla - oro - plata
  );

  return { oro, plata, bronce };
}

function simularUnaPruebaExperimental(notaEfectiva) {
  const probabilidades = calcularProbabilidadesPruebaExperimental(
    notaEfectiva
  );

  const sorteo = Math.random();

  if (sorteo < probabilidades.oro) return "oro";
  if (sorteo < probabilidades.oro + probabilidades.plata) return "plata";
  if (
    sorteo <
    probabilidades.oro +
    probabilidades.plata +
    probabilidades.bronce
  ) return "bronce";

  return null;
}

function simularDeporteExperimentalDetallado(nota, numeroPruebas, variabilidad, notaPreparada) {
  const resultado = {
    oros: 0,
    platas: 0,
    bronces: 0
  };

  const notaEfectiva = notaPreparada ?? generarNotaEfectivaExperimental(
    nota,
    variabilidad
  );

  for (let prueba = 0; prueba < numeroPruebas; prueba += 1) {
    const medalla = simularUnaPruebaExperimental(notaEfectiva);

    if (medalla === "oro") resultado.oros += 1;
    if (medalla === "plata") resultado.platas += 1;
    if (medalla === "bronce") resultado.bronces += 1;
  }

  return {
    ...resultado,
    notaEfectiva
  };
}

function simularDeporteExperimental(nota, numeroPruebas, variabilidad) {
  const resultado = simularDeporteExperimentalDetallado(
    nota,
    numeroPruebas,
    variabilidad
  );

  return {
    oros: resultado.oros,
    platas: resultado.platas,
    bronces: resultado.bronces
  };
}

// Motor 2.1: único motor activo en todos los modos.
function simularDeporte(nota, numeroPruebas, variabilidad) {
  return simularDeporteExperimental(nota, numeroPruebas, variabilidad);
}

function calcularProbabilidadesPrueba(nota, variabilidad) {
  return calcularProbabilidadesPruebaExperimental(nota);
}

function calcularFortunaResultadoConProbabilidades(
  probabilidades,
  numeroPruebas,
  resultado
) {
  const puntuacionReal =
    resultado.oros * 3 +
    resultado.platas * 2 +
    resultado.bronces;

  const mediaPorPrueba =
    probabilidades.oro * 3 +
    probabilidades.plata * 2 +
    probabilidades.bronce;

  const mediaCuadradosPorPrueba =
    probabilidades.oro * 9 +
    probabilidades.plata * 4 +
    probabilidades.bronce;

  const varianzaPorPrueba =
    mediaCuadradosPorPrueba -
    Math.pow(mediaPorPrueba, 2);

  const puntuacionEsperada =
    mediaPorPrueba * numeroPruebas;

  const desviacionTipica = Math.sqrt(
    Math.max(0, varianzaPorPrueba * numeroPruebas)
  );

  const indice = desviacionTipica > 0
    ? (puntuacionReal - puntuacionEsperada) / desviacionTipica
    : 0;

  return {
    indice,
    puntuacionReal,
    puntuacionEsperada,
    desviacionTipica,
    ...clasificarFortuna(indice)
  };
}

function calcularFortunaResultado(
  nota,
  numeroPruebas,
  variabilidad,
  resultado
) {
  const probabilidades = calcularProbabilidadesPrueba(
    nota,
    variabilidad
  );

  /*
    Valor interno de cada resultado:

    oro = 3
    plata = 2
    bronce = 1
    sin medalla = 0
  */
  const puntuacionReal =
    resultado.oros * 3 +
    resultado.platas * 2 +
    resultado.bronces;

  /*
    Puntuación esperada en una sola prueba.
  */
  const mediaPorPrueba =
    probabilidades.oro * 3 +
    probabilidades.plata * 2 +
    probabilidades.bronce;

  /*
    E(X²) de una sola prueba.

    Oro: 3² = 9
    Plata: 2² = 4
    Bronce: 1² = 1
  */
  const mediaCuadradosPorPrueba =
    probabilidades.oro * 9 +
    probabilidades.plata * 4 +
    probabilidades.bronce;

  const varianzaPorPrueba =
    mediaCuadradosPorPrueba -
    Math.pow(mediaPorPrueba, 2);

  const puntuacionEsperada =
    mediaPorPrueba * numeroPruebas;

  const desviacionTipica =
    Math.sqrt(
      Math.max(
        0,
        varianzaPorPrueba * numeroPruebas
      )
    );

  /*
    El índice de fortuna indica cuántas desviaciones
    típicas se encuentra el resultado por encima
    o por debajo de lo esperado.
  */
  const indice =
    desviacionTipica > 0
      ? (
          puntuacionReal -
          puntuacionEsperada
        ) / desviacionTipica
      : 0;

  return {
    indice: indice,
    puntuacionReal: puntuacionReal,
    puntuacionEsperada: puntuacionEsperada,
    desviacionTipica: desviacionTipica,
    ...clasificarFortuna(indice)
  };
}

function clasificarFortuna(indice) {
  if (indice >= 2) {
    return {
      simbolo: "↑↑",
      texto: "Actuación extraordinaria",
      clase: "fortuna-muy-positiva"
    };
  }

  if (indice >= 0.75) {
    return {
      simbolo: "↑",
      texto: "Por encima de lo esperado",
      clase: "fortuna-positiva"
    };
  }

  if (indice <= -2) {
    return {
      simbolo: "↓↓",
      texto: "Gran decepción",
      clase: "fortuna-muy-negativa"
    };
  }

  if (indice <= -0.75) {
    return {
      simbolo: "↓",
      texto: "Por debajo de lo esperado",
      clase: "fortuna-negativa"
    };
  }

  return {
    simbolo: "—",
    texto: "Rendimiento esperado",
    clase: "fortuna-neutral"
  };
}

function normalizarReparto(reparto) {
  const total =
    reparto.oro +
    reparto.plata +
    reparto.bronce;

  return {
    oro: reparto.oro / total,
    plata: reparto.plata / total,
    bronce: reparto.bronce / total
  };
}

function mezclarValores(
  valorInicial,
  valorFinal,
  peso
) {
  return (
    valorInicial * (1 - peso) +
    valorFinal * peso
  );
}

function probarCasoMotor(
  nota,
  numeroPruebas,
  variabilidad,
  repeticiones = 10000
) {
  let orosTotales = 0;
  let platasTotales = 0;
  let broncesTotales = 0;
  let simulacionesSinMedalla = 0;

  for (
    let repeticion = 0;
    repeticion < repeticiones;
    repeticion += 1
  ) {
    const resultado = simularDeporte(
      nota,
      numeroPruebas,
      variabilidad
    );

    orosTotales += resultado.oros;
    platasTotales += resultado.platas;
    broncesTotales += resultado.bronces;

    const totalMedallas =
      resultado.oros +
      resultado.platas +
      resultado.bronces;

    if (totalMedallas === 0) {
      simulacionesSinMedalla += 1;
    }
  }

  const resultadoMedio = {
    nota: nota,
    pruebas: numeroPruebas,
    variabilidad: variabilidad,

    orosMedios:
      (orosTotales / repeticiones).toFixed(2),

    platasMedias:
      (platasTotales / repeticiones).toFixed(2),

    broncesMedios:
      (broncesTotales / repeticiones).toFixed(2),

    porcentajeSinMedalla:
      (
        simulacionesSinMedalla /
        repeticiones *
        100
      ).toFixed(2) + "%"
  };

  console.table(resultadoMedio);

  return resultadoMedio;
}
