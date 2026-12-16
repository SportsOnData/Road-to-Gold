/* C2.1.52: registro de hechos deportivos. No interviene en la nota ni en el RNG. */
const RTGHistorialDesarrollo=(()=>{
  const CAMPO='historialDesarrolloC2152';
  const pais=k=>PAISES.find(p=>p.codigo===k), dep=k=>DEPORTES.find(d=>d.codigo===k), el=k=>document.getElementById(k);
  const etiquetas={spontaneousDevelopment:'Desarrollo espontáneo',hostLegacy:'Legado del anfitrión',sportCrisis:'Crisis deportiva',emblemReturn:'Regreso del país emblema',hostAdvantage:'Efecto anfitrión',historicalEvent:'Evento histórico',training:'Entrenamiento',rivalry:'Rivalidad'};
  const estado=(c=estadoCarrera)=>c?.[CAMPO]??{version:1,entradas:[],migradoHasta:0,lagunas:[]};
  const signo=n=>`${n>0?'+':'−'}${Math.abs(n)}`;
  const metales=r=>r?{oros:r.oros,platas:r.platas,bronces:r.bronces}:null;
  const total=r=>(r?.oros||0)+(r?.platas||0)+(r?.bronces||0);
  const fecha=(c,n)=>{const e=c.historialEdiciones[n-1];return {anio:e?.anio??e?.sede?.anio??null,ciudad:e?.ciudad??e?.sede?.ciudad??null};};
  const resultado=(c,n,k,d)=>c.historialEdiciones[n-1]?.resultados.find(r=>r.paisCodigo===k&&r.deporteCodigo===d&&!r.sancionado&&!r.retirado)??null;
  const rendimiento=r=>r?`${r.fortunaTexto?`${r.fortunaTexto} · `:''}${total(r)} ${total(r)===1?'medalla':'medallas'} (${r.oros} O · ${r.platas} P · ${r.bronces} B)`:'Sin participación válida';
  function registrar(c,x){
    const h=c[CAMPO]??=( {version:1,entradas:[],migradoHasta:0,lagunas:[]} );
    if(h.entradas.some(e=>e.id===x.id))return false;
    if(!x.valor||!Number.isSafeInteger(x.valor))return false;
    const f=fecha(c,x.edicion);
    h.entradas.push({id:x.id,source:x.source,pais:x.pais,deporte:x.deporte??null,tipo:x.tipo,valor:x.valor,edicion:x.edicion,...f,desempeno:x.desempeno??null,resultado:x.resultado??null,motivo:x.motivo??etiquetas[x.source]??x.source,duracionInicial:x.tipo==='temporal'?x.duracionInicial:null,secuencia:x.tipo==='temporal'?x.secuencia:null,restantes:x.tipo==='temporal'?x.restantes:null,estado:x.tipo==='permanente'?'permanente':x.restantes>0?'activo':'finalizado',fin:x.fin??null,temporalId:x.temporalId??null});return true;
  }
  function permanente(c,source,origen,n,k,d,valor,motivo,desempeno,r){if(!valor)return;registrar(c,{id:`${source}:${origen}:${n}:${k}:${d}`,source,pais:k,deporte:d,tipo:'permanente',valor,edicion:n,motivo,desempeno,resultado:metales(r)});}
  // Un efecto escalonado constituye una única entrada, con su secuencia original.
  function finHistorico(c,id,desde){
    // Un par de instantáneas consecutivas demuestra el momento de la expiración.
    const estados=new Map((c.retrocesoCarrera?.puntos||[]).map(p=>[p.estado.juegosDisputados,p.estado]));estados.set(c.juegosDisputados,c);
    for(const n of [...estados.keys()].sort((a,b)=>a-b)){if(n<desde||!estados.has(n-1))continue;const antes=estados.get(n-1).legadoAnfitrion?.temporales,despues=estados.get(n).legadoAnfitrion?.temporales;if(Array.isArray(antes)&&Array.isArray(despues)&&antes.some(t=>t.id===id)&&!despues.some(t=>t.id===id))return n;}return null;
  }
  function efecto(c,e,fuente,d,serie){const id=`legado_anfitrion_${fuente}_${e.edicion+1}_${e.pais}_${d??'nacional'}`,t=RTGLegadoAnfitrion.estado(c).temporales.find(t=>t.id===id),r=resultado(c,e.edicion,e.pais,e.deporte);
    registrar(c,{id:`hostLegacy:temporal:${id}`,source:'hostLegacy',pais:e.pais,deporte:d,tipo:'temporal',valor:serie[0],edicion:e.edicion,motivo:fuente==='cierre'?'Legado del anfitrión · Cerrar el ciclo':fuente==='nacional'?'Legado del anfitrión · Efecto nacional':'Legado del anfitrión · Consecuencia deportiva',desempeno:rendimiento(r),resultado:metales(r),duracionInicial:serie.length,secuencia:serie,restantes:t?.valores.length??0,temporalId:id,fin:t?null:finHistorico(c,id,e.edicion+1)});
  }
  function hechos(c,n){const h=RTGDesarrolloCarrera.estado(c),l=RTGLegadoAnfitrion.estado(c),e=c.historialEdiciones[n-1];if(!e)return;
    for(const m of h.mejoras.filter(m=>m.edicion===n)){const r=resultado(c,n,m.pais,m.deporte);permanente(c,'spontaneousDevelopment','mejora',n,m.pais,m.deporte,m.desarrollo,'Desarrollo espontáneo',rendimiento(r),r);}
    for(const o of h.historialCrisis.filter(o=>o.fin===n&&o.desarrollo)){const r=resultado(c,n,o.pais,o.deporte);permanente(c,'sportCrisis',o.inicio,n,o.pais,o.deporte,o.desarrollo,'Crisis deportiva · Una tradición en peligro',`Objetivo no conseguido. ${rendimiento(r)}`,r);}
    for(const a of [...(l.eventosAnteriores||[]),{evento:l.evento,objetivo:l.objetivo}]){const v=a.evento,o=a.objetivo;
      if(v?.edicion===n&&v.resultado){const r=resultado(c,n,v.pais,v.deporte),delta=['muy_bueno','bueno'].includes(v.resultado)?1:['muy_malo','malo'].includes(v.resultado)?-1:0;
        permanente(c,'hostLegacy','rama',n,v.pais,v.deporte,v.desarrolloAplicado,'Legado del anfitrión · Consecuencia permanente',rendimiento(r),r);
        if(delta){efecto(c,v,'disciplina',v.deporte,[2,2,2,1,1,1].map(x=>x*delta));if(['muy_bueno','muy_malo'].includes(v.resultado))efecto(c,v,'nacional',null,[delta,delta]);}
        else if(v.decision==='cerrar')efecto(c,v,'cierre',null,[-1,-1]);
      }
      if(o?.intentos.at(-1)?.edicion===n&&o.estado!=='activo'&&o.desarrolloAplicado){const r=resultado(c,n,o.pais,o.deporte);permanente(c,'hostLegacy',`objetivo-${o.inicio}`,n,o.pais,o.deporte,o.desarrolloAplicado,'Legado del anfitrión · Exigir resultados',`${o.estado==='completado'?'Objetivo conseguido':'Objetivo no conseguido'}. ${rendimiento(r)}`,r);}
    }
    const actual=RTGRegresoEmblema.estado(c);for(const o of [...(actual?.anteriores||[]),actual])if(o?.estado==='completado'&&o.fin===n&&o.recompensa){const r=resultado(c,n,o.pais,o.deporte);permanente(c,'emblemReturn',o.inicio,n,o.pais,o.deporte,o.recompensa,'Regreso del país emblema',`Primera medalla del país en ${dep(o.deporte)?.nombre??o.deporte}. ${rendimiento(r)}`,r);}
    for(const a of e.recuperacionesC2165||[]){const r=resultado(c,n,a.pais,a.deporte);registrar(c,{id:`recoverGlory:${n}:${a.pais}:${a.deporte}`,source:'recoverGlory',pais:a.pais,deporte:a.deporte,tipo:'permanente',valor:1,edicion:n,motivo:'Recuperar la gloria',desempeno:'Cinco actuaciones positivas sin ninguna negativa intermedia.',resultado:metales(r)});}
    // Bonus de localía efectivamente aplicado (no deducirlo de la nota histórica).
    for(const r of e.resultados){const pre=r.notaPreAnfitrion,post=r.componentes?.sinContinental??r.notaCompeticion??r.notaAnfitrion;if(r.anfitrion&&!r.sancionado&&!r.retirado&&Number.isSafeInteger(pre)&&Number.isSafeInteger(post)&&post>pre){const v=post-pre;registrar(c,{id:`hostAdvantage:${n}:${r.paisCodigo}:${r.deporteCodigo}`,source:'hostAdvantage',pais:r.paisCodigo,deporte:r.deporteCodigo,tipo:'temporal',valor:v,edicion:n,motivo:'Efecto anfitrión · Bonus de competición',desempeno:rendimiento(r),resultado:metales(r),duracionInicial:1,secuencia:[v],restantes:0,fin:n});}}
    // Impulso continental: registro histórico finalizado, nunca mejora permanente.
    if(e.porFinGlobales)for(const r of e.resultados){const v=r.componentes?.continental;if(!r.sancionado&&!r.retirado&&Number.isSafeInteger(v)&&v>0)registrar(c,{id:`historicalEvent:porFinGlobales:${n}:${r.paisCodigo}:${r.deporteCodigo}`,source:'historicalEvent',pais:r.paisCodigo,deporte:r.deporteCodigo,tipo:'temporal',valor:v,edicion:n,motivo:'POR FIN GLOBALES · Impulso continental',desempeno:rendimiento(r),resultado:metales(r),duracionInicial:1,secuencia:[v],restantes:0,fin:n});}
    // El efecto especial de San Luis modifica la forma efectiva, no la nota estructural.
    const sl=c.eventoSanLuis1904;if(sl?.edicion===n&&sl.completado&&['exito','agotamiento'].includes(sl.resultado)){const r=resultado(c,n,sl.pais,'atletismo');if(r){const v=sl.resultado==='exito'?2:-2;registrar(c,{id:`historicalEvent:stLouis:${n}:${sl.pais}`,source:'historicalEvent',pais:sl.pais,deporte:'atletismo',tipo:'temporal',valor:v,edicion:n,motivo:'San Luis 1904 · Ajuste nominal de forma (sujeto a límites del motor)',desempeno:rendimiento(r),resultado:metales(r),duracionInicial:1,secuencia:[v],restantes:0,fin:n});}}
  }
  // API de estado temporal reutilizable por futuros sistemas. No toca el motor.
  function actualizarTemporal(c,id,restantes,fin=null){const e=estado(c).entradas.find(x=>x.id===id);if(!e||e.tipo!=='temporal'||!Number.isSafeInteger(restantes)||restantes<0||restantes>e.duracionInicial)return false;
    if(restantes){e.restantes=restantes;e.estado='activo';e.fin=null;}else{if(e.estado==='activo'&&fin!==null)e.fin=fin;e.restantes=0;e.estado='finalizado';}return true;}
  function sincronizarTemporales(c,fin=null){const vivos=new Map(RTGLegadoAnfitrion.estado(c).temporales.map(t=>[t.id,t]));for(const e of estado(c).entradas){if(e.tipo!=='temporal'||!e.temporalId)continue;const t=vivos.get(e.temporalId);actualizarTemporal(c,e.id,t?.valores.length??0,fin);}}
  function migrar(c){if(c[CAMPO]!==undefined)return;const h={version:1,entradas:[],migradoHasta:c.juegosDisputados,lagunas:[]};c[CAMPO]=h;for(const e of c.historialEdiciones)hechos(c,e.edicion);sincronizarTemporales(c);
    const l=RTGLegadoAnfitrion.estado(c),saldos=new Map();for(const x of h.entradas.filter(e=>e.tipo==='permanente')){const k=`${x.pais}:${x.deporte}`;saldos.set(k,(saldos.get(k)||0)+x.valor);}
    const pares=new Set([...saldos.keys(),...Object.entries(l.desarrollo).flatMap(([k,ds])=>Object.keys(ds).map(d=>`${k}:${d}`))]);for(const k of pares){const [p,d]=k.split(':'),valor=(l.desarrollo[p]?.[d]||0)-(saldos.get(k)||0);if(valor)h.lagunas.push({pais:p,deporte:d});}
    // Los saves previos a los componentes de nota no demuestran el valor de localía.
    const incompletos=c.historialEdiciones.filter(e=>e.resultados.some(r=>r.anfitrion&&!r.sancionado&&!r.retirado&&!Number.isSafeInteger(r.notaPreAnfitrion))).map(e=>e.edicion);if(incompletos.length)h.localiasSinDetalle=incompletos;
  }
  function cerrar(c,n,anterior){migrar(anterior);c[CAMPO]=structuredClone(estado(anterior));hechos(c,n);sincronizarTemporales(c,n);}
  function decision(c,l,historial){const base={...c};migrar(base);const x={...c,legadoAnfitrion:l,historialEdiciones:historial,[CAMPO]:structuredClone(estado(base))};hechos(x,l.evento.edicion);sincronizarTemporales(x);return x[CAMPO];}
  function entradas(c=estadoCarrera,filtro='todo'){return estado(c).entradas.filter(e=>filtro==='todo'||e.tipo===filtro).slice().reverse().sort((a,b)=>b.edicion-a.edicion);}
  function validar(c){const h=c[CAMPO];if(h===undefined)return;const ok=b=>{if(!b)throw Error('Historial de Desarrollo no válido.');},ent=n=>Number.isSafeInteger(n),ed=n=>ent(n)&&n>=1&&n<=c.juegosDisputados;
    ok(h&&h.version===1&&(h.localiasSinDetalle===undefined||Array.isArray(h.localiasSinDetalle)&&h.localiasSinDetalle.every(ed))&&ent(h.migradoHasta)&&h.migradoHasta>=0&&h.migradoHasta<=c.juegosDisputados&&Array.isArray(h.entradas)&&Array.isArray(h.lagunas)&&h.lagunas.every(x=>pais(x.pais)&&dep(x.deporte)));const ids=new Set(),tids=new Set();
    for(const e of h.entradas){ok(e&&typeof e.id==='string'&&e.id.length>0&&!ids.has(e.id)&&typeof e.source==='string'&&e.source.length>0&&pais(e.pais)&&c.paisesDesbloqueados.includes(e.pais)&&(e.deporte===null||dep(e.deporte))&&(ed(e.edicion)||(e.edicion===0&&e.source==='training'&&e.id.endsWith(':abandono')))&&ent(e.valor)&&e.valor!==0&&Math.abs(e.valor)<=10&&typeof e.motivo==='string'&&(e.desempeno===null||typeof e.desempeno==='string'));ids.add(e.id);const f=fecha(c,e.edicion);ok(e.anio===f.anio&&e.ciudad===f.ciudad&&(e.resultado===null||['oros','platas','bronces'].every(k=>ent(e.resultado[k])&&e.resultado[k]>=0)));
      if(e.tipo==='permanente')ok(e.deporte!==null&&e.estado==='permanente'&&e.duracionInicial===null&&e.secuencia===null&&e.restantes===null&&e.fin===null&&e.temporalId===null);
      else{ok(e.tipo==='temporal'&&ent(e.duracionInicial)&&e.duracionInicial>0&&Array.isArray(e.secuencia)&&e.secuencia.length===e.duracionInicial&&e.secuencia.every(v=>ent(v)&&v!==0&&Math.abs(v)<=10)&&e.valor===e.secuencia[0]&&ent(e.restantes)&&e.restantes>=0&&e.restantes<=e.duracionInicial&&e.estado===(e.restantes?'activo':'finalizado')&&(e.fin===null||ed(e.fin)&&e.fin>=e.edicion&&!e.restantes));if(e.temporalId!==null){ok(typeof e.temporalId==='string'&&!tids.has(e.temporalId));tids.add(e.temporalId);const t=RTGLegadoAnfitrion.estado(c).temporales.find(t=>t.id===e.temporalId);ok(e.restantes===(t?.valores.length??0)&&(!t||t.pais===e.pais&&t.deporte===e.deporte&&t.valores.every((v,i)=>v===e.secuencia[e.secuencia.length-t.valores.length+i])));}}
    }
  }
  let filtro='todo';
  function texto(tag,txt,cl,parent){const n=document.createElement(tag);n.textContent=txt;if(cl)n.className=cl;if(parent)parent.append(n);return n;}
  function serie(e){const a=[];for(const v of e.secuencia){if(a.at(-1)?.v===v)a.at(-1).n++;else a.push({v,n:1});}return a.map(x=>`${signo(x.v)} × ${x.n}`).join(' · ');}
  function render(){if(!estadoCarrera)return;const h=estado(),lista=el('listaHistorialDesarrolloC2152'),nota=el('notaHistorialDesarrolloC2152');lista.replaceChildren();const a=entradas(estadoCarrera,filtro).filter(e=>e.tipo==='permanente'||(e.estado==='activo'&&e.restantes>0));for(const f of ['todo','permanente','temporal']){const b=el('filtroDesarrolloC2152_'+f);b.classList.toggle('activo',f===filtro);b.setAttribute('aria-pressed',String(f===filtro));}
    nota.textContent=h.lagunas.length||h.localiasSinDetalle?.length?'El historial anterior se ha recuperado de los datos conservados. Hay cambios antiguos sin detalle suficiente; no se han inventado fechas ni causas.':'';
    const continental=filtro!=='permanente'&&RTGPorFinGlobales.activa();if(continental){const e=RTGPorFinGlobales.estado(),card=texto('article','','desarrollo-entrada-c2152',lista);texto('strong','POR FIN GLOBALES · Impulso continental','desarrollo-motivo-c2152',card);texto('small',`${e.sede.ciudad} ${e.anio} · Evento especial temporal`,'desarrollo-fecha-c2152',card);texto('p','+2 de rendimiento (+1 en azul), máximo 10, para países africanos elegibles. Solo estos Juegos; no es desarrollo estructural.','desarrollo-desempeno-c2152',card);}
    if(!a.length){if(continental)return;texto('p',filtro==='temporal'?'No hay cambios temporales activos.':'Todavía no hay cambios de desarrollo en este filtro.','desarrollo-vacio-c2152',lista);return;}
    for(const e of a){const card=texto('article','','desarrollo-entrada-c2152',lista),cab=texto('div','','desarrollo-cab-c2152',card),p=pais(e.pais),ident=texto('div','','desarrollo-ident-c2152',cab);if(p)ident.append(crearBanderaC201(p));const nombres=texto('div','','',ident);texto('strong',p?.nombre??e.pais,'',nombres);texto('small',e.deporte===null?'Todos los deportes':dep(e.deporte)?.nombre??e.deporte,'',nombres);const cambio=texto('div','','desarrollo-valor-c2152 '+(e.valor>0?'positivo':'negativo'),cab);const escalonado=e.tipo==='temporal'&&new Set(e.secuencia).size>1;texto('strong',`${signo(e.valor)}${escalonado?' → '+signo(e.secuencia.at(-1)):''} ${e.tipo==='permanente'?'permanente':'temporal'}`,'',cambio);
      texto('small',`${e.ciudad??(e.edicion===0?'Antes de Atenas 1896':'Edición '+e.edicion)}${e.anio===null?'':' '+e.anio} · Edición ${e.edicion}`,'desarrollo-fecha-c2152',card);texto('p',e.motivo,'desarrollo-motivo-c2152',card);if(e.desempeno)texto('p',e.desempeno,'desarrollo-desempeno-c2152',card);
      if(e.tipo==='temporal'){texto('p',`Duración inicial: ${e.duracionInicial} ${e.id.endsWith(':abandono')?'ediciones de calendario':e.duracionInicial===1?'edición':'oportunidades elegibles'} · ${serie(e)}`,'desarrollo-desempeno-c2152',card);const t=e.estado==='activo'?`Activo · ${e.restantes} ${e.id.endsWith(':abandono')?'ediciones de calendario restantes':e.restantes===1?'oportunidad restante':'oportunidades restantes'} · Próximo efecto ${signo(e.secuencia[e.secuencia.length-e.restantes])}`:`Finalizado${e.fin!==null?` · ${fecha(estadoCarrera,e.fin).ciudad??'Edición '+e.fin} ${fecha(estadoCarrera,e.fin).anio??''}`:' · Fecha exacta de fin no conservada'}`;texto('p',t,'desarrollo-estado-c2152',card);}
    }
  }
  function abrir(){if(!estadoCarrera)return;filtro='todo';render();mostrarPantalla(el('pantallaDesarrolloC2152'));}
  function conectar(){el('botonDesarrolloC2152').addEventListener('click',abrir);for(const f of ['todo','permanente','temporal'])el('filtroDesarrolloC2152_'+f).addEventListener('click',()=>{filtro=f;render();});}
  return {CAMPO,estado,registrar,actualizarTemporal,migrar,cerrar,decision,entradas,validar,render,abrir,conectar};
})();
