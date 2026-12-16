/* Métricas internas de Carrera. Sin efectos sobre el juego ni el guardado. */
const RTGFuerzaPais = (() => {
  const pesos = [0.60, 0.25, 0.15];
  function valorPolivalencia(nota) {
    return nota <= 1 ? 0 : nota <= 4 ? 2.5 : nota <= 6 ? 6 : nota <= 8 ? 8.5 : 10;
  }
  function calcularMetricasFuerzaPais(pais, codigosDeportesContexto) {
    const incidencias = [];
    const avisar = (tipo, codigo) => incidencias.push({tipo, codigo});
    const catalogo = new Map(DEPORTES.map(d => [d.codigo, d]));
    const contexto = codigosDeportesContexto === undefined
      ? DEPORTES.filter(d => d.activo === true).map(d => d.codigo)
      : codigosDeportesContexto;
    const vistos = new Set(), incluidos = [];
    if (!pais || !pais.notas || typeof pais.notas !== 'object') avisar('pais_sin_notas', pais?.codigo ?? null);
    if (!Array.isArray(contexto)) avisar('contexto_invalido', null);
    for (const codigo of Array.isArray(contexto) ? contexto : []) {
      if (vistos.has(codigo)) { avisar('deporte_duplicado', codigo); continue; }
      vistos.add(codigo);
      const deporte = catalogo.get(codigo);
      if (!deporte) { avisar('deporte_inexistente', codigo); continue; }
      if (deporte.activo !== true) { avisar('deporte_inactivo', codigo); continue; }
      const peso = deporte.tamanoSimulacion;
      if (!Number.isFinite(peso) || peso <= 0) { avisar('tamano_invalido', codigo); continue; }
      if (!Object.prototype.hasOwnProperty.call(pais?.notas ?? {}, codigo)) { avisar('nota_faltante', codigo); continue; }
      const nota = pais.notas[codigo];
      if (!Number.isInteger(nota) || nota < 0 || nota > 10) { avisar('nota_invalida', codigo); continue; }
      incluidos.push({codigo, nota, peso});
    }
    const totalPeso = incluidos.reduce((s,d) => s+d.peso,0);
    const n = incluidos.length;
    if (!n) avisar('sin_deportes_validos', null);
    const usefulStrength = n ? incluidos.reduce((s,d) => s+d.nota*(d.peso/totalPeso),0) : 0;
    const versatility = n ? incluidos.reduce((s,d) => s+valorPolivalencia(d.nota),0)/n : 0;
    const mejores = incluidos.map(d => d.nota).sort((a,b)=>b-a).slice(0,3);
    const sumaPesos = pesos.slice(0,mejores.length).reduce((a,b)=>a+b,0);
    const specialization = n ? mejores.reduce((s,v,i)=>s+v*pesos[i],0)/sumaPesos : 0;
    const specializationGap = specialization-usefulStrength;
    const strength = usefulStrength*0.60+versatility*0.30+specialization*0.10;
    return {usefulStrength, versatility, specialization, specializationGap, strength,
      deportesIncluidos: incluidos.map(d=>d.codigo), incidencias, valido: n>0 && incidencias.length===0};
  }
  function calcularCareerStrength(pais,carrera) {
    const m = calcularMetricasFuerzaPais(carrera&&typeof RTGLegadoAnfitrion!=="undefined"?RTGLegadoAnfitrion.perfilEstructural(pais,carrera):pais);
    return {...m, careerStrength:m.strength};
  }
  function calcularContextStrength(pais, codigosDeportes,carrera) {
    const m = calcularMetricasFuerzaPais(carrera&&typeof RTGLegadoAnfitrion!=="undefined"?RTGLegadoAnfitrion.perfilEstructural(pais,carrera):pais, codigosDeportes === undefined ? null : codigosDeportes);
    return {...m, contextStrength:m.strength};
  }
  function auditar(codigosDeportes) {
    const global = codigosDeportes === undefined;
    return PAISES.map(p => ({codigo:p.codigo, pais:p.nombre, activo:p.activo !== false,
      ...(global ? calcularCareerStrength(p) : calcularContextStrength(p,codigosDeportes))}))
      .sort((a,b)=>b.strength-a.strength || a.codigo.localeCompare(b.codigo));
  }
  return Object.freeze({calcularMetricasFuerzaPais, calcularCareerStrength, calcularContextStrength, auditar});
})();
