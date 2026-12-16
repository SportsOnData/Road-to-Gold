/* C2.1.57: selección de recompensas y persistencia de ofertas. No modifica el motor. */
const RTGProgresionCarrera = (() => {
  const CONFIG = Object.freeze({nivelMaximo:11, nivel3:Object.freeze({careerMax:5.1, exclusivo:false, pesos:Object.freeze([10,45,45])}), nivel4:Object.freeze({cantidad:3}), nivel5:Object.freeze({careerMax:4,cantidad:3})});
  const codigoNivel = n => `c2117_nivel${n}`;
  const niveles = [3,4,5,6,7,8,9,10,11];
  const antiguas = new Set(['elegir_potencia','nivel_4_tiro_logros','elegir_deporte_colectivo','nivel_6_dos_paises_ciclismo','nivel_7_pais_tenis_ocho','nivel_8_beta_superada']);
  const inicial = () => ({resueltas:{},ofertas:{}});
  function contexto(c) { return [...new Set(c.deportesDesbloqueados)].filter(k=>DEPORTES.some(d=>d.codigo===k&&estaActivo(d))); }
  function candidatos(c, {careerMax=10,exclusivo=false,contextMin=0}={}) {
    const deportes=contexto(c), adquiridos=new Set(c.paisesDesbloqueados);
    return PAISES.filter(p=>RTGInicioCarrera.desbloqueoOrdinario(p)&&!adquiridos.has(p.codigo)).map(p=>({codigo:p.codigo, global:RTGFuerzaPais.calcularCareerStrength(p), contexto:RTGFuerzaPais.calcularContextStrength(p,deportes)}))
      .filter(p=>p.global.valido&&p.contexto.valido&&(exclusivo?p.global.careerStrength<careerMax:p.global.careerStrength<=careerMax)&&p.contexto.contextStrength>=contextMin)
      .sort((a,b)=>b.contexto.contextStrength-a.contexto.contextStrength||a.codigo.localeCompare(b.codigo));
  }
  function poolAutomatico(c,cfg=CONFIG.nivel3){return candidatos(c,cfg).slice(0,cfg.pesos.length);}
  function automatico(c, cfg=CONFIG.nivel3, rng=Math.random) {
    const pool=poolAutomatico(c,cfg);
    if(!pool.length)return [];
    // Renormalizar los pesos si quedan menos de tres candidatos.
    const pesos=cfg.pesos.slice(0,pool.length);
    let sorteo=rng()*pesos.reduce((a,b)=>a+b,0);
    for(let i=0;i<pool.length;i++){sorteo-=pesos[i];if(sorteo<0)return [pool[i].codigo];}
    return [pool[pool.length-1].codigo];
  }
  function deportes(c, cfg=CONFIG.nivel4, rng=Math.random) {
    const pool=DEPORTES.filter(d=>estaActivo(d)&&!c.deportesDesbloqueados.includes(d.codigo)&&Number.isFinite(d.tamanoSimulacion)&&d.tamanoSimulacion>0).map(d=>d.codigo);
    const out=[]; while(pool.length&&out.length<cfg.cantidad)out.push(pool.splice(Math.floor(rng()*pool.length),1)[0]); return out;
  }
  function modestos(c,cfg=CONFIG.nivel5,rng=Math.random) {
    const pool=candidatos(c,cfg), out=[];
    while(pool.length&&out.length<cfg.cantidad){
      out.push(pool.splice(Math.floor(rng()*pool.length),1)[0].codigo);
    }
    return out;
  }
  function extraer(pool,n,rng){const copia=pool.slice(),out=[];while(copia.length&&out.length<n)out.push(copia.splice(Math.floor(rng()*copia.length),1)[0]);return out;}
  function rankingDeportes(c){
    const ds=contexto(c),ps=PAISES.filter(p=>c.paisesDesbloqueados.includes(p.codigo));
    const media=codigos=>ps.length?ps.reduce((a,p)=>a+RTGFuerzaPais.calcularContextStrength(p,codigos,c).contextStrength,0)/ps.length:0;
    const base=media(ds);
    const pool=DEPORTES.filter(d=>estaActivo(d)&&!ds.includes(d.codigo)&&d.tamanoSimulacion>0).map(d=>({codigo:d.codigo,ganancia:media([...ds,d.codigo])-base})).sort((a,b)=>b.ganancia-a.ganancia||a.codigo.localeCompare(b.codigo));
    return pool;
  }
  function deportesNivel8(c,rng=Math.random){return extraer(rankingDeportes(c).slice(0,5),2,rng).map(x=>x.codigo);}
  function deportesNivel11(c){return rankingDeportes(c).slice(0,3).map(x=>x.codigo);}
  function paisesNivel9(c,rng=Math.random){
    const ds=contexto(c),activos=DEPORTES.filter(estaActivo),referencia=activos.find(d=>d.codigo==='atletismo')?.tamanoSimulacion||Math.max(1,...activos.map(d=>d.tamanoSimulacion));
    const global=PAISES.filter(RTGInicioCarrera.desbloqueoOrdinario).map(p=>({codigo:p.codigo, fuerza:RTGFuerzaPais.calcularCareerStrength(p,c), perfil:RTGLegadoAnfitrion.perfilEstructural(p,c)})).filter(p=>p.fuerza.valido).sort((a,b)=>a.fuerza.careerStrength-b.fuerza.careerStrength||a.codigo.localeCompare(b.codigo));
    const disponibles=global.filter(p=>!c.paisesDesbloqueados.includes(p.codigo));
    const mediana=ns=>{ns=ns.slice().sort((a,b)=>a-b);return ns.length?(ns[Math.floor((ns.length-1)/2)]+ns[Math.floor(ns.length/2)])/2:0;};
    const especialistas=disponibles.filter(p=>p.fuerza.careerStrength<=4.75).map(p=>{
      const notas=p.perfil.notas;let mejor=-Infinity;
      for(const d of activos.filter(d=>ds.includes(d.codigo))){const r=notas[d.codigo],g=r-mediana(activos.filter(x=>x.codigo!==d.codigo).map(x=>notas[x.codigo]));if(r>=7&&g>=3)mejor=Math.max(mejor,.45*r+.45*g+Math.log1p(d.tamanoSimulacion)/Math.log1p(referencia)-.35*p.fuerza.careerStrength);}
      return {codigo:p.codigo,mejor};
    }).filter(p=>Number.isFinite(p.mejor)).sort((a,b)=>b.mejor-a.mejor||a.codigo.localeCompare(b.codigo)).slice(0,3);
    const especial=extraer(especialistas,1,rng)[0]?.codigo;
    const pool=global.filter(p=>p.codigo!==especial&&!c.paisesDesbloqueados.includes(p.codigo));
    // Percentil de rango global, antes de excluir la colección.
    const rango=p=>global.indexOf(p)/Math.max(1,global.length-1);
    const grupos=[pool.filter(p=>rango(p)>=.1&&rango(p)<=.5),pool.filter(p=>rango(p)<.1),pool.filter(p=>rango(p)>.5)];
    const elegidos=especial?[especial]:[];
    for(const [i,g] of grupos.entries()){
      if(i===2){for(const p of g){if(elegidos.length>=5)break;elegidos.push(p.codigo);}}
      else elegidos.push(...extraer(g,5-elegidos.length,rng).map(p=>p.codigo));
    }
    return extraer(elegidos,5,rng);
  }
  function inaugural(c) {
    if(!c.logrosDesbloqueados||!c.juegosDisputados)return;
    const id='ceremonia_inauguracion', primera=c.historialEdiciones[0];
    if(!c.logrosConseguidos.includes(id))c.logrosConseguidos.push(id);
    c.detalleLogros[id] ||= {edicion:1,fecha:primera?.fecha||new Date().toISOString()};
    c.progresoLogros[id] ||= {actual:1,objetivo:1,texto:'Completado',edicion:1};
    // Los 100 EXP inaugurales se conceden como hito al terminar Atenas: no duplicarlos.
  }
  function sincronizar(c) {
    c.progresionC2117 ||= inicial();
    c.recompensasPendientes=c.recompensasPendientes.filter(r=>!antiguas.has(r));
    if(c.nivel>=2){
      c.personalizacionDelegacionDesbloqueada=true;c.logrosDesbloqueados=true;inaugural(c);
      c.recompensasPendientes=c.recompensasPendientes.filter(r=>r!=='nombre_delegacion');
      if(!c.nombreDelegacion&&!c.progresionC2117.resueltas[2])c.recompensasPendientes.unshift('nombre_delegacion');
    }
    if(c.nivel>=6)c.rerollDesbloqueado=true;
    for(const n of niveles){
      const codigo=codigoNivel(n);
      if(c.progresionC2117.resueltas[n])c.recompensasPendientes=c.recompensasPendientes.filter(r=>r!==codigo);
      else if(c.nivel>=n&&!c.recompensasPendientes.includes(codigo))c.recompensasPendientes.push(codigo);
    }
    c.recompensasPendientes=[...new Set(c.recompensasPendientes)];
  }
  function migrar(c,original) {
    if(!original.progresionC2117){
      c.progresionC2117=inicial();
      // No repetir recompensas ya superadas. Convertir las antiguas pendientes que
      // todavía no se hubieran materializado en su equivalente experimental.
      const pendientes=new Set(original.recompensasPendientes||[]);
      const pendientesSinConceder={
        3:pendientes.has('elegir_potencia')&&!original.potenciaElegida&&!original.recordsConExperienciaDesbloqueados,
        4:pendientes.has('nivel_4_tiro_logros')&&!original.deportesDesbloqueados.includes('remo'),
        5:pendientes.has('elegir_deporte_colectivo')&&!original.deporteColectivoElegido&&!original.rerollDesbloqueado,
        6:pendientes.has('nivel_6_dos_paises_ciclismo')&&!original.rerollDesbloqueado
      };
      for(const n of niveles.filter(n=>n<7))if(c.nivel>=n&&!pendientesSinConceder[n])c.progresionC2117.resueltas[n]='legacy';
      if(c.nombreDelegacion)c.progresionC2117.resueltas[2]='nombre';
    }
    sincronizar(c);
  }
  function siguiente(c=estadoCarrera){return niveles.find(n=>c?.recompensasPendientes.includes(codigoNivel(n)))||0;}
  function preparar(n){
    if(!estadoCarrera||siguiente()!==n||desbloqueoPlantillaPendienteC214())return null;
    const anterior=estadoCarrera.progresionC2117;
    if(Object.hasOwn(anterior.ofertas,n))return anterior.ofertas[n];
    const oferta=n===3?automatico(estadoCarrera):n===4?deportes(estadoCarrera):n===5?modestos(estadoCarrera):n===8?deportesNivel8(estadoCarrera):n===9?paisesNivel9(estadoCarrera):n===11?deportesNivel11(estadoCarrera):[];
    const progreso=structuredClone(anterior);progreso.ofertas[n]=oferta;
    if(n===3)progreso.sorteoNivel3={pool:poolAutomatico(estadoCarrera).map(p=>p.codigo),iniciado:false};
    if(n===9)progreso.sorteoNivel9={ganador:oferta.length?oferta[Math.floor(Math.random()*oferta.length)]:"",iniciado:false};
    const cambios={progresionC2117:progreso};
    if(n===3&&oferta.length)cambios.paisesDesbloqueados=[...new Set([...estadoCarrera.paisesDesbloqueados,oferta[0]])];
    guardarCambiosPlantillaC214(cambios);return oferta;
  }
  function iniciarSorteoNivel9(){
    if(siguiente()!==9||desbloqueoPlantillaPendienteC214())return false;
    const p=estadoCarrera.progresionC2117;
    if(!p.sorteoNivel9)return false;
    if(!p.sorteoNivel9.iniciado){const progreso=structuredClone(p);progreso.sorteoNivel9.iniciado=true;guardarCambiosPlantillaC214({progresionC2117:progreso});}
    return true;
  }
  function opcionesValidas(n,oferta,c=estadoCarrera){
    if([4,8,11].includes(n))return oferta.filter(k=>DEPORTES.some(d=>d.codigo===k&&estaActivo(d))&&!c.deportesDesbloqueados.includes(k));
    if(n===9)return oferta; // Bombo histórico fijo; no recalcular tras cargar.
    if(n===5)return oferta.filter(k=>PAISES.some(p=>p.codigo===k&&estaActivo(p))&&!c.paisesDesbloqueados.includes(k));
    return oferta;
  }
  function resolver(n,elegido=''){
    if(siguiente()!==n||desbloqueoPlantillaPendienteC214())return false;
    const anterior=estadoCarrera.progresionC2117;
    if(!Object.hasOwn(anterior.ofertas,n))return false;
    const oferta=opcionesValidas(n,anterior.ofertas[n]);
    if(n===3&&elegido!== (oferta[0]||''))return false;
    if([4,5,8,11].includes(n)&&((oferta.length&&!oferta.includes(elegido))||(!oferta.length&&elegido)))return false;
    if(n===9&&(elegido!==anterior.sorteoNivel9?.ganador||(oferta.length&&!oferta.includes(elegido))|| (oferta.length&&!anterior.sorteoNivel9.iniciado)))return false;
    if([6,7,10].includes(n)&&elegido)return false;
    const progreso=structuredClone(anterior);progreso.resueltas[n]=elegido||(n===6?'reroll':n===7?'objetivo':n===10?'entrenamiento':'sin_opciones');
    const cambios={progresionC2117:progreso,recompensasPendientes:estadoCarrera.recompensasPendientes.filter(r=>r!==codigoNivel(n))};
    if(n===7&&!estadoCarrera.objetivoNivel7)cambios.objetivoNivel7=RTGObjetivosCarrera.iniciar(estadoCarrera);
    if([4,8,11].includes(n)&&elegido)cambios.deportesDesbloqueados=[...estadoCarrera.deportesDesbloqueados,elegido];
    if([5,9].includes(n)&&elegido&&PAISES.some(p=>p.codigo===elegido&&estaActivo(p)))cambios.paisesDesbloqueados=[...new Set([...estadoCarrera.paisesDesbloqueados,elegido])];
    guardarCambiosPlantillaC214(cambios);return true;
  }
  function cerrarNombre(nombre){
    const progreso=structuredClone(estadoCarrera.progresionC2117);progreso.resueltas[2]=nombre?'nombre':'pospuesto';
    const cambios={progresionC2117:progreso,recompensasPendientes:estadoCarrera.recompensasPendientes.filter(r=>r!=='nombre_delegacion')};
    if(nombre)cambios.nombreDelegacion=nombre;
    guardarCambiosPlantillaC214(cambios);
  }
  let intervaloNivel3=null;
  function cancelarAnimacionNivel3(){if(intervaloNivel3!==null){clearInterval(intervaloNivel3);intervaloNivel3=null;}}
  function tarjetasSorteo(codigos,lista){
    return codigos.map(k=>{
      const p=PAISES.find(p=>p.codigo===k), t=document.createElement('div'), nombre=document.createElement('strong');
      t.className='tarjeta-pack-c201 tarjeta-sorteo-nivel3';nombre.textContent=p.nombre;t.append(crearBanderaC201(p),nombre);lista.append(t);return t;
    });
  }
  function mostrarSorteoNivel3(oferta,lista,continuar,finalizar,texto,n=3){
    const c=estadoCarrera, sorteo=c.progresionC2117[`sorteoNivel${n}`], ganador=n===9?sorteo.ganador:oferta[0];
    // Guardados anteriores ya tenían el país concedido; no inventar su pool histórico.
    const codigos=n===9?oferta.slice():(sorteo?.pool||oferta).slice().sort((a,b)=>PAISES.find(p=>p.codigo===a).nombre.localeCompare(PAISES.find(p=>p.codigo===b).nombre,'es'));
    const tarjetas=tarjetasSorteo(codigos,lista);
    lista.classList.add('sorteo-nivel3');lista.classList.toggle('sorteo-nivel9',n===9);
    const destacar=(indice,final=false)=>tarjetas.forEach((t,i)=>{t.classList.toggle('sorteo-nivel3-activo',i===indice&&!final);t.classList.toggle('sorteo-nivel3-ganador',i===indice&&final);t.classList.toggle('sorteo-nivel3-descartado',final&&i!==indice);});
    const revelar=()=>{destacar(codigos.indexOf(ganador),true);texto.textContent=`¡${PAISES.find(p=>p.codigo===ganador).nombre} se incorpora a tu colección!`;continuar.disabled=false;continuar.textContent='Continuar';continuar.onclick=()=>finalizar(ganador);};
    if(!sorteo||sorteo.iniciado){revelar();return;}
    texto.textContent=n===9?'Nuevas naciones quieren incorporarse a tu proyecto olímpico.':'Un nuevo país se incorporará a tu colección. Inicia el sorteo para descubrir cuál.';
    continuar.textContent='Iniciar sorteo';
    continuar.onclick=()=>{
      if(continuar.disabled||estadoCarrera!==c||siguiente()!==n)return;
      // Persistir el inicio antes de animar. La tirada se fijó al preparar la oferta.
      const progreso=structuredClone(c.progresionC2117);progreso[`sorteoNivel${n}`].iniciado=true;
      try{guardarCambiosPlantillaC214({progresionC2117:progreso});}catch(_){return;}
      continuar.disabled=true;continuar.textContent='Sorteando…';texto.textContent='El sorteo está en marcha…';
      let paso=0;destacar(0);
      intervaloNivel3=setInterval(()=>{
        if(estadoCarrera!==c||siguiente()!==n){cancelarAnimacionNivel3();return;}
        paso++;if(paso>=25){cancelarAnimacionNivel3();revelar();}else destacar(n===9?(codigos.indexOf(ganador)+paso-25+25*tarjetas.length)%tarjetas.length:paso%tarjetas.length);
      },100);
    };
  }
  function mostrar(){
    cancelarAnimacionNivel3();
    const n=siguiente();if(!n)return;
    let oferta;try{oferta=preparar(n);}catch(_){return;}if(!oferta)return;
    oferta=opcionesValidas(n,oferta);
    const el=id=>document.getElementById(id), modal=el('modalProgresionC2117'), lista=el('opcionesProgresionC2117'), continuar=el('continuarProgresionC2117');
    el('marcaProgresionC2117').textContent=`RECOMPENSA DE NIVEL ${n}`;
    el('tituloProgresionC2117').textContent=n===3?'Nueva incorporación':n===4?'Elige un deporte':n===5?'Elige un país':n===6?'Reroll desbloqueado':n===7?'Una delegación polivalente':n===8?'Ampliación del programa olímpico':n===9?'Nueva incorporación':n===11?'Ampliación estratégica del programa olímpico':'Entrenamiento';
    el('textoProgresionC2117').textContent=n===10?'Ya puedes desarrollar las capacidades deportivas de tus países desde Entrenamiento.':n===7?RTGObjetivosCarrera.texto+' No importa cuántas medallas consigas, sino cuántos países diferentes suban al podio. Revisa tu plantilla antes de los próximos Juegos.':n===6?'Si no te gusta el país que te ha proporcionado el draft, puedes saltarlo mediante un reroll. Tendrás uno por cada edición.':!oferta.length?'No hay nuevas incorporaciones disponibles para esta recompensa.':n===3?'Un nuevo país se incorpora a tu colección.':[4,8,11].includes(n)?'Añade uno de estos deportes a tu programa.':'Incorpora uno de estos países a tu colección.';
    // Vista de consulta: solo datos desbloqueados; no modifica ni regenera la oferta.
    const consulta=el('consultaRecompensaC2123'), contenido=el('contenidoConsultaC2123');
    consulta.open=false;
    consulta.classList.toggle('oculto',![4,5,8,11].includes(n));
    contenido.replaceChildren();
    if([4,5,8,11].includes(n)){
      const esColeccion=[4,8,11].includes(n);
      const datos=(esColeccion?PAISES:DEPORTES).filter(d=>estaActivo(d)&&(esColeccion?estadoCarrera.paisesDesbloqueados:estadoCarrera.deportesDesbloqueados).includes(d.codigo));
      const titulo=el('tituloConsultaC2123');
      const etiqueta=esColeccion?'colección':'deportes desbloqueados';
      titulo.textContent=`Ver ${etiqueta} (${datos.length})`;
      consulta.ontoggle=()=>{titulo.textContent=`${consulta.open?'Cerrar':'Ver'} ${etiqueta} (${datos.length})`;};
      for(const dato of datos){
        const tarjeta=document.createElement('div');tarjeta.className='consulta-tarjeta-c2123';
        if(esColeccion)tarjeta.append(crearBanderaC201(dato));
        else{const icono=document.createElement('span');icono.className='icono-deporte-catalogo';icono.innerHTML=obtenerEmojiDeporteTutorial(dato.codigo);tarjeta.append(icono);}
        const nombre=document.createElement('span');nombre.textContent=dato.nombre;tarjeta.append(nombre);contenido.append(tarjeta);
      }
    }else consulta.ontoggle=null;
    lista.replaceChildren();lista.classList.remove('sorteo-nivel3','sorteo-nivel9');continuar.disabled=false;continuar.textContent='Continuar';continuar.classList.toggle('oculto',oferta.length>0&&[4,5,8,11].includes(n));
    const finalizar=k=>{try{if(!resolver(n,k))return;}catch(_){return;}modal.classList.add('oculto');actualizarHubCarrera();mostrarSiguienteRecompensaPendiente();};
    if([3,9].includes(n)&&oferta.length){mostrarSorteoNivel3(oferta,lista,continuar,finalizar,el('textoProgresionC2117'),n);modal.classList.remove('oculto');return;}
    for(const k of oferta){
      const dato=([4,8,11].includes(n)?DEPORTES:PAISES).find(x=>x.codigo===k);if(!dato)continue;
      const tarjeta=document.createElement(n===3?'div':'button');tarjeta.className='tarjeta-pack-c201';
      if(n!==3)tarjeta.type='button';
      const nombre=document.createElement('strong');nombre.textContent=dato.nombre;
      if([4,8,11].includes(n)){const icono=document.createElement('span');icono.className='icono-deporte-catalogo';icono.innerHTML=obtenerEmojiDeporteTutorial(k);tarjeta.append(icono);}
      else tarjeta.append(crearBanderaC201(dato));
      tarjeta.append(nombre);if(n!==3)tarjeta.addEventListener('click',()=>finalizar(k));lista.append(tarjeta);
    }
    continuar.onclick=()=>finalizar(n===3?(oferta[0]||''):'');modal.classList.remove('oculto');
  }
  return Object.freeze({tarjetasSorteo,CONFIG,inicial,candidatos,automatico,deportes,modestos,deportesNivel8,deportesNivel11,rankingDeportes,paisesNivel9,sincronizar,migrar,siguiente,preparar,iniciarSorteoNivel9,resolver,opcionesValidas,cerrarNombre,mostrar});
})();
