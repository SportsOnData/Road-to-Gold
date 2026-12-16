/* Primer objetivo de Carrera. Estado y oferta se guardan junto a la edición. */
const RTGObjetivosCarrera = (() => {
  const ID='diversidad_nivel7', PREMIO='objetivo_diversidad_nivel7';
  const META=6, PLAZO=3;
  const texto='En las próximas 3 ediciones olímpicas, consigue que al menos 6 países diferentes de tu delegación obtengan una medalla en una misma edición.';
  const recompensa='Otros países están atraídos por la polivalencia de tu delegación. Elige una nueva incorporación.';
  function iniciar(c){return {id:ID,inicio:c.juegosDisputados,intentos:[],estado:'activo',oferta:[],elegido:null};}
  function generarOferta(c,rng=Math.random){
    const deportes=[...new Set(c.deportesDesbloqueados)].filter(k=>DEPORTES.some(d=>d.codigo===k&&estaActivo(d)));
    const pool=RTGProgresionCarrera.candidatos(c,{careerMax:7});
    const top=pool.slice(0,4), tomar=a=>a.length?a[Math.min(a.length-1,Math.floor(rng()*a.length))]:null;
    const a=tomar(top);const fuera=new Set(top.map(x=>x.codigo));
    const especialistas=pool.filter(x=>!fuera.has(x.codigo)).map(x=>({...x,max:Math.max(...deportes.map(d=>PAISES.find(p=>p.codigo===x.codigo).notas[d]))}));
    const max=Math.max(...especialistas.map(x=>x.max));const b=tomar(especialistas.filter(x=>x.max===max));
    const restantes=pool.filter(x=>x.codigo!==a?.codigo&&x.codigo!==b?.codigo).sort((x,y)=>y.global.careerStrength-x.global.careerStrength||x.codigo.localeCompare(y.codigo));
    const cc=tomar(restantes.slice(0,3));
    return [a,b,cc].filter(Boolean).map(x=>x.codigo);
  }
  function registrar(c,edicion){
    const o=c.objetivoNivel7;if(!o||o.estado!=='activo'||edicion.edicion<=o.inicio||o.intentos.some(i=>i.edicion===edicion.edicion))return;
    const cantidad=new Set(edicion.resultados.filter(r=>r.oros+r.platas+r.bronces>0).map(r=>r.paisCodigo)).size;
    o.intentos.push({edicion:edicion.edicion,cantidad});
    if(cantidad>=META){o.oferta=generarOferta(c);o.estado=o.oferta.length?'premio':'completado';if(o.oferta.length&&!c.recompensasPendientes.includes(PREMIO))c.recompensasPendientes.push(PREMIO);}
    else if(o.intentos.length>=PLAZO)o.estado='fallido';
  }
  function opciones(c=estadoCarrera){return (c?.objetivoNivel7?.oferta||[]).filter(k=>!c.paisesDesbloqueados.includes(k)&&PAISES.some(p=>p.codigo===k&&estaActivo(p)));}
  function resolver(k){const c=estadoCarrera,o=c?.objetivoNivel7;if(o?.estado!=='premio')return false;
    const disponibles=opciones(c);if(disponibles.length?!disponibles.includes(k):Boolean(k))return false;
    guardarCambiosPlantillaC214({objetivoNivel7:{...o,estado:'completado',elegido:k||null},paisesDesbloqueados:k?[...c.paisesDesbloqueados,k]:c.paisesDesbloqueados,recompensasPendientes:c.recompensasPendientes.filter(r=>r!==PREMIO)});return true;
  }
  function mostrarPremio(){const o=estadoCarrera?.objetivoNivel7;if(o?.estado!=='premio')return;
    const el=id=>document.getElementById(id), modal=el('modalProgresionC2117'), lista=el('opcionesProgresionC2117'), continuar=el('continuarProgresionC2117');
    el('marcaProgresionC2117').textContent='OBJETIVO COMPLETADO';el('tituloProgresionC2117').textContent='Una nueva incorporación';el('textoProgresionC2117').textContent=recompensa;el('consultaRecompensaC2123').classList.add('oculto');lista.replaceChildren();lista.classList.remove('sorteo-nivel3');continuar.disabled=false;continuar.textContent='Continuar';
    const disponibles=opciones();continuar.classList.toggle('oculto',disponibles.length>0);
    const finalizar=k=>{try{if(!resolver(k))return;}catch(_){return;}modal.classList.add('oculto');actualizarHubCarrera();mostrarSiguienteRecompensaPendiente();};
    for(const k of disponibles){const p=PAISES.find(p=>p.codigo===k),b=document.createElement('button'),n=document.createElement('strong');b.type='button';b.className='tarjeta-pack-c201';n.textContent=p.nombre;b.append(crearBanderaC201(p),n);b.addEventListener('click',()=>finalizar(k));lista.append(b);}
    continuar.onclick=()=>finalizar('');modal.classList.remove('oculto');
  }
  function actualizarHub(){const el=id=>document.getElementById(id),o=estadoCarrera?.objetivoNivel7;el('objetivoNivel7Hub').classList.toggle('oculto',!o||o.estado!=='activo'||o.intentos.length>=PLAZO);if(!o||o.estado!=='activo'||o.intentos.length>=PLAZO)return;
    const mejor=Math.max(0,...o.intentos.map(i=>i.cantidad));el('objetivoNivel7Barra').value=Math.min(META,mejor);
    el('objetivoNivel7Estado').textContent=o.estado==='activo'?`${PLAZO-o.intentos.length} ${PLAZO-o.intentos.length===1?'edición restante':'ediciones restantes'} · Mejor resultado: ${mejor}/${META}`:o.estado==='fallido'?`Objetivo no conseguido · Mejor resultado: ${mejor}/${META}`:o.estado==='premio'?'Objetivo conseguido · Elige tu recompensa':`Objetivo conseguido${o.elegido?' · '+(PAISES.find(p=>p.codigo===o.elegido)?.nombre||o.elegido):''}`;
    el('objetivoNivel7Intentos').textContent=o.intentos.map((i,n)=>`Intento ${n+1}: ${i.cantidad} países`).join(' · ');
  }
  return Object.freeze({ID,PREMIO,META,PLAZO,texto,recompensa,iniciar,generarOferta,registrar,opciones,resolver,mostrarPremio,actualizarHub});
})();
