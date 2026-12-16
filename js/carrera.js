/*
  ROAD TO GOLD · CARRERA

  Estado, guardado, experiencia, niveles y progreso del modo Carrera.
*/

/* C2.0.1: colección y plantilla independientes. */
const POTENCIAS_INICIALES_C201 = ["ESP", "FRA", "JPN"];
const PAISES_COMUNES_C201 = ["ETH", "IND", "MEX", "ROU", "AUT", "EGY", "BUL", "BIH", "COL"];
const CAPACIDAD_C201 = 10;
let seleccionPlantillaC201 = [];

function codigosActivosC201(codigos) {
  const validos = new Set(PAISES.filter(estaActivo).map(p => p.codigo));
  return [...new Set(Array.isArray(codigos) ? codigos : [])].filter(c => validos.has(c));
}
// C2.1.4: la colección y la plantilla son independientes de la progresión deportiva.
function haDisputadoPrimerosJuegosCarrera(carrera = estadoCarrera) {
  return Number(carrera?.juegosDisputados || 0) > 0;
}
function actualizarProgresionTrasAtenasCarrera(carrera = estadoCarrera) {
  if (!carrera) return;
  RTGProgresionCarrera.sincronizar(carrera);
}
function obtenerColeccionDisponibleCarrera(carrera = estadoCarrera) {
  return codigosActivosC201(carrera?.paisesDesbloqueados);
}
function obtenerPlantillaCarrera(carrera = estadoCarrera) {
  if (!carrera) return [];
  const coleccion = new Set(obtenerColeccionDisponibleCarrera(carrera));
  const base = codigosActivosC201(carrera.plantillaActiva).filter(c => coleccion.has(c)).slice(0, CAPACIDAD_C201);
  return RTGSanLuis.plantilla(carrera,base);
}
function validarPlantillaCarrera(codigos, carrera = estadoCarrera) {
  if (!carrera) return false;
  const coleccion = new Set(RTGSanLuis.elegibles(carrera));
  const capacidad = RTGSanLuis.capacidad(carrera);
  return Array.isArray(codigos) && codigos.length === capacidad &&
    new Set(codigos).size === capacidad && codigos.every(c => coleccion.has(c));
}
// Migración aditiva: no retirar países que una Carrera antigua ya tenía disponibles.
function normalizarPlantillaC214(carrera, guardado) {
  const pack = codigosActivosC201(carrera.inicioProceduralC2146?.pack || [carrera.potenciaInicial, ...PAISES_COMUNES_C201]);
  let coleccion = obtenerColeccionDisponibleCarrera(carrera);
  if (carrera.potenciaInicial && coleccion.length < CAPACIDAD_C201) {
    coleccion = codigosActivosC201([...coleccion, ...pack]);
  }
  carrera.paisesDesbloqueados = coleccion;
  // Conservar las ventajas ya concedidas, pero cancelar el sorteo antiguo pendiente.
  const fase = guardado.fasePlantillaC214;
  carrera.incorporacionesParisC214 = codigosActivosC201(guardado.incorporacionesParisC214)
    .filter(c => coleccion.includes(c)).slice(0, 2);
  carrera.fasePlantillaC214 = fase === "activa" ? "activa" : "atenas";
  sincronizarDesbloqueoPlantillaC2147(carrera);
  if (carrera.potenciaInicial || haDisputadoPrimerosJuegosCarrera(carrera)) {
    const seleccion = codigosActivosC201(carrera.plantillaActiva).filter(c=>coleccion.includes(c));
    carrera.plantillaActiva = [...new Set([...seleccion, ...pack.filter(c => coleccion.includes(c)), ...coleccion])].slice(0, CAPACIDAD_C201);
  }
}
function sincronizarDesbloqueoPlantillaC2147(carrera) {
  if (!carrera || carrera.fasePlantillaC214 === "activa") return;
  carrera.fasePlantillaC214 = obtenerColeccionDisponibleCarrera(carrera).length > CAPACIDAD_C201 ? "confirmacion" : "atenas";
}
function desbloqueoPlantillaPendienteC214(carrera = estadoCarrera) {
  if (carrera?.fasePlantillaC214 !== "confirmacion") return false;
  // El premio de nivel 3 se fija antes de su ruleta. Terminar su revelación
  // antes de abrir el tutorial; no bloquear una edición ya iniciada.
  const oferta = carrera.progresionC2117?.ofertas?.[3]?.[0];
  if (oferta && carrera.recompensasPendientes?.includes('c2117_nivel3') && carrera.paisesDesbloqueados.includes(oferta) && !carrera.progresionC2117.resueltas[3]) return false;
  return !RTGLegadoAnfitrion.plan(carrera) && !carrera.eventoSanLuis1904?.draft;
}
function guardarCambiosPlantillaC214(cambios) {
  // Persistir primero: si falla el almacenamiento, no consumir la recompensa ni modificar la selección.
  const candidato = {...estadoCarrera, ...cambios};
  sincronizarDesbloqueoPlantillaC2147(candidato);
  guardarCarrera(candidato);
  Object.assign(estadoCarrera, cambios, {fasePlantillaC214:candidato.fasePlantillaC214});
}
function confirmarPlantillaCarreraC214(codigos) {
  if (!estadoCarrera || RTGLegadoAnfitrion.enCurso() || !["confirmacion", "activa"].includes(estadoCarrera.fasePlantillaC214) ||
      !validarPlantillaCarrera(codigos)) return false;
  const fijo = RTGAnfitrion.oportunidad()?.codigo;
  if (fijo && obtenerPlantillaCarrera().includes(fijo) && !codigos.includes(fijo)) return false;
  guardarCambiosPlantillaC214({plantillaActiva: RTGSanLuis.plantillaGuardar(codigos), fasePlantillaC214: "activa"});
  return true;
}
function elegirPackInicialC201(codigo) {
  return RTGInicioCarrera.elegir(codigo);
}
function crearBanderaC201(pais) {
  const contenedor = document.createElement("span");
  contenedor.className = "bandera-c201";
  const imagen = document.createElement("img");
  const alternativa = document.createElement("span");
  contenedor.append(imagen, alternativa);
  cargarBandera(imagen, alternativa, pais);
  return contenedor;
}
function abrirPackInicialC201() {
  RTGInicioCarrera.abrir();
}
function abrirDesbloqueoPlantillaC214() {
  if (!desbloqueoPlantillaPendienteC214()) return;
  document.querySelector("#textoDesbloqueoC214").textContent = `Tu colección cuenta ahora con ${obtenerColeccionDisponibleCarrera().length} países.`;
  mostrarPantalla(document.querySelector("#pantallaDesbloqueoPlantillaC214"));
}
function abrirPlantillaC201() {
  if (!estadoCarrera || (RTGSanLuis.draftEnCurso()||RTGLegadoAnfitrion.enCurso()) || !["confirmacion", "activa"].includes(estadoCarrera.fasePlantillaC214)) return;
  seleccionPlantillaC201 = [...obtenerPlantillaCarrera()];
  renderizarPlantillaC201();
  mostrarPantalla(document.querySelector("#pantallaPlantillaC201"));
  RTGAnfitrion.previa();
}
function alternarPaisPlantillaC214(codigo) {
  if (!obtenerColeccionDisponibleCarrera().includes(codigo) || RTGSanLuis.banPais(codigo)) return false;
  if (seleccionPlantillaC201.includes(codigo)) {
    if (RTGAnfitrion.oportunidad()?.codigo === codigo) return false;
    seleccionPlantillaC201 = seleccionPlantillaC201.filter(c => c !== codigo);
  } else if (seleccionPlantillaC201.length < RTGSanLuis.capacidad()) {
    seleccionPlantillaC201.push(codigo);
  } else return false;
  return true;
}
function vaciarPlantillaC215() {
  const fijo = RTGAnfitrion.oportunidad()?.codigo;
  seleccionPlantillaC201 = seleccionPlantillaC201.filter(c => c === fijo);
  renderizarPlantillaC201();
}
function textoSedeSiguienteC2140() {
  const s = obtenerSedeSiguienteCarrera();
  return s ? `${s.ciudad} ${s.anio}` : "estos Juegos";
}
function renderizarPlantillaC201() {
  const activos = document.querySelector("#activosPlantillaC201");
  const reservas = document.querySelector("#reservasPlantillaC201");
  activos.replaceChildren(); reservas.replaceChildren();
  const activosSet = new Set(seleccionPlantillaC201);
  const capacidad=RTGSanLuis.capacidad();
  document.querySelector("#textoPlantillaSanLuis1904").textContent="Elige diez países antes de los Juegos. Solo ellos entrarán en el sorteo. Tu selección se conserva hasta que decidas cambiarla.";
  if(capacidad<CAPACIDAD_C201)document.querySelector("#textoPlantillaSanLuis1904").textContent=`Hay ${capacidad} países elegibles por la sanción vigente. Completa las plazas disponibles.`;
  const coleccion = obtenerColeccionDisponibleCarrera();
  const fijo = RTGAnfitrion.oportunidad()?.codigo;
  const crearTarjeta = (codigo, enHueco) => {
    const pais = PAISES.find(p => p.codigo === codigo);
    const activo = activosSet.has(codigo);
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = `tarjeta-plantilla-c201${activo ? " seleccionada-c214" : ""}${enHueco ? " hueco-ocupado-c214" : ""}`;
    const fijoActivo = activo && codigo === fijo;
    boton.disabled = fijoActivo || Boolean(RTGSanLuis.banPais(codigo)) || (!activo && seleccionPlantillaC201.length >= capacidad);
    if(RTGAnfitrion.esAnfitrion(codigo)) {boton.classList.add("anfitrion-c2134");boton.title="Anfitrión de los próximos Juegos";}
    boton.setAttribute("aria-pressed", String(activo));
    boton.setAttribute("aria-label", `${fijoActivo ? "Fijo" : activo ? "Retirar" : "Incorporar"} ${pais.nombre}`);
    const nombre = document.createElement("strong"); nombre.textContent = pais.nombre;
    const accion = document.createElement("small"); accion.textContent = fijoActivo ? `Fijo en ${textoSedeSiguienteC2140()}` : RTGSanLuis.etiqueta(codigo) || (activo ? "✓ Seleccionado · retirar" : "+ Incorporar");
    boton.append(crearBanderaC201(pais), nombre, accion);
    const objetivo=RTGRegresoEmblema.indicador(codigo);
    if(objetivo){boton.classList.add('emblema-objetivo-c2155');const marca=document.createElement('span');marca.className='objetivo-emblema-c2155';marca.textContent=objetivo.corto;const detalle=document.createElement('small');detalle.className='detalle-emblema-c2155';detalle.textContent=objetivo.detalle;boton.append(marca,detalle);boton.setAttribute('aria-label',`${fijoActivo ? "Fijo" : activo ? "Retirar" : "Incorporar"} ${pais.nombre} · ${objetivo.detalle}`);}
    boton.addEventListener("click", () => {
      if (alternarPaisPlantillaC214(codigo)) renderizarPlantillaC201();
    });
    return boton;
  };
  for (let i = 0; i < capacidad; i++) {
    const codigo = seleccionPlantillaC201[i];
    if (codigo) activos.append(crearTarjeta(codigo, true));
    else {
      const hueco = document.createElement("div"); hueco.className = "hueco-vacio-c214";
      const icono = document.createElement("span"); icono.textContent = "+"; icono.setAttribute("aria-hidden", "true");
      const texto = document.createElement("small"); texto.textContent = `Plaza ${i + 1} libre`;
      hueco.append(icono, texto); activos.append(hueco);
    }
  }
  for (const codigo of coleccion) reservas.append(crearTarjeta(codigo, false));
  document.querySelector("#contadorPlantillaC201").textContent = `${seleccionPlantillaC201.length} / ${capacidad} plazas`;
  document.querySelector("#mensajePlantillaC201").textContent = seleccionPlantillaC201.length < capacidad
    ? `Completa las ${capacidad} plazas disponibles antes de confirmar la delegación.`
    : "Toca un país seleccionado para retirarlo y sustituirlo por otro de tu colección.";
  document.querySelector("#guardarPlantillaC201").disabled = !validarPlantillaCarrera(seleccionPlantillaC201);
  document.querySelector("#vaciarPlantillaC215").disabled = !seleccionPlantillaC201.some(c => c !== fijo);
  document.querySelector("#cancelarPlantillaC201").textContent = estadoCarrera.fasePlantillaC214 === "confirmacion" ? "Volver" : "Cancelar";
}
function guardarPlantillaC201() {
  const primeraConfirmacion = estadoCarrera?.fasePlantillaC214 === "confirmacion";
  try { if (!confirmarPlantillaCarreraC214(seleccionPlantillaC201)) return false; }
  catch (_) { return false; } // guardarCarrera ya ha comunicado el error.
  if (primeraConfirmacion) iniciarModoCarrera();
  else { actualizarHubCarrera(); mostrarPantalla(pantallaCarrera); }
  return true;
}
function cancelarPlantillaC214() {
  if (desbloqueoPlantillaPendienteC214()) abrirDesbloqueoPlantillaC214();
  else { actualizarHubCarrera(); mostrarPantalla(pantallaCarrera); }
}

function iniciarModoCarrera() {
  estadoCarrera = cargarCarrera();
  if (!estadoCarrera) { mostrarPantalla(pantallaInicio); return; }

  if (!estadoCarrera.potenciaInicial || RTGInicioCarrera.pendiente(estadoCarrera)) { abrirPackInicialC201(); return; }
  if (RTGCelebracionesCarrera.pendientes().length) { actualizarHubCarrera(); mostrarPantalla(pantallaCarrera); RTGCelebracionesCarrera.mostrar(); return; }
  if (RTGSanLuis.mostrarFinalPendiente()) return;
  if (desbloqueoPlantillaPendienteC214()) { abrirDesbloqueoPlantillaC214(); return; }
  actualizarHubCarrera();

  if (
    estadoCarrera.juegosDisputados === 0 &&
    !estadoCarrera.tutorialInicialVisto
  ) {
    abrirTutorialInicialCarrera();
    return;
  }

  mostrarPantalla(pantallaCarrera);

  setTimeout(
    mostrarSiguienteRecompensaPendiente,
    250
  );
}

function crearEstadoInicialCarrera() {
  return structuredClone(
    ESTADO_INICIAL_CARRERA
  );
}


const CONTINENTES_SEDES_CARRERA = [
  "Europa",
  "América",
  "Asia",
  "África",
  "Oceanía"
];

function obtenerSedesHistoricasCarrera() {
  return typeof SEDES_HISTORICAS !== "undefined"
    ? SEDES_HISTORICAS
    : [];
}

function obtenerSedesCandidatasCarrera() {
  return typeof SEDES_CANDIDATAS !== "undefined"
    ? SEDES_CANDIDATAS
    : [];
}

function clonarSedeCarrera(sede) {
  if (!sede) return null;

  return {
    anio: Number(sede.anio),
    ciudad: sede.ciudad,
    pais: sede.pais,
    codigoPais: sede.codigoPais,
    continente: sede.continente
  };
}

function obtenerHistorialSedesCarrera() {
  const historicas = obtenerSedesHistoricasCarrera()
    .map(clonarSedeCarrera)
    .filter(Boolean);

  const futuras = Array.isArray(estadoCarrera?.sedesFuturas)
    ? estadoCarrera.sedesFuturas.map(clonarSedeCarrera).filter(Boolean)
    : [];

  return [...historicas, ...futuras]
    .sort((a, b) => a.anio - b.anio);
}

function obtenerUltimaSedePorCiudad(historial, ciudad) {
  return [...historial]
    .reverse()
    .find((sede) => sede.ciudad === ciudad) || null;
}

function obtenerUltimaSedePorPais(historial, codigoPais) {
  return [...historial]
    .reverse()
    .find((sede) => sede.codigoPais === codigoPais) || null;
}

function obtenerUltimaSedePorContinente(historial, continente) {
  return [...historial]
    .reverse()
    .find((sede) => sede.continente === continente) || null;
}

function sortearSedePonderada(candidatas) {
  const totalPeso = candidatas.reduce(
    (total, sede) => total + Math.max(1, Number(sede.pesoBase) || 1),
    0
  );

  let objetivo = Math.random() * totalPeso;

  for (const sede of candidatas) {
    objetivo -= Math.max(1, Number(sede.pesoBase) || 1);
    if (objetivo <= 0) return sede;
  }

  return candidatas[candidatas.length - 1] || null;
}

function obtenerContinenteObligatorioCarrera(anio, historial) {
  /*
    Regla: cada continente debe albergar unos JJOO al menos cada 40 años.
    Para África, que no tiene sede histórica, damos como punto de partida
    el comienzo de la era futura (2036), evitando forzar África en 2036.
  */
  const limites = CONTINENTES_SEDES_CARRERA
    .map((continente) => {
      const ultima = obtenerUltimaSedePorContinente(historial, continente);
      const ultimoAnio = ultima?.anio ?? 2036;

      return {
        continente,
        ultimoAnio,
        aniosSinSede: anio - ultimoAnio
      };
    })
    .filter((dato) => dato.aniosSinSede >= 40)
    .sort((a, b) => b.aniosSinSede - a.aniosSinSede);

  return limites[0]?.continente || null;
}

function filtrarSedesValidasCarrera(anio, historial) {
  const candidatas = obtenerSedesCandidatasCarrera();
  const sedeAnterior = historial[historial.length - 1] || null;
  const continenteObligatorio = obtenerContinenteObligatorioCarrera(
    anio,
    historial
  );

  let validas = candidatas.filter((sede) => {
    const ultimaCiudad = obtenerUltimaSedePorCiudad(historial, sede.ciudad);
    const ultimoPais = obtenerUltimaSedePorPais(historial, sede.codigoPais);

    const cumpleCiudad =
      !ultimaCiudad || anio - ultimaCiudad.anio >= 40;

    const cumplePais =
      !ultimoPais || anio - ultimoPais.anio >= 16;

    const cumpleContinenteConsecutivo =
      !sedeAnterior || sede.continente !== sedeAnterior.continente;

    const cumpleContinenteObligatorio =
      !continenteObligatorio || sede.continente === continenteObligatorio;

    return (
      cumpleCiudad &&
      cumplePais &&
      cumpleContinenteConsecutivo &&
      cumpleContinenteObligatorio
    );
  });

  // Salvaguarda técnica: si una combinación futura del dataset dejara
  // el sorteo sin candidatas, mantenemos las reglas continentales y de
  // ciudad, y relajamos únicamente la de país antes de bloquear Carrera.
  if (!validas.length) {
    validas = candidatas.filter((sede) => {
      const ultimaCiudad = obtenerUltimaSedePorCiudad(historial, sede.ciudad);
      const cumpleCiudad =
        !ultimaCiudad || anio - ultimaCiudad.anio >= 40;
      const cumpleContinenteConsecutivo =
        !sedeAnterior || sede.continente !== sedeAnterior.continente;
      const cumpleContinenteObligatorio =
        !continenteObligatorio || sede.continente === continenteObligatorio;

      return (
        cumpleCiudad &&
        cumpleContinenteConsecutivo &&
        cumpleContinenteObligatorio
      );
    });
  }

  return validas;
}

// C2.1.36: candidaturas persistentes, sin modificar las sedes ya confirmadas.
function derechoElegirSedeCarrera(c = estadoCarrera) {
  return Boolean(c && (c.pruebaEleccionSedes === true || progresoAnfitriones(null,c) >= OBJETIVO_ANFITRIONES));
}
function anioSiguienteCarreraC2136(c = estadoCarrera) {
  const h = obtenerSedesHistoricasCarrera();
  return h[c.juegosDisputados]?.anio ?? h.at(-1).anio + 4*(c.juegosDisputados+1-h.length);
}
function candidatasPlausiblesCarrera(anio,historial) {
  return filtrarSedesValidasCarrera(anio,historial).filter(s=>!['Hogwarts','Panem'].includes(s.ciudad));
}
function sortearCandidaturasCarrera(anio,historial) {
  const pool=candidatasPlausiblesCarrera(anio,historial), opciones=[];
  while(pool.length && opciones.length<3){
    // Priorizar países distintos para que la elección tenga interés deportivo.
    const otros=pool.filter(s=>!opciones.some(o=>o.codigoPais===s.codigoPais));
    const s=sortearSedePonderada(otros.length?otros:pool);
    opciones.push(clonarSedeCarrera({...s,anio}));
    for(let i=pool.length-1;i>=0;i--)if(pool[i].ciudad===s.ciudad)pool.splice(i,1);
  }
  return opciones;
}
function prepararCandidaturasCarrera(anio) {
  if (estadoCarrera.candidaturasSede?.anio === anio) return estadoCarrera.candidaturasSede;
  const historial = obtenerHistorialSedesCarrera().filter(s=>s.anio<anio);
  const opciones = sortearCandidaturasCarrera(anio,historial);
  if(opciones.length<3) throw Error('No hay tres candidaturas válidas para esta edición.');
  const oferta={anio,opciones};
  guardarCambiosPlantillaC214({candidaturasSede:oferta});
  return oferta;
}
function elegirSedeCarrera(indice) {
  const oferta=estadoCarrera?.candidaturasSede;
  if(!derechoElegirSedeCarrera() || !oferta || oferta.anio!==anioSiguienteCarreraC2136() || !Number.isInteger(indice) || !oferta.opciones[indice] || estadoCarrera.sedesFuturas.some(s=>s.anio===oferta.anio)) return false;
  guardarCambiosPlantillaC214({sedesFuturas:[...estadoCarrera.sedesFuturas,clonarSedeCarrera(oferta.opciones[indice])],candidaturasSede:null});
  return true;
}
// La candidatura marcada sigue siendo provisional hasta pulsar Jugar.
function seleccionarCandidaturaCarrera(indice) {
  const oferta=estadoCarrera?.candidaturasSede;
  if(!derechoElegirSedeCarrera() || !oferta || oferta.anio!==anioSiguienteCarreraC2136() || !Number.isInteger(indice) || !oferta.opciones[indice]) return false;
  guardarCambiosPlantillaC214({candidaturasSede:{...oferta,seleccion:indice}});
  return true;
}
function resolverSedeParaJugarCarrera() {
  if(obtenerSedeSiguienteCarrera()) return true;
  const oferta=estadoCarrera?.candidaturasSede;
  if(!oferta || !oferta.opciones.length) return false;
  const indice=Number.isInteger(oferta.seleccion) ? oferta.seleccion : Math.floor(Math.random()*oferta.opciones.length);
  return elegirSedeCarrera(indice);
}
function actualizarEleccionSedeCarrera() {
  const panel=document.getElementById('panelEleccionSedeC2136'), lista=document.getElementById('opcionesSedeC2136'), aviso=document.getElementById('avisoSedesC2136');
  if(!panel||!lista||!aviso)return;
  const oferta=estadoCarrera.candidaturasSede, derecho=derechoElegirSedeCarrera();
  aviso.classList.toggle('oculto',!derecho);
  aviso.textContent=estadoCarrera.pruebaEleccionSedes?'PRUEBAS · Elección de sedes habilitada':'Potencia anfitriona · Puedes elegir las futuras sedes no fijadas.';
  const pendiente=Boolean(derecho&&oferta&&oferta.anio===anioSiguienteCarreraC2136());
  panel.classList.toggle('oculto',!pendiente);
  lista.replaceChildren();
  if(!pendiente)return;
  document.getElementById('tituloEleccionSedeC2136').textContent=`Elige la sede de ${oferta.anio}`;
  for(const [i,s] of oferta.opciones.entries()){
    const b=document.createElement('button');b.type='button';b.className='boton boton-secundario candidatura-sede-c2136';
    const titulo=document.createElement('strong');titulo.textContent=s.ciudad;
    const detalle=document.createElement('small');detalle.textContent=`${s.pais} · ${s.continente}`;
    b.classList.toggle('candidatura-en-coleccion',obtenerColeccionDisponibleCarrera().includes(s.codigoPais));
    b.classList.toggle('candidatura-seleccionada',oferta.seleccion===i);
    b.setAttribute('aria-pressed',String(oferta.seleccion===i));
    b.append(titulo,detalle);b.onclick=()=>{try{if(seleccionarCandidaturaCarrera(i)){actualizarHubCarrera();lista.children[i]?.focus();}}catch(error){console.error(error);}};lista.append(b);
  }
}
function generarSedeFuturaCarrera(anio) {
  const historial = obtenerHistorialSedesCarrera()
    .filter((sede) => sede.anio < anio);

  const candidatasValidas = filtrarSedesValidasCarrera(anio, historial);
  const elegida = sortearSedePonderada(candidatasValidas);

  if (!elegida) {
    console.warn(`No se pudo generar una sede válida para ${anio}.`);
    return null;
  }

  const sedeGenerada = {
    anio,
    ciudad: elegida.ciudad,
    pais: elegida.pais,
    codigoPais: elegida.codigoPais,
    continente: elegida.continente
  };

  estadoCarrera.sedesFuturas.push(sedeGenerada);
  guardarCarrera(estadoCarrera);

  return sedeGenerada;
}

function asegurarSedesFuturasHastaCarrera(anioObjetivo) {
  const historicas = obtenerSedesHistoricasCarrera();
  const ultimoHistorico = historicas[historicas.length - 1];

  if (!ultimoHistorico || anioObjetivo <= ultimoHistorico.anio) return;

  estadoCarrera.sedesFuturas = Array.isArray(estadoCarrera.sedesFuturas)
    ? estadoCarrera.sedesFuturas
    : [];

  let anio = ultimoHistorico.anio + 4;

  while (anio <= anioObjetivo) {
    const yaExiste = estadoCarrera.sedesFuturas.some(
      (sede) => Number(sede.anio) === anio
    );

    if (!yaExiste) {
      if (derechoElegirSedeCarrera() && anio >= anioSiguienteCarreraC2136()) {
        if (anio === anioSiguienteCarreraC2136()) prepararCandidaturasCarrera(anio);
        break; // No sortear ni confirmar sedes posteriores a una decisión pendiente.
      }
      generarSedeFuturaCarrera(anio);
    }
    anio += 4;
  }
}

function obtenerSedeCarreraPorEdicion(numeroEdicion) {
  const historicas = obtenerSedesHistoricasCarrera();

  if (!numeroEdicion || numeroEdicion < 1) return null;

  if (numeroEdicion <= historicas.length) {
    return clonarSedeCarrera(historicas[numeroEdicion - 1]);
  }

  const ultimoHistorico = historicas[historicas.length - 1];
  if (!ultimoHistorico) return null;

  const desplazamiento = numeroEdicion - historicas.length;
  const anioObjetivo = ultimoHistorico.anio + desplazamiento * 4;

  asegurarSedesFuturasHastaCarrera(anioObjetivo);

  return clonarSedeCarrera(
    estadoCarrera.sedesFuturas.find(
      (sede) => Number(sede.anio) === anioObjetivo
    )
  );
}

function obtenerSedeSiguienteCarrera() {
  if (!estadoCarrera) return null;
  return obtenerSedeCarreraPorEdicion(estadoCarrera.juegosDisputados + 1);
}

function formatearSedeCarrera(sede) {
  return sede ? `${sede.ciudad} ${sede.anio}` : "Sede por determinar";
}

function obtenerEtiquetaEdicionCarrera(numeroEdicion, sedeConocida = null) {
  const numero = Number(numeroEdicion);

  if (!Number.isFinite(numero) || numero < 1) {
    return "Edición desconocida";
  }

  const registro = estadoCarrera?.historialEdiciones?.find(
    (item) => Number(item.edicion) === numero
  );

  const sede =
    sedeConocida ||
    registro?.sede ||
    (typeof obtenerSedeCarreraPorEdicion === "function"
      ? obtenerSedeCarreraPorEdicion(numero)
      : null);

  return sede?.ciudad && sede?.anio
    ? `${sede.ciudad} ${sede.anio}`
    : `JJOO ${numero}`;
}

function cargarCarrera() {
  try { return RTGGuardado.cargar(); }
  catch (error) { avisarErrorGuardado(error); return null; }
}

function completarEstadoCarrera(carrera) {
  const estadoCompleto = {
    ...crearEstadoInicialCarrera(),
    ...carrera
  };
  estadoCompleto.version = RTGGuardado.VERSION;
  estadoCompleto.capacidadPlantilla = CAPACIDAD_C201;
  estadoCompleto.emblemCountryId = carrera.emblemCountryId || carrera.potenciaInicial || "";
  normalizarPlantillaC214(estadoCompleto, carrera);
  estadoCompleto.personalizacionDelegacionDesbloqueada =
    carrera.personalizacionDelegacionDesbloqueada ||
    carrera.nivel >= 2;

  estadoCompleto.potenciaElegida =
    carrera.potenciaElegida || "";

  estadoCompleto.deporteColectivoElegido =
    carrera.deporteColectivoElegido || "";

  estadoCompleto.paisAleatorioNivel6 =
    carrera.paisAleatorioNivel6 || "";

  estadoCompleto.paisElegidoNivel6 =
    carrera.paisElegidoNivel6 || "";

  estadoCompleto.nivel6Completado =
    Boolean(carrera.nivel6Completado);

  estadoCompleto.paisTrampaNivel7 =
    carrera.paisTrampaNivel7 || "";

  estadoCompleto.nivel7Completado =
    Boolean(carrera.nivel7Completado);

  estadoCompleto.ochoParticipantesDesbloqueados =
    Boolean(
      carrera.ochoParticipantesDesbloqueados
    );

  estadoCompleto.faseBetaSuperada =
    Boolean(carrera.faseBetaSuperada);

  estadoCompleto.tutorialInicialVisto =
    Boolean(carrera.tutorialInicialVisto);

  estadoCompleto.recompensasPendientes =
    Array.isArray(carrera.recompensasPendientes)
      ? [...carrera.recompensasPendientes]
      : [];

  estadoCompleto.detalleLogros = {
    ...(carrera.detalleLogros || {})
  };

  estadoCompleto.progresoLogros = {
    ...(carrera.progresoLogros || {})
  };

  estadoCompleto.estadisticasLogros = {
    orosDesdeDesbloqueo:
      carrera.estadisticasLogros
        ?.orosDesdeDesbloqueo || 0,

    medallasPorDeporte: {
      ...(carrera.estadisticasLogros
        ?.medallasPorDeporte || {})
    },

    medallasPorPais: {
      ...(carrera.estadisticasLogros
        ?.medallasPorPais || {})
    },

    medallasPaisesRojos:
      carrera.estadisticasLogros
        ?.medallasPaisesRojos || 0,

    medallasDeportesEquipo:
      carrera.estadisticasLogros
        ?.medallasDeportesEquipo || 0,

    rerollsUsados:
      carrera.estadisticasLogros
        ?.rerollsUsados || 0,

    recordsGlobalesOrosBatidos:
      carrera.estadisticasLogros
        ?.recordsGlobalesOrosBatidos || 0,

    recordsGlobalesMedallasBatidos:
      carrera.estadisticasLogros
        ?.recordsGlobalesMedallasBatidos || 0,

    rachaBaloncestoOro:
      carrera.estadisticasLogros
        ?.rachaBaloncestoOro || 0,

    mejorRachaBaloncestoOro:
      carrera.estadisticasLogros
        ?.mejorRachaBaloncestoOro || 0,

    maxDefensasRecordDeportivo:
      carrera.estadisticasLogros
        ?.maxDefensasRecordDeportivo || 0,

    maxAntiguedadRecordSuperado:
      carrera.estadisticasLogros
        ?.maxAntiguedadRecordSuperado || 0
  };

  estadoCompleto.historialEdiciones =
    Array.isArray(carrera.historialEdiciones)
      ? [...carrera.historialEdiciones]
      : [];

  estadoCompleto.sedesFuturas =
    Array.isArray(carrera.sedesFuturas)
      ? carrera.sedesFuturas.map(clonarSedeCarrera).filter(Boolean)
      : [];


  // Compatibilidad: las ediciones ya jugadas en versiones anteriores
  // recuperan su sede histórica cuando puede deducirse por número de edición.
  const sedesHistoricas = obtenerSedesHistoricasCarrera();
  estadoCompleto.historialEdiciones = estadoCompleto.historialEdiciones.map(
    (edicion) => {
      if (edicion.sede?.ciudad && edicion.sede?.anio) return edicion;

      const indice = Number(edicion.edicion) - 1;
      const sedeHistorica = sedesHistoricas[indice];

      return sedeHistorica
        ? {
            ...edicion,
            sede: clonarSedeCarrera(sedeHistorica),
            anio: Number(sedeHistorica.anio),
            ciudad: sedeHistorica.ciudad
          }
        : edicion;
    }
  );

  estadoCompleto.medalleroTotal = {
    oros:
      carrera.medalleroTotal?.oros || 0,

    platas:
      carrera.medalleroTotal?.platas || 0,

    bronces:
      carrera.medalleroTotal?.bronces || 0
  };

  estadoCompleto.progresoPaises =
    carrera.progresoPaises || {};

  Object.values(
    estadoCompleto.progresoPaises
  ).forEach((progresoPais) => {
    progresoPais.deportesConMedalla =
      Array.isArray(
        progresoPais.deportesConMedalla
      )
        ? progresoPais.deportesConMedalla
        : [];

    progresoPais.deportesConOro =
      Array.isArray(
        progresoPais.deportesConOro
      )
        ? progresoPais.deportesConOro
        : [];

    progresoPais.porDeporte = {
      ...(progresoPais.porDeporte || {})
    };

    progresoPais.colores = {
      azul:
        progresoPais.colores?.azul || 0,
      verde:
        progresoPais.colores?.verde || 0,
      amarillo:
        progresoPais.colores?.amarillo || 0,
      naranja:
        progresoPais.colores?.naranja || 0,
      rojo:
        progresoPais.colores?.rojo || 0
    };
  });

  estadoCompleto.progresoDeportes =
    carrera.progresoDeportes || {};

  estadoCompleto.logrosConseguidos =
    carrera.logrosConseguidos || [];
    
  estadoCompleto.mejorEdicion = {
    oros:
      carrera.mejorEdicion?.oros || 0,

    medallas:
      carrera.mejorEdicion?.medallas || 0
  };

  estadoCompleto.recordsGlobales = {
    medallas:
      carrera.recordsGlobales?.medallas ||
      null,

    oros:
      carrera.recordsGlobales?.oros ||
      null
  };

  Object.values(
    estadoCompleto.progresoDeportes
  ).forEach((progresoDeporte) => {
    progresoDeporte.recordMedallas =
      progresoDeporte.recordMedallas ||
      null;

    progresoDeporte.recordOros =
      progresoDeporte.recordOros ||
      null;

    if (progresoDeporte.recordMedallas) {
      progresoDeporte.recordMedallas.defensas =
        progresoDeporte.recordMedallas.defensas || 0;
    }

    if (progresoDeporte.recordOros) {
      progresoDeporte.recordOros.defensas =
        progresoDeporte.recordOros.defensas || 0;
    }
  });

  migrarRecordsDeportivosC2165(estadoCompleto);
  RTGProgresionCarrera.migrar(estadoCompleto, carrera);
  actualizarProgresionTrasAtenasCarrera(estadoCompleto);
  sincronizarLogroAnfitriones(estadoCompleto);
  RTGLegadoAnfitrion.migrar(estadoCompleto);
  RTGRegresoEmblema.migrar(estadoCompleto);
  RTGHistorialDesarrollo.migrar(estadoCompleto);
  RTGEntrenamiento.migrar(estadoCompleto);
  RTGDesarrolloCarrera.migrar(estadoCompleto);
  const premioAntes=estadoCompleto.premioMedalleroC2140b?.estado;
  sincronizarLogrosHistoricosC2140b(estadoCompleto);
  RTGCelebracionesCarrera.premioMigrado(estadoCompleto,premioAntes);
  sincronizarDesbloqueoPlantillaC2147(estadoCompleto);
  RTGPeriodico.repararInaugural(estadoCompleto);
  return estadoCompleto;
}

let registroCarreraEnCurso = false;
function guardarCarrera(carrera) {
  // Una edición se confirma de una sola vez; ni la sede ni las recompensas
  // pueden escribir estados intermedios durante su registro.
  sincronizarDesbloqueoPlantillaC2147(carrera);
  if (registroCarreraEnCurso) return;
  try { RTGGuardado.escribir(carrera); }
  catch (error) { avisarErrorGuardado(error); throw error; }
}

function obtenerExperienciaNecesaria(nivel) {
  return (
    EXPERIENCIA_POR_NIVEL[nivel] ||
    2000
  );
}


function actualizarUltimosLogrosCarrera() {
  // C2.1.47: los logros se celebran al conseguirlos y se consultan en su catálogo.
  ultimosLogrosCarrera.classList.add("oculto");
  listaUltimosLogrosCarrera.innerHTML = "";
}

function actualizarHubCarrera() {
  RTGPeriodico.actualizar();
  if (!estadoCarrera) {
    return;
  }

  RTGRetrocesoCarrera.actualizar();

  nombreDelegacionCarrera.textContent =
  estadoCarrera.nombreDelegacion ||
  "Delegación sin nombre";

const puedeNombrarDelegacion =
  estadoCarrera
    .personalizacionDelegacionDesbloqueada;

botonEditarNombreDelegacion.classList.toggle(
  "oculto",
  !puedeNombrarDelegacion
);

if (!puedeNombrarDelegacion) {
  textoNombreDelegacionCarrera.textContent =
    "El nombre se desbloqueará en el nivel 2.";
} else if (estadoCarrera.nombreDelegacion) {
  textoNombreDelegacionCarrera.textContent =
    "Tu identidad olímpica.";
} else {
  textoNombreDelegacionCarrera.textContent =
    "Ya puedes poner nombre a tu delegación.";
}

  nivelCarrera.textContent =
    estadoCarrera.nivel;

  const experienciaNecesaria =
  obtenerExperienciaNecesaria(
    estadoCarrera.nivel
  );

experienciaCarrera.textContent =
  estadoCarrera.nivel >= RTGProgresionCarrera.CONFIG.nivelMaximo
    ? `Nivel ${estadoCarrera.nivel} · máximo en esta prueba`
    : `${estadoCarrera.experiencia} / ` +
      `${experienciaNecesaria} EXP`;

  const maximoExperimental = RTGProgresionCarrera.CONFIG.nivelMaximo;
  const nivelActual = estadoCarrera.nivel;
  const nivelMaximo = nivelActual >= maximoExperimental;
  const barraExp = progresoExperienciaCarrera;
  barraExp.max = nivelMaximo ? 1 : experienciaNecesaria;
  barraExp.value = nivelMaximo ? 1 : Math.max(0, Math.min(estadoCarrera.experiencia, experienciaNecesaria));
  const recompensasSiguientes = {
    2: "Identidad de la delegación y logros",
    3: "Nuevo país",
    4: "Elegir un nuevo deporte",
    5: "Elegir un nuevo país",
    6: "Reroll",
    7: "Primer objetivo de Carrera",
    8: "Ampliación del programa olímpico",
    9: "Nuevas naciones",
    10: "Entrenamiento",
    11: "Ampliación estratégica del programa olímpico"
  };
  document.getElementById("expRestanteC2123").textContent = nivelMaximo
    ? "Progresión disponible completada"
    : `${Math.max(0, experienciaNecesaria - estadoCarrera.experiencia)} EXP para el nivel ${nivelActual + 1}`;
  document.getElementById("siguienteRecompensaC2123").textContent = nivelMaximo
    ? "Has alcanzado el último nivel disponible en esta versión."
    : `Siguiente recompensa · Nivel ${nivelActual + 1}: ${recompensasSiguientes[nivelActual + 1]}`;
  if (nivelMaximo) experienciaCarrera.textContent = "Nivel máximo";
  RTGObjetivosCarrera.actualizarHub();
  RTGLegadoAnfitrion.actualizarHub();
  RTGDesarrolloCarrera.actualizarHub();
  RTGRegresoEmblema.actualizarHub();
  RTGEntrenamiento.actualizar();
  RTGDesarrolloCarrera.actualizarActualidad();

  juegosDisputadosCarrera.textContent =
    estadoCarrera.juegosDisputados;


  const sedeConfirmada = obtenerSedeSiguienteCarrera();
  const ofertaSede = estadoCarrera.candidaturasSede;
  const sedeSiguiente = sedeConfirmada ?? ofertaSede?.opciones[ofertaSede.seleccion];
  actualizarEleccionSedeCarrera();
  const sedeActualCarrera = document.querySelector("#sedeActualCarrera");
  const detalleSedeActualCarrera = document.querySelector("#detalleSedeActualCarrera");

  if (sedeActualCarrera) {
    sedeActualCarrera.textContent = sedeSiguiente ? formatearSedeCarrera(sedeSiguiente) : estadoCarrera.candidaturasSede ? `JJOO ${estadoCarrera.candidaturasSede.anio} · por elegir` : formatearSedeCarrera(sedeSiguiente);
  }

  if (detalleSedeActualCarrera) {
    detalleSedeActualCarrera.textContent = sedeSiguiente
      ? `${sedeSiguiente.pais} · ${sedeSiguiente.continente}`
      : estadoCarrera.candidaturasSede ? "Sede por determinar" : "Cronología no disponible";
  }

  document.querySelector("#botonIrSanLuis1904").disabled = estadoCarrera.juegosDisputados >= 3;
  document.querySelector("#botonSubirNivelCarrera").disabled = estadoCarrera.nivel >= RTGProgresionCarrera.CONFIG.nivelMaximo || (RTGSanLuis.draftEnCurso()||RTGLegadoAnfitrion.enCurso());
  cantidadPaisesCarrera.textContent =
    estadoCarrera.paisesDesbloqueados.length;

  cantidadDeportesCarrera.textContent =
    estadoCarrera.deportesDesbloqueados.length;

  cantidadPaisesMenuCarrera.textContent =
    `${estadoCarrera.paisesDesbloqueados.length} desbloqueados`;
  document.querySelector("#botonPlantillaC201").classList.toggle("oculto", estadoCarrera.fasePlantillaC214 !== "activa" || (RTGSanLuis.draftEnCurso()||RTGLegadoAnfitrion.enCurso()));
  document.querySelector("#estadoPlantillaC201").textContent = `${obtenerPlantillaCarrera().length} / ${CAPACIDAD_C201} activos`;

  cantidadDeportesMenuCarrera.textContent =
    `${estadoCarrera.deportesDesbloqueados.length} desbloqueados`;

  const logrosDisponibles =
    obtenerLogrosDisponiblesCarrera().length;

  const logrosConseguidos =
    obtenerLogrosDisponiblesCarrera().filter(
      (logro) =>
        estadoCarrera.logrosConseguidos.includes(
          logro.id
        )
    ).length;

  botonAbrirLogros.disabled =
    !estadoCarrera.logrosDesbloqueados;

  if (estadoCarrera.logrosDesbloqueados) {
    estadoMenuLogros.textContent =
      `${logrosConseguidos} de ` +
      `${logrosDisponibles} conseguidos`;
  } else {
    estadoMenuLogros.textContent =
      "Se desbloquean en el nivel 2";
  }

  actualizarUltimosLogrosCarrera();

  const totalMedallasHistoricas =
    estadoCarrera.medalleroTotal.oros +
    estadoCarrera.medalleroTotal.platas +
    estadoCarrera.medalleroTotal.bronces;

  estadoMenuEstadisticas.textContent =
    estadoCarrera.juegosDisputados > 0
      ? `${estadoCarrera.juegosDisputados} JJOO · ` +
        `${totalMedallasHistoricas} medallas`
      : "Aún no hay JJOO disputados";


}


function agregarRecompensaPendiente(
  codigoRecompensa
) {
  if (
    !estadoCarrera.recompensasPendientes.includes(
      codigoRecompensa
    )
  ) {
    estadoCarrera.recompensasPendientes.push(
      codigoRecompensa
    );
  }
}

function completarRecompensaPendiente(
  codigoRecompensa
) {
  estadoCarrera.recompensasPendientes =
    estadoCarrera.recompensasPendientes.filter(
      (recompensa) =>
        recompensa !== codigoRecompensa
    );

  guardarCarrera(estadoCarrera);
}

function mostrarSiguienteRecompensaPendiente() {
  if (RTGCelebracionesCarrera.mostrar()) return;
  if (estadoCarrera && !pantallaCarrera.classList.contains("oculto") && RTGPorFinGlobales.mostrarFinalPendiente()) return;
  if (estadoCarrera && !pantallaCarrera.classList.contains("oculto") && RTGLegadoAnfitrion.mostrarFinalPendiente()) return;
  if (desbloqueoPlantillaPendienteC214()) { abrirDesbloqueoPlantillaC214(); return; }
  if (
    !estadoCarrera ||
    estadoCarrera.recompensasPendientes.length === 0
  ) {
    if(estadoCarrera && !pantallaCarrera.classList.contains("oculto") && !RTGAnfitrion.hub()) RTGEntrenamiento.mostrarPendiente();
    return;
  }

  const siguienteRecompensa =
    estadoCarrera.recompensasPendientes[0];

  if (
    siguienteRecompensa ===
    "nombre_delegacion"
  ) {
    abrirModalNombreDelegacion();
    return;
  }

  if(siguienteRecompensa===RTGObjetivosCarrera.PREMIO){RTGObjetivosCarrera.mostrarPremio();return;}
  RTGProgresionCarrera.mostrar();
}

function abrirModalNombreDelegacion() {
  if (
    !estadoCarrera ||
    !estadoCarrera
      .personalizacionDelegacionDesbloqueada
  ) {
    return;
  }

  inputNombreDelegacion.value =
    estadoCarrera.nombreDelegacion || "";

  mensajeNombreDelegacion.textContent = "";

  modalNombreDelegacion.classList.remove(
    "oculto"
  );

  setTimeout(() => {
    inputNombreDelegacion.focus();
    inputNombreDelegacion.select();
  }, 50);
}

function cerrarModalNombreDelegacion() {
  modalNombreDelegacion.classList.add(
    "oculto"
  );

  mensajeNombreDelegacion.textContent = "";
}

function guardarNombreDelegacion() {
  const nombreLimpio =
    inputNombreDelegacion.value
      .trim()
      .replace(/\s+/g, " ");

  if (nombreLimpio.length < 3) {
    mensajeNombreDelegacion.textContent =
      "El nombre debe tener al menos 3 caracteres.";

    return;
  }

  try { RTGProgresionCarrera.cerrarNombre(nombreLimpio); }
  catch (_) { return; }

  actualizarHubCarrera();
  cerrarModalNombreDelegacion();

  setTimeout(
    mostrarSiguienteRecompensaPendiente,
    250
  );
}

function posponerNombreDelegacion() {
  try { RTGProgresionCarrera.cerrarNombre(""); } catch (_) { return; }
  cerrarModalNombreDelegacion();
  mostrarSiguienteRecompensaPendiente();
}


function obtenerPaisPorCodigo(codigoPais) {
  return PAISES.find(
    (pais) =>
      pais.codigo === codigoPais &&
      estaActivo(pais)
  );
}

function abrirModalElegirPotencia() {
  const estadosUnidos =
    obtenerPaisPorCodigo("USA");

  const china =
    obtenerPaisPorCodigo("CHN");

  if (!estadosUnidos || !china) {
    console.error(
      "No se encontraron Estados Unidos o China.",
      {
        estadosUnidos,
        china
      }
    );

    return;
  }

  cargarBandera(
    banderaEstadosUnidosPotencia,
    banderaAlternativaEstadosUnidos,
    estadosUnidos
  );

  cargarBandera(
    banderaChinaPotencia,
    banderaAlternativaChina,
    china
  );

  modalElegirPotencia.classList.remove(
    "oculto"
  );
}

function cerrarModalElegirPotencia() {
  modalElegirPotencia.classList.add(
    "oculto"
  );
}

function elegirPotenciaCarrera(codigoPais) {
  if (
    codigoPais !== "USA" &&
    codigoPais !== "CHN"
  ) {
    return;
  }

  if (
    !estadoCarrera.paisesDesbloqueados.includes(
      codigoPais
    )
  ) {
    estadoCarrera.paisesDesbloqueados.push(
      codigoPais
    );
  }

  estadoCarrera.potenciaElegida =
    codigoPais;

  /*
    Desde el nivel 3, los récords batidos
    empiezan a conceder experiencia.
  */
  estadoCarrera
    .recordsConExperienciaDesbloqueados =
      true;

  completarRecompensaPendiente(
    "elegir_potencia"
  );

  actualizarHubCarrera();
  cerrarModalElegirPotencia();

  setTimeout(
    mostrarSiguienteRecompensaPendiente,
    250
  );
}

function abrirModalRecompensaNivel4() {
  const canada = obtenerPaisPorCodigo("CAN");

  if (
    canada &&
    banderaCanadaNivel4 &&
    banderaAlternativaCanadaNivel4
  ) {
    cargarBandera(
      banderaCanadaNivel4,
      banderaAlternativaCanadaNivel4,
      canada
    );
  }

  modalRecompensaNivel4.classList.remove(
    "oculto"
  );
}

function cerrarModalRecompensaNivel4() {
  modalRecompensaNivel4.classList.add(
    "oculto"
  );
}

function completarRecompensaNivel4() {
  if (
    !estadoCarrera.deportesDesbloqueados.includes(
      "remo"
    )
  ) {
    estadoCarrera.deportesDesbloqueados.push(
      "remo"
    );
  }

  /*
    Los logros empiezan a contar desde este
    momento. No se revisan ediciones anteriores.
  */
  estadoCarrera.logrosDesbloqueados =
    true;

  if (
    !estadoCarrera.paisesDesbloqueados.includes(
      "CAN"
    )
  ) {
    estadoCarrera.paisesDesbloqueados.push(
      "CAN"
    );
  }

  completarRecompensaPendiente(
    "nivel_4_tiro_logros"
  );

  actualizarHubCarrera();
  cerrarModalRecompensaNivel4();

  setTimeout(
    mostrarSiguienteRecompensaPendiente,
    250
  );
}


function abrirModalElegirDeporteColectivo() {
  modalElegirDeporteColectivo.classList.remove(
    "oculto"
  );
}

function cerrarModalElegirDeporteColectivo() {
  modalElegirDeporteColectivo.classList.add(
    "oculto"
  );
}

function elegirDeporteColectivoCarrera(
  codigoDeporte
) {
  const codigosPermitidos = [
    "futbol",
    "voleibol",
    "waterpolo"
  ];

  if (!codigosPermitidos.includes(codigoDeporte)) {
    return;
  }

  if (
    !estadoCarrera.deportesDesbloqueados.includes(
      codigoDeporte
    )
  ) {
    estadoCarrera.deportesDesbloqueados.push(
      codigoDeporte
    );
  }

  estadoCarrera.deporteColectivoElegido =
    codigoDeporte;

  /*
    Desde el nivel 5 se puede sustituir una vez
    por edición el país que acaba de aparecer.
  */
  estadoCarrera.rerollDesbloqueado =
    true;

  completarRecompensaPendiente(
    "elegir_deporte_colectivo"
  );

  actualizarHubCarrera();
  cerrarModalElegirDeporteColectivo();

  setTimeout(
    mostrarSiguienteRecompensaPendiente,
    250
  );
}








let temporizadoresTutorialInicial = [];

function limpiarTemporizadoresTutorialInicial() {
  temporizadoresTutorialInicial.forEach(clearTimeout);
  temporizadoresTutorialInicial = [];
}

function mostrarPasoTutorialInicial(pasoVisible) {
  [
    pasoTutorialBienvenida,
    pasoTutorialPaises,
    pasoTutorialDeportes
  ].forEach((paso) => {
    paso.classList.toggle("oculto", paso !== pasoVisible);
  });
}

function crearCartaPaisTutorial(pais) {
  const carta = document.createElement("article");
  carta.className = "carta-tutorial flip-pendiente";
  carta.innerHTML = `
    <div class="interior-carta-tutorial">
      <div class="cara-carta-tutorial reverso"><span>?</span></div>
      <div class="cara-carta-tutorial frente">
        <img src="${rutaBandera(pais.nombre)}" alt="Bandera de ${pais.nombre}"
             onerror="this.style.display='none'">
        <strong>${pais.nombre}</strong>
      </div>
    </div>`;
  return carta;
}

function obtenerEmojiDeporteTutorial(
  codigoDeporte
) {
  if (codigoDeporte === "saltos") return `<img src="assets/icono-saltos.png" width="1" height="1" style="width:1em;height:1em;object-fit:contain;vertical-align:-0.12em" alt="" aria-hidden="true">`;
  const emojis = {
    hockey: "🏑",
    atletismo: "🏃",
    natacion: "🏊",
    gimnasia: "🤸",
    remo: "🚣",
    boxeo: "🥊",
    piraguismo: "🛶",
    ciclismo: "🚴",
    judo: "🥋",
    tiro: "🎯",
    futbol: "⚽",
    baloncesto: "🏀",
    waterpolo: "🤽",
    balonmano: "🤾",
    voleibol: "🏐",
    tenis: "🎾",
    escalada: "🧗",
    tenismesa: "🏓",
    badminton: "🏸",
    rugby: "🏉",
    esgrima: "🤺",
    tiroarco: "🏹"
  };

  return emojis[codigoDeporte] || "🏅";
}

function crearCartaDeporteTutorial(deporte) {
  const carta = document.createElement("article");
  carta.className = "carta-tutorial carta-deporte-tutorial flip-pendiente";
  carta.innerHTML = `
    <div class="interior-carta-tutorial">
      <div class="cara-carta-tutorial reverso"><span>?</span></div>
      <div class="cara-carta-tutorial frente">
        <span class="icono-deporte-tutorial">${obtenerEmojiDeporteTutorial(deporte.codigo)}</span>
        <strong>${deporte.nombre}</strong>
      </div>
    </div>`;
  return carta;
}

function voltearCartasTutorial(contenedor) {
  limpiarTemporizadoresTutorialInicial();
  [...contenedor.querySelectorAll(".carta-tutorial")].forEach((carta, indice) => {
    temporizadoresTutorialInicial.push(setTimeout(() => {
      carta.classList.remove("flip-pendiente");
      carta.classList.add("flip-completado");
    }, indice * 170));
  });
}

function mostrarPaisesTutorialInicial() {
  mostrarPasoTutorialInicial(pasoTutorialPaises);
  listaPaisesTutorial.innerHTML = "";

  estadoCarrera.paisesDesbloqueados
    .map((codigo) => PAISES.find((pais) => pais.codigo === codigo))
    .filter(Boolean)
    .forEach((pais) => {
      listaPaisesTutorial.appendChild(
        crearCartaPaisTutorial(pais)
      );
    });

  requestAnimationFrame(() => {
    voltearCartasTutorial(listaPaisesTutorial);
  });
}

function mostrarDeportesTutorialInicial() {
  mostrarPasoTutorialInicial(pasoTutorialDeportes);
  listaDeportesTutorial.innerHTML = "";

  estadoCarrera.deportesDesbloqueados
    .map((codigo) => DEPORTES.find((deporte) => deporte.codigo === codigo))
    .filter(Boolean)
    .forEach((deporte) => {
      listaDeportesTutorial.appendChild(
        crearCartaDeporteTutorial(deporte)
      );
    });

  requestAnimationFrame(() => {
    voltearCartasTutorial(listaDeportesTutorial);
  });
}

function abrirTutorialInicialCarrera() {
  limpiarTemporizadoresTutorialInicial();
  mostrarPasoTutorialInicial(pasoTutorialBienvenida);
  mostrarPantalla(pantallaTutorialInicial);
}

function completarTutorialInicialCarrera() {
  limpiarTemporizadoresTutorialInicial();
  estadoCarrera.tutorialInicialVisto = true;
  guardarCarrera(estadoCarrera);
  iniciarPartidaCarrera();
}

let seccionEstadisticasActual =
  "resumen";

let codigoPaisEstadisticasSeleccionado =
  "";

let codigoDeporteEstadisticasSeleccionado =
  "";

let medalleroDeporteAmpliado = false;

function reiniciarMedalleroDeporte() {
  medalleroDeporteAmpliado = false;
  ordenEstadisticas.medalleroDeporte = { clave: "total", direccion: "desc" };
}

const ordenEstadisticas = {
  medalleroDeporte: { clave: "total", direccion: "desc" },
  paises: { clave: "total", direccion: "desc" },
  deportes: { clave: "total", direccion: "desc" },
  sorpresasActuacionesPositivas: { clave: "fortunaIndice", direccion: "desc" },
  sorpresasActuacionesNegativas: { clave: "fortunaIndice", direccion: "asc" },
  sorpresasEdicionesPositivas: { clave: "fortunaMedia", direccion: "desc" },
  sorpresasEdicionesNegativas: { clave: "fortunaMedia", direccion: "asc" }
};

function abrirPantallaEstadisticas(seccionInicial = "resumen") {
  const seccionesValidas = [
    "resumen",
    "paises",
    "deportes",
    "records",
    "sorpresas",
    "historial"
  ];

  seccionEstadisticasActual = seccionesValidas.includes(seccionInicial)
    ? seccionInicial
    : "resumen";

  codigoPaisEstadisticasSeleccionado = "";
  codigoDeporteEstadisticasSeleccionado = "";
  if(seccionEstadisticasActual === "records")seccionRecordsC2163="delegacion";
  reiniciarMedalleroDeporte();

  filtrosEstadisticas
    .querySelectorAll(
      "[data-seccion-estadisticas]"
    )
    .forEach((boton) => {
      boton.classList.toggle(
        "activo",
        boton.dataset.seccionEstadisticas ===
          seccionEstadisticasActual
      );
    });

  renderizarEstadisticas();
  mostrarPantalla(
    pantallaEstadisticas
  );
}

function formatearNumeroEstadistica(
  numero,
  decimales = 1
) {
  return new Intl.NumberFormat(
    "es-ES",
    {
      maximumFractionDigits:
        decimales
    }
  ).format(numero || 0);
}

function obtenerTotalMedallasProgreso(
  progreso
) {
  return (
    (progreso.oros || 0) +
    (progreso.platas || 0) +
    (progreso.bronces || 0)
  );
}

function crearTarjetaDato(
  etiqueta,
  valor,
  detalle = ""
) {
  return `
    <article class="tarjeta-dato-estadistica">
      <span>${etiqueta}</span>
      <strong>${valor}</strong>
      ${
        detalle
          ? `<small>${detalle}</small>`
          : ""
      }
    </article>
  `;
}

function renderizarResumenEstadisticas() {
  const medallero =
    estadoCarrera.medalleroTotal;

  const total =
    medallero.oros +
    medallero.platas +
    medallero.bronces;

  const juegos =
    estadoCarrera.juegosDisputados;

  const promedio =
    juegos > 0
      ? total / juegos
      : 0;

  const paisesUtilizados =
    Object.values(
      estadoCarrera.progresoPaises
    ).filter(
      (progreso) =>
        progreso.participaciones > 0
    ).length;

  const deportesUtilizados =
    Object.values(
      estadoCarrera.progresoDeportes
    ).filter(
      (progreso) =>
        progreso.apariciones > 0
    ).length;

  contenidoEstadisticas.innerHTML = `
    <section class="rejilla-datos-estadisticas">
      ${crearTarjetaDato(
        "JJOO disputados",
        juegos
      )}

      ${crearTarjetaDato(
        "Medallas totales",
        total,
        `${medallero.oros} oros · ` +
        `${medallero.platas} platas · ` +
        `${medallero.bronces} bronces`
      )}

      ${crearTarjetaDato(
        "Promedio por JJOO",
        formatearNumeroEstadistica(
          promedio,
          2
        )
      )}

      ${crearTarjetaDato(
        "Mejor edición",
        estadoCarrera.mejorEdicion
          .medallas,
        `${estadoCarrera.mejorEdicion.oros} ` +
        `oros como mejor marca`
      )}

      ${crearTarjetaDato(
        "Países utilizados",
        paisesUtilizados,
        `${estadoCarrera.paisesDesbloqueados.length} ` +
        `desbloqueados`
      )}

      ${crearTarjetaDato(
        "Deportes utilizados",
        deportesUtilizados,
        `${estadoCarrera.deportesDesbloqueados.length} ` +
        `desbloqueados`
      )}

      ${crearTarjetaDato(
        "Logros",
        estadoCarrera
          .logrosConseguidos
          .filter(
            (id) =>
              Boolean(
                obtenerLogroPorId(id)
              )
          ).length,
        `${LOGROS_ACTIVOS.length} disponibles`
      )}

      ${crearTarjetaDato(
        "Nivel de Carrera",
        estadoCarrera.nivel,
        `${estadoCarrera.experiencia} EXP actual`
      )}
    </section>

    <section class="bloque-destacado-estadisticas">
      <div>
        <p class="marca">
          IDENTIDAD DE LA DELEGACIÓN
        </p>
        <h2>
          ${
            escaparTextoHistoria(estadoCarrera.nombreDelegacion ||
            "Delegación sin nombre")
          }
        </h2>
        <p>
          Una historia construida durante
          ${juegos} ediciones olímpicas.
        </p>
      </div>

      <div class="medallero-estadisticas">
        <span>🥇 ${medallero.oros}</span>
        <span>🥈 ${medallero.platas}</span>
        <span>🥉 ${medallero.bronces}</span>
      </div>
    </section>
  `;
}

function obtenerResumenDeportesPais(
  progresoPais
) {
  const entradas = Object.entries(
    progresoPais.porDeporte || {}
  );

  if (entradas.length === 0) {
    return {
      deporteMasUsado: null,
      filas: []
    };
  }

  const filas = entradas
    .map(([codigo, progreso]) => {
      const deporte =
        DEPORTES.find(
          (item) =>
            item.codigo === codigo
        );

      return {
        codigo: codigo,
        nombre:
          deporte?.nombre || codigo,
        participaciones:
          progreso.participaciones || 0,
        oros: progreso.oros || 0,
        platas: progreso.platas || 0,
        bronces: progreso.bronces || 0,
        colores: {
          azul:
            progreso.colores?.azul || 0,
          verde:
            progreso.colores?.verde || 0,
          amarillo:
            progreso.colores?.amarillo || 0,
          naranja:
            progreso.colores?.naranja || 0,
          rojo:
            progreso.colores?.rojo || 0
        }
      };
    })
    .sort(
      (a, b) =>
        b.participaciones -
          a.participaciones ||
        (
          b.oros +
          b.platas +
          b.bronces
        ) -
        (
          a.oros +
          a.platas +
          a.bronces
        )
    );

  return {
    deporteMasUsado:
      filas[0] || null,
    filas: filas
  };
}

function crearLeyendaColoresPais(
  colores
) {
  return `
    <div
      class="leyenda-colores-pais"
      aria-label="Veces según el color de la asignación"
    >
      <span
        class="color-pais azul"
        title="Azul"
        aria-label="Azul: ${colores.azul || 0}"
      >
        <i></i>
        ${colores.azul || 0}
      </span>

      <span
        class="color-pais verde"
        title="Verde"
        aria-label="Verde: ${colores.verde || 0}"
      >
        <i></i>
        ${colores.verde || 0}
      </span>

      <span
        class="color-pais amarillo"
        title="Amarillo"
        aria-label="Amarillo: ${colores.amarillo || 0}"
      >
        <i></i>
        ${colores.amarillo || 0}
      </span>

      <span class="color-pais naranja" title="Naranja" aria-label="Naranja: ${colores.naranja || 0}">
        <i></i> ${colores.naranja || 0}
      </span>

      <span
        class="color-pais rojo"
        title="Rojo"
        aria-label="Rojo: ${colores.rojo || 0}"
      >
        <i></i>
        ${colores.rojo || 0}
      </span>
    </div>
  `;
}

function renderizarDetallePaisEstadisticas(
  fila
) {
  if (!fila) {
    return "";
  }

  const resumenDeportes =
    obtenerResumenDeportesPais(fila);

  const deportesDesbloqueados =
    estadoCarrera.deportesDesbloqueados
      .map((codigo) =>
        DEPORTES.find(
          (deporte) =>
            deporte.codigo === codigo
        )
      )
      .filter(Boolean)
      .sort(
        (a, b) =>
          a.nombre.localeCompare(
            b.nombre,
            "es"
          )
      );

  const datosDisponibles =
    resumenDeportes.filas.length > 0;

  return `
    <section class="detalle-pais-estadisticas">
      <header class="cabecera-detalle-pais">
        <div>
          <p class="marca">
            ESTADÍSTICAS DETALLADAS
          </p>

          <h2>${fila.nombre}</h2>

          <p>
            ${fila.participaciones}
            participaciones ·
            ${fila.total} medallas ·
            media de
            ${formatearNumeroEstadistica(
              fila.participaciones > 0
                ? fila.total / fila.participaciones
                : 0,
              2
            )}
          </p>
        </div>

        <div class="medallero-detalle-pais">
          <span>🥇 ${fila.oros}</span>
          <span>🥈 ${fila.platas}</span>
          <span>🥉 ${fila.bronces}</span>
        </div>
      </header>

      <div class="resumen-detalle-pais">
        <article>
          <span>Deporte más utilizado</span>
          <strong>
            ${
              resumenDeportes.deporteMasUsado
                ? resumenDeportes
                    .deporteMasUsado.nombre
                : "Sin datos detallados"
            }
          </strong>

          <small>
            ${
              resumenDeportes.deporteMasUsado
                ? `${resumenDeportes
                    .deporteMasUsado
                    .participaciones} apariciones`
                : "El desglose se registra desde esta versión"
            }
          </small>
        </article>

        <article>
          <span>Colores históricos</span>

          ${crearLeyendaColoresPais(
            fila.colores || {}
          )}
        </article>
      </div>

      ${crearHistoriasFortunaPais(
        fila.codigo
      )}

      ${
        datosDisponibles
          ? `
            <div class="lista-deportes-detalle-pais">
              ${deportesDesbloqueados.map(
                (deporte) => {
                  const progreso =
                    fila.porDeporte?.[
                      deporte.codigo
                    ] || {
                      participaciones: 0,
                      oros: 0,
                      platas: 0,
                      bronces: 0,
                      colores: {}
                    };

                  const total =
                    progreso.oros +
                    progreso.platas +
                    progreso.bronces;

                  const promedio =
                    progreso.participaciones > 0
                      ? total /
                        progreso.participaciones
                      : 0;

                  const records=RTGDesarrolloCarrera.records(estadoCarrera,fila.codigo,deporte.codigo);
                  return `
                    <article data-record-deporte-c2141="${deporte.codigo}"
                      class="tarjeta-deporte-detalle-pais ${
                        progreso.participaciones > 0
                          ? ""
                          : "sin-apariciones"
                      }"
                    >
                      <header>
                        <div>
                          <strong>
                            ${deporte.nombre}
                          </strong>

                          <span>
                            ${progreso.participaciones}
                            apariciones
                          </span>
                        </div>

                        <strong class="total-deporte-pais">
                          ${total}
                        </strong>
                      </header>

                      <div class="medallas-deporte-pais">
                        <span>🥇 ${progreso.oros}</span>
                        <span>🥈 ${progreso.platas}</span>
                        <span>🥉 ${progreso.bronces}</span>
                        <span>
                          Media
                          ${formatearNumeroEstadistica(
                            promedio,
                            2
                          )}
                        </span>
                      </div>

                      ${records.oros?`<p class="record-combinacion-c2141">Récord de oros: ${records.oros.oros} · ${escaparDatoMedallero(records.oros.ciudad||'JJOO')} ${records.oros.anio||''}<br>Récord de medallas: ${records.medallas.oros+records.medallas.platas+records.medallas.bronces} · ${escaparDatoMedallero(records.medallas.ciudad||'JJOO')} ${records.medallas.anio||''}</p>`:''}
                      ${crearLeyendaColoresPais(
                        progreso.colores || {}
                      )}
                    </article>
                  `;
                }
              ).join("")}
            </div>
          `
          : `
            <div class="aviso-detalle-pais">
              <strong>
                El historial general se conserva
              </strong>

              <p>
                Las medallas y participaciones anteriores
                siguen apareciendo, pero las estadísticas
                por deporte y por color comienzan a
                guardarse a partir de esta versión.
              </p>
            </div>
          `
      }
    </section>
  `;
}


function obtenerHistoriasFortunaPais(
  codigoPais
) {
  const actuaciones =
    estadoCarrera.historialEdiciones
      .flatMap((edicion) =>
        (edicion.resultados || [])
          .filter(
            (resultado) =>
              resultado.paisCodigo ===
                codigoPais &&
              Number.isFinite(
                resultado.fortunaIndice
              )
          )
          .map((resultado) => ({
            ...resultado,
            edicion: edicion.edicion
          }))
      );

  if (actuaciones.length === 0) {
    return {
      mejor: null,
      peor: null
    };
  }

  return {
    mejor: [...actuaciones].sort(
      (a, b) =>
        b.fortunaIndice -
        a.fortunaIndice
    )[0],

    peor: [...actuaciones].sort(
      (a, b) =>
        a.fortunaIndice -
        b.fortunaIndice
    )[0]
  };
}

function crearTarjetaHistoriaFortuna(
  titulo,
  resultado,
  tipo
) {
  if (!resultado) {
    return `
      <article class="tarjeta-historia-fortuna vacia">
        <span>${titulo}</span>
        <strong>Sin datos todavía</strong>
        <small>
          El seguimiento comienza con esta versión.
        </small>
      </article>
    `;
  }

  const indice =
    resultado.fortunaIndice >= 0
      ? `+${resultado.fortunaIndice.toFixed(2)}`
      : resultado.fortunaIndice.toFixed(2);

  return `
    <article class="tarjeta-historia-fortuna ${tipo}">
      <span>${titulo}</span>
      <strong>
        ${resultado.deporteNombre}
        · ${obtenerEtiquetaEdicionCarrera(resultado.edicion)}
      </strong>
      <p>
        🥇 ${resultado.oros}
        · 🥈 ${resultado.platas}
        · 🥉 ${resultado.bronces}
      </p>
      <small>
        ${indice}
        · ${resultado.fortunaTexto || "Resultado registrado"}
      </small>
    </article>
  `;
}

function crearHistoriasFortunaPais(
  codigoPais
) {
  const historias =
    obtenerHistoriasFortunaPais(
      codigoPais
    );

  return `
    <section class="historias-fortuna-pais">
      <h3>Historias destacadas</h3>
      <div>
        ${crearTarjetaHistoriaFortuna(
          "MEJOR SORPRESA",
          historias.mejor,
          "positiva"
        )}
        ${crearTarjetaHistoriaFortuna(
          "MAYOR DECEPCIÓN",
          historias.peor,
          "negativa"
        )}
      </div>
    </section>
  `;
}


function compararValoresEstadisticas(valorA, valorB, direccion) {
  const a = Number.isFinite(Number(valorA)) ? Number(valorA) : 0;
  const b = Number.isFinite(Number(valorB)) ? Number(valorB) : 0;
  return direccion === "asc" ? a - b : b - a;
}

function ordenarFilasEstadisticas(filas, configuracion, desempate = () => 0) {
  return [...filas].sort((a, b) =>
    compararValoresEstadisticas(
      a[configuracion.clave],
      b[configuracion.clave],
      configuracion.direccion
    ) || desempate(a, b)
  );
}


const PAISES_OBTENIBLES_BETA = new Set([
  ...POTENCIAS_INICIALES_C201, ...PAISES_COMUNES_C201,
  "USA", "CHN", "CAN",
  "JPN", "GBR", "RSA", "ROU",
  "KEN", "BUL", "NZL"
]);

const DEPORTES_OBTENIBLES_BETA = new Set([
  ...ESTADO_INICIAL_CARRERA.deportesDesbloqueados,
  "remo", "futbol", "voleibol", "waterpolo",
  "piraguismo", "escalada"
]);

function crearTarjetaCatalogoPais(pais) {
  const desbloqueado = estadoCarrera.paisesDesbloqueados.includes(pais.codigo);
  const obtenible = estaActivo(pais);
  const progreso = estadoCarrera.progresoPaises[pais.codigo] || {};
  const total = obtenerTotalMedallasProgreso(progreso);
  return `<button type="button" class="tarjeta-catalogo-estadisticas pais ${desbloqueado ? "desbloqueada" : "bloqueada"} ${!obtenible ? "fuera-beta" : ""}" ${desbloqueado ? `data-codigo-pais-catalogo="${pais.codigo}"` : "disabled"} aria-label="${desbloqueado ? `Ver estadísticas de ${pais.nombre}` : `${pais.nombre}, bloqueado`}">
    <span class="bandera-catalogo"><img src="${rutaBandera(pais.nombre)}" alt="" onerror="this.style.display='none'; this.nextElementSibling.style.display='grid'"><span>${pais.codigo}</span></span>
    <strong>${pais.nombre}</strong>
    ${desbloqueado && RTGRegresoEmblema.indicador(pais.codigo) ? `<span class="objetivo-emblema-c2155">★ Objetivo activo</span><small>${RTGRegresoEmblema.indicador(pais.codigo).detalle}</small>` : ""}
    ${desbloqueado ? `<small>${RTGSanLuis.etiqueta(pais.codigo) || (obtenerPlantillaCarrera().includes(pais.codigo) ? "En plantilla" : "En reserva")} · ${progreso.participaciones || 0} participaciones · ${total} medallas</small>` : `<small>${!obtenible ? "No disponible en esta fase beta" : "País aún no desbloqueado"}</small>`}
  </button>`;
}

function crearTarjetaCatalogoDeporte(deporte) {
  const desbloqueado = estadoCarrera.deportesDesbloqueados.includes(deporte.codigo);
  const obtenible = desbloqueado || estaActivo(deporte);
  const progreso = estadoCarrera.progresoDeportes[deporte.codigo] || {};
  const total = obtenerTotalMedallasProgreso(progreso);
  return `<button type="button" class="tarjeta-catalogo-estadisticas deporte ${desbloqueado ? "desbloqueada" : "bloqueada"} ${!obtenible ? "fuera-beta" : ""}" ${desbloqueado ? `data-codigo-deporte-catalogo="${deporte.codigo}"` : "disabled"} aria-label="${desbloqueado ? `Ver estadísticas de ${deporte.nombre}` : `${deporte.nombre}, bloqueado`}">
    <span class="icono-deporte-catalogo">${obtenerEmojiDeporteTutorial(deporte.codigo)}</span>
    <strong>${deporte.nombre}</strong>
    ${desbloqueado ? `<small>${progreso.apariciones || 0} apariciones · ${total} medallas</small>` : `<small>${!obtenible ? "No disponible en esta fase beta" : "Deporte aún no desbloqueado"}</small>`}
  </button>`;
}

function crearCatalogoPaisesEstadisticas() {
  const paises = PAISES.filter(estaActivo).sort((a,b)=>a.nombre.localeCompare(b.nombre,"es"));
  return `<section class="cabecera-catalogo-estadisticas"><p class="marca">CATÁLOGO DE CARRERA</p><h2>Países</h2><p>${estadoCarrera.paisesDesbloqueados.length} de ${paises.length} desbloqueados. ${estadoCarrera.fasePlantillaC214 === "activa" ? "Elige diez países de tu colección para la próxima edición. Los demás quedan en reserva." : "La gestión de plantilla se desbloquea cuando tu colección supera los diez países."}</p></section><div class="rejilla-catalogo-estadisticas">${paises.map(crearTarjetaCatalogoPais).join("")}</div>`;
}

function crearCatalogoDeportesEstadisticas() {
  const deportes = [...DEPORTES].sort((a,b)=>a.nombre.localeCompare(b.nombre,"es"));
  const desbloqueadosVisibles = deportes.filter((deporte) =>
    estadoCarrera.deportesDesbloqueados.includes(deporte.codigo)
  ).length;
  return `<section class="cabecera-catalogo-estadisticas"><p class="marca">CATÁLOGO DE CARRERA</p><h2>Deportes</h2><p>${desbloqueadosVisibles} de ${deportes.length} desbloqueados.</p></section><div class="rejilla-catalogo-estadisticas">${deportes.map(crearTarjetaCatalogoDeporte).join("")}</div>`;
}

function abrirCatalogoPaisesCarrera() {
  contenidoCatalogoPaises.innerHTML = crearCatalogoPaisesEstadisticas();
  mostrarPantalla(pantallaCatalogoPaises);
}

function abrirCatalogoDeportesCarrera() {
  contenidoCatalogoDeportes.innerHTML = crearCatalogoDeportesEstadisticas();
  mostrarPantalla(pantallaCatalogoDeportes);
}

function abrirDetallePaisDesdeCatalogo(codigo) {
  abrirPantallaEstadisticas("paises");
  codigoPaisEstadisticasSeleccionado = codigo;
  renderizarPaisesEstadisticas();

  contenidoEstadisticas
    .querySelector(".detalle-pais-estadisticas")
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function abrirDetalleDeporteDesdeCatalogo(codigo) {
  abrirPantallaEstadisticas("deportes");
  codigoDeporteEstadisticasSeleccionado = codigo;
  renderizarDeportesEstadisticas();
}

// El historial es la fuente de verdad: incluye también países sin medallas.
function obtenerMedalleroHistoricoDeporte(codigo, historial = estadoCarrera.historialEdiciones) {
  const paises = new Map();
  for (const edicion of historial || []) {
    const presentes = new Set();
    for (const resultado of edicion.resultados || []) {
      if (resultado.deporteCodigo !== codigo || !resultado.paisCodigo) continue;
      const clave = resultado.paisCodigo;
      if (!paises.has(clave)) paises.set(clave, {
        codigo: clave, nombre: PAISES.find(p => p.codigo === clave)?.nombre || resultado.paisNombre || clave,
        oros: 0, platas: 0, bronces: 0, total: 0, ediciones: 0
      });
      const fila = paises.get(clave);
      for (const metal of ["oros", "platas", "bronces"]) fila[metal] += Number(resultado[metal]) || 0;
      fila.total = fila.oros + fila.platas + fila.bronces;
      if (!presentes.has(clave)) { fila.ediciones++; presentes.add(clave); }
    }
  }
  return [...paises.values()];
}

function escaparDatoMedallero(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

function banderaMedalleroDeporte(codigo, nombre) {
  const pais = PAISES.find(p => p.codigo === codigo);
  const etiqueta = escaparDatoMedallero(codigo);
  if (!pais) return `<span class="bandera-medallero-deporte">${etiqueta}</span>`;
  return `<span class="bandera-medallero-deporte"><img src="${escaparDatoMedallero(rutaBandera(pais.nombre))}" alt="${escaparDatoMedallero(nombre || pais.nombre)}" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"><span>${etiqueta}</span></span>`;
}

function tarjetaRecordDetalleDeporte(titulo, record) {
  if (!record) return `<article><span>${titulo}</span><strong>—</strong><small>Sin marca registrada</small></article>`;
  const edicion = (estadoCarrera.historialEdiciones || []).find(e => e.edicion === record.edicion);
  const sede = edicion ? [edicion.ciudad || edicion.sede?.ciudad, edicion.anio || edicion.sede?.anio].filter(Boolean).join(" ") : (record.edicion ? `Edición ${record.edicion}` : "Edición no registrada");
  return `<article><span>${titulo}</span><strong class="valor-record-deporte">${banderaMedalleroDeporte(record.paisCodigo, record.paisNombre)} ${escaparDatoMedallero(record.valor)}</strong><small>${escaparDatoMedallero(record.paisNombre || record.paisCodigo)}<br>${escaparDatoMedallero(sede)}</small></article>`;
}

function renderizarMedalleroHistoricoDeporte(codigo) {
  const filas = obtenerMedalleroHistoricoDeporte(codigo);
  if (!filas.length) return `<section class="medallero-historico-deporte"><h3>Medallero histórico</h3><p class="mensaje-estadisticas-vacio">Sin participaciones todavía.</p></section>`;
  const desempate = (a,b) => b.total-a.total || b.oros-a.oros || b.platas-a.platas || b.bronces-a.bronces || a.nombre.localeCompare(b.nombre,"es");
  const ordenadas = ordenarFilasEstadisticas(filas, ordenEstadisticas.medalleroDeporte, desempate);
  const visibles = ordenadas.slice(0, medalleroDeporteAmpliado ? ordenadas.length : 3);
  return `<section class="medallero-historico-deporte"><h3>Medallero histórico</h3><div class="medallero-deporte-scroll"><table class="tabla-medallero-deporte" id="tablaMedalleroHistoricoDeporte"><thead><tr><th scope="col">País</th>${[["🥇","oros"],["🥈","platas"],["🥉","bronces"],["Total","total"],["JJOO","ediciones"]].map(([etiqueta,clave])=>`<th scope="col">${crearCabeceraOrdenableEstadisticas(etiqueta,"medalleroDeporte",clave)}</th>`).join("")}</tr></thead><tbody>${visibles.map(f=>`<tr><th scope="row"><span class="pais-medallero-deporte">${banderaMedalleroDeporte(f.codigo,f.nombre)}<span>${escaparDatoMedallero(f.nombre)}</span></span></th><td>${f.oros}</td><td>${f.platas}</td><td>${f.bronces}</td><td><strong>${f.total}</strong></td><td>${f.ediciones}</td></tr>`).join("")}</tbody></table></div>${filas.length > 3 ? `<button type="button" class="boton-medallero-deporte" data-ampliar-medallero-deporte aria-expanded="${medalleroDeporteAmpliado}" aria-controls="tablaMedalleroHistoricoDeporte">${medalleroDeporteAmpliado ? "Mostrar solo el top 3 ↑" : `Ver medallero completo (${filas.length} países) ↓`}</button>` : ""}</section>`;
}

function renderizarDetalleDeporteEstadisticas(codigo) {
  if (!codigo) return "";
  const deporte = DEPORTES.find(item=>item.codigo===codigo);
  const progreso = estadoCarrera.progresoDeportes[codigo] || {apariciones:0,oros:0,platas:0,bronces:0};
  const total = obtenerTotalMedallasProgreso(progreso);
  return `<section class="detalle-pais-estadisticas detalle-deporte-estadisticas"><header class="cabecera-detalle-pais"><div><p class="marca">ESTADÍSTICAS DEL DEPORTE</p><h2>${obtenerEmojiDeporteTutorial(codigo)} ${escaparDatoMedallero(deporte?.nombre || codigo)}</h2><p>${progreso.apariciones || 0} apariciones · ${total} medallas</p></div><div class="medallero-detalle-pais"><span>🥇 ${progreso.oros || 0}</span><span>🥈 ${progreso.platas || 0}</span><span>🥉 ${progreso.bronces || 0}</span><span>Total ${total}</span></div></header><div class="resumen-detalle-pais">${tarjetaRecordDetalleDeporte("Récord de medallas",progreso.recordMedallas)}${tarjetaRecordDetalleDeporte("Récord de oros",progreso.recordOros)}</div>${renderizarMedalleroHistoricoDeporte(codigo)}</section>`;
}

function crearCabeceraOrdenableEstadisticas(etiqueta, seccionOrden, clave) {
  const configuracion = ordenEstadisticas[seccionOrden];
  const activa = configuracion?.clave === clave;
  const icono = activa
    ? (configuracion.direccion === "asc" ? "↑" : "↓")
    : "↕";

  return `<span class="cabecera-columna-ordenable"><span>${etiqueta}</span><button class="boton-orden-estadisticas ${activa ? "activo" : ""}" type="button" data-orden-estadisticas="${seccionOrden}" data-clave-orden-estadisticas="${clave}" title="Ordenar por ${etiqueta}" aria-label="Ordenar por ${etiqueta}">${icono}</button></span>`;
}

function renderizarPaisesEstadisticas() {
  const filas = Object.entries(estadoCarrera.progresoPaises)
    .map(([codigo, progreso]) => {
      const pais = PAISES.find((item) => item.codigo === codigo);
      const resumenDeportes = obtenerResumenDeportesPais(progreso);
      const total = obtenerTotalMedallasProgreso(progreso);
      return {
        codigo,
        nombre: pais?.nombre || codigo,
        ...progreso,
        colores: {
          azul: progreso.colores?.azul || 0,
          verde: progreso.colores?.verde || 0,
          amarillo: progreso.colores?.amarillo || 0,
          naranja: progreso.colores?.naranja || 0,
          rojo: progreso.colores?.rojo || 0
        },
        total,
        media: progreso.participaciones > 0 ? total / progreso.participaciones : 0,
        deporteMasUsado: resumenDeportes.deporteMasUsado
      };
    })
    .filter((fila) => fila.participaciones > 0);

  const filasOrdenadas = ordenarFilasEstadisticas(
    filas,
    ordenEstadisticas.paises,
    (a, b) => b.total - a.total || b.oros - a.oros
  );

  if (filasOrdenadas.length === 0 && !codigoPaisEstadisticasSeleccionado) {
    contenidoEstadisticas.innerHTML = `<p class="mensaje-estadisticas-vacio">Todavía no hay actuaciones de países registradas.</p>`;
    return;
  }

  let filaSeleccionada = filasOrdenadas.find(
    (fila) => fila.codigo === codigoPaisEstadisticasSeleccionado
  );

  if (!filaSeleccionada && codigoPaisEstadisticasSeleccionado) {
    const paisSeleccionado = PAISES.find(
      (pais) => pais.codigo === codigoPaisEstadisticasSeleccionado
    );

    if (paisSeleccionado) {
      const progreso = estadoCarrera.progresoPaises[codigoPaisEstadisticasSeleccionado] || {};
      const resumenDeportes = obtenerResumenDeportesPais(progreso);
      const total = obtenerTotalMedallasProgreso(progreso);

      filaSeleccionada = {
        codigo: paisSeleccionado.codigo,
        nombre: paisSeleccionado.nombre,
        participaciones: progreso.participaciones || 0,
        oros: progreso.oros || 0,
        platas: progreso.platas || 0,
        bronces: progreso.bronces || 0,
        colores: {
          azul: progreso.colores?.azul || 0,
          verde: progreso.colores?.verde || 0,
          amarillo: progreso.colores?.amarillo || 0,
          naranja: progreso.colores?.naranja || 0,
          rojo: progreso.colores?.rojo || 0
        },
        deportes: progreso.deportes || {},
        total,
        media: progreso.participaciones > 0 ? total / progreso.participaciones : 0,
        deporteMasUsado: resumenDeportes.deporteMasUsado
      };
    }
  }

  contenidoEstadisticas.innerHTML = `
    ${renderizarDetallePaisEstadisticas(filaSeleccionada)}
    <section class="bloque-tabla-rendimiento"><h3>Rendimiento acumulado</h3><p class="ayuda-detalle-deporte">Pulsa «Ver medallero» para consultar los récords y el medallero histórico de cada deporte.</p><div class="tabla-estadisticas-contenedor">
      <table class="tabla-estadisticas tabla-paises-estadisticas">
        <thead><tr>
          <th>País</th>
          <th>${crearCabeceraOrdenableEstadisticas("Participaciones", "paises", "participaciones")}</th>
          <th>${crearCabeceraOrdenableEstadisticas("🥇", "paises", "oros")}</th>
          <th>${crearCabeceraOrdenableEstadisticas("🥈", "paises", "platas")}</th>
          <th>${crearCabeceraOrdenableEstadisticas("🥉", "paises", "bronces")}</th>
          <th>${crearCabeceraOrdenableEstadisticas("Total", "paises", "total")}</th>
          <th>${crearCabeceraOrdenableEstadisticas("Media por JJOO", "paises", "media")}</th>
          <th>Deporte más usado</th>
          <th>Colores</th>
        </tr></thead>
        <tbody>${filasOrdenadas.map((fila) => `
          <tr class="fila-pais-estadisticas ${fila.codigo === codigoPaisEstadisticasSeleccionado ? "seleccionada" : ""}" data-codigo-pais-estadisticas="${fila.codigo}" tabindex="0" role="button" aria-pressed="${fila.codigo === codigoPaisEstadisticasSeleccionado}" aria-label="Ver estadísticas detalladas de ${fila.nombre}">
            <td data-etiqueta="País"><strong>${fila.nombre}</strong><small>${fila.codigo}</small></td>
            <td data-etiqueta="Participaciones">${fila.participaciones}</td>
            <td data-etiqueta="Oros">${fila.oros}</td>
            <td data-etiqueta="Platas">${fila.platas}</td>
            <td data-etiqueta="Bronces">${fila.bronces}</td>
            <td data-etiqueta="Total"><strong>${fila.total}</strong></td>
            <td data-etiqueta="Media por JJOO">${formatearNumeroEstadistica(fila.media, 2)}</td>
            <td data-etiqueta="Deporte más usado">${fila.deporteMasUsado ? `<strong>${fila.deporteMasUsado.nombre}</strong><small>${fila.deporteMasUsado.participaciones} veces</small>` : `<span class="dato-no-disponible">Desde esta versión</span>`}</td>
            <td data-etiqueta="Colores">${crearLeyendaColoresPais(fila.colores)}</td>
          </tr>`).join("")}</tbody>
      </table>
    </div></section>
  `;
}

function seleccionarPaisEstadisticas(
  codigoPais
) {
  codigoPaisEstadisticasSeleccionado =
    codigoPaisEstadisticasSeleccionado ===
    codigoPais
      ? ""
      : codigoPais;

  renderizarPaisesEstadisticas();

  if (
    codigoPaisEstadisticasSeleccionado
  ) {
    contenidoEstadisticas
      .querySelector(
        ".detalle-pais-estadisticas"
      )
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
  }
}

function renderizarDeportesEstadisticas() {
  const filas = Object.entries(estadoCarrera.progresoDeportes)
    .map(([codigo, progreso]) => {
      const deporte = DEPORTES.find((item) => item.codigo === codigo);
      return {
        codigo,
        nombre: deporte?.nombre || codigo,
        ...progreso,
        total: obtenerTotalMedallasProgreso(progreso),
        valorRecordMedallas: progreso.recordMedallas?.valor || 0,
        valorRecordOros: progreso.recordOros?.valor || 0
      };
    })
    .filter((fila) => fila.apariciones > 0);

  const filasOrdenadas = ordenarFilasEstadisticas(
    filas,
    ordenEstadisticas.deportes,
    (a, b) => b.total - a.total || b.oros - a.oros
  );

  if (filasOrdenadas.length === 0 && !codigoDeporteEstadisticasSeleccionado) {
    contenidoEstadisticas.innerHTML = `<p class="mensaje-estadisticas-vacio">Todavía no hay actuaciones de deportes registradas.</p>`;
    return;
  }

  contenidoEstadisticas.innerHTML = `
    ${renderizarDetalleDeporteEstadisticas(codigoDeporteEstadisticasSeleccionado)}
    <section class="bloque-tabla-rendimiento"><h3>Rendimiento acumulado</h3><p class="ayuda-detalle-deporte">Pulsa «Ver medallero» para consultar los récords y el medallero histórico de cada deporte.</p><div class="tabla-estadisticas-contenedor">
      <table class="tabla-estadisticas">
        <thead><tr>
          <th>Deporte</th>
          <th>${crearCabeceraOrdenableEstadisticas("Apariciones", "deportes", "apariciones")}</th>
          <th>${crearCabeceraOrdenableEstadisticas("🥇", "deportes", "oros")}</th>
          <th>${crearCabeceraOrdenableEstadisticas("🥈", "deportes", "platas")}</th>
          <th>${crearCabeceraOrdenableEstadisticas("🥉", "deportes", "bronces")}</th>
          <th>${crearCabeceraOrdenableEstadisticas("Total", "deportes", "total")}</th>
          <th>${crearCabeceraOrdenableEstadisticas("Récord medallas", "deportes", "valorRecordMedallas")}</th>
          <th>${crearCabeceraOrdenableEstadisticas("Récord oros", "deportes", "valorRecordOros")}</th>
        </tr></thead>
        <tbody>${filasOrdenadas.map((fila) => `
          <tr>
            <td data-etiqueta="Deporte"><button type="button" class="enlace-detalle-deporte" data-codigo-deporte-estadisticas="${escaparDatoMedallero(fila.codigo)}" aria-expanded="${fila.codigo === codigoDeporteEstadisticasSeleccionado}" aria-label="Ver medallero histórico de ${escaparDatoMedallero(fila.nombre)}"><strong>${escaparDatoMedallero(fila.nombre)}</strong><small>${fila.codigo === codigoDeporteEstadisticasSeleccionado ? "Ocultar medallero ↑" : "Ver medallero →"}</small></button></td>
            <td data-etiqueta="Apariciones">${fila.apariciones}</td>
            <td data-etiqueta="Oros">${fila.oros}</td>
            <td data-etiqueta="Platas">${fila.platas}</td>
            <td data-etiqueta="Bronces">${fila.bronces}</td>
            <td data-etiqueta="Total"><strong>${fila.total}</strong></td>
            <td data-etiqueta="Récord medallas">${fila.recordMedallas ? `${fila.recordMedallas.valor} · ${fila.recordMedallas.paisNombre}` : "—"}</td>
            <td data-etiqueta="Récord oros">${fila.recordOros ? `${fila.recordOros.valor} · ${fila.recordOros.paisNombre}` : "—"}</td>
          </tr>`).join("")}</tbody>
      </table>
    </div></section>`;
}

function seleccionarDeporteEstadisticas(codigo) {
  reiniciarMedalleroDeporte();
  codigoDeporteEstadisticasSeleccionado = codigoDeporteEstadisticasSeleccionado === codigo ? "" : codigo;
  renderizarDeportesEstadisticas();
  if (codigoDeporteEstadisticasSeleccionado) {
    const detalle = contenidoEstadisticas.querySelector(".detalle-deporte-estadisticas");
    detalle?.setAttribute("tabindex", "-1");
    detalle?.focus({preventScroll:true});
    detalle?.scrollIntoView({behavior:"smooth",block:"start"});
  } else {
    contenidoEstadisticas.querySelector(`[data-codigo-deporte-estadisticas="${codigo}"]`)?.focus({preventScroll:true});
  }
}

function crearResultadoEdicionRecord(
  numeroEdicion,
  record
) {
  const edicion =
    estadoCarrera.historialEdiciones.find(
      (item) =>
        item.edicion === numeroEdicion
    );

  if (!edicion) {
    return `
      <p class="sin-detalle-record">
        El detalle completo no está disponible
        para esta edición anterior.
      </p>
    `;
  }

  return `
    <div class="detalle-edicion-record">
      <div class="medallero-edicion-record">
        <span>🥇 ${edicion.oros}</span>
        <span>🥈 ${edicion.platas}</span>
        <span>🥉 ${edicion.bronces}</span>
        <strong>${edicion.total} medallas</strong>
      </div>

      <div class="delegacion-edicion-record">
        ${(edicion.resultados || []).map(
          (resultado) => `
            <article class="${
              record?.paisNombre &&
              resultado.paisNombre ===
                record.paisNombre
                ? "resultado-record-destacado"
                : ""
            }">
              <div>
                <strong>
                  ${resultado.deporteNombre}
                </strong>
                <span>
                  ${resultado.paisNombre}${resultado.sancionado?" · Sancionado":resultado.retirado?" · Excluido":""}
                </span>
              </div>

              <p>
                🥇 ${resultado.oros}
                · 🥈 ${resultado.platas}
                · 🥉 ${resultado.bronces}
              </p>
            </article>
          `
        ).join("")}
      </div>
    </div>
  `;
}

function crearTarjetaRecordEstadisticas(
  titulo,
  record
) {
  if (!record) {
    return `
      <article class="tarjeta-record-estadistica vacia">
        <strong>${titulo}</strong>
        <span>${titulo.includes("oros")?"Sin oros todavía":"Sin medallas todavía"}</span>
      </article>
    `;
  }

  return `
    <details class="tarjeta-record-estadistica">
      <summary>
        <span class="icono-record-estadistica">
          🏆
        </span>

        <div>
          <small>${titulo}</small>
          <strong>${record.valor}</strong>

          <p>
            🥇 ${record.oros ?? "—"}
            · 🥈 ${record.platas ?? "—"}
            · 🥉 ${record.bronces ?? "—"}
          </p>

          <p>
            ${obtenerEtiquetaEdicionCarrera(record.edicion)}
            ${
              record.paisNombre
                ? ` · ${record.paisNombre}`
                : ""
            }
          </p>
        </div>
      </summary>

      ${crearResultadoEdicionRecord(
        record.edicion,
        record
      )}
    </details>
  `;
}


// C2.1.51: reconstruir las marcas históricas sin alterar estadísticas ni guardados.
function historialRecordsLogroC2151(c, hasta){
  const vigentes=new Map(),superados=[];
  for(const e of c.historialEdiciones||[]){
    if(e.edicion>hasta)break;
    const marca=(r,deporte,tipo)=>{
      const valor=tipo==='oros'?r.oros:r.oros+r.platas+r.bronces;
      if(!Number.isFinite(valor))return;
      const k=`${deporte}_${tipo}`,prev=vigentes.get(k);
      if(deporte&&!prev&&valor<=0)return;
      const nueva={deporte,tipo,valor,paisCodigo:r.paisCodigo||'',pais:r.paisNombre||PAISES.find(p=>p.codigo===r.paisCodigo)?.nombre||r.paisCodigo||e.nombreDelegacion||'Delegación',edicion:e.edicion,sede:e.sede||{ciudad:e.ciudad,anio:e.anio},oros:r.oros,platas:r.platas,bronces:r.bronces,defensas:0};
      if(!prev||valor>prev.valor){
        if(prev)superados.push({...prev,superado:e.edicion,nueva:{...nueva}});
        vigentes.set(k,nueva);
      }else if(deporte){prev.defensas++;prev.ultimaDefensa=e.edicion;}
    };
    for(const r of e.resultados||[]){
      if(r.sancionado||r.retirado)continue;
      for(const tipo of ['oros','medallas'])marca(r,r.deporteCodigo,tipo);
    }
    for(const tipo of ['oros','medallas'])marca(e,'',tipo);
  }
  return {actuales:[...vigentes.values()],superados};
}
// Reconstrucción estricta: la primera marca positiva no es una superación.
function migrarRecordsDeportivosC2165(c){
  if(c.recordsPositivosC2165===true)return;
  const {actuales,superados}=historialRecordsLogroC2151(c,c.juegosDisputados);
  for(const p of Object.values(c.progresoDeportes||{})){p.recordMedallas=null;p.recordOros=null;}
  for(const x of actuales.filter(x=>x.deporte)){
    const p=c.progresoDeportes[x.deporte];if(!p)continue;
    const e=c.historialEdiciones[x.edicion-1];
    p[x.tipo==='oros'?'recordOros':'recordMedallas']={valor:x.valor,edicion:x.edicion,nombreDelegacion:e.nombreDelegacion||c.nombreDelegacion||'',fecha:e.fecha||'',paisCodigo:x.paisCodigo,paisNombre:x.pais,oros:x.oros,platas:x.platas,bronces:x.bronces,defensas:x.defensas};
  }
  if(c.estadisticasLogros){
    c.estadisticasLogros.maxDefensasRecordDeportivo=Math.max(0,...[...actuales,...superados].filter(x=>x.deporte).map(x=>x.defensas));
    c.estadisticasLogros.maxAntiguedadRecordSuperado=Math.max(0,...superados.filter(x=>x.deporte).map(x=>x.defensas));
  }
  const grupos={};for(const x of superados)grupos[x.superado]=(grupos[x.superado]||0)+1;
  for(const l of LOGROS.filter(l=>['defensas_record_deportivo','superar_record_antiguo','records_minimos_edicion'].includes(l.tipo))){
    if(c.logrosConseguidos.includes(l.id))continue;
    const n=l.tipo==='defensas_record_deportivo'?c.estadisticasLogros?.maxDefensasRecordDeportivo||0:l.tipo==='superar_record_antiguo'?c.estadisticasLogros?.maxAntiguedadRecordSuperado||0:Math.max(0,...Object.values(grupos));
    c.progresoLogros[l.id]={actual:Math.min(n,l.objetivo),objetivo:l.objetivo,texto:`${n} / ${l.objetivo} ${l.tipo==='records_minimos_edicion'?'récords':l.tipo==='defensas_record_deportivo'?'defensas':'apariciones'}`,edicion:c.juegosDisputados};
  }
  c.recordsPositivosC2165=true;
}
function candidatosRecordLogroC2142(logro,c=estadoCarrera){
  const edicionLogro=c.detalleLogros?.[logro.id]?.edicion;
  const hasta=edicionLogro??c.juegosDisputados;
  const {actuales,superados}=historialRecordsLogroC2151(c,hasta);
  const porDefensas=(a,b)=>b.defensas-a.defensas;
  switch(logro.tipo){
    case 'defensas_record_deportivo': {
      const todos=[...actuales,...superados].filter(x=>x.deporte);
      // Al alcanzar el logro la marca debe seguir vigente: un récord batido
      // en esa edición no suma otra defensa. En guardados anteriores se
      // admite el máximo histórico ya registrado, sin inventar una marca.
      if(edicionLogro){
        const validos=actuales.filter(x=>x.deporte&&x.defensas>=logro.objetivo);
        if(validos.length){const exactos=validos.filter(x=>x.defensas===logro.objetivo&&x.ultimaDefensa===hasta);return (exactos.length?exactos:validos).sort(porDefensas);}
        return todos.filter(x=>x.defensas>=logro.objetivo).sort(porDefensas);
      }
      return todos.sort(porDefensas).slice(0,4);
    }
    case 'superar_record_antiguo': {
      const batidos=superados.filter(x=>x.deporte);
      if(edicionLogro){
        const validos=batidos.filter(x=>x.defensas>=logro.objetivo);
        const exactos=validos.filter(x=>x.superado===hasta);
        return (exactos.length?exactos:validos.sort((a,b)=>b.superado-a.superado).slice(0,1)).sort(porDefensas);
      }
      return batidos.length?batidos.sort(porDefensas).slice(0,4):actuales.filter(x=>x.deporte).sort(porDefensas).slice(0,4);
    }
    case 'records_minimos_edicion': {
      if(edicionLogro)return superados.filter(x=>x.superado===hasta);
      const grupos=new Map();for(const x of superados){if(!grupos.has(x.superado))grupos.set(x.superado,[]);grupos.get(x.superado).push(x);}
      return [...grupos.values()].sort((a,b)=>b.length-a.length||b[0].superado-a[0].superado)[0]||[];
    }
    case 'records_globales_batidos': {
      const cantidad=edicionLogro?logro.objetivo:(c.estadisticasLogros?.[logro.record==='oros'?'recordsGlobalesOrosBatidos':'recordsGlobalesMedallasBatidos']||0);
      return cantidad?superados.filter(x=>!x.deporte&&x.tipo===logro.record).slice(-cantidad):[];
    }
    default:return [];
  }
}
function detalleRecordDefensaC2150(logro, filtro = () => true){
  // El mismo desplegable se usa para todos los logros de récords, en el
  // catálogo y en la celebración. El nombre se conserva por compatibilidad.
  if(!['defensas_record_deportivo','superar_record_antiguo','records_minimos_edicion','records_globales_batidos'].includes(logro.tipo))return '';
  const candidatos=candidatosRecordLogroC2142(logro).filter(filtro);if(!candidatos.length)return '';
  const esc=escaparDatoMedallero;
  const conseguido=!!estadoCarrera.detalleLogros?.[logro.id]?.edicion;
  const defensa=logro.tipo==='defensas_record_deportivo';
  const tarjeta=(x,etiqueta,clase='')=>`<div class="marca-record-c2151 ${clase}">
      <span class="etiqueta-record-c2151">${etiqueta}</span>
      <div class="pais-record-c2151">${x.paisCodigo?banderaMedalleroDeporte(x.paisCodigo,x.pais):''}<span>${esc(x.pais)}</span></div>
      <strong class="valor-record-c2151">${esc(x.valor)} <small>${esc(x.tipo)}</small></strong>
      <div class="metales-record-c2151"><span aria-label="${x.oros} oros">🥇 ${esc(x.oros)}</span><span aria-label="${x.platas} platas">🥈 ${esc(x.platas)}</span><span aria-label="${x.bronces} bronces">🥉 ${esc(x.bronces)}</span></div>
      <small class="sede-record-c2151">${esc(obtenerEtiquetaEdicionCarrera(x.edicion,x.sede))}</small>
    </div>`;
  return `<details class="detalle-record-logro-c2150"><summary>Ver récord</summary>${!conseguido?'<p class="contexto-record-c2151">Referencias de tu historial hasta ahora.</p>':''}${candidatos.map(x=>{
    const nombre=x.deporte?(DEPORTES.find(d=>d.codigo===x.deporte)?.nombre||x.deporte):'Delegación · récord absoluto';
    const tipo=x.tipo==='oros'?'Récord de oros':'Récord de medallas';
    const comparar=!defensa&&x.nueva;
    const etiqueta=defensa?(x.superado?'Marca histórica':'Marca conservada'):(comparar?'Récord anterior':'Marca vigente');
    const enlace=DEPORTES.some(d=>d.codigo===x.deporte)?`<button type="button" class="enlace-record-c2142 enlace-estadistica-c2151" onclick="abrirRecordLogroC2142('${x.deporte}','${x.tipo}',${x.edicion},${x.valor},${x.defensas},${x.superado||0})">Ver en estadísticas</button>`:'';
    return `<section class="comparativa-record-c2151">
      <header><strong>${esc(nombre)}</strong><small>${tipo}</small></header>
      <div class="marcas-record-c2151${comparar?' doble':''}">${tarjeta(x,etiqueta)}${comparar?`<span class="flecha-record-c2151" aria-hidden="true">→</span>${tarjeta(x.nueva,'Nuevo récord','nuevo-record-c2151')}`:''}</div>
      <div class="pie-record-c2151">${x.deporte?`<span>🛡 ${x.defensas} ${x.defensas===1?'defensa':'defensas'}</span>`:''}${comparar?`<strong class="delta-record-c2151">+${x.nueva.valor-x.valor} ${x.tipo}</strong>`:''}${defensa?`<span>${Math.min(x.defensas,logro.objetivo)} / ${logro.objetivo} requeridas</span>`:''}</div>
      ${defensa?`<div class="barra-record-c2151" role="progressbar" aria-label="Defensas del récord" aria-valuemin="0" aria-valuemax="${logro.objetivo}" aria-valuenow="${Math.min(x.defensas,logro.objetivo)}"><span style="width:${Math.min(100,x.defensas/logro.objetivo*100)}%"></span></div>`:''}
      ${defensa&&x.superado?`<small>Superado en ${esc(obtenerEtiquetaEdicionCarrera(x.superado,x.nueva?.sede))}</small>`:''}${enlace}
    </section>`;
  }).join('')}</details>`;
}
function descripcionRecordLogroC2142(logro){
  return `${logro.descripcion}${detalleRecordDefensaC2150(logro)}`;
}
function abrirRecordLogroC2142(d,tipo,edicion,valor,defensas,superado){
  abrirPantallaEstadisticas('records');seleccionarRecordsC2163('deportes');const box=document.querySelector(`[data-grupo-record-c2142="${d}"]`);if(!box)return;
  const anterior=document.getElementById('referenciaRecordC2142');anterior?.remove();const ref=document.createElement('p');ref.id='referenciaRecordC2142';ref.className='referencia-record-c2142';ref.textContent=`Marca del logro: ${valor} ${tipo} · ${obtenerEtiquetaEdicionCarrera(edicion)} · ${defensas} defensas${superado?' · superada en '+obtenerEtiquetaEdicionCarrera(superado):''}.`;const registro=estadoCarrera.historialEdiciones[edicion-1]?.resultados.find(r=>r.deporteCodigo===d&&!r.sancionado&&!r.retirado);if(registro)ref.textContent+=` ${registro.paisNombre||registro.paisCodigo}: ${registro.oros} O · ${registro.platas} P · ${registro.bronces} B.`;box.prepend(ref);const actual=estadoCarrera.progresoDeportes[d]?.[tipo==='oros'?'recordOros':'recordMedallas'];if(actual?.edicion===edicion){const tarjetas=box.querySelectorAll('.tarjeta-record-estadistica');const tarjeta=tarjetas[tipo==='oros'?1:0];if(tarjeta?.tagName==='DETAILS')tarjeta.open=true;}box.scrollIntoView({block:'start',behavior:'smooth'});
}
// C2.1.63: las cuatro líneas se derivan del historial, sin duplicar resultados.
const TIPOS_RECORD_DELEGACION_C2163 = Object.freeze({
  medallas:{titulo:'Más medallas',unidad:'medallas',minimo:false},
  oros:{titulo:'Más oros',unidad:'oros',minimo:false},
  menosMedallas:{titulo:'Menos medallas',unidad:'medallas',minimo:true},
  menosOros:{titulo:'Menos oros',unidad:'oros',minimo:true}
});
function historialRecordsDelegacionC2163(c, hasta=c.juegosDisputados){
  const lineas={medallas:[],oros:[],menosMedallas:[],menosOros:[]};
  for(const e of c.historialEdiciones||[]){
    if(e.edicion>hasta)break;
    if(![e.oros,e.platas,e.bronces].every(n=>Number.isSafeInteger(n)&&n>=0))continue;
    for(const [k,t] of Object.entries(TIPOS_RECORD_DELEGACION_C2163)){
      const valor=t.unidad==='oros'?e.oros:e.oros+e.platas+e.bronces;
      const anterior=lineas[k].at(-1);
      if(!anterior||(t.minimo?valor<anterior.valor:valor>anterior.valor)){
        lineas[k].push({edicion:e.edicion,sede:e.sede||{ciudad:e.ciudad,anio:e.anio},valor,oros:e.oros,platas:e.platas,bronces:e.bronces});
      }
    }
  }
  return lineas;
}
function recordsDelegacionBatidosC2163(c,edicion){
  if(edicion<=1)return [];
  const lineas=historialRecordsDelegacionC2163(c,edicion);
  return ['medallas','oros'].filter(k=>lineas[k].length>1&&lineas[k].at(-1).edicion===edicion);
}
function sedeMarcaRecordC2163(m){
  const s=m.sede;
  return s?.ciudad&&s?.anio?`${s.ciudad} ${s.anio}`:`JJOO ${m.edicion}`;
}
function tarjetaMarcaDelegacionC2163(m,anterior,t,ultima,celebracion){
  const esc=escaparDatoMedallero,s=m.sede||{};
  const bandera=s.pais?`<span class="bandera-medallero-deporte"><img src="${esc(rutaBandera(s.pais))}" alt="${esc(s.pais)}" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"><span>${esc(s.codigoPais||'?')}</span></span>`:'';
  const diferencia=anterior?m.valor-anterior.valor:0;
  return `<article class="marca-record-c2151 marca-delegacion-c2163${ultima&&!t.minimo?' nuevo-record-c2151':''}">
    ${celebracion?`<span class="etiqueta-record-c2151">${ultima?'Nuevo récord':anterior?'Marca histórica':'Primera marca'}</span>`:''}
    <div class="sede-marca-c2163">${bandera}<strong>${esc(sedeMarcaRecordC2163(m))}</strong></div>
    <strong class="valor-record-c2151">${m.valor} <small>${m.valor===1?(t.unidad==='oros'?'oro':'medalla'):t.unidad}</small></strong>
    <div class="metales-record-c2151"><span aria-label="${m.oros} oros">🥇 ${m.oros}</span><span aria-label="${m.platas} platas">🥈 ${m.platas}</span><span aria-label="${m.bronces} bronces">🥉 ${m.bronces}</span></div>
    ${celebracion?(anterior?`<small class="delta-delegacion-c2163">${diferencia>0?'+':''}${diferencia} respecto a la marca anterior</small>`:'<small class="sede-record-c2151">Referencia inicial</small>'):''}
    </article>`;
}
function renderizarLineaRecordDelegacionC2163(k,marcas,c,hasta=c.juegosDisputados,celebracion=false){
  const t=TIPOS_RECORD_DELEGACION_C2163[k],esc=escaparDatoMedallero;
  const vigente=marcas.at(-1);
  if(!vigente)return `<section class="linea-delegacion-c2163"><h3>${t.titulo}</h3><p>Sin marca registrada.</p></section>`;
  const vertical=celebracion&&marcas.length<=5;
  const incremento=marcas.length>1?vigente.valor-marcas.at(-2).valor:0;
  const actual=(c.historialEdiciones||[]).find(e=>e.edicion===hasta);
  const ultimoAnio=actual?.sede?.anio??actual?.anio,anio=vigente.sede?.anio;
  const antiguedad=Number.isFinite(ultimoAnio)&&Number.isFinite(anio)?`${ultimoAnio-anio} años · `:'';
  const titulo=celebracion?`Récord absoluto de ${t.unidad}`:t.titulo;
  return `<section class="linea-delegacion-c2163 ${t.minimo?'minimo-c2163':'maximo-c2163'}${celebracion?' celebracion-record-c2163':''}">
    <header><h3>${titulo}</h3><span>${marcas.length} ${marcas.length===1?'marca':'marcas'}</span></header>
    ${celebracion?'':`<div class="vigente-delegacion-c2163"><small>Récord vigente</small><strong>${vigente.valor} <small>${vigente.valor===1?(t.unidad==='oros'?'oro':'medalla'):t.unidad}</small></strong><span>${esc(sedeMarcaRecordC2163(vigente))}</span><small>${antiguedad}${hasta-vigente.edicion} ${hasta-vigente.edicion===1?'edición':'ediciones'} desde la marca</small></div>`}
    <div class="${vertical?'pila-records-c2163':'carrusel-records-c2163'}" ${vertical?'':`${celebracion?'tabindex="0"':''} role="region" aria-label="Evolución: ${titulo}" onscroll="actualizarCarruselRecordsC2163(this)"`}>
    ${marcas.map((m,i)=>tarjetaMarcaDelegacionC2163(m,marcas[i-1],t,i===marcas.length-1,celebracion)).join('')}</div>
    ${vertical?'':`<div class="navegacion-records-c2163"><button type="button" class="boton boton-secundario boton-compacto" aria-label="Récord anterior" data-anterior-record-c2163 onclick="moverCarruselRecordsC2163(this,-1)" disabled>‹</button>${celebracion?`<span data-contador-record-c2163 aria-live="polite">1 de ${marcas.length}</span>`:'<span>Evolución histórica</span>'}<button type="button" class="boton boton-secundario boton-compacto" aria-label="Récord siguiente" data-siguiente-record-c2163 onclick="moverCarruselRecordsC2163(this,1)" ${marcas.length===1?'disabled':''}>›</button></div>${celebracion?'<small class="ayuda-records-c2163">Desliza o usa las flechas</small>':''}`}
    ${celebracion?`<p class="delta-record-c2151">Has superado la anterior marca por ${incremento} ${incremento===1?(t.unidad==='oros'?'oro':'medalla'):t.unidad}.</p>`:`<details class="detalle-record-logro-c2150"><summary>Ver resultados de la marca vigente</summary>${crearResultadoEdicionRecord(vigente.edicion,vigente)}</details>`}
  </section>`;
}
function indiceCarruselRecordsC2163(pista){
  return Math.max(0,Math.min(pista.children.length-1,Math.round(pista.scrollLeft/(pista.clientWidth||1))));
}
function actualizarCarruselRecordsC2163(pista){
  const linea=pista.closest('.linea-delegacion-c2163'),i=indiceCarruselRecordsC2163(pista),n=pista.children.length;
  linea.querySelector('[data-anterior-record-c2163]').disabled=i===0;
  linea.querySelector('[data-siguiente-record-c2163]').disabled=i===n-1;
  const contador=linea.querySelector('[data-contador-record-c2163]'),texto=`${i+1} de ${n}`;
  if(contador&&contador.textContent!==texto)contador.textContent=texto;
}
function moverCarruselRecordsC2163(boton,delta){
  const pista=boton.closest('.linea-delegacion-c2163').querySelector('.carrusel-records-c2163');
  const i=Math.max(0,Math.min(pista.children.length-1,indiceCarruselRecordsC2163(pista)+delta));
  pista.scrollTo({left:i*pista.clientWidth,behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}
let seccionRecordsC2163='delegacion';
function seleccionarRecordsC2163(k){
  seccionRecordsC2163=k==='deportes'?'deportes':'delegacion';
  renderizarRecordsEstadisticas();
}
function renderizarRecordsEstadisticas() {
  const navegacion=`<nav class="filtros-records-c2163 filtros-estadisticas" aria-label="Tipos de récord">${[['delegacion','Delegación'],['deportes','Deportes']].map(([k,n])=>`<button type="button" class="filtro-estadisticas${seccionRecordsC2163===k?' activo':''}" aria-pressed="${seccionRecordsC2163===k}" onclick="seleccionarRecordsC2163('${k}')">${n}</button>`).join('')}</nav>`;
  if(seccionRecordsC2163==='delegacion'){
    const lineas=historialRecordsDelegacionC2163(estadoCarrera);
    contenidoEstadisticas.innerHTML=navegacion+`<div class="historial-records-delegacion-c2163">${Object.keys(TIPOS_RECORD_DELEGACION_C2163).map(k=>renderizarLineaRecordDelegacionC2163(k,lineas[k],estadoCarrera)).join('')}</div>`;
    return;
  }

  const tarjetasDeportes =
    Object.entries(
      estadoCarrera.progresoDeportes
    )
      .filter(([, progreso]) => progreso.apariciones > 0 || progreso.recordMedallas || progreso.recordOros)
      .sort(([codigoA], [codigoB]) => {
        const nombreA =
          DEPORTES.find(
            (deporte) =>
              deporte.codigo === codigoA
          )?.nombre || codigoA;

        const nombreB =
          DEPORTES.find(
            (deporte) =>
              deporte.codigo === codigoB
          )?.nombre || codigoB;

        return nombreA.localeCompare(
          nombreB,
          "es"
        );
      })
      .map(([codigo, progreso]) => {
        const deporte =
          DEPORTES.find(
            (item) =>
              item.codigo === codigo
          );

        return `
          <section class="grupo-records-deporte" data-grupo-record-c2142="${codigo}">
            <h3>${deporte?.nombre || codigo}</h3>

            <div class="rejilla-records-estadisticas">
              ${crearTarjetaRecordEstadisticas(
                "Récord de medallas",
                progreso.recordMedallas
              )}

              ${crearTarjetaRecordEstadisticas(
                "Récord de oros",
                progreso.recordOros
              )}
            </div>
          </section>
        `;
      })
      .join("");

  contenidoEstadisticas.innerHTML = navegacion+`
    <div class="lista-records-estadisticas">
      ${
        tarjetasDeportes ||
        `<p class="estado-vacio-estadisticas">
          Todavía no hay récords deportivos.
        </p>`
      }
    </div>
  `;
}

function obtenerDatosSorpresasEstadisticas() {
  const actuaciones = [];
  const ediciones = [];
  estadoCarrera.historialEdiciones.forEach((edicion) => {
    const resultados = (edicion.resultados || []).filter(
      (resultado) => Number.isFinite(resultado.fortunaIndice)
    );
    resultados.forEach((resultado) => actuaciones.push({
      ...resultado,
      edicion: edicion.edicion,
      sede: edicion.sede || null,
      total: (resultado.oros || 0) + (resultado.platas || 0) + (resultado.bronces || 0)
    }));
    if (resultados.length) {
      const fortunaTotal = resultados.reduce((suma, resultado) => suma + resultado.fortunaIndice, 0);
      ediciones.push({
        ...edicion,
        fortunaMedia: fortunaTotal / resultados.length,
        actuacionesConFortuna: resultados.length
      });
    }
  });
  return { actuaciones, ediciones };
}

function formatearIndiceFortuna(indice) {
  return `${indice >= 0 ? "+" : ""}${indice.toFixed(2)}`;
}

function crearTablaSorpresasActuaciones(titulo, filas, seccionOrden, tipo) {
  const topCinco = [...filas]
    .sort((a, b) =>
      tipo === "positiva"
        ? b.fortunaIndice - a.fortunaIndice
        : a.fortunaIndice - b.fortunaIndice
    )
    .slice(0, 5);
  const ordenadas = ordenarFilasEstadisticas(
    topCinco,
    ordenEstadisticas[seccionOrden],
    (a, b) => b.total - a.total
  );
  return `<section class="bloque-ranking-sorpresas ${tipo}"><h3>${titulo}</h3><div class="tabla-estadisticas-contenedor"><table class="tabla-estadisticas tabla-sorpresas"><thead><tr>
    <th>Actuación</th>
    <th>${crearCabeceraOrdenableEstadisticas("Edición", seccionOrden, "edicion")}</th>
    <th>${crearCabeceraOrdenableEstadisticas("🥇", seccionOrden, "oros")}</th>
    <th>${crearCabeceraOrdenableEstadisticas("🥈", seccionOrden, "platas")}</th>
    <th>${crearCabeceraOrdenableEstadisticas("🥉", seccionOrden, "bronces")}</th>
    <th>${crearCabeceraOrdenableEstadisticas("Total", seccionOrden, "total")}</th>
    <th>${crearCabeceraOrdenableEstadisticas("Fortuna", seccionOrden, "fortunaIndice")}</th>
  </tr></thead><tbody>${ordenadas.map((fila) => `<tr>
    <td data-etiqueta="Actuación"><strong>${fila.paisNombre}</strong><small>${fila.deporteNombre}</small></td>
    <td data-etiqueta="Edición"><strong>${obtenerEtiquetaEdicionCarrera(fila.edicion, fila.sede)}</strong></td><td data-etiqueta="Oros">${fila.oros || 0}</td><td data-etiqueta="Platas">${fila.platas || 0}</td><td data-etiqueta="Bronces">${fila.bronces || 0}</td><td data-etiqueta="Total"><strong>${fila.total}</strong></td>
    <td data-etiqueta="Fortuna"><strong>${formatearIndiceFortuna(fila.fortunaIndice)}</strong><small>${fila.fortunaTexto || ""}</small></td>
  </tr>`).join("")}</tbody></table></div></section>`;
}

function crearTablaSorpresasEdiciones(titulo, filas, seccionOrden, tipo) {
  const topCinco = [...filas]
    .sort((a, b) =>
      tipo === "positiva"
        ? b.fortunaMedia - a.fortunaMedia
        : a.fortunaMedia - b.fortunaMedia
    )
    .slice(0, 5);
  const ordenadas = ordenarFilasEstadisticas(
    topCinco,
    ordenEstadisticas[seccionOrden],
    (a, b) => b.total - a.total
  );
  return `<section class="bloque-ranking-sorpresas ${tipo}"><h3>${titulo}</h3><div class="tabla-estadisticas-contenedor"><table class="tabla-estadisticas tabla-sorpresas"><thead><tr>
    <th>Edición</th><th>${crearCabeceraOrdenableEstadisticas("🥇", seccionOrden, "oros")}</th><th>${crearCabeceraOrdenableEstadisticas("🥈", seccionOrden, "platas")}</th><th>${crearCabeceraOrdenableEstadisticas("🥉", seccionOrden, "bronces")}</th><th>${crearCabeceraOrdenableEstadisticas("Total", seccionOrden, "total")}</th><th>${crearCabeceraOrdenableEstadisticas("Media fortuna", seccionOrden, "fortunaMedia")}</th>
  </tr></thead><tbody>${ordenadas.map((fila) => `<tr>
    <td data-etiqueta="Edición"><strong>${obtenerEtiquetaEdicionCarrera(fila.edicion, fila.sede)}</strong><small>${fila.actuacionesConFortuna} actuaciones</small></td><td data-etiqueta="Oros">${fila.oros || 0}</td><td data-etiqueta="Platas">${fila.platas || 0}</td><td data-etiqueta="Bronces">${fila.bronces || 0}</td><td data-etiqueta="Total"><strong>${fila.total || 0}</strong></td><td data-etiqueta="Media fortuna"><strong>${formatearIndiceFortuna(fila.fortunaMedia)}</strong></td>
  </tr>`).join("")}</tbody></table></div></section>`;
}

function renderizarSorpresasEstadisticas() {
  const datos = obtenerDatosSorpresasEstadisticas();
  if (!datos.actuaciones.length || !datos.ediciones.length) {
    contenidoEstadisticas.innerHTML = `<div class="estado-vacio-estadisticas"><strong>Sin datos de fortuna todavía</strong><p>El seguimiento de sorpresas comienza con las ediciones que guardan el índice de fortuna.</p></div>`;
    return;
  }
  contenidoEstadisticas.innerHTML = `
    <section class="introduccion-sorpresas-estadisticas"><p class="marca">FORTUNA Y DECEPCIÓN</p><h2>Las mayores sorpresas de tu Carrera</h2><p>Las actuaciones comparan cada pareja país–deporte. La fortuna global de una edición es la media de todos sus índices registrados.</p></section>
    <div class="rejilla-rankings-sorpresas">
      ${crearTablaSorpresasActuaciones("Top 5 actuaciones más afortunadas", datos.actuaciones.filter((fila) => fila.fortunaIndice >= 0), "sorpresasActuacionesPositivas", "positiva")}
      ${crearTablaSorpresasActuaciones("Top 5 actuaciones más desafortunadas", datos.actuaciones.filter((fila) => fila.fortunaIndice < 0), "sorpresasActuacionesNegativas", "negativa")}
      ${crearTablaSorpresasEdiciones("Top 5 ediciones más afortunadas", datos.ediciones.filter((fila) => fila.fortunaMedia >= 0), "sorpresasEdicionesPositivas", "positiva")}
      ${crearTablaSorpresasEdiciones("Top 5 ediciones más desafortunadas", datos.ediciones.filter((fila) => fila.fortunaMedia < 0), "sorpresasEdicionesNegativas", "negativa")}
    </div>`;
}

function renderizarHistorialEstadisticas() {
  const historial = [
    ...estadoCarrera.historialEdiciones
  ].reverse();

  if (historial.length === 0) {
    contenidoEstadisticas.innerHTML = `
      <div class="estado-vacio-estadisticas">
        <strong>
          El historial detallado empieza ahora
        </strong>

        <p>
          Las estadísticas acumuladas anteriores
          se conservan. A partir de esta versión,
          cada nueva edición guardará su resumen.
        </p>
      </div>
    `;

    return;
  }

  contenidoEstadisticas.innerHTML = `
    <div class="lista-historial-estadisticas">
      ${historial.map((edicion) => `
        <details class="edicion-historial">
          <summary>
            <div>
              <strong>
                ${edicion.sede?.ciudad && edicion.sede?.anio
                  ? `${edicion.sede.ciudad} ${edicion.sede.anio}`
                  : `JJOO ${edicion.edicion}`}
              </strong>

              <span>
                +${edicion.experiencia} EXP
                · ${edicion.recordsBatidos} récords
                · ${edicion.logros.length} logros
              </span>
            </div>

            <div class="medallero-historial">
              <span>🥇 ${edicion.oros}</span>
              <span>🥈 ${edicion.platas}</span>
              <span>🥉 ${edicion.bronces}</span>
              <strong>${edicion.total}</strong>
            </div>
          </summary>

          <div class="resultados-historial">
            ${edicion.resultados.map(
              (resultado) => `
                <article>
                  <div>
                    <strong>
                      ${resultado.deporteNombre}
                    </strong>
                    <span>
                      ${resultado.paisNombre}
                    </span>
                  </div>

                  <div>
                    🥇 ${resultado.oros}
                    · 🥈 ${resultado.platas}
                    · 🥉 ${resultado.bronces}
                  </div>
                </article>
              `
            ).join("")}
          </div>
        </details>
      `).join("")}
    </div>
  `;
}

function renderizarEstadisticas() {
  if (
    seccionEstadisticasActual ===
    "paises"
  ) {
    renderizarPaisesEstadisticas();
    return;
  }

  if (
    seccionEstadisticasActual ===
    "deportes"
  ) {
    renderizarDeportesEstadisticas();
    return;
  }

  if (
    seccionEstadisticasActual ===
    "records"
  ) {
    renderizarRecordsEstadisticas();
    return;
  }

  if (
    seccionEstadisticasActual ===
    "sorpresas"
  ) {
    renderizarSorpresasEstadisticas();
    return;
  }

  if (
    seccionEstadisticasActual ===
    "historial"
  ) {
    renderizarHistorialEstadisticas();
    return;
  }

  renderizarResumenEstadisticas();
}

contenidoCatalogoPaises.addEventListener("click", (evento) => {
  const tarjeta = evento.target.closest("[data-codigo-pais-catalogo]");
  if (tarjeta) abrirDetallePaisDesdeCatalogo(tarjeta.dataset.codigoPaisCatalogo);
});

contenidoCatalogoDeportes.addEventListener("click", (evento) => {
  const tarjeta = evento.target.closest("[data-codigo-deporte-catalogo]");
  if (tarjeta) abrirDetalleDeporteDesdeCatalogo(tarjeta.dataset.codigoDeporteCatalogo);
});

contenidoEstadisticas.addEventListener(
  "click",
  (evento) => {
    const botonAmpliar = evento.target.closest("[data-ampliar-medallero-deporte]");
    if (botonAmpliar) {
      medalleroDeporteAmpliado = !medalleroDeporteAmpliado;
      renderizarDeportesEstadisticas();
      contenidoEstadisticas.querySelector("[data-ampliar-medallero-deporte]")?.focus({preventScroll:true});
      return;
    }
    const botonOrden = evento.target.closest(
      "[data-orden-estadisticas]"
    );

    if (botonOrden) {
      const seccionOrden = botonOrden.dataset.ordenEstadisticas;
      const clave = botonOrden.dataset.claveOrdenEstadisticas;
      const configuracion = ordenEstadisticas[seccionOrden];

      if (configuracion) {
        if (configuracion.clave === clave) {
          configuracion.direccion = configuracion.direccion === "asc" ? "desc" : "asc";
        } else {
          configuracion.clave = clave;
          configuracion.direccion = "desc";
        }
        renderizarEstadisticas();
      }
      return;
    }

    const tarjetaDeporte = evento.target.closest(
      "[data-codigo-deporte-estadisticas]"
    );

    if (tarjetaDeporte) {
      seleccionarDeporteEstadisticas(
        tarjetaDeporte.dataset.codigoDeporteEstadisticas
      );
      return;
    }

    const fila = evento.target.closest(
      "[data-codigo-pais-estadisticas]"
    );

    if (!fila) {
      return;
    }

    seleccionarPaisEstadisticas(
      fila.dataset
        .codigoPaisEstadisticas
    );
  }
);

contenidoEstadisticas.addEventListener(
  "keydown",
  (evento) => {
    if (
      evento.key !== "Enter" &&
      evento.key !== " "
    ) {
      return;
    }

    const tarjetaDeporte = evento.target.closest(
      "[data-codigo-deporte-estadisticas]"
    );

    if (tarjetaDeporte) {
      evento.preventDefault();
      seleccionarDeporteEstadisticas(
        tarjetaDeporte.dataset.codigoDeporteEstadisticas
      );
      return;
    }

    const fila = evento.target.closest(
      "[data-codigo-pais-estadisticas]"
    );

    if (!fila) {
      return;
    }

    evento.preventDefault();

    seleccionarPaisEstadisticas(
      fila.dataset
        .codigoPaisEstadisticas
    );
  }
);

function cambiarSeccionEstadisticas(
  seccion,
  botonPulsado
) {
  seccionEstadisticasActual =
    seccion;
  if(seccion === "records")seccionRecordsC2163="delegacion";

  if (seccion !== "paises") {
    codigoPaisEstadisticasSeleccionado = "";
  }

  if (seccion !== "deportes") {
    codigoDeporteEstadisticasSeleccionado = "";
  }

  filtrosEstadisticas
    .querySelectorAll(
      "[data-seccion-estadisticas]"
    )
    .forEach((boton) => {
      boton.classList.toggle(
        "activo",
        boton === botonPulsado
      );
    });

  renderizarEstadisticas();
  if (window.RTGHubCarrera) window.RTGHubCarrera.mostrar(pantallaEstadisticas);
}

const CODIGOS_SORTEO_NIVEL7 = [
  "KEN",
  "BUL",
  "NZL"
];

let intervaloSorteoNivel7 = null;
let paisTemporalSorteoNivel7 = null;
let sorteoNivel7EnCurso = false;

function reiniciarVistaNivel7() {
  faseSorteoNivel7.classList.remove(
    "oculto"
  );

  faseResumenNivel7.classList.add(
    "oculto"
  );

  botonIniciarSorteoNivel7.disabled =
    false;

  botonIniciarSorteoNivel7.textContent =
    "Iniciar sorteo";

  nombrePaisSorteoNivel7.textContent =
    "Kenia · Bulgaria · Nueva Zelanda";

  textoEstadoSorteoNivel7.textContent =
    "Pulsa para descubrir qué país se une a tu delegación";

  banderaSorteoNivel7.style.display =
    "none";

  banderaAlternativaSorteoNivel7.style.display =
    "grid";

  banderaAlternativaSorteoNivel7.textContent =
    "?";

  paisTemporalSorteoNivel7 = null;
  sorteoNivel7EnCurso = false;

  mensajeDatosNivel7.classList.add(
    "oculto"
  );

  mensajeDatosNivel7.textContent = "";
}

function abrirModalRecompensaNivel7() {
  reiniciarVistaNivel7();

  const faltantes =
    CODIGOS_SORTEO_NIVEL7.filter(
      (codigo) =>
        !obtenerPaisPorCodigo(codigo)
    );

  const tenisDisponible =
    DEPORTES.some(
      (deporte) =>
        deporte.codigo === "escalada"
    );

  if (
    faltantes.length > 0 ||
    !tenisDisponible
  ) {
    mensajeDatosNivel7.classList.remove(
      "oculto"
    );

    const partes = [];

    if (faltantes.length > 0) {
      partes.push(
        "Faltan los países: " +
        faltantes.join(", ")
      );
    }

    if (!tenisDisponible) {
      partes.push(
        "Falta el deporte Escalada"
      );
    }

    mensajeDatosNivel7.textContent =
      partes.join(". ") + ".";

    botonIniciarSorteoNivel7.disabled =
      true;
  }

  modalRecompensaNivel7.classList.remove(
    "oculto"
  );
}

function cerrarModalRecompensaNivel7() {
  if (intervaloSorteoNivel7) {
    clearInterval(
      intervaloSorteoNivel7
    );

    intervaloSorteoNivel7 = null;
  }

  modalRecompensaNivel7.classList.add(
    "oculto"
  );
}

function mostrarPaisEnRuletaNivel7(pais) {
  cargarBandera(
    banderaSorteoNivel7,
    banderaAlternativaSorteoNivel7,
    pais
  );

  nombrePaisSorteoNivel7.textContent =
    pais.nombre;
}

function iniciarSorteoNivel7() {
  if (sorteoNivel7EnCurso) {
    return;
  }

  const paises =
    CODIGOS_SORTEO_NIVEL7
      .map(obtenerPaisPorCodigo)
      .filter(Boolean);

  if (
    paises.length !==
    CODIGOS_SORTEO_NIVEL7.length
  ) {
    return;
  }

  sorteoNivel7EnCurso = true;

  botonIniciarSorteoNivel7.disabled =
    true;

  botonIniciarSorteoNivel7.textContent =
    "Sorteando...";

  textoEstadoSorteoNivel7.textContent =
    "El azar decidirá tu nueva oportunidad";

  let indice = 0;
  let cambios = 0;

  intervaloSorteoNivel7 = setInterval(
    () => {
      mostrarPaisEnRuletaNivel7(
        paises[indice]
      );

      indice =
        (indice + 1) %
        paises.length;

      cambios += 1;

      if (cambios >= 21) {
        clearInterval(
          intervaloSorteoNivel7
        );

        intervaloSorteoNivel7 = null;

        paisTemporalSorteoNivel7 =
          paises[
            Math.floor(
              Math.random() *
              paises.length
            )
          ];

        mostrarPaisEnRuletaNivel7(
          paisTemporalSorteoNivel7
        );

        textoEstadoSorteoNivel7.textContent =
          "¡País desbloqueado!";

        nombrePaisResumenNivel7.textContent =
          paisTemporalSorteoNivel7.nombre;

        botonIniciarSorteoNivel7.textContent =
          "Ver recompensa completa";

        botonIniciarSorteoNivel7.disabled =
          false;

        sorteoNivel7EnCurso = false;
      }
    },
    105
  );
}

function gestionarBotonSorteoNivel7() {
  if (!paisTemporalSorteoNivel7) {
    iniciarSorteoNivel7();
    return;
  }

  faseSorteoNivel7.classList.add(
    "oculto"
  );

  faseResumenNivel7.classList.remove(
    "oculto"
  );
}

function completarRecompensaNivel7() {
  if (!paisTemporalSorteoNivel7) {
    return;
  }

  const codigoPais =
    paisTemporalSorteoNivel7.codigo;

  if (
    !estadoCarrera.paisesDesbloqueados.includes(
      codigoPais
    )
  ) {
    estadoCarrera.paisesDesbloqueados.push(
      codigoPais
    );
  }

  if (
    !estadoCarrera.deportesDesbloqueados.includes(
      "escalada"
    )
  ) {
    estadoCarrera.deportesDesbloqueados.push(
      "escalada"
    );
  }

  estadoCarrera.paisTrampaNivel7 =
    codigoPais;

  estadoCarrera.ochoParticipantesDesbloqueados =
    true;

  estadoCarrera.nivel7Completado =
    true;

  completarRecompensaPendiente(
    "nivel_7_pais_tenis_ocho"
  );

  actualizarHubCarrera();
  cerrarModalRecompensaNivel7();

  setTimeout(
    mostrarSiguienteRecompensaPendiente,
    250
  );
}

function abrirPantallaBetaSuperada() {
  estadoCarrera.faseBetaSuperada =
    true;

  completarRecompensaPendiente(
    "nivel_8_beta_superada"
  );

  const medallero =
    estadoCarrera.medalleroTotal || {
      oros: 0,
      platas: 0,
      bronces: 0
    };

  const totalMedallas =
    (medallero.oros || 0) +
    (medallero.platas || 0) +
    (medallero.bronces || 0);

  betaNombreDelegacion.textContent =
    estadoCarrera.nombreDelegacion ||
    "Tu delegación";

  betaJuegosDisputados.textContent =
    estadoCarrera.juegosDisputados;

  betaLogrosConseguidos.textContent =
    estadoCarrera.logrosConseguidos.length;

  betaMedallasTotales.textContent =
    totalMedallas;

  betaOrosTotales.textContent =
    medallero.oros || 0;

  guardarCarrera(estadoCarrera);
  mostrarPantalla(
    pantallaBetaSuperada
  );
}

function seguirCarreraTrasBetaSuperada() {
  actualizarHubCarrera();
  mostrarPantalla(pantallaCarrera);
}

function nuevaCarreraTrasBetaSuperada() {
  const confirmar = window.confirm(
    "¿Quieres empezar una Carrera nueva? " +
    "Se borrará todo el progreso de la Carrera actual."
  );

  if (!confirmar) {
    return;
  }

  const nueva = crearEstadoInicialCarrera();
  guardarCarrera(nueva);
  estadoCarrera = nueva;
  iniciarModoCarrera();
}


function obtenerMejorPaisCarrera() {
  return Object.entries(
    estadoCarrera.progresoPaises || {}
  )
    .map(([codigo, progreso]) => {
      const pais =
        PAISES.find(
          (item) =>
            item.codigo === codigo
        );

      const total =
        (progreso.oros || 0) +
        (progreso.platas || 0) +
        (progreso.bronces || 0);

      return {
        nombre: pais?.nombre || codigo,
        total: total,
        oros: progreso.oros || 0
      };
    })
    .sort(
      (a, b) =>
        b.total - a.total ||
        b.oros - a.oros
    )[0] || {
      nombre: "Sin datos",
      total: 0,
      oros: 0
    };
}

async function generarImagenResumenCarrera() {
  const canvas = canvasCompartirResultado;
  const contexto = canvas.getContext("2d");

  if (!contexto) {
    throw new Error(
      "El navegador no permite crear el canvas."
    );
  }

  const ancho = canvas.width;
  const alto = canvas.height;
  const medallero = estadoCarrera.medalleroTotal;
  const total =
    medallero.oros +
    medallero.platas +
    medallero.bronces;
  const logros =
    obtenerLogrosDisponiblesCarrera()
      .filter((logro) =>
        estadoCarrera.logrosConseguidos.includes(
          logro.id
        )
      ).length;
  const mejorPais = obtenerMejorPaisCarrera();
  const nombre =
    estadoCarrera.nombreDelegacion ||
    "Tu delegación";

  contexto.clearRect(0, 0, ancho, alto);

  const fondo = contexto.createLinearGradient(
    0,
    0,
    0,
    alto
  );
  fondo.addColorStop(0, "#142957");
  fondo.addColorStop(1, "#07142f");
  contexto.fillStyle = fondo;
  contexto.fillRect(0, 0, ancho, alto);

  contexto.strokeStyle = "#f4c63f";
  contexto.lineWidth = 5;
  dibujarRectanguloRedondeado(
    contexto,
    42,
    42,
    ancho - 84,
    alto - 84,
    34
  );
  contexto.stroke();

  contexto.textAlign = "center";
  contexto.fillStyle = "#f4c63f";
  contexto.font = "700 30px Arial";
  contexto.fillText("ROAD TO GOLD", ancho / 2, 115);

  contexto.fillStyle = "#ffffff";
  contexto.font = "800 48px Arial";
  contexto.fillText("CARRERA · FASE BETA", ancho / 2, 180);

  contexto.fillStyle = "#aebbd5";
  contexto.font = "600 27px Arial";
  contexto.fillText(
    ajustarTextoCanvas(contexto, nombre, 820),
    ancho / 2,
    230
  );

  contexto.fillStyle = "#f4c63f";
  contexto.font = "900 112px Arial";
  contexto.fillText(String(total), ancho / 2, 380);

  contexto.fillStyle = "#ffffff";
  contexto.font = "700 30px Arial";
  contexto.fillText("MEDALLAS ACUMULADAS", ancho / 2, 425);

  const medallas = [
    ["🥇", medallero.oros, "OROS"],
    ["🥈", medallero.platas, "PLATAS"],
    ["🥉", medallero.bronces, "BRONCES"]
  ];

  medallas.forEach(([icono, valor, etiqueta], indice) => {
    const x = 195 + indice * 345;
    contexto.fillStyle = "rgba(255,255,255,0.055)";
    dibujarRectanguloRedondeado(
      contexto,
      x - 135,
      470,
      270,
      145,
      22
    );
    contexto.fill();
    contexto.fillStyle = "#ffffff";
    contexto.font = "700 35px Arial";
    contexto.fillText(`${icono} ${valor}`, x, 530);
    contexto.fillStyle = "#aebbd5";
    contexto.font = "700 18px Arial";
    contexto.fillText(etiqueta, x, 573);
  });

  const datos = [
    ["JJOO DISPUTADOS", estadoCarrera.juegosDisputados],
    ["LOGROS", logros],
    ["NIVEL", "8 · MÁXIMO BETA"]
  ];

  datos.forEach(([etiqueta, valor], indice) => {
    const y = 700 + indice * 135;
    contexto.fillStyle = "rgba(255,255,255,0.055)";
    dibujarRectanguloRedondeado(
      contexto,
      110,
      y,
      ancho - 220,
      105,
      20
    );
    contexto.fill();
    contexto.textAlign = "left";
    contexto.fillStyle = "#aebbd5";
    contexto.font = "700 20px Arial";
    contexto.fillText(etiqueta, 150, y + 42);
    contexto.textAlign = "right";
    contexto.fillStyle = "#ffffff";
    contexto.font = "800 31px Arial";
    contexto.fillText(String(valor), ancho - 150, y + 65);
  });

  contexto.textAlign = "center";
  contexto.fillStyle = "#ffffff";
  contexto.font = "700 25px Arial";
  contexto.fillText(
    `Mejor país: ${ajustarTextoCanvas(contexto, mejorPais.nombre, 600)}`,
    ancho / 2,
    1125
  );
  contexto.fillStyle = "#aebbd5";
  contexto.font = "600 21px Arial";
  contexto.fillText(
    `${mejorPais.total} medallas acumuladas`,
    ancho / 2,
    1162
  );

  contexto.fillStyle = "#f4c63f";
  contexto.font = "800 29px Arial";
  contexto.fillText("@SportsOnData en X", ancho / 2, 1230);
  contexto.fillStyle = "#ffffff";
  contexto.font = "600 24px Arial";
  contexto.fillText(URL_COMPARTIR_ROAD_TO_GOLD, ancho / 2, 1275);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("No se pudo crear la imagen."));
        }
      },
      "image/png"
    );
  });
}

async function compartirResumenCarrera() {
  registrarEventoAnalitica("share_result", { share_surface: "career_summary" });
  const medallero = estadoCarrera.medalleroTotal;
  const total =
    medallero.oros +
    medallero.platas +
    medallero.bronces;
  const logros =
    obtenerLogrosDisponiblesCarrera()
      .filter((logro) =>
        estadoCarrera.logrosConseguidos.includes(
          logro.id
        )
      ).length;
  const mejorPais = obtenerMejorPaisCarrera();
  const texto =
    `He completado la primera fase de mi Carrera ` +
    `en Road to Gold con ${total} medallas, ` +
    `${medallero.oros} oros y ${logros} logros. ` +
    `Mi mejor país ha sido ${mejorPais.nombre} ` +
    `con ${mejorPais.total} medallas.\n\n` +
    `¿Puedes construir una delegación mejor?\n` +
    `Dame tu feedback en @SportsOnData en X.\n` +
    `${URL_COMPARTIR_ROAD_TO_GOLD}`;

  botonCompartirCarrera.disabled = true;

  try {
    const blob = await generarImagenResumenCarrera();
    const archivo = new File(
      [blob],
      "road-to-gold-carrera.png",
      { type: "image/png" }
    );

    if (
      navigator.share &&
      navigator.canShare?.({ files: [archivo] })
    ) {
      await navigator.share({
        title: "Mi Carrera en Road to Gold",
        text: texto,
        files: [archivo]
      });
      return;
    }

    descargarImagenResultado(blob);

    try {
      await navigator.clipboard.writeText(texto);
      window.alert(
        "Imagen descargada y resumen copiado."
      );
    } catch (errorPortapapeles) {
      window.prompt(
        "La imagen se ha descargado. Copia este resultado:",
        texto
      );
    }
  } catch (error) {
    if (error?.name !== "AbortError") {
      console.error(
        "Error al compartir la Carrera:",
        error
      );
      window.prompt("Copia este resultado:", texto);
    }
  } finally {
    botonCompartirCarrera.disabled = false;
  }
}



const CODIGOS_SORTEO_NIVEL6 = [
  "JPN",
  "GBR",
  "CAN"
];

const CODIGOS_ELECCION_NIVEL6 = [
  "RSA",
  "ROU"
];

let intervaloSorteoNivel6 = null;
let paisTemporalSorteoNivel6 = null;
let paisElegidoTemporalNivel6 = null;
let sorteoNivel6EnCurso = false;

function obtenerPaisesNivel6(codigos) {
  return codigos
    .map(obtenerPaisPorCodigo)
    .filter(Boolean);
}

function obtenerCodigosSorteoDisponiblesNivel6() {
  return CODIGOS_SORTEO_NIVEL6.filter(
    (codigo) =>
      !estadoCarrera.paisesDesbloqueados.includes(
        codigo
      )
  );
}

function mostrarErrorDatosNivel6(codigosFaltantes) {
  mensajeDatosNivel6.classList.remove(
    "oculto"
  );

  mensajeDatosNivel6.textContent =
    "Faltan en datos/paises.js los países: " +
    codigosFaltantes.join(", ") +
    ". Añádelos con sus notas definitivas para " +
    "poder completar esta recompensa.";
}

function ocultarErrorDatosNivel6() {
  mensajeDatosNivel6.classList.add(
    "oculto"
  );

  mensajeDatosNivel6.textContent = "";
}

function comprobarDatosNivel6() {
  const codigosNecesarios = [
    ...CODIGOS_SORTEO_NIVEL6,
    ...CODIGOS_ELECCION_NIVEL6
  ];

  const codigosFaltantes =
    codigosNecesarios.filter(
      (codigo) =>
        !obtenerPaisPorCodigo(codigo)
    );

  return codigosFaltantes;
}

function reiniciarVistaNivel6() {
  faseSorteoNivel6.classList.remove(
    "oculto"
  );

  faseEleccionNivel6.classList.add(
    "oculto"
  );

  faseResumenNivel6.classList.add(
    "oculto"
  );

  botonIniciarSorteoNivel6.disabled =
    false;

  botonIniciarSorteoNivel6.textContent =
    "Iniciar sorteo";

  const nombresPaisesDisponibles =
    obtenerPaisesNivel6(
      obtenerCodigosSorteoDisponiblesNivel6()
    ).map((pais) => pais.nombre);

  nombrePaisSorteoNivel6.textContent =
    nombresPaisesDisponibles.join(" · ") ||
    "Todos los países ya están desbloqueados";

  textoEstadoSorteoNivel6.textContent =
    "Pulsa para iniciar el sorteo";

  banderaSorteoNivel6.style.display =
    "none";

  banderaAlternativaSorteoNivel6.style.display =
    "grid";

  banderaAlternativaSorteoNivel6.textContent =
    "?";

  paisTemporalSorteoNivel6 = null;
  paisElegidoTemporalNivel6 = null;
  sorteoNivel6EnCurso = false;
}

function prepararBanderasEleccionNivel6() {
  const sudafrica =
    obtenerPaisPorCodigo("RSA");

  const rumania =
    obtenerPaisPorCodigo("ROU");

  if (sudafrica) {
    cargarBandera(
      banderaSudafricaNivel6,
      banderaAlternativaSudafricaNivel6,
      sudafrica
    );
  }

  if (rumania) {
    cargarBandera(
      banderaRumaniaNivel6,
      banderaAlternativaRumaniaNivel6,
      rumania
    );
  }
}

function abrirModalRecompensaNivel6() {
  reiniciarVistaNivel6();
  ocultarErrorDatosNivel6();

  const codigosFaltantes =
    comprobarDatosNivel6();

  if (codigosFaltantes.length > 0) {
    mostrarErrorDatosNivel6(
      codigosFaltantes
    );

    botonIniciarSorteoNivel6.disabled =
      true;
  }

  prepararBanderasEleccionNivel6();

  modalRecompensaNivel6.classList.remove(
    "oculto"
  );
}

function cerrarModalRecompensaNivel6() {
  if (intervaloSorteoNivel6) {
    clearInterval(
      intervaloSorteoNivel6
    );

    intervaloSorteoNivel6 = null;
  }

  modalRecompensaNivel6.classList.add(
    "oculto"
  );
}

function mostrarPaisEnRuletaNivel6(pais) {
  if (!pais) {
    return;
  }

  cargarBandera(
    banderaSorteoNivel6,
    banderaAlternativaSorteoNivel6,
    pais
  );

  nombrePaisSorteoNivel6.textContent =
    pais.nombre;
}

function iniciarSorteoNivel6() {
  if (sorteoNivel6EnCurso) {
    return;
  }

  const codigosDisponibles =
    obtenerCodigosSorteoDisponiblesNivel6();

  const paisesDisponibles =
    obtenerPaisesNivel6(
      codigosDisponibles
    );

  const codigosFaltantes =
    codigosDisponibles.filter(
      (codigo) =>
        !obtenerPaisPorCodigo(codigo)
    );

  if (codigosFaltantes.length > 0) {
    mostrarErrorDatosNivel6(
      codigosFaltantes
    );

    return;
  }

  if (paisesDisponibles.length === 0) {
    mensajeDatosNivel6.classList.remove(
      "oculto"
    );

    mensajeDatosNivel6.textContent =
      "Todos los países de este sorteo ya están desbloqueados.";

    return;
  }

  sorteoNivel6EnCurso = true;
  botonIniciarSorteoNivel6.disabled =
    true;

  botonIniciarSorteoNivel6.textContent =
    "Sorteando...";

  textoEstadoSorteoNivel6.textContent =
    "Buscando un nuevo país para la delegación";

  let indiceVisual = 0;
  let cambiosRealizados = 0;

  intervaloSorteoNivel6 = setInterval(
    () => {
      mostrarPaisEnRuletaNivel6(
        paisesDisponibles[indiceVisual]
      );

      indiceVisual =
        (indiceVisual + 1) %
        paisesDisponibles.length;

      cambiosRealizados += 1;

      if (cambiosRealizados >= 18) {
        clearInterval(
          intervaloSorteoNivel6
        );

        intervaloSorteoNivel6 = null;

        const indiceGanador =
          Math.floor(
            Math.random() *
            paisesDisponibles.length
          );

        paisTemporalSorteoNivel6 =
          paisesDisponibles[
            indiceGanador
          ];

        mostrarPaisEnRuletaNivel6(
          paisTemporalSorteoNivel6
        );

        textoEstadoSorteoNivel6.textContent =
          "¡Nuevo país desbloqueado!";

        botonIniciarSorteoNivel6.textContent =
          "Continuar";

        botonIniciarSorteoNivel6.disabled =
          false;

        sorteoNivel6EnCurso = false;
      }
    },
    110
  );
}

function continuarTrasSorteoNivel6() {
  if (!paisTemporalSorteoNivel6) {
    iniciarSorteoNivel6();
    return;
  }

  faseSorteoNivel6.classList.add(
    "oculto"
  );

  faseEleccionNivel6.classList.remove(
    "oculto"
  );
}

function gestionarBotonSorteoNivel6() {
  if (paisTemporalSorteoNivel6) {
    continuarTrasSorteoNivel6();
    return;
  }

  iniciarSorteoNivel6();
}

function elegirSegundoPaisNivel6(
  codigoPais
) {
  if (
    !CODIGOS_ELECCION_NIVEL6.includes(
      codigoPais
    )
  ) {
    return;
  }

  const pais =
    obtenerPaisPorCodigo(codigoPais);

  if (!pais) {
    mostrarErrorDatosNivel6([
      codigoPais
    ]);

    return;
  }

  paisElegidoTemporalNivel6 = pais;

  nombrePaisAleatorioResumenNivel6.textContent =
    paisTemporalSorteoNivel6.nombre;

  nombrePaisElegidoResumenNivel6.textContent =
    paisElegidoTemporalNivel6.nombre;

  faseEleccionNivel6.classList.add(
    "oculto"
  );

  faseResumenNivel6.classList.remove(
    "oculto"
  );
}

function completarRecompensaNivel6() {
  if (
    !paisTemporalSorteoNivel6 ||
    !paisElegidoTemporalNivel6
  ) {
    return;
  }

  const nuevosPaises = [
    paisTemporalSorteoNivel6.codigo,
    paisElegidoTemporalNivel6.codigo
  ];

  nuevosPaises.forEach((codigoPais) => {
    if (
      !estadoCarrera.paisesDesbloqueados.includes(
        codigoPais
      )
    ) {
      estadoCarrera.paisesDesbloqueados.push(
        codigoPais
      );
    }
  });

  if (
    !estadoCarrera.deportesDesbloqueados.includes(
      "piraguismo"
    )
  ) {
    estadoCarrera.deportesDesbloqueados.push(
      "piraguismo"
    );
  }

  estadoCarrera.paisAleatorioNivel6 =
    paisTemporalSorteoNivel6.codigo;

  estadoCarrera.paisElegidoNivel6 =
    paisElegidoTemporalNivel6.codigo;

  estadoCarrera.nivel6Completado =
    true;

  completarRecompensaPendiente(
    "nivel_6_dos_paises_ciclismo"
  );

  actualizarHubCarrera();
  cerrarModalRecompensaNivel6();

  setTimeout(
    mostrarSiguienteRecompensaPendiente,
    250
  );
}


let categoriaLogrosActual = "todos";

function abrirPantallaLogros() {
  if (
    !estadoCarrera?.logrosDesbloqueados
  ) {
    return;
  }

  categoriaLogrosActual = "todos";

  filtrosLogros
    .querySelectorAll("[data-categoria-logro]")
    .forEach((boton) => {
      boton.classList.toggle(
        "activo",
        boton.dataset.categoriaLogro ===
          "todos"
      );
    });

  renderizarPantallaLogros();
  mostrarPantalla(pantallaLogros);
}

function calcularExperienciaLogrosConseguidos() {
  return obtenerLogrosDisponiblesCarrera().reduce(
    (total, logro) => {
      if (
        estadoCarrera.logrosConseguidos.includes(
          logro.id
        )
      ) {
        return total + logro.experiencia;
      }

      return total;
    },
    0
  );
}

function renderizarPantallaLogros() {
  const logrosDisponiblesCarrera =
    obtenerLogrosDisponiblesCarrera();

  const disponibles =
    logrosDisponiblesCarrera.length;

  const conseguidos =
    logrosDisponiblesCarrera.filter(
      (logro) =>
        estadoCarrera.logrosConseguidos.includes(
          logro.id
        )
    ).length;

  cantidadLogrosConseguidos.textContent =
    conseguidos;

  cantidadLogrosDisponibles.textContent =
    disponibles;

  porcentajeLogros.textContent =
    disponibles > 0
      ? `${Math.round(
          conseguidos / disponibles * 100
        )} %`
      : "0 %";

  experienciaTotalLogros.textContent =
    `${calcularExperienciaLogrosConseguidos()} EXP`;

  const logrosFiltrados =
    obtenerLogrosActivosPorCategoria(
      categoriaLogrosActual
    );

  listaLogros.innerHTML =
    logrosFiltrados.map((logro) => {
      const conseguido =
        estadoCarrera.logrosConseguidos.includes(
          logro.id
        );

      const detalle =
        estadoCarrera.detalleLogros[
          logro.id
        ];

      const textoDetalle =
        conseguido && detalle
          ? `Conseguido en la edición ` +
            `${detalle.edicion}`
          : obtenerNombreCategoriaLogro(
              logro.categoria
            );

      return `
        <article
          class="tarjeta-logro ${
            conseguido
              ? "logro-conseguido"
              : "logro-bloqueado"
          }"
        >
          <div class="icono-tarjeta-logro">
            ${
              conseguido
                ? "✓"
                : obtenerIconoCategoriaLogro(
                    logro.categoria
                  )
            }
          </div>

          <div class="contenido-tarjeta-logro">
            <div class="cabecera-tarjeta-logro">
              <strong>${logro.nombre}</strong>

              <span class="exp-tarjeta-logro">
                ${logro.recompensa ? (logro.experiencia?`+${logro.experiencia} EXP · Recompensa especial`:"Recompensa especial") : logro.id==="equilibrio_perfecto"&&!conseguido ? "100 EXP por oro" : logro.experiencia ? `+${logro.experiencia} EXP` : "Logro"}
              </span>
            </div>

            <div class="descripcion-logro-c2150">${descripcionRecordLogroC2142(logro)}</div>
            ${logro.recompensa ? `<p class="recompensa-sedes-c2136"><strong>Recompensa:</strong> ${logro.recompensa}${logro.id===LOGRO_SIN_MEDALLA_C2140B&&estadoCarrera.logrosConseguidos.includes(logro.id)?` ${textoPremioMedalleroC2140b()}`:logro.id===LOGRO_POLIVALENCIA_MEDALLAS_C2165&&conseguido?` ${textoPremioEquipoC2165()}`:""}</p>` : ""}

            <small>${textoDetalle}</small>

            ${crearHtmlProgresoLogro(logro)}
          </div>
        </article>
      `;
    }).join("");
}

function cambiarCategoriaLogros(
  categoria,
  botonPulsado
) {
  categoriaLogrosActual = categoria;

  filtrosLogros
    .querySelectorAll("[data-categoria-logro]")
    .forEach((boton) => {
      boton.classList.toggle(
        "activo",
        boton === botonPulsado
      );
    });

  renderizarPantallaLogros();
}

function mostrarLogrosResultadoCarrera() {
  resumenLogrosConseguidos.classList.add("oculto");
  listaLogrosConseguidos.innerHTML = "";
}

function borrarCarreraGuardada() {
  const confirmar = window.confirm(
    "¿Seguro que quieres borrar toda la Carrera?"
  );

  if (!confirmar) {
    return;
  }

  const nueva = crearEstadoInicialCarrera();
  guardarCarrera(nueva);
  estadoCarrera = nueva;
  iniciarModoCarrera();
}


function crearRegistroRecordCarrera({
  valor,
  numeroEdicion,
  oros,
  platas,
  bronces,
  pais = null
}) {
  return {
    valor: valor,
    edicion: numeroEdicion,
    nombreDelegacion: estadoCarrera.nombreDelegacion || "",
    fecha: new Date().toISOString(),

    paisCodigo:
      pais?.codigo || "",

    paisNombre:
      pais?.nombre || "",

    oros: oros,
    platas: platas,
    bronces: bronces,
    defensas: 0
  };
}

function comprobarRecordCarrera({
  recordAnterior,
  valorActual,
  tipo,
  nombre,
  numeroEdicion,
  oros,
  platas,
  bronces,
  pais = null,
  experiencia,
  contarDefensa = false
}) {
  if (contarDefensa) {
    if (!(recordAnterior?.valor > 0)) recordAnterior = null;
    if (!recordAnterior && valorActual <= 0) return {nuevoRecord:null,novedad:null,experiencia:0,recordBatido:false,antiguedadSuperada:0};
  }
  const existeRecordAnterior = recordAnterior != null;

  const recordBatido =
    existeRecordAnterior &&
    valorActual > recordAnterior.valor;

  const debeActualizar =
    !existeRecordAnterior ||
    recordBatido;

  if (!debeActualizar) {
    if (contarDefensa && recordAnterior) {
      recordAnterior.defensas =
        (recordAnterior.defensas || 0) + 1;
    }

    return {
      nuevoRecord: recordAnterior,
      novedad: null,
      experiencia: 0,
      recordBatido: false,
      antiguedadSuperada: 0
    };
  }

  const nuevoRecord =
    crearRegistroRecordCarrera({
      valor: valorActual,
      numeroEdicion: numeroEdicion,
      oros: oros,
      platas: platas,
      bronces: bronces,
      pais: pais
    });

  /*
    La primera marca solo establece el récord.
    No aparece como récord batido y no concede EXP.
  */
  if (!recordBatido) {
    return {
      nuevoRecord: nuevoRecord,
      novedad: null,
      experiencia: 0,
      recordBatido: false,
      antiguedadSuperada: 0
    };
  }

  const antiguedadSuperada =
    recordAnterior?.defensas || 0;

  const experienciaConcedida =
    estadoCarrera
      .recordsConExperienciaDesbloqueados
      ? experiencia
      : 0;

  return {
    nuevoRecord: nuevoRecord,

    novedad: {
      tipo: tipo,
      nombre: nombre,
      valor: valorActual,

      oros: oros,
      platas: platas,
      bronces: bronces,

      paisNombre:
        pais?.nombre || "",

      experiencia:
        experienciaConcedida,

      antiguedadSuperada:
        antiguedadSuperada
    },

    experiencia:
      experienciaConcedida,

    recordBatido: true,
    antiguedadSuperada:
      antiguedadSuperada
  };
}

function registrarRecordsGlobalesCarrera({
  numeroEdicion,
  oros,
  platas,
  bronces
}) {
  const novedades = [];

  let experiencia = 0;

  const totalMedallas =
    oros + platas + bronces;

  const resultadoMedallas =
    comprobarRecordCarrera({
      recordAnterior:
        estadoCarrera.recordsGlobales
          .medallas,

      valorActual:
        totalMedallas,

      tipo:
        "record_global_medallas",

      nombre:
        "Récord absoluto de medallas",

      numeroEdicion:
        numeroEdicion,

      oros:
        oros,

      platas:
        platas,

      bronces:
        bronces,

      experiencia:
        EXP_RECORD_GLOBAL
    });

  estadoCarrera.recordsGlobales.medallas =
    resultadoMedallas.nuevoRecord;

  if (resultadoMedallas.novedad) {
    novedades.push(
      resultadoMedallas.novedad
    );
  }

  experiencia +=
    resultadoMedallas.experiencia;


  const resultadoOros =
    comprobarRecordCarrera({
      recordAnterior:
        estadoCarrera.recordsGlobales.oros,

      valorActual:
        oros,

      tipo:
        "record_global_oros",

      nombre:
        "Récord absoluto de oros",

      numeroEdicion:
        numeroEdicion,

      oros:
        oros,

      platas:
        platas,

      bronces:
        bronces,

      experiencia:
        EXP_RECORD_GLOBAL
    });

  estadoCarrera.recordsGlobales.oros =
    resultadoOros.nuevoRecord;

  if (resultadoOros.novedad) {
    novedades.push(
      resultadoOros.novedad
    );
  }

  experiencia +=
    resultadoOros.experiencia;

  return {
    novedades: novedades,
    experiencia: experiencia
  };
}

function registrarRecordsDeporteCarrera({
  resultado,
  progresoDeporte,
  numeroEdicion
}) {
  const novedades = [];

  let experiencia = 0;

  const medallasResultado =
    resultado.oros +
    resultado.platas +
    resultado.bronces;

  const resultadoMedallas =
    comprobarRecordCarrera({
      recordAnterior:
        progresoDeporte.recordMedallas,

      valorActual:
        medallasResultado,

      tipo:
        "record_deporte_medallas",

      nombre:
        `Récord de medallas en ` +
        `${resultado.deporte.nombre}`,

      numeroEdicion:
        numeroEdicion,

      oros:
        resultado.oros,

      platas:
        resultado.platas,

      bronces:
        resultado.bronces,

      pais:
        resultado.pais,

      experiencia:
        EXP_RECORD_DEPORTE,

      contarDefensa: true
    });

  progresoDeporte.recordMedallas =
    resultadoMedallas.nuevoRecord;

  if (resultadoMedallas.novedad) {
    novedades.push(
      resultadoMedallas.novedad
    );
  }

  experiencia +=
    resultadoMedallas.experiencia;


  const resultadoOros =
    comprobarRecordCarrera({
      recordAnterior:
        progresoDeporte.recordOros,

      valorActual:
        resultado.oros,

      tipo:
        "record_deporte_oros",

      nombre:
        `Récord de oros en ` +
        `${resultado.deporte.nombre}`,

      numeroEdicion:
        numeroEdicion,

      oros:
        resultado.oros,

      platas:
        resultado.platas,

      bronces:
        resultado.bronces,

      pais:
        resultado.pais,

      experiencia:
        EXP_RECORD_DEPORTE,

      contarDefensa: true
    });

  progresoDeporte.recordOros =
    resultadoOros.nuevoRecord;

  if (resultadoOros.novedad) {
    novedades.push(
      resultadoOros.novedad
    );
  }

  experiencia +=
    resultadoOros.experiencia;

  return {
    novedades: novedades,
    experiencia: experiencia
  };
}


let ultimoRegistroCarrera = null;
function registrarResultadosCarrera() {
  if (modoJuegoActual !== MODO_CARRERA || !estadoCarrera) return null;
  if (registroCarreraEnCurso) throw new Error('Ya se está registrando una edición.');
  if (ultimoRegistroCarrera?.resultados === resultadosJuegos && ultimoRegistroCarrera.estado === estadoCarrera) return ultimoRegistroCarrera.resumen;
  const anterior = estadoCarrera;
  estadoCarrera = structuredClone(anterior);
  registroCarreraEnCurso = true;
  try {
    const resumen = registrarResultadosCarreraInterno();
    RTGRetrocesoCarrera.registrar(estadoCarrera);
    registroCarreraEnCurso = false;
    RTGGuardado.escribir(estadoCarrera);
    ultimoRegistroCarrera = {resultados: resultadosJuegos, estado: estadoCarrera, resumen};
    return resumen;
  } catch (error) {
    estadoCarrera = anterior;
    throw error;
  } finally { registroCarreraEnCurso = false; }
}

function registrarResultadosCarreraInterno() {
  if (
    modoJuegoActual !== MODO_CARRERA ||
    !estadoCarrera
  ) {
    return null;
  }

  migrarRecordsDeportivosC2165(estadoCarrera);
  RTGRegresoEmblema.migrar(estadoCarrera);
  RTGHistorialDesarrollo.migrar(estadoCarrera);
  const logrosAntesC2147 = new Set(estadoCarrera.logrosConseguidos);
  const premioAntesC2147 = estadoCarrera.premioMedalleroC2140b?.estado;
  const anteriorPeriodico = {coleccion: PAISES.filter(p=>estadoCarrera.paisesDesbloqueados.includes(p.codigo)).map(p=>RTGLegadoAnfitrion.perfilEstructural(p,estadoCarrera)), paises: structuredClone(estadoCarrera.progresoPaises), deportes: structuredClone(estadoCarrera.progresoDeportes), globales: structuredClone(estadoCarrera.recordsGlobales), historial: estadoCarrera.historialEdiciones};
  const nivelAnterior =
    estadoCarrera.nivel;

  /*
    Antes de aumentar el contador comprobamos
    si estos son los primeros JJOO de la Carrera.
  */
  const esPrimeraEdicion =
    estadoCarrera.juegosDisputados === 0;

  let experienciaMedallas = 0;
  let experienciaHitos = 0;
  let experienciaRecords = 0;
  let experienciaLogros = 0;

  const hitosConseguidos = [];
  const recordsBatidos = [];

  const numeroEdicion =
    estadoCarrera.juegosDisputados + 1;


  const sedeEdicion = obtenerSedeCarreraPorEdicion(numeroEdicion);

  let orosEdicion = 0;
  let platasEdicion = 0;
  let broncesEdicion = 0;


  resultadosJuegos.forEach((resultado) => {
    if(resultado.sancionado||resultado.retirado)return;
    const codigoPais =
      resultado.pais.codigo;

    const codigoDeporte =
      resultado.deporte.codigo;

    const medallasResultado =
      resultado.oros +
      resultado.platas +
      resultado.bronces;


    orosEdicion += resultado.oros;
    platasEdicion += resultado.platas;
    broncesEdicion += resultado.bronces;


    /*
      La experiencia ordinaria se entrega
      en todas las ediciones, incluida la primera.
    */
    experienciaMedallas +=
      resultado.oros * EXP_ORO +
      resultado.platas * EXP_PLATA +
      resultado.bronces * EXP_BRONCE;


    if (
      !estadoCarrera.progresoPaises[
        codigoPais
      ]
    ) {
      estadoCarrera.progresoPaises[
        codigoPais
      ] = crearProgresoPaisCarrera();
    }


    if (
      !estadoCarrera.progresoDeportes[
        codigoDeporte
      ]
    ) {
      estadoCarrera.progresoDeportes[
        codigoDeporte
      ] = crearProgresoDeporteCarrera();
    }


    const progresoPais =
      estadoCarrera.progresoPaises[
        codigoPais
      ];

    const progresoDeporte =
      estadoCarrera.progresoDeportes[
        codigoDeporte
      ];


    const resumenRecordsDeporte =
      registrarRecordsDeporteCarrera({
        resultado: resultado,
        progresoDeporte: progresoDeporte,
        numeroEdicion: numeroEdicion
      });

    experienciaRecords +=
      resumenRecordsDeporte.experiencia;

    recordsBatidos.push(
      ...resumenRecordsDeporte.novedades
    );


    /*
      Guardamos cómo estaba el progreso antes
      de incorporar los resultados actuales.
    */
    const paisNoTeniaMedallas =
      progresoPais.oros +
      progresoPais.platas +
      progresoPais.bronces === 0;

    const paisNoTeniaOros =
      progresoPais.oros === 0;

    const deporteNoTeniaOros =
      progresoDeporte.oros === 0;


    /*
      Actualizamos siempre las estadísticas,
      también durante los primeros JJOO.
    */
    progresoPais.participaciones += 1;

    progresoPais.oros += resultado.oros;
    progresoPais.platas += resultado.platas;
    progresoPais.bronces += resultado.bronces;

    if (!progresoPais.porDeporte) {
      progresoPais.porDeporte = {};
    }

    if (!progresoPais.colores) {
      progresoPais.colores = {
        azul: 0,
        verde: 0,
        amarillo: 0,
        naranja: 0,
        rojo: 0
      };
    }

    if (
      !progresoPais.porDeporte[
        codigoDeporte
      ]
    ) {
      progresoPais.porDeporte[
        codigoDeporte
      ] = {
        participaciones: 0,
        oros: 0,
        platas: 0,
        bronces: 0,
        colores: {
          azul: 0,
          verde: 0,
          amarillo: 0,
          naranja: 0,
          rojo: 0
        }
      };
    }

    const progresoPaisDeporte =
      progresoPais.porDeporte[
        codigoDeporte
      ];

    progresoPaisDeporte.participaciones +=
      1;

    progresoPaisDeporte.oros +=
      resultado.oros;

    progresoPaisDeporte.platas +=
      resultado.platas;

    progresoPaisDeporte.bronces +=
      resultado.bronces;

    const colorResultado = resultado.color || "rojo";
    // Las partidas anteriores conservan sus colores históricos.
    progresoPais.colores.naranja ??= 0;
    progresoPaisDeporte.colores ??= { azul: 0, verde: 0, amarillo: 0, naranja: 0, rojo: 0 };
    progresoPaisDeporte.colores.naranja ??= 0;

    if (
      progresoPais.colores[
        colorResultado
      ] !== undefined
    ) {
      progresoPais.colores[
        colorResultado
      ] += 1;
    }

    if (
      progresoPaisDeporte.colores[
        colorResultado
      ] !== undefined
    ) {
      progresoPaisDeporte.colores[
        colorResultado
      ] += 1;
    }


    progresoDeporte.apariciones += 1;

    progresoDeporte.oros += resultado.oros;
    progresoDeporte.platas += resultado.platas;
    progresoDeporte.bronces += resultado.bronces;


    if (
      medallasResultado > 0 &&
      !progresoPais.deportesConMedalla.includes(
        codigoDeporte
      )
    ) {
      progresoPais.deportesConMedalla.push(
        codigoDeporte
      );
    }


    if (
      resultado.oros > 0 &&
      !progresoPais.deportesConOro.includes(
        codigoDeporte
      )
    ) {
      progresoPais.deportesConOro.push(
        codigoDeporte
      );
    }


    /*
      En los primeros JJOO no entregamos
      recompensas por primeros oros o medallas.

      Los resultados sí quedan registrados,
      por lo que tampoco se premiarán
      retroactivamente en otra edición.
    */
    if (esPrimeraEdicion) {
      return;
    }


    /*
      PRIMER ORO CON UN PAÍS

      Si el primer resultado histórico del país
      ya incluye un oro, recibe este premio,
      pero no acumula también primera medalla.
    */
    if (
      resultado.oros > 0 &&
      paisNoTeniaOros
    ) {
      experienciaHitos +=
        EXP_PRIMER_ORO_PAIS;

      hitosConseguidos.push(
        `Primer oro con ` +
        `${resultado.pais.nombre}: ` +
        `+${EXP_PRIMER_ORO_PAIS} EXP`
      );
    } else if (
      medallasResultado > 0 &&
      paisNoTeniaMedallas
    ) {
      /*
        PRIMERA MEDALLA CON UN PAÍS

        Solo se aplica si el resultado no contiene
        también el primer oro de ese país.
      */
      experienciaHitos +=
        EXP_PRIMERA_MEDALLA_PAIS;

      hitosConseguidos.push(
        `Primera medalla con ` +
        `${resultado.pais.nombre}: ` +
        `+${EXP_PRIMERA_MEDALLA_PAIS} EXP`
      );
    }


    /*
      El primer oro deportivo es independiente
      y sí puede acumularse con el primer oro
      conseguido por un país.
    */
    if (
      resultado.oros > 0 &&
      deporteNoTeniaOros
    ) {
      experienciaHitos +=
        EXP_PRIMER_ORO_DEPORTE;

      hitosConseguidos.push(
        `Primer oro en ` +
        `${resultado.deporte.nombre}: ` +
        `+${EXP_PRIMER_ORO_DEPORTE} EXP`
      );
    }
  });


  /*
    LOGRO INAUGURAL

    Se concede una sola vez, al terminar
    la primera edición de la Carrera.
  */
  const codigoLogroInaugural =
    "ceremonia_inauguracion";

  const logroInauguralConseguido =
    estadoCarrera.logrosConseguidos.includes(
      codigoLogroInaugural
    );


  if (
    esPrimeraEdicion &&
    !logroInauguralConseguido
  ) {
    experienciaHitos +=
      EXP_CEREMONIA_INAUGURACION;

    hitosConseguidos.push(
      `Ceremonia de inauguración · ` +
      `Has completado tus primeros Juegos ` +
      `Olímpicos: ` +
      `+${EXP_CEREMONIA_INAUGURACION} EXP`
    );
  }


  const totalMedallasEdicion =
    orosEdicion +
    platasEdicion +
    broncesEdicion;

  const resumenRecordsGlobales =
    registrarRecordsGlobalesCarrera({
      numeroEdicion: numeroEdicion,
      oros: orosEdicion,
      platas: platasEdicion,
      bronces: broncesEdicion
    });

  experienciaRecords +=
    resumenRecordsGlobales.experiencia;

  recordsBatidos.push(
    ...resumenRecordsGlobales.novedades
  );

  const resumenLogros =
    comprobarLogrosEdicion({
      resultados: resultadosJuegos.filter(r=>!r.sancionado&&!r.retirado),
      oros: orosEdicion,
      platas: platasEdicion,
      bronces: broncesEdicion,
      totalMedallas: totalMedallasEdicion,
      recordsBatidos: recordsBatidos,
      rerollUsado: rerollUsadoEnEdicion,
      codigoPaisReroll:
        codigoPaisRerollEnEdicion,
      numeroEdicion: numeroEdicion
    });

  experienciaLogros +=
    resumenLogros.experiencia;


  const experienciaTotal =
    experienciaMedallas +
    experienciaHitos +
    experienciaRecords +
    experienciaLogros;


  const plantillaDisputada = [...RTGLegadoAnfitrion.pool()];
  const estadoAntesLegado={...estadoCarrera};
  estadoCarrera.juegosDisputados += 1;


  estadoCarrera.medalleroTotal.oros +=
    orosEdicion;

  estadoCarrera.medalleroTotal.platas +=
    platasEdicion;

  estadoCarrera.medalleroTotal.bronces +=
    broncesEdicion;


  estadoCarrera.mejorEdicion.oros =
    Math.max(
      estadoCarrera.mejorEdicion.oros,
      orosEdicion
    );

  estadoCarrera.mejorEdicion.medallas =
    Math.max(
      estadoCarrera.mejorEdicion.medallas,
      totalMedallasEdicion
    );



  const registroEdicion = {
    edicion: numeroEdicion,
    nombreDelegacion: estadoCarrera.nombreDelegacion || "",
    fecha: new Date().toISOString(),
    sede: sedeEdicion,
    plantillaActiva: plantillaDisputada,
    plantillaGestion: [...(estadoAntesLegado.plantillaActiva||[])],
    ...(RTGLegadoAnfitrion.plan(estadoAntesLegado)?{clasificacionAnfitrion:RTGLegadoAnfitrion.plan(estadoAntesLegado).anfitrion,paisSustituidoAnfitrion:RTGLegadoAnfitrion.plan(estadoAntesLegado).reemplazado}:{}),
    anio: sedeEdicion?.anio ?? null,
    ciudad: sedeEdicion?.ciudad || "",
    oros: orosEdicion,
    platas: platasEdicion,
    bronces: broncesEdicion,
    total: totalMedallasEdicion,
    experiencia: experienciaTotal,
    rerollUsado: rerollUsadoEnEdicion,
    logros: resumenLogros.logrosNuevos.map(
      (logro) => logro.id
    ),
    recordsBatidos: recordsBatidos.length,
    resultados: resultadosJuegos.map(
      (resultado) => ({
        paisCodigo: resultado.pais.codigo,
        paisNombre: resultado.pais.nombre,
        deporteCodigo:
          resultado.deporte.codigo,
        deporteNombre:
          resultado.deporte.nombre,
        color: resultado.color,
        ...(resultado.anfitrion?{anfitrion:true,notaBase:resultado.notaBase,notaAnfitrion:resultado.notaAnfitrion}:{}),
        ...(resultado.componentes?{notaBase:resultado.notaBase,notaPreAnfitrion:resultado.notaPreAnfitrion,notaCompeticion:resultado.notaCompeticion,notaReferencia:resultado.notaReferencia,componentes:resultado.componentes}:{}),
        ...(resultado.sancionado?{sancionado:true}:{}),
        ...(resultado.retirado?{retirado:true}:{}),
        oros: resultado.oros,
        platas: resultado.platas,
        bronces: resultado.bronces,
        fortunaIndice:
          resultado.sancionado||resultado.retirado?null:resultado.fortuna?.indice ?? null,
        fortunaTexto:
          resultado.fortuna?.texto || "",
        fortunaClase:
          resultado.fortuna?.clase || ""
      })
    )
  };

  try {
  registroEdicion.periodico = RTGPeriodico.generar(registroEdicion, resultadosJuegos.filter(r=>!r.sancionado&&!r.retirado), anteriorPeriodico, recordsBatidos, [...resumenLogros.logrosNuevos, ...(esPrimeraEdicion && estadoCarrera.logrosDesbloqueados && !logroInauguralConseguido ? [{id:codigoLogroInaugural,nombre:"Ceremonia de inauguración"}] : [])]);
  } catch (error) {
    // La edición deportiva sigue siendo válida aunque la redacción falle.
    console.error('No se pudo generar el periódico de la edición', numeroEdicion, error);
    registroEdicion.periodicoError = true;
  }
  registroEdicion.paisesSorteados=RTGEntrenamiento.paisesSorteados(estadoAntesLegado,registroEdicion);
  RTGLegadoAnfitrion.cerrarEdicion(estadoCarrera,registroEdicion,estadoAntesLegado);
  RTGRegresoEmblema.resolver(estadoCarrera,registroEdicion,estadoAntesLegado);
  RTGDesarrolloCarrera.cierre(estadoCarrera,registroEdicion,estadoAntesLegado);
  RTGPorFinGlobales.cerrar(estadoCarrera,registroEdicion,estadoAntesLegado);
  RTGSanLuis.cerrarEdicion(registroEdicion);
  // La portada inaugural conserva su identidad incluso si hay un desarrollo espontáneo.
  if(registroEdicion.edicion===1&&registroEdicion.periodico){const ns=registroEdicion.periodico.noticias,i=ns.findIndex(n=>n.enfoque==='inaugural');if(i>0)ns.unshift(ns.splice(i,1)[0]);}
  estadoCarrera.historialEdiciones.push(
    registroEdicion
  );
  RTGRegresoEmblema.activar(estadoCarrera,registroEdicion,estadoAntesLegado);
  RTGEntrenamiento.cerrar(estadoCarrera,registroEdicion,estadoAntesLegado);
  RTGHistorialDesarrollo.cerrar(estadoCarrera,numeroEdicion,estadoAntesLegado);
  RTGEntrenamiento.historial(estadoCarrera,numeroEdicion);
  RTGDesarrolloCarrera.recuperar(estadoCarrera,registroEdicion,estadoAntesLegado);

  sincronizarLogroAnfitriones(estadoCarrera);
  RTGObjetivosCarrera.registrar(estadoCarrera,registroEdicion);
  if (estadoCarrera.nivel < RTGProgresionCarrera.CONFIG.nivelMaximo) {
    estadoCarrera.experiencia += experienciaTotal;
  }


  procesarSubidasNivelCarrera();
  actualizarProgresionTrasAtenasCarrera();
  sincronizarLogrosHistoricosC2140b(estadoCarrera);
  sincronizarDesbloqueoPlantillaC2147(estadoCarrera);
  RTGCelebracionesCarrera.registrar(estadoCarrera,logrosAntesC2147,premioAntesC2147,numeroEdicion,estadoAntesLegado.careerSanctions||[],recordsBatidos);

  guardarCarrera(estadoCarrera);


  return {
    nivelAnterior: nivelAnterior,
    nivelActual: estadoCarrera.nivel,

    experienciaMedallas:
      experienciaMedallas,

    experienciaHitos:
      experienciaHitos,

    experienciaRecords:
      experienciaRecords,

    experienciaLogros:
      experienciaLogros,

    logros:
      resumenLogros.logrosNuevos,

    experienciaTotal:
      experienciaTotal,

    hitos:
      hitosConseguidos,

    records:
      recordsBatidos,

    esPrimeraEdicion:
      esPrimeraEdicion
  };
}

function crearProgresoPaisCarrera() {
  return {
    participaciones: 0,

    oros: 0,
    platas: 0,
    bronces: 0,

    deportesConMedalla: [],
    deportesConOro: [],

    porDeporte: {},

    colores: {
      azul: 0,
      verde: 0,
      amarillo: 0,
      naranja: 0,
      rojo: 0
    }
  };
}

function crearProgresoDeporteCarrera() {
  return {
    apariciones: 0,

    oros: 0,
    platas: 0,
    bronces: 0,

    recordMedallas: null,
    recordOros: null
  };
}

function procesarSubidasNivelCarrera() {
  const maximo=RTGProgresionCarrera.CONFIG.nivelMaximo;
  if(estadoCarrera.nivel>=maximo)return;
  while(estadoCarrera.nivel<maximo && estadoCarrera.experiencia>=obtenerExperienciaNecesaria(estadoCarrera.nivel)) {
    estadoCarrera.experiencia-=obtenerExperienciaNecesaria(estadoCarrera.nivel);
    estadoCarrera.nivel++;
    aplicarRecompensaNivelCarrera(estadoCarrera.nivel);
  }
  if(estadoCarrera.nivel>=maximo)estadoCarrera.experiencia=0;
}
function aplicarRecompensaNivelCarrera(nivel) {
  if(nivel<=RTGProgresionCarrera.CONFIG.nivelMaximo)RTGProgresionCarrera.sincronizar(estadoCarrera);
}

function obtenerIconoRecordCarrera(tipo) {
  if (
    tipo === "record_global_oros" ||
    tipo === "record_deporte_oros"
  ) {
    return "🥇";
  }

  return "🏆";
}

function mostrarRecordsResultadoCarrera(
  records
) {
  if (!records || records.length === 0) {
    resumenRecordsCarrera.classList.add(
      "oculto"
    );

    listaRecordsCarrera.innerHTML = "";

    return;
  }

  resumenRecordsCarrera.classList.remove(
    "oculto"
  );

  resumenRecordsCarrera.open = false;

  botonDesplegarRecordsCarrera.textContent =
    `Ver récords batidos (${records.length})`;

  listaRecordsCarrera.innerHTML =
    records.map((record) => {
      const pais =
        record.paisNombre
          ? ` con ${record.paisNombre}`
          : "";

      const experiencia =
        record.experiencia > 0
          ? `
            <span class="record-exp">
              +${record.experiencia} EXP
            </span>
          `
          : `
            <span class="record-sin-exp">
              Récord registrado
            </span>
          `;

      return `
        <article class="record-batido-carrera">
          <span class="icono-record-batido">
            ${obtenerIconoRecordCarrera(
              record.tipo
            )}
          </span>

          <div class="contenido-record-batido">
            <strong>
              ${record.nombre}
            </strong>

            <span>
              ${record.valor}${pais}
            </span>

            <small>
              🥇 ${record.oros}
              · 🥈 ${record.platas}
              · 🥉 ${record.bronces}
            </small>
          </div>

          ${experiencia}
        </article>
      `;
    }).join("");
}


function mostrarProgresoResultadoCarrera(
  resumen
) {
  resumenProgresoCarrera.classList.remove(
    "oculto"
  );

  if (detalleExperienciaCarrera) {
    detalleExperienciaCarrera.open = false;
  }

  mostrarRecordsResultadoCarrera(
    resumen.records
  );

  mostrarLogrosResultadoCarrera(
    resumen.logros
  );

  nivelResultadoCarrera.textContent =
    estadoCarrera.nivel;

  experienciaGanadaCarrera.textContent =
    `+${resumen.experienciaTotal} EXP`;


  const lineas = [
    `
      <div>
        <span>Medallas conseguidas</span>
        <strong>
          +${resumen.experienciaMedallas} EXP
        </strong>
      </div>
    `
  ];

  if (resumen.experienciaRecords > 0) {
    lineas.push(`
      <div class="hito-experiencia">
        <strong>Récords batidos</strong>

        <span class="hito-exp">
          +${resumen.experienciaRecords} EXP
        </span>
      </div>
    `);
  }


  if (resumen.experienciaLogros > 0) {
    lineas.push(`
      <div class="hito-experiencia logro-inaugural">
        <strong>Logros conseguidos</strong>

        <span class="hito-exp">
          +${resumen.experienciaLogros} EXP
        </span>
      </div>
    `);
  }


    resumen.hitos.forEach((hito) => {
  const esLogroInaugural =
    hito.startsWith(
      "Ceremonia de inauguración"
    );

  const claseAdicional =
    esLogroInaugural
      ? " logro-inaugural"
      : "";

  const partes = hito.split(":");
  const tituloLogro = partes[0];
  const recompensaLogro = partes.slice(1).join(":").trim();

  lineas.push(`
    <div class="hito-experiencia${claseAdicional}">
      <strong>${tituloLogro}</strong>

      ${
        recompensaLogro
          ? `<span class="hito-exp">${recompensaLogro}</span>`
          : ""
      }
    </div>
  `);
});


  desgloseExperienciaCarrera.innerHTML =
    lineas.join("");


  if (resumen.esPrimeraEdicion) {
    mensajeSubidaNivelCarrera.textContent = "¡Has completado tus primeros Juegos! Sigue jugando para desbloquear dinámicas clave como la gestión de tu delegación o los logros del modo Carrera.";
    mensajeSubidaNivelCarrera.classList.remove("oculto");
  } else if (
    resumen.nivelActual >
    resumen.nivelAnterior
  ) {
    mensajeSubidaNivelCarrera.textContent =
      `¡Has alcanzado el nivel ` +
      `${resumen.nivelActual}! ` +
      (estadoCarrera.recompensasPendientes.length ? `Hay una nueva recompensa esperándote.` : `Tu delegación sigue progresando.`);

    mensajeSubidaNivelCarrera.classList.remove(
      "oculto"
    );
  } else {
    mensajeSubidaNivelCarrera.classList.add(
      "oculto"
    );
  }
}


window.subirNivelCarreraPrueba = function(
  cantidad = 1
) {
  if (!estadoCarrera) {
    estadoCarrera = cargarCarrera();
  }
  if (!estadoCarrera) return null;

  const niveles =
    Math.max(
      1,
      Math.floor(Number(cantidad) || 1)
    );

  for (
    let indice = 0;
    indice < niveles &&
    estadoCarrera.nivel < RTGProgresionCarrera.CONFIG.nivelMaximo;
    indice += 1
  ) {
    estadoCarrera.nivel += 1;

    aplicarRecompensaNivelCarrera(
      estadoCarrera.nivel
    );
  }

  estadoCarrera.experiencia = 0;

  guardarCarrera(estadoCarrera);
  actualizarHubCarrera();
  mostrarSiguienteRecompensaPendiente();

  return estadoCarrera;
};

window.irNivelCarreraPrueba = function(
  nivelObjetivo
) {
  if (!estadoCarrera) {
    estadoCarrera = cargarCarrera();
  }
  if (!estadoCarrera) return null;

  const objetivo =
    Math.min(
      RTGProgresionCarrera.CONFIG.nivelMaximo,
      Math.max(
        estadoCarrera.nivel,
        Math.floor(Number(nivelObjetivo) || 1)
      )
    );

  const diferencia =
    objetivo - estadoCarrera.nivel;

  if (diferencia <= 0) {
    return estadoCarrera;
  }

  return window.subirNivelCarreraPrueba(
    diferencia
  );
};

/* -------------------------------- */
/* REVISIÓN MANUAL DE DESAFÍOS       */
/* -------------------------------- */

let indiceRevisionDesafios = 0;

function actualizarControlesRevisionDesafios() {
  const contador = document.querySelector("#contadorRevisionDesafios");
  if (contador && typeof DESAFIOS_DIARIOS !== "undefined") {
    contador.textContent = `${indiceRevisionDesafios + 1} de ${DESAFIOS_DIARIOS.length}`;
  }
}

function mostrarDesafioRevision(indice) {
  if (typeof DESAFIOS_DIARIOS === "undefined" || !DESAFIOS_DIARIOS.length) return;

  indiceRevisionDesafios =
    ((indice % DESAFIOS_DIARIOS.length) + DESAFIOS_DIARIOS.length) % DESAFIOS_DIARIOS.length;

  desafioForzadoParaPruebas = DESAFIOS_DIARIOS[indiceRevisionDesafios].id;
  configuracionDesafioEnCurso = null;
  ultimoCicloResultadoDesafio = null;
  ultimoResultadoCompartibleDesafio = null;
  modoJuegoActual = MODO_DESAFIO_DIARIO;

  renderizarPantallaDesafioDiario();
  document.querySelector("#controlesRevisionDesafios")?.classList.remove("oculto");
  actualizarControlesRevisionDesafios();
  mostrarPantalla(pantallaDesafioDiario);
}

function abrirRevisionDesafiosPrueba() {
  mostrarDesafioRevision(0);
}

document.querySelector("#botonRevisarDesafiosPrueba")?.addEventListener(
  "click",
  abrirRevisionDesafiosPrueba
);

document.querySelector("#botonDesafioAnteriorPrueba")?.addEventListener(
  "click",
  () => mostrarDesafioRevision(indiceRevisionDesafios - 1)
);

document.querySelector("#botonDesafioSiguientePrueba")?.addEventListener(
  "click",
  () => mostrarDesafioRevision(indiceRevisionDesafios + 1)
);
