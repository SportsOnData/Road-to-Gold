/* C2.1.53: regreso recurrente con espera de 80 años; sin alterar sorteos ni probabilidades. */
const RTGRegresoEmblema = (()=>{
  const UMBRAL=8, PLAZO=4, COOLDOWN=80, ID='emblemReturn';
  const pais=k=>PAISES.find(p=>p.codigo===k), dep=k=>DEPORTES.find(d=>d.codigo===k);
  const total=r=>(r?.oros||0)+(r?.platas||0)+(r?.bronces||0);
  const valida=r=>r&&!r.sancionado&&!r.retirado;
  const emblema=c=>c?.emblemCountryId||c?.potenciaInicial||'';
  const estado=(c=estadoCarrera)=>c?.regresoEmblemaC2152??null;
  function ausencia(c){const k=emblema(c);if(!k)return 0;let n=0;for(let i=c.historialEdiciones.length-1;i>=0;i--){if(c.historialEdiciones[i].resultados.some(r=>r.paisCodigo===k&&valida(r)))break;n++;}return n;}
  function medallistas(c,k=emblema(c),hasta=c.historialEdiciones.length){return [...new Set(c.historialEdiciones.slice(0,hasta).flatMap(e=>e.resultados.filter(r=>valida(r)&&r.paisCodigo===k&&total(r)>0).map(r=>r.deporteCodigo)))].sort();}
  const tituloEvento=o=>`¿Qué fue de ${pais(o.pais).nombre}?`;
  const anio=(c,n)=>c.historialEdiciones[n-1]?.anio??c.historialEdiciones[n-1]?.sede?.anio;
  const cerrado=o=>['completado','fallido'].includes(o?.estado);
  function inicial(){return {estado:'no_disponible',pais:null,elegibleDesde:null,inicio:null,ausenciaInicial:null,medallistas:[],intentos:[],pausas:[],fin:null,deporte:null,recompensa:0,introVista:false,resolucionVista:false};}
  function migrar(c){if(c.regresoEmblemaC2152!==undefined)return;const o=inicial();if(emblema(c)&&ausencia(c)>=UMBRAL){o.estado='pendiente';o.pais=emblema(c);o.elegibleDesde=c.juegosDisputados-ausencia(c)+UMBRAL;}c.regresoEmblemaC2152=o;}
  function programa(anterior,reg){return RTGLegadoAnfitrion.plan(anterior)?.programa??reg.resultados.map(r=>r.deporteCodigo);}
  function oportunidad(c,reg,o){
    const pool=obtenerColeccionDisponibleCarrera(c).filter(k=>!RTGSanLuis.banPais(k,c)),ds=programa(c,reg),h=RTGLegadoAnfitrion.plan(c)?.anfitrion??RTGLegadoAnfitrion.oportunidad(c,ds)?.codigo;
    if(!pool.includes(o.pais))return false;
    const legal=(k,d)=>dep(d)&&estaActivo(dep(d))&&!RTGSanLuis.banDeporte(k,d,c);
    // Existe una plantilla/draft legal posible, aunque el jugador haya escogido otra.
    // Se respeta también la plaza obligatoria del anfitrión si la hay.
    function completar(reservas){const usados=new Set(reservas.map(x=>x[0])),ocupados=new Set(reservas.map(x=>x[1])),mapa=new Map();
      function asignar(d,vistos){for(const k of pool){if(usados.has(k)||vistos.has(k)||!legal(k,d))continue;vistos.add(k);if(!mapa.has(k)||asignar(mapa.get(k),vistos)){mapa.set(k,d);return true;}}return false;}
      let n=0;for(const d of ds.filter(d=>!ocupados.has(d)))if(asignar(d,new Set()))n++;return n>=(RTGLegadoAnfitrion.plan(c)?.plazas??reg.resultados.length)-reservas.length;}
    return ds.some(d=>!o.medallistas.includes(d)&&legal(o.pais,d)&&!reg.resultados.some(r=>r.paisCodigo===o.pais&&r.deporteCodigo===d&&!valida(r))&&(!h||h===o.pais?completar([[o.pais,d]]):ds.some(dh=>dh!==d&&legal(h,dh)&&completar([[o.pais,d],[h,dh]]))));
  }
  function noticia(reg,o,tipo,titular,texto,r=null){reg.periodico??={edicion:reg.edicion,anio:reg.anio,ciudad:reg.ciudad,leido:false,noticias:[]};reg.periodico.noticias??=[];if(reg.periodico.noticias.some(n=>n.tipo===tipo))return;reg.periodico.noticias.unshift({tipo,pais:pais(o.pais).nombre,paisCodigo:o.pais,deporte:o.deporte?dep(o.deporte).nombre:'',deporteCodigo:o.deporte||'',titular,texto,resultado:{oros:r?.oros||0,platas:r?.platas||0,bronces:r?.bronces||0},...(o.recompensa?{desarrollo:o.recompensa}:{})});}
  // Antes del desarrollo espontáneo: ambas recompensas pueden acumularse hasta 10.
  function resolver(c,reg,anterior){migrar(anterior);const o=structuredClone(estado(anterior));c.regresoEmblemaC2152=o;if(o.estado!=='activo'||reg.edicion<=o.inicio||[...o.intentos,...o.pausas].some(i=>i.edicion===reg.edicion))return;
    if(!oportunidad(anterior,reg,o)){o.pausas.push({edicion:reg.edicion,motivo:RTGSanLuis.banPais(o.pais,anterior)?'Sanción total':'Sin opción legal en un deporte nuevo'});return;}
    const r=reg.resultados.find(x=>valida(x)&&x.paisCodigo===o.pais),exito=Boolean(r&&!o.medallistas.includes(r.deporteCodigo)&&total(r)>0);
    o.intentos.push({edicion:reg.edicion,deporte:r?.deporteCodigo||null,medallas:total(r),exito});
    if(!exito&&o.intentos.length<PLAZO)return;
    o.estado=exito?'completado':'fallido';o.fin=reg.edicion;o.resolucionVista=false;
    if(exito){o.deporte=r.deporteCodigo;o.recompensa=RTGLegadoAnfitrion.cambiarEstructura(c.legadoAnfitrion,o.pais,o.deporte,1);noticia(reg,o,'emblema_regreso_final','Un nuevo capítulo para el emblema',`${pais(o.pais).nombre} consigue su primera medalla de la Carrera en ${dep(o.deporte).nombre}. ${o.recompensa?'El éxito impulsa de forma permanente la disciplina (+1).':'La disciplina ya está en su límite de desarrollo.'}`,r);}
    else noticia(reg,o,'emblema_regreso_final','El regreso tendrá que esperar',`Se agotan las cuatro oportunidades de ${pais(o.pais).nombre} sin una primera medalla en una nueva disciplina. Su historia sigue abierta; no se aplica ningún retroceso deportivo.`,r);
  }
  // Tras los demás cierres: jamás se reserva ni altera el evento principal de esa edición.
  function activar(c,reg,anterior){let o=estado(c);if(!o||!emblema(c))return;const k=emblema(c);
    // Mantener el último ciclo hasta que concurran tanto la espera como la ausencia.
    if(cerrado(o)){
      if(reg.anio-anio(c,o.fin)<COOLDOWN||ausencia(c)<UMBRAL)return;
      if(!Number.isFinite(reg.anio)||!Number.isFinite(anio(c,o.fin)))return;
      const {anteriores=[],...cerradoAnterior}=o;
      o={...inicial(),anteriores:[...anteriores,cerradoAnterior]};c.regresoEmblemaC2152=o;
    }
    if(!['no_disponible','pendiente','elegible'].includes(o.estado))return;if(!pais(k)||!obtenerColeccionDisponibleCarrera(c).includes(k))return;
    const a=ausencia(c); // el historial ya incluye reg
    if(o.estado==='no_disponible'){if(a<UMBRAL)return;Object.assign(o,{estado:'elegible',pais:k,elegibleDesde:reg.edicion});}
    const principal=RTGPorFinGlobales.activa(anterior)||RTGSanLuis.proxima(anterior)||RTGLegadoAnfitrion.plan(anterior)?.especial||c.legadoAnfitrion?.evento?.edicion===reg.edicion||c.desarrolloC2141?.crisis?.inicio===reg.edicion||c.desarrolloC2141?.historialCrisis?.some(x=>x.fin===reg.edicion)||(['completado','fallido'].includes(c.legadoAnfitrion?.objetivo?.estado)&&c.legadoAnfitrion.objetivo.intentos.at(-1)?.edicion===reg.edicion);
    const podios=medallistas(c,k);
    if(principal||!DEPORTES.some(d=>estaActivo(d)&&c.deportesDesbloqueados.includes(d.codigo)&&!podios.includes(d.codigo))){o.estado='pendiente';return;}
    Object.assign(o,{estado:'activo',inicio:reg.edicion,ausenciaInicial:a,medallistas:podios,introVista:false});
    noticia(reg,o,'emblema_regreso_inicio',tituloEvento(o),narrativa(c,o));
  }
  function narrativa(c,o){const nombre=pais(o.pais).nombre,deleg=c.nombreDelegacion||'la delegación';return `${o.ausenciaInicial>=UMBRAL?`${nombre} lleva ${o.ausenciaInicial} ediciones sin competir con ${deleg}.`:`Tras una larga ausencia de los Juegos, ${nombre} vuelve a mirar al futuro de ${deleg}.`} El país que dio identidad al proyecto olímpico busca recuperar su lugar. Una nueva generación quiere escribir un capítulo diferente: consigue una medalla en una disciplina en la que todavía no haya subido al podio con esta delegación.`;}
  function indicador(k,c=estadoCarrera){const o=estado(c);if(o?.estado!=='activo'||o.pais!==k)return null;const n=PLAZO-o.intentos.length;return {corto:'★ Objetivo activo',detalle:`Nuevas fronteras · Medalla en un deporte nuevo · ${n} ${n===1?'edición restante':'ediciones restantes'}`};}
  function actualidad(c){const o=estado(c);if(o?.estado!=='activo')return null;return {texto:`Nuevas fronteras para ${pais(o.pais).nombre}: consigue una medalla en un deporte nuevo.`,detalle:`${PLAZO-o.intentos.length} ${PLAZO-o.intentos.length===1?'edición restante':'ediciones restantes'} (elegibles)`,signo:'•'};}
  function actualizarHub(c=estadoCarrera){const el=id=>document.getElementById(id),o=estado(c),box=el('objetivoEmblemaC2152');if(!box)return;box.classList.toggle('oculto',o?.estado!=='activo');if(o?.estado!=='activo')return;
    el('tituloObjetivoEmblemaC2152').textContent=`Nuevas fronteras para ${pais(o.pais).nombre}`;
    el('estadoObjetivoEmblemaC2152').textContent=`${PLAZO-o.intentos.length} ${PLAZO-o.intentos.length===1?'edición restante':'ediciones restantes'} (elegibles)`;
    el('barraObjetivoEmblemaC2152').value=o.intentos.length;
    el('consultarEmblemaC2153').textContent=`Ver medallero y récords de ${pais(o.pais).nombre}`;
    el('detalleObjetivoEmblemaC2152').textContent=(o.medallistas.length?`Disciplinas ya medallistas: ${o.medallistas.map(d=>dep(d)?.nombre??d).join(', ')}.`:'Aún no tiene medallas en esta Carrera.')+(o.pausas.length?` · ${o.pausas.length} edición(es) sin opción legal, no descontadas.`:'');
  }
  function consultar(){const o=estado();if(!o?.pais)return;RTGLegadoAnfitrion.cerrarModalResolucion();abrirDetallePaisDesdeCatalogo(o.pais);}
  function mostrar(){const c=estadoCarrera,o=estado(c);if(!o||!c||pantallaCarrera.classList.contains('oculto'))return false;const intro=o.inicio!==null&&!o.introVista,fin=['completado','fallido'].includes(o.estado)&&!o.resolucionVista;if(!intro&&!fin)return false;
    const m=document.getElementById('modalLegadoAnfitrionC2138');if(!m||!m.classList.contains('oculto'))return true;
    const exito=o.estado==='completado',titulo=intro?tituloEvento(o):exito?'Un nuevo capítulo':'El regreso tendrá que esperar';
    const texto=intro?narrativa(c,o):exito?`${pais(o.pais).nombre} logra su primera medalla en ${dep(o.deporte).nombre} en ${c.historialEdiciones[o.fin-1].ciudad} ${c.historialEdiciones[o.fin-1].anio}.`:`${pais(o.pais).nombre} no ha conseguido una primera medalla en un deporte nuevo en las cuatro oportunidades. Su historia continúa.`;
    RTGLegadoAnfitrion.modalResolucion('★ PAÍS EMBLEMA',titulo,texto,[{texto:'Continuar',accion:()=>{const nuevo=structuredClone(estado());nuevo[intro?'introVista':'resolucionVista']=true;guardarCambiosPlantillaC214({regresoEmblemaC2152:nuevo});RTGLegadoAnfitrion.cerrarModalResolucion();actualizarHubCarrera();mostrarSiguienteRecompensaPendiente();}},...(intro?[{texto:`Ver medallero y récords de ${pais(o.pais).nombre}`,sec:true,accion:consultar}]:[])]);
    const detalle=document.getElementById('detalleLegadoC2141');detalle.textContent=intro?`${PLAZO-o.intentos.length} ediciones elegibles restantes. Recompensa: +1 permanente en la nueva disciplina (hasta el máximo). Sin penalización si no se consigue.`:exito?(o.recompensa?'+1 permanente · '+dep(o.deporte).nombre:'Nivel máximo alcanzado · sin cambio de nota'):'Sin penalización de nota.';return true;
  }
  function validarUno(c,o,previo=null){const ok=(b)=>{if(!b)throw Error('Regreso del emblema: estado no válido.');},ed=n=>Number.isSafeInteger(n)&&n>=1&&n<=c.juegosDisputados;ok(o&&['no_disponible','elegible','pendiente','activo','completado','fallido'].includes(o.estado)&&Array.isArray(o.medallistas)&&Array.isArray(o.intentos)&&Array.isArray(o.pausas)&&typeof o.introVista==='boolean'&&typeof o.resolucionVista==='boolean'&&[0,1].includes(o.recompensa));
    if(o.estado==='no_disponible'){ok(o.pais===null&&o.inicio===null&&o.elegibleDesde===null&&!o.intentos.length&&!o.pausas.length&&!o.recompensa);return;}
    ok(o.pais===emblema(c)&&c.paisesDesbloqueados.includes(o.pais)&&ed(o.elegibleDesde)&&o.elegibleDesde>=UMBRAL&&ausencia({...c,historialEdiciones:c.historialEdiciones.slice(0,o.elegibleDesde)})>=UMBRAL);
    if(previo)ok(o.elegibleDesde>previo.fin&&Number.isFinite(anio(c,o.elegibleDesde))&&Number.isFinite(anio(c,previo.fin))&&anio(c,o.elegibleDesde)-anio(c,previo.fin)>=COOLDOWN);
    if(['elegible','pendiente'].includes(o.estado)){ok(o.inicio===null&&!o.intentos.length&&!o.pausas.length&&!o.recompensa);return;}
    ok(ed(o.inicio)&&o.inicio>=o.elegibleDesde&&Number.isSafeInteger(o.ausenciaInicial)&&o.ausenciaInicial===ausencia({...c,historialEdiciones:c.historialEdiciones.slice(0,o.inicio)})&&JSON.stringify(o.medallistas)===JSON.stringify(medallistas(c,o.pais,o.inicio))&&o.intentos.length<=PLAZO);
    const seen=new Set();for(const i of [...o.intentos,...o.pausas]){ok(ed(i.edicion)&&i.edicion>o.inicio&&!seen.has(i.edicion));seen.add(i.edicion);}
    ok(o.pausas.every((p,i)=>typeof p.motivo==='string'&&(!i||p.edicion>o.pausas[i-1].edicion)));
    for(const i of o.intentos){const r=c.historialEdiciones[i.edicion-1].resultados.find(r=>r.paisCodigo===o.pais&&valida(r));ok(i.deporte===(r?.deporteCodigo||null)&&i.medallas===total(r)&&i.exito===Boolean(r&&!o.medallistas.includes(r.deporteCodigo)&&total(r)>0));}
    ok(o.intentos.every((i,j)=>!j||i.edicion>o.intentos[j-1].edicion)&&o.intentos.slice(0,-1).every(i=>!i.exito));const ultimo=o.intentos.at(-1),exito=ultimo?.exito===true;
    ok(o.estado==='activo'?(!exito&&o.intentos.length<PLAZO&&o.fin===null&&o.deporte===null&&!o.recompensa):o.estado==='completado'?(exito&&o.fin===ultimo.edicion&&o.deporte===ultimo.deporte):(!exito&&o.intentos.length===PLAZO&&o.fin===ultimo.edicion&&o.deporte===null&&!o.recompensa));
    const limite=o.fin??c.juegosDisputados;ok(seen.size===limite-o.inicio&&[...seen].every(n=>n<=limite));
  }
  function validar(c){const o=estado(c);if(c.regresoEmblemaC2152===undefined)return;
    const anteriores=o?.anteriores??[];if(!Array.isArray(anteriores))throw Error('Regreso del emblema: historial no válido.');
    let previo=null;for(const a of anteriores){if(!cerrado(a)||a.anteriores!==undefined)throw Error('Regreso del emblema: ciclo histórico no válido.');validarUno(c,a,previo);previo=a;}
    if(previo&&o.estado==='no_disponible')throw Error('Regreso del emblema: ciclo actual no válido.');
    validarUno(c,o,previo);
  }
  return {ID,UMBRAL,PLAZO,COOLDOWN,indicador,consultar,estado,ausencia,medallistas,migrar,oportunidad,resolver,activar,actualidad,actualizarHub,mostrar,validar};
})();
