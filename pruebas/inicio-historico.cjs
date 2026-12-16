/* Fixture de regresiones escritas para los packs de C2.1.45 y anteriores.
   No se ejecuta en el juego. Conserva composición y RNG históricos. */
module.exports = `function elegirPackInicialHistoricoPruebaC2146(codigo) {
  if (!estadoCarrera || estadoCarrera.potenciaInicial || !POTENCIAS_INICIALES_C201.includes(codigo)) return false;
  const pack = [codigo,...PAISES_COMUNES_C201];
  if (codigosActivosC201(pack).length !== CAPACIDAD_C201) return false;
  Object.assign(estadoCarrera,{potenciaInicial:codigo,emblemCountryId:codigo,inicioProceduralC2146:null,
    paisesDesbloqueados:[...pack],plantillaActiva:[...pack],fasePlantillaC214:'atenas',incorporacionesParisC214:[]});
  guardarCarrera(estadoCarrera);return true;
}`;
