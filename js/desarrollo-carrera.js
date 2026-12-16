/* C2.1.41 · Evolución estructural y crisis de Carrera. Se liquida dentro de la
 * transacción de cierre de edición, después del legado y antes de sanciones. */
const RTGDesarrolloCarrera = (() => {
  const pais=k=>PAISES.find(p=>p.codigo===k), deporte=k=>DEPORTES.find(d=>d.codigo===k);
  const total=r=>(r?.oros||0)+(r?.platas||0)+(r?.bronces||0);
  const metales=r=>({oros:r?.oros||0,platas:r?.platas||0,bronces:r?.bronces||0});
  const clave=(k,d)=>`${k}_${d}`;
  const inicial=()=>({version:1,rachas:{},crisis:null,historialCrisis:[],mejoras:[]});
  const estado=(c=estadoCarrera)=>c?.desarrolloC2141??inicial();
  const activa=(c=estadoCarrera)=>estado(c).crisis;
  // C2.1.61: bloqueo por pérdida pendiente de recuperar, no vitalicio.
  function perdidaPrevia(k,d,c=estadoCarrera){
    const o=estado(c).historialCrisis.findLast(o=>o.pais===k&&o.deporte===d&&o.estado==='fallido'&&o.desarrollo<0);
    if(!o)return false;
    if(Number.isSafeInteger(o.estructuraAntesPerdida)&&RTGLegadoAnfitrion.estructural(k,d,c)>=o.estructuraAntesPerdida)return false;
    // Guardados anteriores: reconstruir el saldo posterior a la última pérdida.
    // En el cierre, solo entrenamiento puede modificar esa combinación después de la crisis.
    const cambios=RTGHistorialDesarrollo.estado(c).entradas.filter(e=>e.tipo==='permanente'&&e.pais===k&&e.deporte===d&&(e.edicion>o.fin||e.edicion===o.fin&&e.source==='training'));
    let saldo=0;
    for(const e of cambios.sort((a,b)=>a.edicion-b.edicion)){saldo+=e.valor;if(saldo>=-o.desarrollo)return false;}
    return true;
  }
  const consecuenciaFracaso=()=> 'Desarrollo deportivo −1 en esta disciplina.';
  function migrar(c){
    const s=c.desarrolloC2141;if(!s)return;
    if(s.crisis&&perdidaPrevia(s.crisis.pais,s.crisis.deporte,c)){delete s.rachas[clave(s.crisis.pais,s.crisis.deporte)];s.crisis=null;}
    for(const [id,a] of Object.entries(s.rachas))if(perdidaPrevia(a.pais,a.deporte,c))delete s.rachas[id];
  }
  const negativa=r=>['fortuna-negativa','fortuna-muy-negativa'].includes(r.fortunaClase);
  const positiva=r=>['fortuna-positiva','fortuna-muy-positiva'].includes(r.fortunaClase);
  const valida=r=>r&&!r.sancionado&&!r.retirado&&Number.isFinite(r.fortunaIndice);
  const estructural=(c,k,d)=>Math.max(0,Math.min(10,obtenerNotaPais(pais(k),d)+RTGLegadoAnfitrion.estructural(k,d,c)));
  function sortearMejora(f,rng=Math.random){if(f>=20)return 2;if(f>=15)return rng()<.9?2:1;if(f>=8)return 1;if(f>=6)return rng()<.8?1:0;if(f>=5)return rng()<.5?1:0;return 0;}
  function pesoPais(k,c=estadoCarrera){const o=activa(c);return o?.pais===k&&obtenerPlantillaCarrera(c).includes(k)&&!RTGSanLuis.banPais(k,c)&&!RTGSanLuis.banDeporte(k,o.deporte,c)?1.5:1;}
  function pesoDeporte(d,c=estadoCarrera){return RTGLegadoAnfitrion.estado(c).temporales.some(t=>t.deporte===d&&t.valores[0]>0&&t.desde<=c.juegosDisputados+1&&obtenerPlantillaCarrera(c).includes(t.pais)&&!RTGSanLuis.banPais(t.pais,c)&&!RTGSanLuis.banDeporte(t.pais,d,c))?1.5:1;}
  function ordenarPonderado(lista,peso,rng=Math.random){const pool=[...lista],orden=[];while(pool.length){let x=rng()*pool.reduce((a,k)=>a+peso(k),0),i=pool.findIndex(k=>(x-=peso(k))<0);if(i<0)i=pool.length-1;orden.push(pool.splice(i,1)[0]);}return orden;}
  function deporteObligatorio(c=estadoCarrera){const o=activa(c);return o&&c.deportesDesbloqueados.includes(o.deporte)&&!RTGSanLuis.banGlobal(o.deporte,c)?o.deporte:null;}
  function noticia(reg,k,d,tipo,titular,texto,r,desarrollo){
    const n={tipo,pais:pais(k).nombre,paisCodigo:k,deporte:deporte(d).nombre,deporteCodigo:d,titular,texto,resultado:metales(r),...(desarrollo?{desarrollo}: {})};
    reg.periodico??={edicion:reg.edicion,anio:reg.anio,ciudad:reg.ciudad,era:reg.anio<1948?'pioneros':reg.anio<1976?'renacimiento':reg.anio<2004?'expansion':reg.anio<2028?'digital':'futuro',leido:false,noticias:[]};
    reg.periodico.noticias.unshift(n);
  }
  function records(c,k,d,extra=null){const participaciones=(extra?[...c.historialEdiciones,extra]:c.historialEdiciones).flatMap(e=>e.resultados.filter(r=>r.paisCodigo===k&&r.deporteCodigo===d&&!r.sancionado&&!r.retirado).map(r=>({...metales(r),edicion:e.edicion,anio:e.anio,ciudad:e.ciudad})));return {oros:participaciones.reduce((a,r)=>!a||r.oros>a.oros?r:a,null),medallas:participaciones.reduce((a,r)=>!a||total(r)>total(a)?r:a,null)};}
  function crearCrisis(c,reg,k,d,racha){const r=records(c,k,d,reg);return {pais:k,deporte:d,inicio:reg.edicion,limite:reg.edicion+5,recordOros:r.oros.oros,recordMedallas:total(r.medallas),racha:[...racha],intentos:[],estado:'activo'};}
  // C2.1.62: igualdad válida y rendimiento aceptable. La regla antigua solo verifica el historial previo.
  function superaAnterior(o,r){const max=deporte(o.deporte).tamanoSimulacion;return r.oros>o.recordOros||total(r)>o.recordMedallas||(o.recordOros>=max&&r.oros>=o.recordOros)||(o.recordMedallas>=max&&total(r)>=o.recordMedallas);}
  const alcanzaReferencia=(o,r)=>r.oros>=o.recordOros||total(r)>=o.recordMedallas;
  function supera(o,r){return alcanzaReferencia(o,r)&&!negativa(r);}
  const rechazoRendimiento=(o,r)=>Boolean(r&&alcanzaReferencia(o,r)&&negativa(r));
  function aleatorioEdicion(anterior,reg,k,d){
    // La semilla se guarda en el plan antes del draft. Una recarga o un error
    // de escritura no vuelve a sortear la mejora para la misma actuación.
    let h=RTGLegadoAnfitrion.plan(anterior)?.semillaDesarrollo??reg.edicion;
    for(const ch of `${reg.edicion}_${k}_${d}`)h=Math.imul(h^ch.charCodeAt(0),16777619);
    h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);return ((h^(h>>>16))>>>0)/4294967296;
  }
  // El último cruce descendente del umbral objetivo debe estar documentado.
  // Retroceder desde la nota consolidada evita confundir una nota base baja con una pérdida.
  function perdidaColor(c,k,d){
    let nota=estructural(c,k,d);const umbral=obtenerLimitesColor(d).find(x=>x>nota);
    if(umbral!==nota+1)return null;
    const entradas=RTGHistorialDesarrollo.estado(c).entradas.filter(e=>e.tipo==='permanente'&&e.pais===k&&e.deporte===d&&e.edicion<=c.juegosDisputados).reverse().sort((a,b)=>b.edicion-a.edicion);
    for(const e of entradas){const antes=nota-e.valor;if(antes<0||antes>10)return null;if(nota<umbral&&antes>=umbral&&e.valor<0)return {edicion:e.edicion,umbral};nota=antes;}
    return null;
  }
  function rachaRecuperacion(c,reg,k,d,desde){
    const racha=[];let verdes=0;
    for(const e of [...c.historialEdiciones.filter(e=>e.edicion<reg.edicion&&e.edicion>desde),reg]){
      if(e.edicion<=desde)continue;
      const r=e.resultados.find(x=>x.paisCodigo===k&&x.deporteCodigo===d&&valida(x));if(!r)continue;
      if(negativa(r)){racha.length=0;verdes=0;continue;}
      if(positiva(r)){verdes++;racha.push(e.edicion);}else if(verdes&&r.fortunaClase==='fortuna-neutral')racha.push(e.edicion);
      // Si una antigua racha ya tenía cinco verdes, conservar las cinco más recientes.
      if(verdes>5){racha.shift();while(racha.length){const n=racha[0],x=(n===reg.edicion?reg:c.historialEdiciones[n-1])?.resultados.find(r=>r.paisCodigo===k&&r.deporteCodigo===d);if(positiva(x||{}))break;racha.shift();}verdes--;}
    }
    return verdes===5&&racha.at(-1)===reg.edicion?racha:null;
  }
  function candidatoRecuperacion(c,reg,k,d){
    const r=reg.resultados.find(x=>x.paisCodigo===k&&x.deporteCodigo===d&&valida(x));if(!r||!positiva(r))return null;
    const perdida=perdidaColor(c,k,d);if(!perdida||perdida.edicion>=reg.edicion)return null;
    const racha=rachaRecuperacion(c,reg,k,d,perdida.edicion);if(!racha)return null;
    return {pais:k,deporte:d,perdida:perdida.edicion,racha,antes:perdida.umbral-1,despues:perdida.umbral};
  }
  function recuperar(c,reg,anterior){
    // Resolver después de entrenamiento y legado. Si otro cambio ya recuperó el color,
    // no se añade una segunda mejora por la misma actuación.
    for(const r of reg.resultados){
      if(!valida(r)||!positiva(r))continue;
      const k=r.paisCodigo,d=r.deporteCodigo;
      if(estructural(c,k,d)!==estructural(anterior,k,d))continue;
      const a=candidatoRecuperacion(c,reg,k,d);if(!a)continue;
      if(RTGLegadoAnfitrion.cambiarEstructura(c.legadoAnfitrion,k,d,1)!==1)continue;
      (reg.recuperacionesC2165??=[]).push(a);
      RTGHistorialDesarrollo.registrar(c,{id:`recoverGlory:${reg.edicion}:${k}:${d}`,source:'recoverGlory',pais:k,deporte:d,tipo:'permanente',valor:1,edicion:reg.edicion,motivo:'Recuperar la gloria',desempeno:'Cinco actuaciones positivas sin ninguna negativa intermedia.',resultado:metales(r)});
      noticia(reg,k,d,'recuperar_gloria',`${pais(k).nombre} recupera la gloria`,`Cinco actuaciones positivas sin una sola decepción intermedia han devuelto a ${pais(k).nombre} su antiguo color en ${deporte(d).nombre}. La reconstrucción deportiva se consolida con una mejora permanente.`,r,1);
    }
  }
  function validarRecuperaciones(c){
    const ok=b=>{if(!b)throw Error('Recuperación histórica no válida.');};
    for(const e of c.historialEdiciones){if(e.recuperacionesC2165===undefined)continue;
      ok(Array.isArray(e.recuperacionesC2165));const ids=new Set();
      for(const a of e.recuperacionesC2165){
        ok(a&&pais(a.pais)&&deporte(a.deporte)&&c.paisesDesbloqueados.includes(a.pais)&&Number.isSafeInteger(a.perdida)&&a.perdida>0&&a.perdida<e.edicion&&Number.isSafeInteger(a.antes)&&a.antes>=0&&a.despues===a.antes+1&&obtenerLimitesColor(a.deporte).includes(a.despues)&&!ids.has(clave(a.pais,a.deporte)));ids.add(clave(a.pais,a.deporte));
        const racha=rachaRecuperacion(c,e,a.pais,a.deporte,a.perdida),r=e.resultados.find(x=>x.paisCodigo===a.pais&&x.deporteCodigo===a.deporte&&valida(x));
        ok(r&&positiva(r)&&racha&&Array.isArray(a.racha)&&a.racha.length===racha.length&&a.racha.every((n,i)=>n===racha[i]));
        const entradas=RTGHistorialDesarrollo.estado(c).entradas;
        if(c.historialDesarrolloC2152)ok(entradas.some(x=>x.pais===a.pais&&x.deporte===a.deporte&&x.edicion===a.perdida&&x.tipo==='permanente'&&x.valor<0)&&entradas.some(x=>x.id===`recoverGlory:${e.edicion}:${a.pais}:${a.deporte}`&&x.valor===1));
      }
    }
  }
  function cierre(c,reg,anterior,rng=null){
    const s=structuredClone(estado(anterior)),l=c.legadoAnfitrion,n=reg.edicion,ocupada=Boolean(s.crisis),protegidas=new Set();
    const legadoAnterior=RTGLegadoAnfitrion.estado(anterior),evento=l.evento;
    const entrenamiento=RTGEntrenamiento.activo(anterior);
    // La validación tiene su propia recompensa extraordinaria. No acumular desarrollo espontáneo.
    const entrenando=entrenamiento?.estado==='validacion'?clave(entrenamiento.pais,entrenamiento.deporte):null;
    // Una crisis iniciada en C2.1.60 pese a una pérdida pendiente no debe continuar.
    if(s.crisis&&perdidaPrevia(s.crisis.pais,s.crisis.deporte,anterior)){delete s.rachas[clave(s.crisis.pais,s.crisis.deporte)];s.crisis=null;}
    if(evento?.edicion===n)protegidas.add(clave(evento.pais,evento.deporte));
    if(legadoAnterior.objetivo?.estado==='activo'&&l.objetivo?.estado!=='activo')protegidas.add(clave(l.objetivo.pais,l.objetivo.deporte));
    if(s.crisis&&n>s.crisis.inicio){
      const o=s.crisis,r=reg.resultados.find(x=>valida(x)&&x.paisCodigo===o.pais&&x.deporteCodigo===o.deporte),exito=Boolean(r&&supera(o,r));
      o.intentos.push({edicion:n,resultado:r?metales(r):null,exito,reglaC2162:true,...(rechazoRendimiento(o,r)?{avisoRendimientoVisto:false}:{})});
      if(exito||n>=o.limite){
        o.estado=exito?'completado':'fallido';o.fin=n;o.resolucionVista=false;
        if(!exito){const antes=RTGLegadoAnfitrion.estructural(o.pais,o.deporte,c);o.desarrollo=RTGLegadoAnfitrion.cambiarEstructura(l,o.pais,o.deporte,-1);if(o.desarrollo<0)o.estructuraAntesPerdida=antes;}
        protegidas.add(clave(o.pais,o.deporte));delete s.rachas[clave(o.pais,o.deporte)];
        noticia(reg,o.pais,o.deporte,'crisis_resuelta',exito?'Una tradición recuperada':o.desarrollo===0?'Una tradición sigue sin recuperarse':'La tradición pierde fuerza',exito?`${pais(o.pais).nombre} recupera la confianza en ${deporte(o.deporte).nombre} tras alcanzar la marca exigida.`:`La federación de ${pais(o.pais).nombre} no ha conseguido recuperar su prestigio en ${deporte(o.deporte).nombre} en el plazo establecido.`,r,o.desarrollo);
        s.historialCrisis.push(o);s.crisis=null;
      }
    }
    for(const r of reg.resultados){
      if(!valida(r))continue;
      const k=r.paisCodigo,d=r.deporteCodigo,id=clave(k,d);
      if(!protegidas.has(id)&&id!==entrenando&&r.fortunaIndice>=5&&!(estructural(c,k,d)===estructural(anterior,k,d)&&candidatoRecuperacion(anterior,reg,k,d))){
        const pedido=sortearMejora(r.fortunaIndice,rng??(()=>aleatorioEdicion(anterior,reg,k,d))),delta=pedido?RTGLegadoAnfitrion.cambiarEstructura(l,k,d,pedido):0;
        if(delta>0){s.mejoras.push({edicion:n,pais:k,deporte:d,fortuna:r.fortunaIndice,desarrollo:delta});
          // Reutilizar la crónica extraordinaria, sin dos artículos sobre la misma hazaña.
          const cronica=reg.periodico?.noticias.find(x=>x.paisCodigo===k&&x.deporteCodigo===d&&x.enfoque==='extraordinaria');
          if(cronica){cronica.tipo='desarrollo_espontaneo';cronica.desarrollo=delta;cronica.texto+=' Su éxito deja una huella duradera en el deporte nacional.';cronica.fragmentos=[cronica.texto];}
          else noticia(reg,k,d,'desarrollo_espontaneo',`${pais(k).nombre} ${r.fortunaIndice>=15?'desafía toda lógica':'escribe una página de historia'}`,`La actuación de ${pais(k).nombre} en ${deporte(d).nombre}, con ${r.oros} oro(s) y ${total(r)} medalla(s), ha superado todas las expectativas. Su éxito deja una huella duradera en el deporte nacional.`,r,delta);}
      }
      if(perdidaPrevia(k,d,anterior)||protegidas.has(id)||s.crisis?.pais===k&&s.crisis?.deporte===d||obtenerColor(estructural(anterior,k,d),d)!=='azul'){delete s.rachas[id];continue;}
      if(positiva(r)){delete s.rachas[id];continue;}
      const anteriorRacha=s.rachas[id];
      if(!negativa(r)&&!anteriorRacha)continue;
      const a=s.rachas[id]??={pais:k,deporte:d,negativas:0,ediciones:[]};
      a.ediciones.push(n);if(negativa(r))a.negativas++;
      if(a.negativas>=3){
        // Si hay otra crisis o un acontecimiento principal, se ignora y se
        // descarta esta racha; no genera una cola de penalizaciones.
        delete s.rachas[id];
        if(ocupada||s.crisis||evento?.edicion===n||RTGSanLuis.proxima(anterior)||RTGPorFinGlobales.activa(anterior))continue;
        s.crisis=crearCrisis(c,reg,k,d,a.ediciones);
        noticia(reg,k,d,'crisis_deportiva','Una tradición en peligro',`La federación de ${pais(k).nombre} exige resultados en ${deporte(d).nombre}. Iguala o supera su récord de oros o medallas en los próximos cinco Juegos con una actuación al menos aceptable. La disciplina estará en el programa salvo sanción global.`,r);
      }
    }
    for(const [id,a] of Object.entries(s.rachas))if(perdidaPrevia(a.pais,a.deporte,anterior)||obtenerColor(estructural(c,a.pais,a.deporte),a.deporte)!=='azul')delete s.rachas[id];
    c.desarrolloC2141=s;
  }
  function validar(c){
    const s=c.desarrolloC2141;if(s===undefined)return;
    const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),ent=x=>Number.isSafeInteger(x),ok=(v,m)=>{if(!v)throw Error('Desarrollo deportivo: '+m);};
    const par=x=>obj(x)&&c.paisesDesbloqueados.includes(x.pais)&&pais(x.pais)&&deporte(x.deporte);
    const ed=n=>ent(n)&&n>=1&&n<=c.juegosDisputados;
    const res=(o,n)=>c.historialEdiciones[n-1]?.resultados.find(r=>r.paisCodigo===o.pais&&r.deporteCodigo===o.deporte&&valida(r));
    const asc=a=>Array.isArray(a)&&a.every((n,i)=>ed(n)&&(!i||a[i-1]<n));
    ok(obj(s)&&s.version===1&&obj(s.rachas)&&Array.isArray(s.historialCrisis)&&Array.isArray(s.mejoras),'estado no válido.');
    for(const [id,a] of Object.entries(s.rachas))ok(par(a)&&id===clave(a.pais,a.deporte)&&asc(a.ediciones)&&a.ediciones.length&&[1,2].includes(a.negativas)&&a.ediciones.every(n=>res(a,n)&&!positiva(res(a,n)))&&a.ediciones.filter(n=>negativa(res(a,n))).length===a.negativas,'racha no válida.');
    const validarCrisis=(o,act)=>{
      ok(par(o)&&ed(o.inicio)&&o.limite===o.inicio+5&&asc(o.racha)&&o.racha.at(-1)===o.inicio&&o.racha.every(n=>res(o,n)&&!positiva(res(o,n)))&&o.racha.filter(n=>negativa(res(o,n))).length===3,'origen de crisis no válido.');
      const anteriores=c.historialEdiciones.slice(0,o.inicio).flatMap(e=>e.resultados.filter(r=>r.paisCodigo===o.pais&&r.deporteCodigo===o.deporte&&!r.sancionado&&!r.retirado));
      ok(o.recordOros===Math.max(...anteriores.map(r=>r.oros))&&o.recordMedallas===Math.max(...anteriores.map(total)),'récord de referencia no válido.');
      ok(Array.isArray(o.intentos)&&o.intentos.length<=5&&o.intentos.every((i,j)=>obj(i)&&i.edicion===o.inicio+j+1&&ed(i.edicion)&&typeof i.exito==='boolean'&&(()=>{const r=res(o,i.edicion);return (r?obj(i.resultado)&&['oros','platas','bronces'].every(k=>i.resultado[k]===r[k]):i.resultado===null)&&i.exito===Boolean(r&&(i.reglaC2162===true?supera(o,r):superaAnterior(o,r)))&&(i.reglaC2162===undefined||i.reglaC2162===true)&&(i.reglaC2162===true&&rechazoRendimiento(o,r)?typeof i.avisoRendimientoVisto==='boolean':i.avisoRendimientoVisto===undefined);})()),'intentos no válidos.');
      const exito=o.intentos.at(-1)?.exito===true;
      ok(o.estructuraAntesPerdida===undefined||(!act&&o.estado==='fallido'&&o.desarrollo===-1&&ent(o.estructuraAntesPerdida)&&o.estructuraAntesPerdida>=-9&&o.estructuraAntesPerdida<=10),'nivel previo a pérdida no válido.');
      ok(o.introVista===undefined||typeof o.introVista==='boolean','aviso inicial de crisis no válido.');
      ok(o.resolucionVista===undefined||(!act&&typeof o.resolucionVista==='boolean'),'aviso de resolución no válido.');
      ok(o.intentos.slice(0,-1).every(i=>!i.exito)&&(act?o.estado==='activo'&&!exito&&o.intentos.length===c.juegosDisputados-o.inicio&&o.intentos.length<5:o.fin===o.intentos.at(-1)?.edicion&&(o.estado==='completado'?exito:o.estado==='fallido'&&!exito&&o.intentos.length===5&&[-1,0].includes(o.desarrollo))),'estado de crisis no válido.');
    };
    if(s.crisis!==null)validarCrisis(s.crisis,true);
    for(const [i,o] of s.historialCrisis.entries()){validarCrisis(o,false);ok(!i||s.historialCrisis[i-1].fin<o.inicio,'crisis simultáneas.');}
    ok(!s.crisis||!s.historialCrisis.length||s.historialCrisis.at(-1).fin<s.crisis.inicio,'crisis solapadas.');
    const ids=new Set();for(const m of s.mejoras){const id=`${m.edicion}_${clave(m.pais,m.deporte)}`,r=res(m,m.edicion);ok(par(m)&&ed(m.edicion)&&[1,2].includes(m.desarrollo)&&r&&m.fortuna===r.fortunaIndice&&m.fortuna>=5&&(m.desarrollo===1||m.fortuna>=15)&&!ids.has(id),'mejora no válida.');ids.add(id);}
  }
  function fecha(o,c=estadoCarrera){const h=SEDES_HISTORICAS[o.limite-1];if(h)return `${h.ciudad} ${h.anio}`;const anio=SEDES_HISTORICAS.at(-1).anio+4*(o.limite-SEDES_HISTORICAS.length),s=c.sedesFuturas?.find(s=>s.anio===anio);return s?`${s.ciudad} ${anio}`:`los Juegos Olímpicos de ${anio}`;}
  function actualizarHub(){const box=document.getElementById('crisisDeportivaC2141');if(!box)return;const o=activa();box.classList.toggle('oculto',!o);if(!o)return;
    document.getElementById('textoCrisisC2141').textContent=`${pais(o.pais).nombre} · ${deporte(o.deporte).nombre}. La federación exige resultados. Es imprescindible recuperar el prestigio de esta tradición deportiva.`;
    const lista=document.getElementById('rachaCrisisC2141');lista.replaceChildren();for(const n of o.racha){const ed=estadoCarrera.historialEdiciones[n-1],r=ed.resultados.find(r=>r.paisCodigo===o.pais&&r.deporteCodigo===o.deporte),fila=document.createElement('li');fila.textContent=`${ed.ciudad} ${ed.anio} · ${r.oros} O / ${r.platas} P / ${r.bronces} B · ${r.fortunaClase==='fortuna-muy-negativa'?'↓↓':negativa(r)?'↓':'—'}`;lista.append(fila);}
    const max=deporte(o.deporte).tamanoSimulacion;
    document.getElementById('objetivoCrisisC2141').textContent=`Iguala o supera su récord de ${o.recordOros} oro(s) o ${o.recordMedallas} medalla(s) con una actuación al menos aceptable. ${deporte(o.deporte).nombre} estará en el programa durante el objetivo, salvo sanción global.`;
    document.getElementById('plazoCrisisC2141').textContent=`Hasta ${fecha(o)} · ${o.limite-estadoCarrera.juegosDisputados} ediciones restantes. Si no se logra: ${consecuenciaFracaso(o)}`;
    document.getElementById('recordCrisisC2141').onclick=()=>{abrirPantallaEstadisticas('paises');seleccionarPaisEstadisticas(o.pais);document.querySelector(`[data-record-deporte-c2141="${o.deporte}"]`)?.scrollIntoView({block:'center',behavior:'smooth'});};
  }
  // C2.1.42: presentation only; no RNG, no change to the lifetime of effects.
  function avisosTemporales(c=estadoCarrera,k=null){
    if(!c)return [];
    const a=RTGLegadoAnfitrion.estado(c).temporales.filter(t=>t.valores.length&&t.desde<=c.juegosDisputados+1&&(!k||t.pais===k)).map(t=>({pais:t.pais,deporte:t.deporte,positivo:t.valores[0]>0,texto:t.deporte?`${deporte(t.deporte).nombre} ${t.valores[0]>0?'potenciad':'debilitad'}${['gimnasia','natacion','esgrima','escalada'].includes(t.deporte)?'a':['saltos'].includes(t.deporte)?'os':'o'}`:(t.valores[0]>0?'Impulso deportivo nacional':'Retroceso deportivo nacional'),restantes:t.valores.length,suspendido:Boolean(RTGSanLuis.banPais(t.pais,c)||(t.deporte&&RTGSanLuis.banDeporte(t.pais,t.deporte,c)))}));
    for(const p of RTGEntrenamiento.estado(c).anteriores)if(p.estado==='abandonado'&&(!k||k===p.pais)&&RTGEntrenamiento.penalizacion(p.pais,p.deporte,c))a.push({pais:p.pais,deporte:p.deporte,positivo:false,texto:`${deporte(p.deporte).nombre} · Proyecto abandonado`,restantes:p.fin+RTGEntrenamiento.CONFIG.malusAbandono-c.juegosDisputados,calendario:true,suspendido:RTGSanLuis.banPais(p.pais,c)||RTGSanLuis.banDeporte(p.pais,p.deporte,c)});return a;
  }
  function rellenarAvisosDraft(p=null){
    const box=document.getElementById('avisosDraftC2142');if(!box)return;
    const a=modoJuegoActual===MODO_CARRERA&&p?avisosTemporales(estadoCarrera,p.codigo).filter(t=>!t.suspendido):[];
    const o=modoJuegoActual===MODO_CARRERA&&p?activa():null;
    if(o&&o.pais===p.codigo&&!RTGSanLuis.banPais(o.pais)&&!RTGSanLuis.banDeporte(o.pais,o.deporte))a.push({positivo:false,texto:`${deporte(o.deporte).nombre} en crisis`});
    const entrenamiento=modoJuegoActual===MODO_CARRERA&&p?RTGEntrenamiento.activo():null;if(entrenamiento?.estado==='validacion'&&entrenamiento.pais===p.codigo&&RTGEntrenamiento.modificador(p.codigo,entrenamiento.deporte)>0)a.push({positivo:true,texto:`${deporte(entrenamiento.deporte).nombre} · Entrenamiento en validación`});
    if(modoJuegoActual===MODO_CARRERA&&p&&RTGPorFinGlobales.activa()&&RTGPorFinGlobales.africano(p)&&!RTGSanLuis.banPais(p.codigo))a.push({positivo:true,texto:"POR FIN GLOBALES · Impulso continental"});
    box.replaceChildren();box.classList.toggle('oculto',!a.length);
    for(const t of a){const x=document.createElement('span');x.className=t.positivo?'aviso-positivo-c2142':'aviso-negativo-c2142';x.textContent=`${t.texto} ${t.positivo?'↑':'↓'}`;box.append(x);}
  }
  function actualidad(c=estadoCarrera){
    if(!c)return [];const a=avisosTemporales(c).map(t=>({texto:`${pais(t.pais).nombre}: ${t.texto}.`,detalle:`${t.restantes} ${t.calendario?'ediciones de calendario restantes':t.restantes===1?'oportunidad restante':'oportunidades restantes'}${t.suspendido?(t.calendario?' · Sin efecto mientras esté sancionado':' · Suspendido por sanción'):''}`,signo:t.positivo?'↑':'↓'}));
    const o=activa(c),l=RTGLegadoAnfitrion.estado(c).objetivo;
    if(o)a.push({texto:`${pais(o.pais).nombre}: el futuro de ${deporte(o.deporte).nombre} en juego.`,detalle:`Hasta ${fecha(o,c)} · ${o.limite-c.juegosDisputados} ediciones restantes`,signo:'↓'});
    if(l?.estado==='activo')a.push({texto:`${pais(l.pais).nombre}: legado de ${deporte(l.deporte).nombre} en juego.`,detalle:`${4-l.intentos.length} oportunidades elegibles restantes`,signo:'•'});
    const entrenamiento=RTGEntrenamiento.actualidad(c);if(entrenamiento)a.push(entrenamiento);
    const regreso=RTGRegresoEmblema.actualidad(c);if(regreso)a.push(regreso);
    if(RTGPorFinGlobales.activa(c))a.unshift({texto:"POR FIN GLOBALES · Consigue medallas con países africanos distintos.",detalle:"Impulso continental +2 (+1 en azul), solo estos Juegos. Una incorporación por país medallista.",signo:"↑"});
    const sanciones=RTGSanLuis.avisos(c);if(sanciones)a.push({texto:sanciones,detalle:'',signo:'↓'});return a;
  }
  function actualizarActualidad(){const box=document.getElementById('actualidadDeportivaC2142'),lista=document.getElementById('listaActualidadC2142');if(!box||!lista)return;const a=actualidad();box.classList.toggle('oculto',!a.length);lista.replaceChildren();for(const t of a){const li=document.createElement('li'),x=document.createElement('span'),d=document.createElement('small');x.className=t.signo==='↑'?'aviso-positivo-c2142':t.signo==='↓'?'aviso-negativo-c2142':'';x.textContent=`${t.signo} ${t.texto}`;li.append(x);if(t.detalle){d.textContent=t.detalle;if(t.detalleRojo)d.className='aviso-negativo-c2142';li.append(d);}lista.append(li);}}
  function pendientesResolucion(c=estadoCarrera){if(!c)return [];const l=RTGLegadoAnfitrion.estado(c),s=estado(c),a=[];for(const o of s.historialCrisis)if(o.resolucionVista===false)a.push({tipo:'crisis',o,fin:o.fin});for(const o of [l.objetivo,...(l.eventosAnteriores||[]).map(x=>x.objetivo)])if(o?.resolucionVista===false)a.push({tipo:'legado',o,fin:o.intentos.at(-1).edicion});return a.sort((a,b)=>a.fin-b.fin);}
  function confirmarResolucion(p){const c=estadoCarrera,fin=p.fin;let cambios;if(p.tipo==='crisis'){const s=structuredClone(estado(c)),o=s.historialCrisis.find(o=>o.fin===fin&&o.inicio===p.o.inicio);if(o?.resolucionVista!==false)return false;o.resolucionVista=true;cambios={desarrolloC2141:s};}else{const l=structuredClone(RTGLegadoAnfitrion.estado(c)),o=[l.objetivo,...(l.eventosAnteriores||[]).map(x=>x.objetivo)].find(o=>o?.inicio===p.o.inicio);if(o?.resolucionVista!==false)return false;o.resolucionVista=true;cambios={legadoAnfitrion:l};}guardarCambiosPlantillaC214(cambios);return true;}
  // C2.1.58: presentación en dos pasos; la crisis solo se reconoce al finalizar.
  function elementoCrisis(tag,cl,txt,parent){const x=document.createElement(tag);x.className=cl;x.textContent=txt;if(parent)parent.append(x);return x;}
  function mostrarInicioCrisis(paso=1){
    const o=activa();if(!o||o.introVista===true)return false;
    const m=document.getElementById('modalLegadoAnfitrionC2138');if(!m||!m.classList.contains('oculto'))return true;
    const p=pais(o.pais),nombre=p.nombre,d=deporte(o.deporte),max=d.tamanoSimulacion;
    const cambiar=n=>{RTGLegadoAnfitrion.cerrarModalResolucion();return mostrarInicioCrisis(n);};
    const confirmar=()=>{const s=structuredClone(estado());if(s.crisis?.inicio!==o.inicio)return false;s.crisis.introVista=true;guardarCambiosPlantillaC214({desarrolloC2141:s});RTGLegadoAnfitrion.cerrarModalResolucion();actualizarHubCarrera();if(!mostrarResolucion()&&!pantallaCarrera.classList.contains('oculto'))mostrarSiguienteRecompensaPendiente();};
    const mostrado=RTGLegadoAnfitrion.modalResolucion(`★ ACONTECIMIENTO DEPORTIVO · ${paso}/2`,paso===1?'Una tradición en peligro':'Salvar la tradición',paso===1?`${nombre} atraviesa una etapa difícil en ${d.nombre}. Tres actuaciones por debajo de las expectativas, sin una recuperación positiva, han puesto en alerta a la federación.`:'Iguala o supera una de las marcas de referencia con una actuación al menos aceptable para recuperar la confianza y conservar el nivel deportivo.',paso===1?[{texto:'Ver el reto',accion:()=>cambiar(2)}]:[{texto:'Aceptar el reto',accion:confirmar},{texto:'Ver la mala racha',sec:true,accion:()=>cambiar(1)}]);
    const box=document.getElementById('contenidoCrisisC2158');
    const ident=elementoCrisis('div','crisis-ident-c2158','',box);ident.append(crearBanderaC201(p));elementoCrisis('strong','',`${nombre} · ${d.nombre}`,ident);
    if(paso===1){
      elementoCrisis('h3','crisis-sub-c2158','La mala racha',box);
      const lista=elementoCrisis('div','crisis-lista-c2158','',box);
      for(const n of o.racha){const e=estadoCarrera.historialEdiciones[n-1],r=e.resultados.find(x=>x.paisCodigo===o.pais&&x.deporteCodigo===o.deporte),sede=e.sede??SEDES_HISTORICAS[n-1]??estadoCarrera.sedesFuturas?.find(s=>s.anio===e.anio&&s.ciudad===e.ciudad);
        const fila=elementoCrisis('article','crisis-fila-c2158','',lista),cab=elementoCrisis('div','crisis-sede-c2158','',fila);
        if(sede){const flag=elementoCrisis('span','bandera-c201','',cab),img=document.createElement('img'),alt=document.createElement('span');flag.append(img,alt);cargarBanderaSedeCarrera(img,alt,sede);}
        elementoCrisis('strong','',`${e.ciudad} ${e.anio}`,cab);
        const med=elementoCrisis('div','crisis-medallas-c2158','',fila);for(const [k,l] of [['oros','O'],['platas','P'],['bronces','B']]){const v=elementoCrisis('span',`crisis-${k}-c2158`,`${r[k]} ${l}`,med);v.setAttribute('aria-label',`${r[k]} ${k}`);}
        elementoCrisis('small',`crisis-rendimiento-c2158 ${r.fortunaClase}`,r.fortunaTexto??clasificarFortuna(r.fortunaIndice).texto,fila);
      }
    }else{
      elementoCrisis('h3','crisis-sub-c2158','Objetivo · Una sola participación',box);
      const metas=elementoCrisis('div','crisis-metas-c2158','',box);
      for(const [v,t] of [[o.recordOros,'oros'],[o.recordMedallas,'medallas']]){const meta=elementoCrisis('div','crisis-meta-c2158','',metas);elementoCrisis('strong','',String(v),meta);elementoCrisis('span','',t,meta);if(t==='oros')elementoCrisis('span','crisis-o-c2158','o',metas);}
      const plazo=elementoCrisis('div','crisis-plazo-c2158','',box);elementoCrisis('small','','PLAZO',plazo);elementoCrisis('strong','',fecha(o),plazo);const restantes=o.limite-estadoCarrera.juegosDisputados;elementoCrisis('span','',`${restantes} ${restantes===1?'edición restante':'ediciones restantes'}`,plazo);
      elementoCrisis('p','crisis-regla-c2158',`${d.nombre} estará en el programa durante el reto, salvo sanción global.`,box);
      const consecuencias=elementoCrisis('div','crisis-consecuencias-c2158','',box);elementoCrisis('p','aviso-positivo-c2142','Éxito · Se conserva el nivel deportivo.',consecuencias);elementoCrisis('p','aviso-negativo-c2142',`Fracaso · ${consecuenciaFracaso(o)}`,consecuencias);
    }
    return mostrado;
  }
  function pendientesRendimiento(c=estadoCarrera){const s=estado(c);return [...s.historialCrisis,...(s.crisis?[s.crisis]:[])].flatMap(o=>o.intentos.filter(i=>i.avisoRendimientoVisto===false).map(i=>({inicio:o.inicio,edicion:i.edicion,o,i}))).sort((a,b)=>a.edicion-b.edicion);}
  function confirmarRendimiento(p){const s=structuredClone(estado()),o=[...s.historialCrisis,...(s.crisis?[s.crisis]:[])].find(x=>x.inicio===p.inicio),i=o?.intentos.find(x=>x.edicion===p.edicion);if(i?.avisoRendimientoVisto!==false)return false;i.avisoRendimientoVisto=true;guardarCambiosPlantillaC214({desarrolloC2141:s});return true;}
  function mostrarRechazoRendimiento(){
    const p=pendientesRendimiento()[0];if(!p)return false;
    const m=document.getElementById('modalLegadoAnfitrionC2138');if(!m?.classList.contains('oculto'))return true;
    const {o,i}=p,r=i.resultado,final=o.estado==='fallido'&&o.fin===i.edicion;
    const texto=`${pais(o.pais).nombre} · ${deporte(o.deporte).nombre}. Has alcanzado una de las marcas de referencia, pero la actuación ha quedado por debajo de lo esperado. Para salvar la tradición, el rendimiento debe ser al menos aceptable. ${final?'El plazo se ha agotado sin salvar la tradición.':'La tradición continúa en peligro.'}`;
    const mostrado=RTGLegadoAnfitrion.modalResolucion('★ UNA TRADICIÓN EN PELIGRO','No ha sido suficiente',texto,[{texto:'Continuar',accion:()=>{if(!confirmarRendimiento(p))return false;RTGLegadoAnfitrion.cerrarModalResolucion();actualizarHubCarrera();if(!mostrarResolucion()&&!pantallaCarrera.classList.contains('oculto'))mostrarSiguienteRecompensaPendiente();}}]);
    const box=document.getElementById('contenidoCrisisC2158'),ident=elementoCrisis('div','crisis-ident-c2158','',box);ident.append(crearBanderaC201(pais(o.pais)));elementoCrisis('strong','',`${pais(o.pais).nombre} · ${deporte(o.deporte).nombre}`,ident);
    elementoCrisis('p','',`Resultado: ${r.oros} O · ${r.platas} P · ${r.bronces} B. Referencia: ${o.recordOros} oros o ${o.recordMedallas} medallas.`,box);
    const real=estadoCarrera.historialEdiciones[i.edicion-1]?.resultados.find(r=>r.paisCodigo===o.pais&&r.deporteCodigo===o.deporte);elementoCrisis('p',`crisis-rendimiento-c2158 ${real?.fortunaClase??'fortuna-negativa'}`,real?.fortunaTexto||'Por debajo de lo esperado',box);
    const detalle=document.getElementById('detalleLegadoC2141');detalle.textContent=final?'Objetivo no conseguido.':`${o.limite-i.edicion} ediciones restantes en ese momento.`;detalle.classList.add('aviso-negativo-c2142');return mostrado;
  }
  function mostrarResolucion(){if(mostrarInicioCrisis()||mostrarRechazoRendimiento())return true;const p=pendientesResolucion()[0];if(!p)return RTGRegresoEmblema.mostrar();const m=document.getElementById('modalLegadoAnfitrionC2138');if(!m||!m.classList.contains('oculto'))return true;const o=p.o,exito=o.estado==='completado',crisis=p.tipo==='crisis',i=o.intentos.at(-1),delta=crisis?(o.desarrollo||0):(o.desarrolloAplicado||0),marca=crisis?'UNA TRADICIÓN EN PELIGRO':'LEGADO DEL ANFITRIÓN',titulo=crisis?(exito?'Tradición salvada':delta?'La tradición pierde fuerza':'Una tradición sigue sin recuperarse'):(exito?'Una promesa cumplida':'El legado no se consolida');const referencia=crisis?`${o.recordOros} oro(s) o ${o.recordMedallas} medalla(s)`:`${o.referencia.oros} oro(s), ${total(o.referencia)} medalla(s)`;const resultado=i.resultado?`${i.resultado.oros} O · ${i.resultado.platas} P · ${i.resultado.bronces} B`:'Sin participación';const actuaciones=o.intentos.filter(i=>i.resultado).map(i=>i.resultado),mejorOros=actuaciones.length?Math.max(...actuaciones.map(r=>r.oros)):null,mejorMedallas=actuaciones.length?Math.max(...actuaciones.map(total)):null;const balance=actuaciones.length?` Mejores marcas durante el objetivo: ${mejorOros} oro(s) y ${mejorMedallas} medalla(s).`:' No hubo ninguna participación en la combinación.';const texto=`${pais(o.pais).nombre} · ${deporte(o.deporte).nombre}. Referencia: ${referencia}. Última actuación: ${resultado}. ${o.intentos.length} de ${crisis?5:4} oportunidades.${balance} ${exito?'Objetivo conseguido.':crisis?'Plazo agotado sin cumplir las condiciones del objetivo.':'Plazo agotado sin alcanzar el objetivo.'}`;const mostrado=RTGLegadoAnfitrion.modalResolucion(marca,titulo,texto,[{texto:'Continuar',accion:()=>{if(!confirmarResolucion(p))return false;RTGLegadoAnfitrion.cerrarModalResolucion();actualizarHubCarrera();if(!mostrarResolucion()&&!pantallaCarrera.classList.contains("oculto"))mostrarSiguienteRecompensaPendiente();}}]);const detalle=document.getElementById('detalleLegadoC2141');detalle.textContent=delta?`Desarrollo deportivo ${delta>0?'+':'−'}${Math.abs(delta)}.`:crisis&&exito?'Se conserva el nivel deportivo.':'Sin cambio estructural adicional.';detalle.classList.toggle('aviso-positivo-c2142',exito);detalle.classList.toggle('aviso-negativo-c2142',!exito);return mostrado;}
  return {perdidaColor,candidatoRecuperacion,recuperar,validarRecuperaciones,estado,activa,migrar,avisosTemporales,rellenarAvisosDraft,actualidad,actualizarActualidad,pendientesResolucion,confirmarResolucion,pendientesRendimiento,confirmarRendimiento,mostrarResolucion,sortearMejora,perdidaPrevia,pesoPais,pesoDeporte,ordenarPonderado,deporteObligatorio,cierre,validar,actualizarHub,supera,fecha,records};
})();
