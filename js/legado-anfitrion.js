/* C2.1.38 · Anfitrión clasificado, legado y modificadores de Carrera.
 * El plan de edición es independiente de la plantilla guardada. Las notas históricas
 * nunca se modifican. Las oportunidades se liquidan antes de expirar sanciones. */
const RTGLegadoAnfitrion = (() => {
  const ID='legado_anfitrion', clamp=n=>Math.max(0,Math.min(10,n));
  const pais=k=>PAISES.find(p=>p.codigo===k), deporte=k=>DEPORTES.find(d=>d.codigo===k);
  const codigo=x=>typeof x==='string'?x:x?.codigo;
  const total=r=>(r?.oros||0)+(r?.platas||0)+(r?.bronces||0);
  const metales=r=>({oros:r?.oros||0,platas:r?.platas||0,bronces:r?.bronces||0});
  const mejor=(r,b)=>r.oros>b.oros||(r.oros===b.oros&&total(r)>total(b));
  const el=id=>document.getElementById(id);
  const clases={'fortuna-muy-positiva':'muy_bueno','fortuna-positiva':'bueno','fortuna-neutral':'neutral','fortuna-negativa':'malo','fortuna-muy-negativa':'muy_malo'};
  const textos={muy_bueno:['Un boom deportivo','El éxito deja una nueva tradición deportiva y una euforia que alcanza al resto del país.'],bueno:['El impulso de jugar en casa','Los buenos resultados impulsan durante varias ediciones la disciplina protagonista.'],neutral:['El legado, a debate','El resultado abre un debate sobre el futuro del programa deportivo.'],malo:['Una disciplina en crisis','La decepción deja un retroceso temporal en la disciplina protagonista.'],muy_malo:['Una crisis de alcance nacional','La decepción deja una huella estructural y un retroceso que alcanza al resto del país.']};
  function sede(c=estadoCarrera){if(!c)return null;const i=c.juegosDisputados;return SEDES_HISTORICAS[i]??c.sedesFuturas?.find(s=>s.anio===SEDES_HISTORICAS.at(-1).anio+4*(i+1-SEDES_HISTORICAS.length))??null;}
  // Antes de la actualización, no existía un registro histórico de toda la colección.
  // Solo recuperamos oportunidades demostrables por plantilla o participación.
  function inicial(c){
    const oportunidades=(c?.historialEdiciones||[]).flatMap(r=>{const s=r.sede||SEDES_HISTORICAS[r.edicion-1],k=s?.codigoPais;return k&&pais(k)&&(r.plantillaActiva?.includes(k)||r.resultados?.some(x=>x.paisCodigo===k))?[{edicion:r.edicion,anio:s.anio,pais:k}]:[];});
    const pendiente=oportunidades.length>=3||(oportunidades.length>=2&&oportunidades[1].anio>=1952);
    return {version:1,oportunidades,estado:pendiente?'pendiente':'no_disponible',aplazamientos:[],evento:null,plan:null,desarrollo:{},temporales:[],objetivo:null};
  }
  const estado=(c=estadoCarrera)=>c?.legadoAnfitrion??inicial(c);
  function migrar(c){c.legadoAnfitrion??=inicial(c);}
  const guardar=l=>guardarCambiosPlantillaC214({legadoAnfitrion:l});
  const editar=f=>{const l=structuredClone(estado());f(l);guardar(l);return l;};
  const plan=(c=estadoCarrera)=>estado(c).plan?.edicion===c?.juegosDisputados+1?estado(c).plan:null;
  const enCurso=()=>Boolean(estadoCarrera&&plan());
  const especial=()=>modoJuegoActual===MODO_CARRERA&&Boolean(plan()?.especial);
  const persistente=()=>modoJuegoActual===MODO_CARRERA&&Boolean(plan()&&(especial()||RTGPorFinGlobales.activa()));
  function deportesPosibles(c){return DEPORTES.filter(d=>estaActivo(d)&&(c.deportesDesbloqueados.includes(d.codigo)||(RTGSanLuis.proxima(c)&&['boxeo','saltos','atletismo','natacion'].includes(d.codigo)))).map(d=>d.codigo);}
  function legal(c,k,d){return !RTGSanLuis.banPais(k,c)&&!RTGSanLuis.banDeporte(k,d,c);}
  function oportunidad(c=estadoCarrera,programa=null){const s=sede(c),p=pais(s?.codigoPais);return c?.potenciaInicial&&p&&estaActivo(p)&&obtenerColeccionDisponibleCarrera(c).includes(p.codigo)&&!RTGSanLuis.banPais(p.codigo,c)&&(programa??deportesPosibles(c)).some(d=>legal(c,p.codigo,codigo(d)))?p:null;}
  // El único país obligatorio actualmente es el anfitrión elegible. Punto de extensión
  // para otras clasificaciones obligatorias, sin confundirlas con meros bonos.
  function obligatorios(c,programa){const h=oportunidad(c,programa);return h?[h.codigo]:[];}
  function sustituir(c,programa,rng=Math.random){const plantilla=[...obtenerPlantillaCarrera(c)],ob=obligatorios(c,programa);let reemplazado=null;for(const k of ob){if(plantilla.includes(k))continue;const candidatos=plantilla.filter(x=>!ob.includes(x));if(!candidatos.length)throw Error('No hay una plaza de plantilla sustituible.');reemplazado=candidatos[Math.floor(rng()*candidatos.length)];plantilla[plantilla.indexOf(reemplazado)]=k;}return {plantilla,reemplazado,anfitrion:ob[0]??null};}
  function barajar(a,rng){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  // Emparejamiento bipartito: no permitir una elección que deje sin deporte legal
  // a alguno de los participantes ya clasificados. Tamaño de draft <= 8.
  function emparejar(c,paises,deportes){
    if(paises.length>deportes.length||new Set(paises).size!==paises.length)return null;
    const ocupados=new Map();
    function colocar(k,vistos){for(const d of deportes){if(vistos.has(d)||!legal(c,k,d))continue;vistos.add(d);if(!ocupados.has(d)||colocar(ocupados.get(d),vistos)){ocupados.set(d,k);return true;}}return false;}
    for(const k of paises)if(!colocar(k,new Set()))return null;
    return new Map([...ocupados].map(([d,k])=>[k,d]));
  }
  function ordenar(c,plantilla,programa,h,evento,rng=Math.random,n=programa.length){
    if(plantilla.length<n)throw Error('No hay suficientes países elegibles para estos Juegos.');
    let orden;
    for(let i=0;i<100;i++){
      const peso=k=>RTGDesarrolloCarrera.pesoPais(k,c)*RTGEntrenamiento.peso(k,c)*RTGPorFinGlobales.pesoPais(k,c,programa);
      orden=plantilla.some(k=>k!==h&&peso(k)>1)?RTGDesarrolloCarrera.ordenarPonderado(plantilla.filter(k=>k!==h),peso,rng):barajar(plantilla.filter(k=>k!==h),rng);
      if(h)orden.splice(Math.floor(rng()*Math.min(n,evento?3:n)),0,h);
      if(emparejar(c,orden.slice(0,n),programa))return orden;
    }
    // Búsqueda determinista de una selección viable si el azar no la encuentra.
    const candidatos=plantilla.filter(k=>k!==h), base=h?[h]:[];
    function buscar(i,sel){if(sel.length===n)return emparejar(c,sel,programa)?sel:null;for(let j=i;j<=candidatos.length-(n-sel.length);j++){const r=buscar(j+1,[...sel,candidatos[j]]);if(r)return r;}return null;}
    const sel=buscar(0,base);if(!sel)throw Error('Las sanciones impiden completar un draft válido con esta plantilla.');
    orden=barajar(sel.filter(k=>k!==h),rng);if(h)orden.splice(Math.floor(rng()*Math.min(n,evento?3:n)),0,h);return [...orden,...barajar(plantilla.filter(k=>!sel.includes(k)),rng)];
  }
  function prioridad(c){return RTGSanLuis.proxima(c)?RTGSanLuis.ID:RTGPorFinGlobales.activa(c)||RTGPorFinGlobales.proxima(c)?RTGPorFinGlobales.ID:null;}
  function candidato(c=estadoCarrera,programa=null){const l=estado(c),h=oportunidad(c,programa);if(!h||l.estado==='preparado')return false;if(l.estado==='consumido')return !l.temporales.length&&l.objetivo?.estado!=='activo'&&l.evento?.finalVisto&&l.evento?.consecuenciaVista!==false&&l.oportunidades.filter(o=>o.edicion>l.evento.edicion).length>=2;const n=l.oportunidades.length+1;return l.estado==='pendiente'||n>=3||(n===2&&sede(c).anio>=1952);}
  function prepararEdicion(deportes,rng=Math.random){
    const c=estadoCarrera, p=plan(c);if(p)return p;
    RTGPorFinGlobales.preparar(rng);
    const programa=deportes.map(codigo), plazas=deportes.plazasEntrenamiento??programa.length, extra=deportes.deporteExtraEntrenamiento, s=sede(c);if(!s)throw Error('La sede debe estar confirmada antes de preparar el draft.');
    const l=structuredClone(estado(c)), n=c.juegosDisputados+1, {plantilla,reemplazado,anfitrion}=sustituir(c,programa,rng);
    let evento=false;
    if(anfitrion){
      const recurrente=l.estado==='consumido';const previsto=candidato(c,programa)&&(!recurrente||l.recurrentePendiente||rng()<.18);
      l.oportunidades.push({edicion:n,anio:s.anio,pais:anfitrion});
      if(previsto){const otro=prioridad(c);if(otro){if(recurrente)l.recurrentePendiente=true;else l.estado='pendiente';l.aplazamientos.push({edicion:n,motivo:otro});}else{if(recurrente){(l.eventosAnteriores??=[]).push({evento:l.evento,objetivo:l.objetivo});l.objetivo=null;l.recurrentePendiente=false;}evento=true;l.estado='preparado';l.evento={edicion:n,anio:s.anio,pais:anfitrion,deporte:null,introVista:false,resultado:null,decision:null,finalVisto:false};}}
    }
    const orden=ordenar(c,plantilla,programa,anfitrion,evento,rng,plazas);
    l.plan={edicion:n,anio:s.anio,anfitrion,plantilla,reemplazado,programa,...(extra?{plazas,deporteExtra:extra}:{}),orden,especial:evento,draft:null,semillaDesarrollo:Math.floor(rng()*4294967296)};
    guardar(l);return l.plan;
  }
  function pool(){return plan()?.plantilla??obtenerPlantillaCarrera();}
  function orden(){return plan()?.orden.map(pais)??mezclar(obtenerPaisesDisponiblesPartida());}
  function viable(p,d){
    if(modoJuegoActual!==MODO_CARRERA||!plan())return true;
    const k=codigo(p),dep=codigo(d), libres=obtenerDeportesLibresDraft().map(codigo).filter(x=>x!==dep);
    const resto=paisesPendientes.slice(0,Math.max(0,cantidadPlazasDraft()-asignaciones.length-1)).map(codigo);
    return resto.length===cantidadPlazasDraft()-asignaciones.length-1&&legal(estadoCarrera,k,dep)&&Boolean(emparejar(estadoCarrera,resto,libres));
  }
  function puedeReroll(p=paisActual){
    if(modoJuegoActual!==MODO_CARRERA||!plan())return true;
    const k=codigo(p), h=plan().anfitrion, libres=obtenerDeportesLibresDraft().map(codigo);
    if(k===h||paisesPendientes.length<cantidadPlazasDraft()-asignaciones.length)return false;
    const resto=paisesPendientes.slice(0,cantidadPlazasDraft()-asignaciones.length).map(codigo);
    if(h&&!asignaciones.some(a=>a.pais.codigo===h)&&!resto.includes(h))return false;
    return Boolean(emparejar(estadoCarrera,resto,libres));
  }
  function asignarAutomatico(paises,deportes){
    const ids=paises.map(codigo),c=estadoCarrera;let deps=deportes.map(codigo);
    if(modoJuegoActual!==MODO_CARRERA||!plan())return deportes.map((d,i)=>({pais:paises[i],deporte:d,color:RTGAnfitrion.color(paises[i],d.codigo)}));
    // Conserva el orden normal cuando es válido; corrige únicamente conflictos legales.
    if(deps.length>ids.length)deps=barajar(deps,Math.random);
    const m=ids.every((k,i)=>legal(c,k,deps[i]))?new Map(ids.map((k,i)=>[k,deps[i]])):emparejar(c,ids,deps);
    if(!m)throw Error('No hay un draft automático válido.');
    return paises.map(p=>{const d=deporte(m.get(p.codigo));return {pais:p,deporte:d,color:RTGAnfitrion.color(p,d.codigo)};});
  }
  function snapshot(actual=paisActual,filas=null){
    if(!persistente())return;
    editar(l=>{l.plan.draft={asignaciones:asignaciones.map(a=>({pais:a.pais.codigo,deporte:a.deporte.codigo,color:a.color})),pendientes:paisesPendientes.map(codigo),actual:codigo(actual)||null,rerollUsado:rerollUsadoEnEdicion,rerollDisponible,esperandoReroll:esperandoPaisReroll,codigoReroll:codigoPaisRerollEnEdicion||'',...(filas?{resultados:filas.map(r=>({...r,pais:r.pais.codigo,deporte:r.deporte.codigo}))}:{})};if(l.plan.especial){const a=asignaciones.find(a=>a.pais.codigo===l.evento.pais);if(a)l.evento.deporte=a.deporte.codigo;}});
  }
  function guardarResultados(filas){if(persistente())snapshot(null,filas);}
  function reanudar(){
    const p=plan(),d=p?.draft;if(!persistente()||!d)return false;
    detenerSorteoSanLuis1904();limpiarTemporizadoresCeremonia();sorteoEnCurso=false;
    deportesPartida=p.programa.map(deporte);paisesPendientes=d.pendientes.map(pais);paisActual=d.actual?pais(d.actual):null;
    // C2.1.45: reclasificar solo drafts sin resultados; conservar ceremonias ya simuladas.
    asignaciones=d.asignaciones.map(a=>({pais:pais(a.pais),deporte:deporte(a.deporte),color:d.resultados?a.color:RTGAnfitrion.color(pais(a.pais),a.deporte)}));
    rerollUsadoEnEdicion=d.rerollUsado;rerollDisponible=d.rerollDisponible;esperandoPaisReroll=d.esperandoReroll;codigoPaisRerollEnEdicion=d.codigoReroll;
    resultadosJuegos=[];actualizarIndicadoresModo();actualizarInformacionDelegacionDraft();renderizarDeportes();RTGEntrenamiento.actualizarDraft();
    for(const a of asignaciones){const t=Array.from(tableroDeportes.children).find(t=>t.dataset.codigo===a.deporte.codigo);if(t)pintarAsignacionDraft(a.deporte,t,a.pais,a.color);}
    botonReroll.classList.toggle('oculto',!estadoCarrera.rerollDesbloqueado);botonReroll.textContent=rerollUsadoEnEdicion?'↻ Reroll utilizado':'↻ Usar reroll';
    if(d.resultados){resultadosJuegos=d.resultados.map(r=>({...r,pais:pais(r.pais),deporte:deporte(r.deporte)}));iniciarCeremoniaJuegos();return true;}
    if(asignaciones.length===cantidadPlazasDraft()){terminarPartida();return true;}
    mostrarPantalla(pantallaJuego);
    if(paisActual){mostrarPaisActual();textoPaisActual.textContent='Elige un deporte libre.';mensajeJuego.textContent='Elige el deporte donde quieres colocar este país.';botonReroll.disabled=!rerollDisponible||!puedeReroll();botonDraftAleatorio.disabled=asignaciones.length>0;actualizarRestriccionesDraft();RTGAnfitrion.mostrarDraft(paisActual);RTGAnfitrion.tutorialDraft(paisActual);}else sacarSiguientePais();
    return true;
  }
  const estructural=(k,d,c=estadoCarrera)=>estado(c).desarrollo[k]?.[d]||0;
  function perfilEstructural(p,c=estadoCarrera){if(!c)return p;const notas={...p.notas};for(const [d,n] of Object.entries(estado(c).desarrollo[p.codigo]||{}))notas[d]=clamp(obtenerNotaPais(p,d)+n);return {...p,notas};}
  function componentes(p,d,c=estadoCarrera){
    const k=codigo(p),base=obtenerNotaPais(typeof p==='string'?pais(p):p,d),l=estado(c),ed=c.juegosDisputados+1;
    const estructural=l.desarrollo[k]?.[d]||0;
    const activas=l.temporales.filter(t=>t.pais===k&&t.desde<=ed&&t.valores.length&&legal(c,k,d));
    const especificos=activas.filter(t=>t.deporte===d).reduce((s,t)=>s+t.valores[0],0),nacional=activas.filter(t=>t.deporte===null).reduce((s,t)=>s+t.valores[0],0);
    const entrenamiento=RTGEntrenamiento.modificador(k,d,c),abandono=RTGEntrenamiento.penalizacion(k,d,c);
    return {base,estructural,especificos,nacional,...(entrenamiento?{entrenamiento}:{}),...(abandono?{abandono}:{}),previa:clamp(base+estructural+especificos+nacional+entrenamiento+abandono)};
  }
  function cambiarEstructura(l,k,d,delta){const base=obtenerNotaPais(pais(k),d),anterior=clamp(base+(l.desarrollo[k]?.[d]||0)),nuevo=clamp(anterior+delta);if(nuevo===anterior)return 0;const mapa=l.desarrollo[k]??={};mapa[d]=nuevo-base;if(!mapa[d])delete mapa[d];if(!Object.keys(mapa).length)delete l.desarrollo[k];return nuevo-anterior;}
  function temporal(l,k,d,desde,valores,fuente){l.temporales.push({id:`${ID}_${fuente}_${desde}_${k}_${d??'nacional'}`,pais:k,deporte:d,desde,valores:[...valores],fuente});}
  function noticia(registro,k,d,titular,texto,resultado,tipo='legado_anfitrion'){
    const n={tipo,pais:pais(k).nombre,paisCodigo:k,deporte:deporte(d).nombre,deporteCodigo:d,titular,texto,resultado:metales(resultado)};
    registro.periodico??={edicion:registro.edicion,anio:registro.anio,ciudad:registro.ciudad,era:registro.anio<1948?'pioneros':registro.anio<1976?'renacimiento':registro.anio<2004?'expansion':registro.anio<2028?'digital':'futuro',leido:false,noticias:[]};
    registro.periodico.noticias.unshift(n);return n;
  }
  function aplicarRama(l,e,registro){
    const r=e.resultado,delta=r==='muy_bueno'||r==='bueno'?1:r==='muy_malo'||r==='malo'?-1:0;
    if(delta){temporal(l,e.pais,e.deporte,e.edicion+1,[2,2,2,1,1,1].map(n=>n*delta),'disciplina');if(r==='muy_bueno'||r==='muy_malo'){e.desarrolloAplicado=cambiarEstructura(l,e.pais,e.deporte,delta);temporal(l,e.pais,null,e.edicion+1,[delta,delta],'nacional');}}
    const [titular]=textos[r];const n=noticia(registro,e.pais,e.deporte,`${pais(e.pais).nombre}: ${titular.toLowerCase()}`,narrativa(e),e.referencia);if(r!=='neutral')n.consecuencia=detalleRama(e);
  }
  function elegibleEnPrograma(c,k,d,programa){return obtenerColeccionDisponibleCarrera(c).includes(k)&&!RTGSanLuis.banPais(k,c)&&programa.some(x=>(d===null||x===d)&&legal(c,k,x));}
  // cAnterior conserva la referencia temporal anterior al cierre: San Luis aún
  // no ha descontado sus sanciones y juegosDisputados apunta a la edición jugada.
  function cerrarEdicion(c,registro,cAnterior){
    const l=structuredClone(estado(cAnterior)), p=l.plan, programa=p?.programa??registro.resultados.map(r=>r.deporteCodigo);
    const n=registro.edicion;
    if(p?.anfitrion&&!registro.resultados.some(r=>r.paisCodigo===p.anfitrion))throw Error("El país anfitrión clasificado falta en los resultados.");
    // Un guardado de San Luis anterior a C2.1.38 puede contener un draft ya
    // iniciado. No se reescribe: la oportunidad se registra y se aplaza si toca.
    if(!p&&oportunidad(cAnterior,programa)&&!l.oportunidades.some(x=>x.edicion===n)){
      const h=oportunidad(cAnterior,programa);l.oportunidades.push({edicion:n,anio:registro.anio,pais:h.codigo});
      if(l.estado!=='consumido'&&candidato(cAnterior,programa)){l.estado='pendiente';l.aplazamientos.push({edicion:n,motivo:'edicion_iniciada_antes_de_actualizar'});}
    }
    for(const t of l.temporales){if(t.desde<=n&&elegibleEnPrograma(cAnterior,t.pais,t.deporte,programa)&&!(t.deporte!==null&&registro.resultados.some(r=>r.paisCodigo===t.pais&&r.deporteCodigo===t.deporte&&(r.sancionado||r.retirado))))t.valores.shift();}
    l.temporales=l.temporales.filter(t=>t.valores.length);
    const o=l.objetivo;
    if(o?.estado==='activo'&&n>o.inicio&&elegibleEnPrograma(cAnterior,o.pais,o.deporte,programa)){
      const r=registro.resultados.find(x=>x.paisCodigo===o.pais&&x.deporteCodigo===o.deporte&&!x.sancionado&&!x.retirado);
      // No participar por decisión/sorteo es una oportunidad perdida; una prohibición real no.
      // La exclusión sobrevenida de San Luis tampoco cuenta como intento de esa combinación.
      const excluido=registro.resultados.some(x=>x.paisCodigo===o.pais&&x.deporteCodigo===o.deporte&&(x.sancionado||x.retirado));
      if(!excluido){const exito=Boolean(r&&mejor(r,o.referencia));o.intentos.push({edicion:n,resultado:r?metales(r):null,exito});if(exito||o.intentos.length===4){o.estado=exito?'completado':'fallido';o.resolucionVista=false;o.desarrolloAplicado=cambiarEstructura(l,o.pais,o.deporte,exito?1:-1);noticia(registro,o.pais,o.deporte,exito?'Una promesa cumplida':'El legado no se consolida',exito?'La combinación mejora su resultado de referencia y consolida su desarrollo deportivo.':'Se agotan las cuatro oportunidades sin superar la marca de los Juegos de casa.',r,'legado_anfitrion_objetivo').desarrollo=o.desarrolloAplicado;}}
    }
    if(p?.especial){
      const e=l.evento,r=registro.resultados.find(x=>x.paisCodigo===e.pais&&!x.sancionado&&!x.retirado);
      if(!r)throw Error('El anfitrión del acontecimiento no tiene una actuación válida.');
      if(e.deporte&&e.deporte!==r.deporteCodigo)throw Error('La combinación del legado no coincide con el draft.');
      e.deporte=r.deporteCodigo;e.referencia=metales(r);e.fortunaIndice=r.fortunaIndice;e.resultado=clasificarLegado(r.fortunaIndice??0,e.referencia,e.deporte);e.finalVisto=false;l.estado='consumido';aplicarRama(l,e,registro);
    }
    // Una edición preparada se liquida una sola vez. Los saves antiguos con un
    // San Luis ya iniciado se terminan con su draft original, sin alterar el pasado.
    l.plan=null;c.legadoAnfitrion=l;
  }
  function puedeExigir(e){return e.referencia.oros<deporte(e.deporte).tamanoSimulacion;}
  // Un pleno no admite mejora: si futuras curvas lo consideran neutral, premiarlo como bueno.
  function clasificarLegado(indice,referencia,codigoDeporte){const rama=clases[clasificarFortuna(indice).clase];return rama==='neutral'&&referencia.oros===deporte(codigoDeporte).tamanoSimulacion?'bueno':rama;}
  function decidir(opcion){
    const c=estadoCarrera,l=structuredClone(estado(c)),e=l.evento;
    if(l.estado!=='consumido'||e?.resultado!=='neutral'||e.decision!==null||!['exigir','cerrar'].includes(opcion)||opcion==='exigir'&&!puedeExigir(e))return false;
    e.decision=opcion;e.finalVisto=true;e.consecuenciaVista=false;
    if(opcion==='exigir')l.objetivo={pais:e.pais,deporte:e.deporte,inicio:e.edicion,referencia:{...e.referencia},intentos:[],estado:'activo'};
    else temporal(l,e.pais,null,e.edicion+1,[-1,-1],'cierre');
    const historial=[...c.historialEdiciones],reg=structuredClone(historial[e.edicion-1]);
    const n=reg.periodico?.noticias.find(n=>n.tipo===ID);if(n)n.texto+=opcion==='exigir'?' La delegación decide exigir una mejora en cuatro oportunidades elegibles.':' La delegación cierra el ciclo. La desilusión por no alcanzar las expectativas de los Juegos de casa afecta al deporte nacional: −1 en todos los deportes durante dos ediciones elegibles.';
    historial[e.edicion-1]=reg;
    guardarCambiosPlantillaC214({legadoAnfitrion:l,historialEdiciones:historial,historialDesarrolloC2152:RTGHistorialDesarrollo.decision(c,l,historial)});return true;
  }
  function cerrarModal(){const m=el('modalLegadoAnfitrionC2138');if(m)m.classList.add('oculto');const app=document.querySelector('.aplicacion');if(app)app.inert=false;}
  function modal(marca,titulo,texto,acciones){const m=el('modalLegadoAnfitrionC2138');if(!m.classList.contains('oculto'))return true;el('marcaLegadoAnfitrionC2138').textContent=marca;el('tituloLegadoAnfitrionC2138').textContent=titulo;el('textoLegadoAnfitrionC2138').textContent=texto;el('contenidoCrisisC2158')?.replaceChildren();const detalle=el('detalleLegadoC2141');if(detalle){detalle.textContent='';detalle.classList.remove('aviso-positivo-c2142','aviso-negativo-c2142');}const a=el('accionesLegadoAnfitrionC2138');a.replaceChildren();for(const x of acciones){const b=document.createElement('button');b.type='button';b.className='boton '+(x.sec?'boton-secundario':'boton-principal');b.textContent=x.texto;b.disabled=Boolean(x.disabled);b.addEventListener('click',()=>{try{if(x.accion()===false)return;}catch(error){avisarErrorGuardado(error);return;}});a.append(b);}m.classList.remove('oculto');const app=document.querySelector('.aplicacion');if(app)app.inert=true;a.children[0]?.focus();return true;}
  function avisoSustitucion(continuar){const h=oportunidad();if(!h||plan()||obtenerPlantillaCarrera().includes(h.codigo))return false;return modal('★ EFECTO ANFITRIÓN',`${h.nombre} es el anfitrión de estos Juegos Olímpicos.`, 'Al estar desbloqueado, participa de forma automática. Si no lo incluyes en la plantilla, sustituirá a un país aleatorio durante estos Juegos.',[{texto:'Volver a la plantilla',sec:true,accion:()=>{cerrarModal();if(estadoCarrera.fasePlantillaC214==='activa')abrirPlantillaC201();else{actualizarHubCarrera();mostrarPantalla(pantallaCarrera);}}},{texto:'Continuar',accion:()=>{cerrarModal();continuar();}}]);}
  function mostrarIntro(continuar){const l=estado(),e=l.evento;if(!especial()||e.introVista)return false;return modal('★ ACONTECIMIENTO OLÍMPICO','El legado de jugar en casa',`${pais(e.pais).nombre} afronta sus Juegos con una oportunidad histórica. El deporte que elijas para el anfitrión podría experimentar un impulso o una crisis duradera según su actuación.`,[{texto:'Afrontar los Juegos',accion:()=>{editar(x=>{x.evento.introVista=true;});cerrarModal();continuar();}}]);}
  function narrativa(e){const p=pais(e.pais).nombre,d=deporte(e.deporte).nombre;return e.resultado==='muy_bueno'?`La hazaña de ${p} en ${d} ante su público ha despertado una ilusión que trasciende esta disciplina.`:e.resultado==='bueno'?`La actuación de ${p} en ${d} ante su público deja un terreno fértil para las próximas generaciones.`:e.resultado==='neutral'?`Los resultados de ${p} en ${d} abren un debate sobre el futuro del programa deportivo.`:e.resultado==='malo'?`Los resultados de ${p} en ${d} han dejado una profunda decepción entre quienes esperaban una celebración en casa.`:`La actuación de ${p} en ${d} ha sacudido al deporte nacional. La federación afronta una etapa difícil tras los Juegos de casa.`;}
  function detalleRama(e){const pos=['muy_bueno','bueno'].includes(e.resultado),n=pos?'+':'−';return `${pais(e.pais).nombre} tendrá ${n}2 en ${deporte(e.deporte).nombre} durante las próximas tres oportunidades elegibles y ${n}1 durante las tres siguientes.${['muy_bueno','muy_malo'].includes(e.resultado)?` ${e.desarrolloAplicado===0?'Sin cambio estructural adicional (límite alcanzado).':`Desarrollo estructural ${n}1.`} Efecto nacional ${n}1 durante dos oportunidades elegibles.`:''}`;}
  function mostrarFinalPendiente(){
    const l=estado(),e=l.evento;if(l.estado!=='consumido'||!e)return RTGDesarrolloCarrera.mostrarResolucion();
    const nombre=`${pais(e.pais).nombre} · ${deporte(e.deporte).nombre}`;
    if(e.resultado==='neutral'&&e.decision&&e.consecuenciaVista===false){
      const exigir=e.decision==='exigir';
      const detalle=exigir?'Se abre un objetivo de cuatro oportunidades elegibles para superar el resultado de los Juegos de casa. Si lo consigues, desarrollo +1 en esta disciplina; si no, desarrollo −1.':'Retroceso nacional de −1 durante dos oportunidades elegibles, en todos los deportes, no solo en la disciplina disputada.';
      const mostrado=modal('★ LEGADO DEL ANFITRIÓN',exigir?'Exigir resultados':'Cerrar el ciclo',`${nombre}. ${exigir?'':`${pais(e.pais).nombre} experimenta una desilusión por no alcanzar las expectativas en los Juegos Olímpicos de casa. El impacto se extiende más allá de ${deporte(e.deporte).nombre}. `}Resultado: ${e.referencia.oros} O · ${e.referencia.platas} P · ${e.referencia.bronces} B.`,[{texto:'Continuar',accion:()=>{editar(x=>{x.evento.consecuenciaVista=true;});cerrarModal();actualizarHubCarrera();if(!RTGDesarrolloCarrera.mostrarResolucion()&&!pantallaCarrera.classList.contains("oculto"))mostrarSiguienteRecompensaPendiente();}}]);el('detalleLegadoC2141').textContent=detalle;return mostrado;
    }
    if(e.finalVisto)return RTGDesarrolloCarrera.mostrarResolucion();
    const [titulo,cuerpo]=textos[e.resultado];
    if(e.resultado==='neutral'){
      const posible=puedeExigir(e);
      const elegir=opcion=>{if(!decidir(opcion))return false;cerrarModal();mostrarFinalPendiente();};
      return modal('★ LEGADO DEL ANFITRIÓN',titulo,`${nombre}. ${cuerpo} Resultado: ${e.referencia.oros} O · ${e.referencia.platas} P · ${e.referencia.bronces} B.`,[{texto:'Exigir resultados',disabled:!posible,accion:()=>elegir('exigir')},{texto:'Cerrar el ciclo',sec:true,accion:()=>elegir('cerrar')}]);
    }
    const detalle=detalleRama(e);
    const mostrado=modal('★ LEGADO DEL ANFITRIÓN',titulo,`${narrativa(e)} Resultado: ${e.referencia.oros} O · ${e.referencia.platas} P · ${e.referencia.bronces} B.`,[{texto:'Continuar',accion:()=>{editar(x=>{x.evento.finalVisto=true;});cerrarModal();RTGDesarrolloCarrera.mostrarResolucion();}}]);el('detalleLegadoC2141').textContent=detalle;return mostrado;
  }
  function resolverPrueba(){const l=estado(),e=l.evento;if(l.estado==='consumido'){if(!e.finalVisto){if(e.resultado==='neutral')decidir(puedeExigir(e)?'exigir':'cerrar');else editar(x=>{x.evento.finalVisto=true;});}if(estado().evento.consecuenciaVista===false)editar(x=>{x.evento.consecuenciaVista=true;});}}
  function actualizarHub(){const box=el('objetivoLegadoAnfitrionC2138'),o=estado().objetivo;if(!box)return;box.classList.toggle('oculto',!o||o.estado!=='activo');if(!o||o.estado!=='activo')return;el('textoObjetivoLegadoC2138').textContent=`${pais(o.pais).nombre} · ${deporte(o.deporte).nombre}: supera ${o.referencia.oros} oro(s) y ${total(o.referencia)} medalla(s), priorizando oros.`;el('estadoObjetivoLegadoC2138').textContent=o.estado==='activo'?`${4-o.intentos.length} oportunidades elegibles restantes`:o.estado==='completado'?`Objetivo conseguido · ${o.desarrolloAplicado===0?'Nivel máximo alcanzado':'Desarrollo +1'}`:`Objetivo no conseguido · ${o.desarrolloAplicado===0?'Nivel mínimo alcanzado':'Desarrollo −1'}`;el('barraObjetivoLegadoC2138').value=o.intentos.length;el('intentosObjetivoLegadoC2138').textContent=o.intentos.map((i,n)=>`Intento ${n+1}: ${i.resultado?`${i.resultado.oros} oro(s), ${total(i.resultado)} medalla(s)`:'sin participación'}`).join(' · ');}
  function validar(c){
    const l=c.legadoAnfitrion;if(l==null)return;
    const exigir=(ok,msg)=>{if(!ok)throw Error('Legado del anfitrión: '+msg);};
    const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),ent=x=>Number.isSafeInteger(x)&&x>=0;
    const bool=x=>typeof x==='boolean',pk=k=>typeof k==='string'&&Boolean(pais(k))&&c.paisesDesbloqueados.includes(k),dk=k=>typeof k==='string'&&Boolean(deporte(k));
    const unica=(a,fn)=>Array.isArray(a)&&a.every(fn)&&new Set(a).size===a.length;
    const m=x=>obj(x)&&['oros','platas','bronces'].every(k=>ent(x[k]));
    const iguales=(a,b)=>m(a)&&m(b)&&['oros','platas','bronces'].every(k=>a[k]===b[k]);
    const igualSet=(a,b)=>a.length===b.length&&a.every(k=>b.includes(k));
    const hist=(n)=>c.historialEdiciones[n-1];
    const sedeEd=n=>hist(n)?.sede??SEDES_HISTORICAS[n-1]??(n===c.juegosDisputados+1?sede(c):null);
    exigir(obj(l)&&l.version===1&&['no_disponible','pendiente','preparado','consumido'].includes(l.estado),'estado no válido.');
    exigir(Array.isArray(l.oportunidades)&&l.oportunidades.every((o,i)=>obj(o)&&ent(o.edicion)&&o.edicion>0&&o.edicion<=c.juegosDisputados+1&&(!i||l.oportunidades[i-1].edicion<o.edicion)&&ent(o.anio)&&pk(o.pais)&&sedeEd(o.edicion)?.codigoPais===o.pais&&sedeEd(o.edicion)?.anio===o.anio),'oportunidades incoherentes.');
    exigir(Array.isArray(l.aplazamientos)&&l.aplazamientos.every((a,i)=>obj(a)&&ent(a.edicion)&&l.oportunidades.some(o=>o.edicion===a.edicion)&&typeof a.motivo==='string'&&a.motivo.length>0&&(!i||l.aplazamientos[i-1].edicion<a.edicion)),'aplazamientos no válidos.');
    if(l.recurrentePendiente!==undefined)exigir(bool(l.recurrentePendiente)&&(!l.recurrentePendiente||l.estado==='consumido'),'recurrencia no válida.');
    if(l.eventosAnteriores!==undefined){exigir(Array.isArray(l.eventosAnteriores),'archivo de legados no válido.');for(const [i,a] of l.eventosAnteriores.entries()){exigir(obj(a)&&obj(a.evento)&&a.evento.finalVisto&&a.evento.edicion<l.evento?.edicion&&(!i||l.eventosAnteriores[i-1].evento.edicion<a.evento.edicion)&&a.objetivo?.estado!=='activo','legado anterior no válido.');validar({...c,legadoAnfitrion:{version:1,oportunidades:l.oportunidades.filter(o=>o.edicion<=c.juegosDisputados),aplazamientos:[],estado:'consumido',evento:a.evento,objetivo:a.objetivo,plan:null,desarrollo:{},temporales:[]}});}}
    const p=l.plan,e=l.evento;
    if(p!==null){
      const plazas=p.plazas??p.programa?.length;
      exigir(p.plazas===undefined?p.deporteExtra===undefined:Number.isSafeInteger(plazas)&&plazas>=1&&plazas<=8&&p.programa?.length===plazas+1&&p.programa.includes(p.deporteExtra)&&p.deporteExtra===RTGEntrenamiento.deporteObligatorio(c)&&!RTGSanLuis.proxima(c),'plazas de entrenamiento no válidas.');
      exigir(p.semillaDesarrollo===undefined||(ent(p.semillaDesarrollo)&&p.semillaDesarrollo<=4294967295),'semilla de desarrollo no válida.');
      exigir(obj(p)&&p.edicion===c.juegosDisputados+1&&sede(c)?.anio===p.anio&&bool(p.especial)&&unica(p.programa,dk)&&p.programa.length>=1&&p.programa.length<=(p.plazas===undefined?8:9)&&unica(p.plantilla,pk)&&p.plantilla.length===RTGSanLuis.capacidad(c)&&p.plantilla.every(k=>!RTGSanLuis.banPais(k,c))&&unica(p.orden,pk)&&igualSet(p.orden,p.plantilla)&&p.orden.length>=plazas,'plan de edición no válido.');
      exigir(p.anfitrion===(oportunidad(c,p.programa)?.codigo??null),'anfitrión no elegible o ausente.');
      exigir(!p.anfitrion||p.orden.slice(0,p.especial?Math.min(3,plazas):plazas).includes(p.anfitrion),'anfitrión sin clasificación.');
      const base=obtenerPlantillaCarrera(c);
      exigir(p.reemplazado===null?igualSet(p.plantilla,base):Boolean(p.anfitrion)&&base.includes(p.reemplazado)&&!base.includes(p.anfitrion)&&igualSet(p.plantilla,base.map(k=>k===p.reemplazado?p.anfitrion:k)),'sustitución de plantilla incoherente.');
      exigir(Boolean(emparejar(c,p.orden.slice(0,plazas),p.programa)),'orden sin asignación legal.');
      exigir(p.anfitrion?l.oportunidades.at(-1)?.edicion===p.edicion&&l.oportunidades.at(-1)?.pais===p.anfitrion:!l.oportunidades.some(o=>o.edicion===p.edicion),'oportunidad actual incoherente.');
      exigir(p.especial===(l.estado==='preparado'),'prioridad de evento incoherente.');
      const d=p.draft;
      if(d!==null){
        exigir((p.especial||RTGPorFinGlobales.activa(c))&&obj(d)&&Array.isArray(d.asignaciones)&&d.asignaciones.length<=plazas&&d.asignaciones.every(a=>obj(a)&&p.plantilla.includes(a.pais)&&p.programa.includes(a.deporte)&&legal(c,a.pais,a.deporte)&&['rojo','naranja','amarillo','verde','azul'].includes(a.color)),'asignación especial no válida.');
        const usados=d.asignaciones.map(a=>a.pais),ocupados=d.asignaciones.map(a=>a.deporte);
        exigir(unica(ocupados,k=>p.programa.includes(k))&&unica(d.pendientes,k=>p.plantilla.includes(k))&&(d.actual===null||p.plantilla.includes(d.actual))&&unica([...usados,...d.pendientes,...(d.actual?[d.actual]:[])],k=>p.plantilla.includes(k))&&['rerollUsado','rerollDisponible','esperandoReroll'].every(k=>bool(d[k]))&&typeof d.codigoReroll==='string','draft especial duplicado o incoherente.');
        const libres=p.programa.filter(k=>!ocupados.includes(k)),resto=[...(d.actual?[d.actual]:[]),...d.pendientes].slice(0,plazas-d.asignaciones.length);
        exigir(resto.length===plazas-d.asignaciones.length&&Boolean(emparejar(c,resto,libres))&&(!p.anfitrion||usados.includes(p.anfitrion)||resto.includes(p.anfitrion)),'draft especial sin anfitrión o sin asignación legal.');
        exigir(!p.especial||(d.asignaciones.find(a=>a.pais===p.anfitrion)?.deporte??null)===e?.deporte,'combinación elegida incoherente.');
        if(d.resultados!==undefined){exigir(d.asignaciones.length===plazas&&Array.isArray(d.resultados)&&d.resultados.length===plazas&&unica(d.resultados.map(r=>r.deporte),k=>p.programa.includes(k))&&d.resultados.every(r=>m(r)&&d.asignaciones.some(a=>a.pais===r.pais&&a.deporte===r.deporte&&a.color===r.color)&&total(r)<=deporte(r.deporte).tamanoSimulacion&&Number.isFinite(r.notaEfectiva)&&r.notaEfectiva>=0&&r.notaEfectiva<=10&&obj(r.fortuna)&&Number.isFinite(r.fortuna.indice)&&!r.sancionado&&!r.retirado),'resultados especiales no válidos.');}
      }
    }else exigir(l.estado!=='preparado'&&l.oportunidades.every(o=>o.edicion<=c.juegosDisputados),'evento preparado sin edición.');
    if(e===null)exigir(!['preparado','consumido'].includes(l.estado),'falta el acontecimiento.');
    else{
      exigir(obj(e)&&ent(e.edicion)&&e.edicion>0&&ent(e.anio)&&pk(e.pais)&&l.oportunidades.some(o=>o.edicion===e.edicion&&o.pais===e.pais&&o.anio===e.anio)&&bool(e.introVista)&&bool(e.finalVisto)&&(e.deporte===null||dk(e.deporte)),'acontecimiento no válido.');
      if(l.estado==='preparado')exigir(p?.especial&&p.edicion===e.edicion&&p.anfitrion===e.pais&&e.resultado===null&&e.decision===null&&!e.finalVisto&&(p.draft||e.deporte===null),'evento en curso incoherente.');
      else{
        const r=hist(e.edicion)?.resultados.find(r=>r.paisCodigo===e.pais&&r.deporteCodigo===e.deporte&&!r.sancionado&&!r.retirado);
        exigir(l.estado==='consumido'&&e.edicion<=c.juegosDisputados&&dk(e.deporte)&&Object.hasOwn(textos,e.resultado)&&iguales(e.referencia,r)&&Number.isFinite(e.fortunaIndice)&&r.fortunaIndice===e.fortunaIndice&&(e.resultado===clasificarLegado(e.fortunaIndice,e.referencia,e.deporte)||(e.resultado==='neutral'&&clases[clasificarFortuna(e.fortunaIndice).clase]==='neutral')),'resultado del legado incoherente.');
        exigir(e.desarrolloAplicado===undefined||(['muy_bueno','muy_malo'].includes(e.resultado)&&[0,e.resultado==='muy_bueno'?1:-1].includes(e.desarrolloAplicado)),'desarrollo del legado no válido.');
        exigir(e.resultado==='neutral'?[null,'exigir','cerrar'].includes(e.decision)&&e.finalVisto===(e.decision!==null):e.decision===null,'decisión del legado incoherente.');
        exigir(e.consecuenciaVista===undefined||(bool(e.consecuenciaVista)&&e.resultado==='neutral'&&e.decision!==null),'visualización de consecuencias incoherente.');
      }
    }
    exigir(obj(l.desarrollo)&&Object.entries(l.desarrollo).every(([k,ds])=>pk(k)&&obj(ds)&&Object.entries(ds).every(([d,v])=>dk(d)&&Number.isSafeInteger(v)&&v!==0&&Math.abs(v)<=10)),'desarrollo estructural no válido.');
    exigir(Array.isArray(l.temporales)&&unica(l.temporales.map(t=>t?.id),k=>typeof k==='string'&&k.length>0)&&l.temporales.every(t=>obj(t)&&pk(t.pais)&&(t.deporte===null||dk(t.deporte))&&ent(t.desde)&&t.desde>0&&t.desde<=c.juegosDisputados+1&&Array.isArray(t.valores)&&t.valores.length>0&&t.valores.length<=6&&t.valores.every(n=>[1,2,-1,-2].includes(n))&&['disciplina','nacional','cierre'].includes(t.fuente)),'modificadores temporales no válidos.');
    for(const t of l.temporales){
      const delta=e?.resultado==='muy_bueno'||e?.resultado==='bueno'?1:-1;
      const serie=t.fuente==='disciplina'?[2,2,2,1,1,1].map(n=>n*delta):t.fuente==='cierre'?[-1,-1]:[delta,delta];
      exigir(l.estado==='consumido'&&t.pais===e.pais&&t.desde===e.edicion+1&&(t.fuente==='disciplina'?t.deporte===e.deporte&&e.resultado!=='neutral':t.deporte===null&&(t.fuente==='cierre'?e.resultado==='neutral'&&e.decision==='cerrar':['muy_bueno','muy_malo'].includes(e.resultado)))&&t.valores.length<=serie.length&&t.valores.every((v,i)=>v===serie[serie.length-t.valores.length+i]),'secuencia temporal incoherente.');
    }
    const o=l.objetivo;
    if(o!==null){
      exigir(obj(o)&&e?.resultado==='neutral'&&e.decision==='exigir'&&o.pais===e.pais&&o.deporte===e.deporte&&o.inicio===e.edicion&&iguales(o.referencia,e.referencia)&&['activo','completado','fallido'].includes(o.estado)&&Array.isArray(o.intentos)&&o.intentos.length<=4,'objetivo de legado no válido.');
      exigir(o.intentos.every((i,n)=>{const r=hist(i.edicion)?.resultados.find(r=>r.paisCodigo===o.pais&&r.deporteCodigo===o.deporte);return obj(i)&&ent(i.edicion)&&i.edicion>o.inicio&&i.edicion<=c.juegosDisputados&&(!n||o.intentos[n-1].edicion<i.edicion)&&bool(i.exito)&&(!r||!r.sancionado&&!r.retirado)&&(r?iguales(i.resultado,r):i.resultado===null)&&i.exito===Boolean(r&&mejor(r,o.referencia));}),'intentos del legado incoherentes.');
      const exito=o.intentos.at(-1)?.exito===true;
      exigir(o.resolucionVista===undefined||(bool(o.resolucionVista)&&o.estado!=='activo'),'aviso de resolución no válido.');
      exigir(o.desarrolloAplicado===undefined||(o.estado!=='activo'&&[0,exito?1:-1].includes(o.desarrolloAplicado)),'desarrollo del objetivo no válido.');
      exigir(o.intentos.slice(0,-1).every(i=>!i.exito)&&(o.estado==='activo'?o.intentos.length<4&&!exito:o.estado==='completado'?exito:o.intentos.length===4&&!exito),'desenlace del objetivo incoherente.');
    }else exigir(e?.decision!=='exigir','falta el objetivo del legado.');
  }
  return {ID,estado,migrar,modalResolucion:modal,cerrarModalResolucion:cerrarModal,validar,plan,enCurso,especial,persistente,sede,oportunidad,obligatorios,sustituir,emparejar,ordenar,candidato,prepararEdicion,pool,orden,viable,puedeReroll,asignarAutomatico,snapshot,guardarResultados,reanudar,estructural,cambiarEstructura,perfilEstructural,componentes,cerrarEdicion,decidir,puedeExigir,clasificarLegado,avisoSustitucion,mostrarIntro,mostrarFinalPendiente,resolverPrueba,actualizarHub};
})();
