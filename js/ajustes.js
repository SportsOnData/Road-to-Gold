/* Preferencia visual local, independiente del progreso y de la analítica. */
(() => {
  const clave = "rtg_c201_modo_daltonico";
  const control = document.getElementById("modoDaltonico");
  const dialogo = document.getElementById("modalAjustes");
  const boton = document.getElementById("botonAjustes");
  if (!control || !dialogo || !boton) return;
  let activo = false;
  try { activo = localStorage.getItem(clave) === "1"; } catch (_) {}
  const aplicar = valor => {
    document.body.classList.toggle("modo-daltonico", valor);
    control.checked = valor;
  };
  aplicar(activo);
  control.addEventListener("change", () => {
    aplicar(control.checked);
    try { localStorage.setItem(clave, control.checked ? "1" : "0"); } catch (_) {}
  });
  boton.addEventListener("click", () => { if (!dialogo.open) dialogo.showModal(); });
  dialogo.addEventListener("close", () => boton.focus());
})();

/* Herramientas de recuperación disponibles incluso cuando Carrera no arranca. */
(() => {
  const $ = id => document.getElementById(id);
  const campo = $('archivoImportarCarrera');
  if (!campo) return;
  const estado = mensaje => { $('estadoCopiasCarrera').textContent = mensaje; };
  function exportar(respaldo) {
    try {
      const texto = RTGGuardado.textoGuardado(respaldo);
      if (texto === null) { estado('No hay datos para exportar.'); return; }
      const url = URL.createObjectURL(new Blob([texto], {type:'application/json'}));
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = `RTG-Carrera-${respaldo?'respaldo':'principal'}-${new Date().toISOString().slice(0,10)}.json`;
      document.body.append(enlace); enlace.click(); enlace.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      estado('Archivo de Carrera preparado para descargar.');
    } catch (error) { estado(error.message); }
  }
  $('exportarCarrera').addEventListener('click', () => exportar(false));
  $('exportarRespaldoCarrera').addEventListener('click', () => exportar(true));
  $('importarCarrera').addEventListener('click', () => campo.click());
  campo.addEventListener('change', async () => {
    const archivo = campo.files?.[0]; campo.value = '';
    if (!archivo) return;
    try {
      if (archivo.size > 20 * 1024 * 1024) throw new Error('Archivo demasiado grande para el almacenamiento local.');
      const texto = await archivo.text();
      const candidato = RTGGuardado.preparar(texto, true);
      if (!window.confirm(`Importar Carrera de ${candidato.juegosDisputados} ediciones. Se sustituirá la partida principal. Exporta antes la actual si quieres conservarla. ¿Continuar?`)) return;
      RTGGuardado.importar(texto);
      // Reiniciar el contexto de la página evita conservar ventanas o resultados de otra partida.
      window.location.reload();
    } catch (error) { estado('No se ha importado la partida: ' + error.message); }
  });
  $('recuperarCarrera').addEventListener('click', () => {
    try {
      const candidato = RTGGuardado.preparar(RTGGuardado.textoGuardado(true));
      if (!window.confirm(`Recuperar la copia de ${candidato.juegosDisputados} ediciones. Se sustituirá la partida principal. ¿Continuar?`)) return;
      RTGGuardado.recuperar(); window.location.reload();
    } catch (error) { estado('No se ha recuperado la partida: ' + error.message); }
  });
})();
