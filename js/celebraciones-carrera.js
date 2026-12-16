/* C2.1.47 · Cola persistente de celebraciones. Los resultados y premios se
 * liquidan una sola vez al guardar la edición; aquí solo se revelan. */
const RTGCelebracionesCarrera = (() => {
  const clave = 'celebracionesC2147';
  const pendientes = (c=estadoCarrera) => c?.[clave] || [];
  const pais = k => PAISES.find(p=>p.codigo===k);
  const deporte = k => DEPORTES.find(d=>d.codigo===k);
  const el = id => document.getElementById(id);
  const logro = id => LOGROS.find(l=>l.id===id);
  let intervalo = null;
  function registrar(c, anteriores, premioAnterior, edicion, sancionesAnteriores=[],recordsBatidos=[]){
    const cola = [...pendientes(c)];
    for(const m of RTGDesarrolloCarrera.estado(c).mejoras.filter(m=>m.edicion===edicion)){
      cola.push({tipo:'mejora',edicion,pais:m.pais,deporte:m.deporte});
    }
    for(const a of c.historialEdiciones[edicion-1]?.recuperacionesC2165||[])cola.push({tipo:'recuperacion',edicion,pais:a.pais,deporte:a.deporte});
    const premioNuevo = c.premioMedalleroC2140b?.estado==='entregado' && premioAnterior!=='entregado';
    const nuevos = c.logrosConseguidos.filter(id=>!anteriores.has(id)&&logro(id));
    // Una sola celebración para los máximos absolutos de la edición y sus logros asociados.
    const marcas=recordsDelegacionBatidosC2163(c,edicion).filter(k=>recordsBatidos.some(r=>r.tipo===`record_global_${k}`));
    const integrados=marcas.length?nuevos.filter(id=>logro(id).tipo==='records_minimos_edicion'||(logro(id).tipo==='records_globales_batidos'&&marcas.includes(logro(id).record))):[];
    if(marcas.length&&!cola.some(p=>p.tipo==='record'&&p.edicion===edicion))cola.push({tipo:'record',edicion,marcas,logros:integrados});
    for(const id of nuevos.filter(id=>!integrados.includes(id))) cola.push({tipo:'logro',edicion,id,...(id===LOGRO_SIN_MEDALLA_C2140B&&premioNuevo?{premio:true,revelado:false}:{})});
    if(premioNuevo&&!nuevos.includes(LOGRO_SIN_MEDALLA_C2140B)) cola.push({tipo:'premio',edicion,id:LOGRO_SIN_MEDALLA_C2140B,premio:true,revelado:false});
    for(const s of sancionesAnteriores){
      if(c.careerSanctions.some(a=>a.type===s.type&&a.countryId===s.countryId&&a.sportId===s.sportId&&a.source===s.source))continue;
      cola.push({tipo:'sancion',edicion,pais:s.countryId,deporte:s.sportId||null,alcance:s.type,origen:c.eventoSanLuis1904?.edicion||Math.max(1,(s.startEdition||edicion)-1)});
    }
    c[clave]=cola;
  }
  function premioMigrado(c,estadoAnterior){
    // Solo avisar de un premio realmente nuevo, no repetir logros antiguos.
    if(c.premioMedalleroC2140b?.estado==='entregado'&&estadoAnterior!=='entregado'&&c.juegosDisputados>0){
      c[clave]=[...pendientes(c),{tipo:'premio',edicion:c.juegosDisputados,id:LOGRO_SIN_MEDALLA_C2140B,premio:true,revelado:false}];
    }
  }
  function validar(c){
    if(c[clave]===undefined)return;
    const ok=(b)=>{if(!b)throw Error('Celebraciones de Carrera no válidas.');};
    ok(Array.isArray(c[clave]));const vistos=new Set();
    for(const p of c[clave]){
      ok(p&&Number.isInteger(p.edicion)&&p.edicion>0&&p.edicion<=c.juegosDisputados);
      if(p.tipo==='mejora')ok(RTGDesarrolloCarrera.estado(c).mejoras.some(m=>m.edicion===p.edicion&&m.pais===p.pais&&m.deporte===p.deporte));
      else if(p.tipo==='recuperacion')ok(c.historialEdiciones[p.edicion-1]?.recuperacionesC2165?.some(a=>a.pais===p.pais&&a.deporte===p.deporte));
      else if(p.tipo==='sancion')ok(pais(p.pais)&&['country_ban_editions','country_sport_event_ban','delegation_sport_event_ban'].includes(p.alcance)&&Number.isInteger(p.origen)&&p.origen>0&&p.origen<=p.edicion&&(p.alcance==='country_ban_editions'||deporte(p.deporte)));
      else if(p.tipo==='record'){
        const validas=recordsDelegacionBatidosC2163(c,p.edicion);
        ok(Array.isArray(p.marcas)&&p.marcas.length>0&&new Set(p.marcas).size===p.marcas.length&&p.marcas.every(k=>validas.includes(k)));
        ok(Array.isArray(p.logros)&&new Set(p.logros).size===p.logros.length&&p.logros.every(id=>{
          const l=logro(id);return l&&c.logrosConseguidos.includes(id)&&c.detalleLogros?.[id]?.edicion===p.edicion&&(l.tipo==='records_minimos_edicion'||(l.tipo==='records_globales_batidos'&&p.marcas.includes(l.record)));
        }));
        for(const id of p.logros){ok(!vistos.has(`logro:${id}`));vistos.add(`logro:${id}`);}
      }else{
        ok(['logro','premio'].includes(p.tipo)&&logro(p.id)&&c.logrosConseguidos.includes(p.id));
        if(p.premio||p.tipo==='premio')ok(p.premio===true&&typeof p.revelado==='boolean'&&p.id===LOGRO_SIN_MEDALLA_C2140B&&c.premioMedalleroC2140b?.estado==='entregado');
      }
      const id=p.tipo==='record'?`record:${p.edicion}`:p.tipo==='sancion'?`sancion:${p.edicion}:${p.pais}:${p.deporte}:${p.alcance}`:['mejora','recuperacion'].includes(p.tipo)?`${p.tipo}:${p.edicion}:${p.pais}:${p.deporte}`:`${p.tipo}:${p.id}`;
      ok(!vistos.has(id));vistos.add(id);
    }
  }
  function cancelarAnimacion(){if(intervalo!==null){clearInterval(intervalo);intervalo=null;}}
  function cerrarModal(){cancelarAnimacion();el('modalCelebracionC2147')?.classList.add('oculto');const app=document.querySelector('.aplicacion');if(app)app.inert=false;}
  function guardarCola(cola){guardarCambiosPlantillaC214({[clave]:cola});}
  function continuar(){
    try{guardarCola(pendientes().slice(1));}catch(_){return;}
    cerrarModal();
    if(mostrar())return;
    // Prioridad de las resoluciones existentes; no abrir dos ventanas a la vez.
    if(RTGLegadoAnfitrion.mostrarFinalPendiente())return;
    if(desbloqueoPlantillaPendienteC214()){
      if(!RTGSanLuis.mostrarFinalPendiente())abrirDesbloqueoPlantillaC214();
      return;
    }
    if(!pantallaCarrera.classList.contains('oculto')){
      if(RTGSanLuis.mostrarFinalPendiente())return;
      actualizarHubCarrera();mostrarSiguienteRecompensaPendiente();
    }
  }
  function siguienteTexto(){return pendientes()[1]?.tipo==='logro'?'Ver siguiente logro':pendientes().length>1?'Ver siguiente aviso':'Continuar';}
  function bandera(k,contenedor){const p=pais(k);if(p)contenedor.append(crearBanderaC201(p));}
  function mostrarPremio(p,lista,boton,detalle){
    const premio=estadoCarrera.premioMedalleroC2140b, ganador=premio.pais, nombre=pais(ganador)?.nombre||ganador;
    const codigos=[...new Set([...(premio.candidatos||[]),ganador])].filter(k=>pais(k));
    const revelar=()=>{lista.replaceChildren();bandera(ganador,lista);const n=document.createElement('strong');n.textContent=nombre;lista.append(n);detalle.textContent=`¡${nombre} se incorpora a tu colección!`;boton.disabled=false;boton.textContent=siguienteTexto();boton.onclick=continuar;};
    if(p.revelado){revelar();return;}
    detalle.textContent='Recompensa: un nuevo país sin oro olímpico en la historia.';
    boton.textContent='Desbloquear país';
    const q=document.createElement('strong');q.textContent='?';q.className='interrogante-celebracion-c2147';lista.append(q);
    boton.onclick=()=>{
      if(boton.disabled||pendientes()[0]!==p)return;
      // Guardar primero el estado de revelación. Tras una recarga se enseña
      // el mismo ganador, sin consumir azar ni conceder otra recompensa.
      try{guardarCola([{...p,revelado:true},...pendientes().slice(1)]);}catch(_){return;}
      if(codigos.length<=1||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){revelar();return;}
      boton.disabled=true;boton.textContent='Sorteando…';
      const c=estadoCarrera;let paso=0;
      const giro=k=>{lista.replaceChildren();bandera(k,lista);const t=document.createElement('strong');t.textContent=pais(k).nombre;lista.append(t);};
      giro(codigos[0]);
      intervalo=setInterval(()=>{
        if(estadoCarrera!==c||el('modalCelebracionC2147').classList.contains('oculto')){cancelarAnimacion();return;}
        paso++;if(paso>=25){cancelarAnimacion();revelar();}else giro(codigos[paso%codigos.length]);
      },90);
    };
  }
  function entregarPremioEquipo(){
    const p=estadoCarrera?.premioPolivalenciaC2165;if(p?.estado!=='pendiente')return false;
    guardarCambiosPlantillaC214({premioPolivalenciaC2165:{...p,estado:'entregado'},deportesDesbloqueados:[...new Set([...estadoCarrera.deportesDesbloqueados,p.ganador])]});return true;
  }
  function mostrarPremioEquipo(p,lista,boton,detalle){
    const premio=estadoCarrera.premioPolivalenciaC2165;
    if(!premio||premio.estado==='agotado'){detalle.textContent='Recompensa: +400 EXP · No quedan deportes de equipo por desbloquear.';return;}
    const tarjetas=premio.candidatos.map(k=>{
      const t=document.createElement('div'),icono=document.createElement('span'),nombre=document.createElement('strong');
      t.className='tarjeta-pack-c201 tarjeta-sorteo-nivel3';icono.className='icono-deporte-catalogo';icono.innerHTML=obtenerEmojiDeporteTutorial(k);nombre.textContent=deporte(k).nombre;t.append(icono,nombre);lista.append(t);return t;
    });
    lista.classList.add('sorteo-equipo-c2165');
    const iGanador=premio.candidatos.indexOf(premio.ganador);
    const destacar=(i,final=false)=>tarjetas.forEach((t,j)=>{t.classList.toggle('sorteo-nivel3-activo',i===j&&!final);t.classList.toggle('sorteo-nivel3-ganador',i===j&&final);t.classList.toggle('sorteo-nivel3-descartado',final&&i!==j);});
    const revelar=()=>{destacar(iGanador,true);detalle.textContent=`+400 EXP · ¡${deporte(premio.ganador).nombre} se incorpora a tu programa olímpico!`;boton.disabled=false;boton.textContent=siguienteTexto();boton.onclick=continuar;};
    if(premio.estado==='entregado'){revelar();return;}
    detalle.textContent='+400 EXP · Inicia el sorteo de un nuevo deporte de equipo.';boton.textContent='Iniciar sorteo';
    boton.onclick=()=>{
      if(boton.disabled||pendientes()[0]!==p)return;
      try{if(!entregarPremioEquipo())return;}catch(_){return;}
      if(tarjetas.length===1||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){revelar();return;}
      const c=estadoCarrera;let paso=0;boton.disabled=true;boton.textContent='Sorteando…';destacar(0);
      intervalo=setInterval(()=>{if(c!==estadoCarrera||el('modalCelebracionC2147').classList.contains('oculto')){cancelarAnimacion();return;}if(++paso>=25){cancelarAnimacion();revelar();}else destacar((iGanador+paso+25*tarjetas.length-25)%tarjetas.length);},100);
    };
  }
  function mostrar(){
    const p=pendientes()[0];if(!p)return false;
    if(p.tipo==='sancion'&&pantallaCarrera.classList.contains('oculto'))return false;
    const modal=el('modalCelebracionC2147');if(!modal)return false;
    if(!modal.classList.contains('oculto'))return true;
    if(['modalLegadoAnfitrionC2138','modalAnfitrionC2134','modalProgresionC2117','modalNombreDelegacion'].some(id=>el(id)&&!el(id).classList.contains('oculto')))return true;
    cancelarAnimacion();
    const marca=el('marcaCelebracionC2147'),titulo=el('tituloCelebracionC2147'),texto=el('textoCelebracionC2147'),detalle=el('detalleCelebracionC2147'),lista=el('imagenCelebracionC2147'),boton=el('continuarCelebracionC2147');
    lista.replaceChildren();lista.classList.remove('sorteo-equipo-c2165');const record=el('recordCelebracionC2150');if(record)record.innerHTML='';detalle.textContent='';detalle.classList.remove('celebracion-mejora-c2147');boton.disabled=false;boton.onclick=continuar;boton.textContent=siguienteTexto();
    if(p.tipo==='mejora'){
      const m=RTGDesarrolloCarrera.estado().mejoras.find(x=>x.edicion===p.edicion&&x.pais===p.pais&&x.deporte===p.deporte);
      const registro=estadoCarrera.historialEdiciones[p.edicion-1],r=registro.resultados.find(x=>x.paisCodigo===p.pais&&x.deporteCodigo===p.deporte);
      marca.textContent=`DESARROLLO DEPORTIVO · ${registro.ciudad||''} ${registro.anio||''}`;
      titulo.textContent='El éxito inspira a una generación';bandera(p.pais,lista);
      const metales=RTGRedaccion.metales(r);
      texto.textContent=`La actuación de ${pais(p.pais).nombre} en ${deporte(p.deporte).nombre}, con ${metales}, ha superado las expectativas y despertado un interés creciente entre sus compatriotas. La influencia de este éxito olímpico ha favorecido el desarrollo de esta disciplina en el país.`;
      detalle.textContent=`+${m.desarrollo} ↑ · Mejora deportiva permanente en ${deporte(p.deporte).nombre}`;detalle.classList.add('celebracion-mejora-c2147');
    }else if(p.tipo==='recuperacion'){
      const registro=estadoCarrera.historialEdiciones[p.edicion-1],a=registro.recuperacionesC2165.find(x=>x.pais===p.pais&&x.deporte===p.deporte);
      marca.textContent=`★ ACONTECIMIENTO HISTÓRICO · ${registro.ciudad||''} ${registro.anio||''}`;titulo.textContent='Recuperar la gloria';bandera(p.pais,lista);
      texto.textContent=`${pais(p.pais).nombre} recupera su antiguo nivel en ${deporte(p.deporte).nombre} tras cinco actuaciones positivas sin ninguna negativa intermedia.`;
      if(record){const esc=escaparDatoMedallero;record.innerHTML=`<div class="recuperacion-colores-c2165"><span class="color-recuperacion-c2165 ${obtenerColor(a.antes,p.deporte)}"></span><strong>→</strong><span class="color-recuperacion-c2165 ${obtenerColor(a.despues,p.deporte)}"></span></div><h3>El camino de vuelta</h3><div class="racha-recuperacion-c2165">${a.racha.map(n=>{const e=estadoCarrera.historialEdiciones[n-1],r=e.resultados.find(x=>x.paisCodigo===p.pais&&x.deporteCodigo===p.deporte&&!x.sancionado&&!x.retirado),verde=['fortuna-positiva','fortuna-muy-positiva'].includes(r.fortunaClase);return `<div class="fila-recuperacion-c2165"><strong class="${verde?'aviso-positivo-c2142':''}">${verde?(r.fortunaClase==='fortuna-muy-positiva'?'↑↑':'↑'):'—'}</strong><span>${esc(obtenerEtiquetaEdicionCarrera(n,e.sede))}</span><small>🥇 ${r.oros} · 🥈 ${r.platas} · 🥉 ${r.bronces}</small></div>`;}).join('')}</div>`;}
      detalle.textContent=`+1 ↑ · Mejora deportiva permanente en ${deporte(p.deporte).nombre}`;detalle.classList.add('celebracion-mejora-c2147');
    }else if(p.tipo==='sancion'){
      const nombre=pais(p.pais).nombre,origen=estadoCarrera.historialEdiciones[p.origen-1],desde=`${origen.ciudad} ${origen.anio}`;
      marca.textContent='SANCIÓN CUMPLIDA';titulo.textContent='Sanción acabada';bandera(p.pais,lista);
      texto.textContent=p.alcance==='country_ban_editions'?`Ya puedes incorporar a ${nombre} a tu plantilla. Ha cumplido la sanción que tenía desde ${desde}.`:p.alcance==='delegation_sport_event_ban'?`Nuestra delegación vuelve a poder competir en ${deporte(p.deporte).nombre}. Ha cumplido la sanción que tenía desde ${desde}.`:`${nombre} vuelve a poder competir en ${deporte(p.deporte).nombre}. Ha cumplido la sanción que tenía desde ${desde}.`;
      detalle.textContent='La prohibición de participar ha terminado.';
    }else if(p.tipo==='record'){
      marca.textContent='★ RÉCORD HISTÓRICO ★';titulo.textContent='Una nueva página en la historia';
      texto.textContent=p.marcas.length===2?'Has batido los récords absolutos de medallas y de oros de tu delegación.':`Has batido el récord absoluto de ${p.marcas[0]} de tu delegación.`;
      const icono=document.createElement('span');icono.className='icono-celebracion-c2147';icono.textContent='🏆';lista.append(icono);
      const lineas=historialRecordsDelegacionC2163(estadoCarrera,p.edicion);
      if(record)record.innerHTML=p.marcas.map(k=>renderizarLineaRecordDelegacionC2163(k,lineas[k],estadoCarrera,p.edicion,true)).join('')+p.logros.map(id=>{
        const l=obtenerLogroPorId(id),esc=escaparDatoMedallero;
        // Los absolutos ya están en la línea histórica; conservar solo las comparaciones deportivas adicionales.
        const extra=l.tipo==='records_minimos_edicion'?detalleRecordDefensaC2150(l,x=>!!x.deporte):'';
        return `<section class="logro-integrado-record-c2163"><small>¡LOGRO CONSEGUIDO!</small><h3>${esc(l.nombre)}</h3><p>${esc(l.descripcion)}</p>${extra}<strong>${l.experiencia?`Recompensa: +${l.experiencia} EXP`:'Logro incorporado a tu historial.'}</strong></section>`;
      }).join('');
      detalle.textContent='Tu nueva marca queda inscrita en el historial de la delegación.';
    }else{
      const l=obtenerLogroPorId(p.id), cantidad=pendientes().filter(x=>x.tipo==='logro').length;
      marca.textContent=p.tipo==='premio'?'RECOMPENSA DE LOGRO':`¡LOGRO CONSEGUIDO!${cantidad>1?` · ${cantidad} por ver`:''}`;
      titulo.textContent=l.nombre;texto.textContent=l.descripcion;if(record)record.innerHTML=detalleRecordDefensaC2150(l);
      if(p.id===LOGRO_POLIVALENCIA_MEDALLAS_C2165){
        const q=estadoCarrera.detalleLogros[p.id];if(record&&q?.pais)record.innerHTML=`<p><strong>${escaparDatoMedallero(pais(q.pais)?.nombre||q.pais)}</strong> · ${q.deportes.length} deportes</p><p>${q.deportes.map(k=>escaparDatoMedallero(deporte(k)?.nombre||k)).join(' · ')}</p>`;
        mostrarPremioEquipo(p,lista,boton,detalle);
      }else if(p.premio)mostrarPremio(p,lista,boton,detalle);
      else{const icono=document.createElement('span');icono.className='icono-celebracion-c2147';icono.textContent='🏆';lista.append(icono);detalle.textContent=l.recompensa?(p.id===LOGRO_SIN_MEDALLA_C2140B?textoPremioMedalleroC2140b():`Recompensa: ${l.recompensa}`):l.experiencia?`Recompensa: +${l.experiencia} EXP`:'Logro incorporado a tu historial.';}
    }
    modal.classList.remove('oculto');const app=document.querySelector('.aplicacion');if(app)app.inert=true;boton.focus();return true;
  }
  function resolverPrueba(){if(pendientes().length){if(estadoCarrera.premioPolivalenciaC2165?.estado==='pendiente')entregarPremioEquipo();guardarCola([]);cerrarModal();}}
  return {pendientes,registrar,premioMigrado,validar,mostrar,resolverPrueba,cerrarModal};
})();
