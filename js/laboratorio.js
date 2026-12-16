/* ROAD TO GOLD · LABORATORIO */
(function () {
  const pantallaLaboratorio = document.querySelector("#pantallaLaboratorio");
  const botonLaboratorio = document.querySelector("#botonLaboratorio");
  const botonVolverInicioLaboratorio = document.querySelector("#botonVolverInicioLaboratorio");
  const selectorPais = document.querySelector("#selectorPaisLaboratorio");
  const selectorDeporte = document.querySelector("#selectorDeporteLaboratorio");
  const resultado = document.querySelector("#resultadoLaboratorio");
  const bandera = document.querySelector("#banderaResultadoLaboratorio");
  const fallbackBandera = document.querySelector("#fallbackBanderaResultadoLaboratorio");
  const nombreCombinacion = document.querySelector("#nombreCombinacionLaboratorio");
  const puntoResultado = document.querySelector("#puntoResultadoLaboratorio");
  const textoResultado = document.querySelector("#textoResultadoLaboratorio");
  const descripcionResultado = document.querySelector("#descripcionResultadoLaboratorio");
  const tituloPerfil = document.querySelector("#tituloPerfilLaboratorio");
  const resumenPerfil = document.querySelector("#resumenPerfilLaboratorio");
  const selectorPerfil = document.querySelector("#selectorPerfilLaboratorio");
  const ayudaPerfil = document.querySelector("#ayudaPerfilLaboratorio");
  const gruposPerfil = document.querySelector("#gruposPerfilLaboratorio");

  if (!pantallaLaboratorio || !selectorPais || !selectorDeporte) return;

  const ETIQUETAS = {
    azul: "Especialista",
    verde: "Buena elección",
    amarillo: "Puede sumar",
    naranja: "Apuesta arriesgada",
    rojo: "Nivel muy débil"
  };

  const DESCRIPCIONES = {
    azul: "Una de las combinaciones más potentes del juego.",
    verde: "Una opción sólida y competitiva para este deporte.",
    amarillo: "Puede funcionar, aunque el margen es más reducido.",
    naranja: "Una opción modesta, con posibilidades de sorprender.",
    rojo: "Una medalla sería una hazaña olímpica."
  };

  function paisesActivos() {
    return (typeof PAISES !== "undefined" ? PAISES : [])
      .filter(p => p.activo !== false)
      .sort((a,b) => a.nombre.localeCompare(b.nombre, "es"));
  }

  function deportesActivos() {
    return (typeof DEPORTES !== "undefined" ? DEPORTES : [])
      .filter(d => d.activo === true)
      .sort((a,b) => a.nombre.localeCompare(b.nombre, "es"));
  }

  function nota(pais, codigoDeporte) {
    const valor = Number(pais?.notas?.[codigoDeporte]);
    return Number.isNaN(valor) ? 0 : valor;
  }

  function color(pais, codigoDeporte) {
    const valor = nota(pais, codigoDeporte);
    return obtenerColor(valor, codigoDeporte);
  }

  function paisActual() {
    return paisesActivos().find(p => p.codigo === selectorPais.value) || paisesActivos()[0] || null;
  }

  function deporteActual() {
    return deportesActivos().find(d => d.codigo === selectorDeporte.value) || deportesActivos()[0] || null;
  }

  function montarSelectores() {
    selectorPais.innerHTML = paisesActivos().map(p => `<option value="${p.codigo}">${p.nombre}</option>`).join("");
    selectorDeporte.innerHTML = deportesActivos().map(d => `<option value="${d.codigo}">${d.nombre}</option>`).join("");
  }

  function renderResultado() {
    const pais = paisActual();
    const deporte = deporteActual();
    if (!pais || !deporte) return;

    const c = color(pais, deporte.codigo);
    resultado.className = `panel-laboratorio resultado-laboratorio resultado-${c}`;
    nombreCombinacion.textContent = `${pais.nombre} · ${deporte.nombre}`;
    puntoResultado.className = `punto-color punto-${c}`;
    textoResultado.textContent = `${c.toUpperCase()} · ${ETIQUETAS[c]}`;
    descripcionResultado.textContent = DESCRIPCIONES[c];

    if (typeof cargarBandera === "function") {
      cargarBandera(bandera, fallbackBandera, pais);
    } else {
      bandera.src = rutaBandera(pais.nombre);
      bandera.alt = `Bandera de ${pais.nombre}`;
    }

    if (typeof registrarEventoAnalitica === "function") {
      registrarEventoAnalitica("laboratory_match", {
        country_code: pais.codigo,
        sport_code: deporte.codigo,
        pick_color: c
      });
    }
  }

  function grupoPerfil(c, elementos, etiqueta, porDeporte) {
    const botones = elementos.length
      ? elementos.map(d => `<button type="button" class="chip-deporte-perfil chip-${c}" data-${porDeporte ? "pais" : "deporte"}-lab="${d.codigo}">${d.nombre}</button>`).join("")
      : '<span class="texto-vacio-perfil">Ninguno</span>';
    return `<div class="grupo-perfil-laboratorio grupo-${c}">
      <div class="titulo-grupo-perfil"><span class="punto-color punto-${c}"></span><strong>${etiqueta}</strong><small>${elementos.length}</small></div>
      <div class="chips-grupo-perfil">${botones}</div>
    </div>`;
  }

  function renderPerfil() {
    const pais = paisActual();
    const deporte = deporteActual();
    const porDeporte = selectorPerfil?.value === "deporte";
    if (porDeporte ? !deporte : !pais) return;
    tituloPerfil.textContent = porDeporte ? deporte.nombre : pais.nombre;
    if (ayudaPerfil) ayudaPerfil.textContent = porDeporte ? "Pulsa un país para consultarlo arriba." : "Pulsa un deporte para consultarlo arriba.";
    const grupos = { azul: [], verde: [], amarillo: [], naranja: [], rojo: [] };
    if (porDeporte) {
      paisesActivos().forEach(p => grupos[color(p, deporte.codigo)].push(p));
    } else {
      deportesActivos().forEach(d => grupos[color(pais, d.codigo)].push(d));
    }

    const total = Object.values(grupos).reduce((acc, lista) => acc + lista.length, 0);
    resumenPerfil.innerHTML = `
      <span class="resumen-color-pill resumen-azul">Azul · ${grupos.azul.length}</span>
      <span class="resumen-color-pill resumen-verde">Verde · ${grupos.verde.length}</span>
      <span class="resumen-color-pill resumen-amarillo">Amarillo · ${grupos.amarillo.length}</span>
      <span class="resumen-color-pill resumen-naranja">Naranja · ${grupos.naranja.length}</span>
      <span class="resumen-color-pill resumen-rojo">Rojo · ${grupos.rojo.length}</span>
      <span class="resumen-color-pill resumen-total">${total} ${porDeporte ? "países activos" : "deportes activos"}</span>`;

    gruposPerfil.innerHTML = [
      grupoPerfil("azul", grupos.azul, "Azul", porDeporte),
      grupoPerfil("verde", grupos.verde, "Verde", porDeporte),
      grupoPerfil("amarillo", grupos.amarillo, "Amarillo", porDeporte),
      grupoPerfil("naranja", grupos.naranja, "Naranja", porDeporte),
      grupoPerfil("rojo", grupos.rojo, "Rojo", porDeporte)
    ].join("");
  }

  function renderTodo() {
    renderResultado();
    renderPerfil();
  }

  function abrir() {
    renderTodo();
    if (typeof mostrarPantalla === "function") mostrarPantalla(pantallaLaboratorio);
    if (typeof registrarEventoAnalitica === "function") registrarEventoAnalitica("laboratory_open");
  }

  selectorPais.addEventListener("change", renderTodo);
  selectorDeporte.addEventListener("change", renderTodo);
  selectorPerfil?.addEventListener("change", renderPerfil);

  gruposPerfil.addEventListener("click", e => {
    const boton = e.target.closest("[data-deporte-lab], [data-pais-lab]");
    if (!boton) return;
    if (boton.dataset.paisLab !== undefined) selectorPais.value = boton.dataset.paisLab;
    else selectorDeporte.value = boton.dataset.deporteLab;
    renderTodo();
    resultado.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  botonLaboratorio?.addEventListener("click", abrir);
  botonVolverInicioLaboratorio?.addEventListener("click", () => {
    if (typeof mostrarPantalla === "function") mostrarPantalla(document.querySelector("#pantallaInicio"));
  });

  const botonSedes = document.querySelector("#botonSortearSedesLaboratorio");
  const resultadoSedes = document.querySelector("#resultadoSedesLaboratorio");

  botonSedes?.addEventListener("click", () => {
    if (!resultadoSedes) return;
    // Historial independiente: nunca se llama al generador que guarda Carrera.
    const historial = obtenerSedesHistoricasCarrera().map(clonarSedeCarrera)
      .filter(Boolean).sort((a, b) => a.anio - b.anio);
    const ultima = historial[historial.length - 1];
    const nuevas = [];
    if (ultima) {
      for (let i = 1; i <= 50; i++) {
        const anio = ultima.anio + 4 * i;
        const elegida = sortearSedePonderada(filtrarSedesValidasCarrera(anio, historial));
        if (!elegida) break;
        const sede = clonarSedeCarrera({ ...elegida, anio });
        historial.push(sede);
        nuevas.push(sede);
      }
    }
    resultadoSedes.replaceChildren();
    const resumen = document.createElement("p");
    const totales = CONTINENTES_SEDES_CARRERA.map(c => `${c}: ${nuevas.filter(s => s.continente === c).length}`);
    resumen.textContent = `${nuevas.length}/50 sedes · ${totales.join(" · ")}`;
    resultadoSedes.appendChild(resumen);
    if (nuevas.length < 50) {
      const aviso = document.createElement("p");
      aviso.textContent = "No hay más candidaturas válidas con las reglas actuales.";
      resultadoSedes.appendChild(aviso);
    }
    const lista = document.createElement("ol");
    for (const sede of nuevas) {
      const item = document.createElement("li");
      item.textContent = `${sede.anio} · ${sede.ciudad} (${sede.pais}) · ${sede.continente}`;
      lista.appendChild(item);
    }
    resultadoSedes.appendChild(lista);
  });

  montarSelectores();
  renderTodo();
})();
