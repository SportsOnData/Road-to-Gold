/* C2.1.59 · Primeros Juegos africanos. Evento de una edición, sin desarrollo estructural. */
const RTGPorFinGlobales = (() => {
  const ID='por_fin_globales', CAMPO='porFinGlobalesC2159';
  const TEXTO_IMPULSO='Los países africanos reciben +2 de rendimiento en sus disciplinas durante estos Juegos, o +1 si la combinación ya es azul, hasta un máximo de 10. Se mantiene la ventaja normal del anfitrión y todas las sanciones vigentes. El impulso desaparece al concluir la edición.';
  const pais=k=>PAISES.find(p=>p.codigo===k);
  const codigo=p=>typeof p==='string'?p:p?.codigo;
  const africa=x=>x?.continente==='África';
  const africano=k=>africa(pais(codigo(k)));
  const estado=(c=estadoCarrera)=>c?.[CAMPO]??null;
  function sedeHist(c,r){if(!r)return null;const original=r.sede,canon=SEDES_HISTORICAS[r.edicion-1]??c.sedesFuturas?.find(s=>s.anio===(original?.anio??r.anio));return original?.continente?original:canon?{...canon,...original,continente:canon.continente}:original??null;}
  const primeraCelebrada=c=>c?.historialEdiciones?.find(r=>africa(sedeHist(c,r)));
  const activos=()=>PAISES.filter(p=>africa(p)&&estaActivo(p));
  const metales=()=>({oros:0,platas:0,bronces:0});
  const total=r=>(r.oros||0)+(r.platas||0)+(r.bronces||0);
  const nombres=ks=>ks.map(k=>pais(k)?.nombre??k).join(', ').replace(/, ([^,]+)$/,' y $1');
  const el=id=>document.getElementById(id);
  const clamp=n=>Math.min(10,Math.max(0,n));
  function elegibles(c){return activos().filter(p=>RTGInicioCarrera.desbloqueoOrdinario(p)&&!c.paisesDesbloqueados.includes(p.codigo)&&!RTGSanLuis.banPais(p.codigo,c)).map(p=>p.codigo);}
  function proxima(c=estadoCarrera){
    if(!c?.potenciaInicial||estado(c)||RTGSanLuis.proxima(c)||primeraCelebrada(c))return false;
    // No introducir reglas nuevas en un draft preparado por una versión anterior.
    if(RTGLegadoAnfitrion.plan(c))return false;
    return africa(RTGLegadoAnfitrion.sede(c));
  }
  function activa(c=estadoCarrera){const e=estado(c);return Boolean(e&&!e.consumido&&e.edicion===c.juegosDisputados+1);}
  function aleatorio(semilla){let x=semilla>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
  function extraer(pool,n,rng){const copia=pool.slice(),out=[];while(copia.length&&out.length<n)out.push(copia.splice(Math.floor(rng()*copia.length),1)[0]);return out;}
  function preparar(rng=Math.random){
    const c=estadoCarrera;if(!proxima(c))return estado(c);
    const s=clonarSedeCarrera(RTGLegadoAnfitrion.sede(c));
    const iniciales=obtenerColeccionDisponibleCarrera(c).filter(africano);
    const host=pais(s.codigoPais);
    let incorporacionInicial=null;
    if(!iniciales.length){
      if(host&&africa(host)&&estaActivo(host))incorporacionInicial=host.codigo;
      // Algunas ciudades del catálogo de sedes no tienen país jugable. Mantener
      // la sede y conceder una puerta de entrada africana, sin inventar localía.
      else incorporacionInicial=extraer(elegibles(c),1,rng)[0]??null;
    }
    const e={version:1,consumido:false,edicion:c.juegosDisputados+1,anio:s.anio,sede:s,paisAnfitrion:s.codigoPais,
      anfitrionDesbloqueadoAutomaticamente:incorporacionInicial===s.codigoPais,incorporacionInicial,
      coleccionInicialAfricana:iniciales,semilla:Math.floor(rng()*4294967296),introVista:false,previaLeida:false,previaAceptada:false,
      finalVisto:false,sorteoIniciado:false,participantes:[],medallistas:[],bombo:[],desbloqueados:[],cantidadDesbloqueados:0};
    const cambios={[CAMPO]:e};if(incorporacionInicial)cambios.paisesDesbloqueados=[...c.paisesDesbloqueados,incorporacionInicial];
    guardarCambiosPlantillaC214(cambios);return e;
  }
  // El efecto se calcula después de los modificadores anteriores y de la localía.
  // El color es el de competición que habría sin este evento, con la escala del deporte.
  // C2.1.60: peso relativo, no plaza garantizada.
  function pesoPais(k,c=estadoCarrera,programa=c?.deportesDesbloqueados??[]){
    return activa(c)&&africano(k)&&!RTGSanLuis.banPais(codigo(k),c)&&programa.some(d=>!RTGSanLuis.banDeporte(codigo(k),codigo(d),c))?1.5:1;
  }
  function impulso(p,d,nota,c=estadoCarrera){
    const k=codigo(p);if(!activa(c)||!africano(k)||!obtenerColeccionDisponibleCarrera(c).includes(k)||RTGSanLuis.banPais(k,c)||RTGSanLuis.banDeporte(k,d,c))return 0;
    return clamp(nota+(obtenerColor(nota,d)==='azul'?1:2))-nota;
  }
  function articulo(tipo,titular,texto,extra={}){return {tipo,pais:'África',deporte:'',titular,texto,resultado:metales(),...extra};}
  function previas(e){
    const a=[articulo(`${ID}_previa`,'POR FIN GLOBALES',`Por primera vez, unos Juegos Olímpicos se disputarán en África. ${e.sede.ciudad} será la encargada de organizarlos en ${e.anio}. Se abre un capítulo histórico del olimpismo: el continente africano recibe por fin la cita olímpica y sus deportistas tienen una ocasión excepcional de dejar huella.`),
      articulo(`${ID}_desafio`,'Cada podio abre una puerta','Consigue medallas con países africanos. Cada país africano distinto de tu delegación que suba al podio permitirá incorporar por sorteo a otro país africano todavía bloqueado, una vez terminados los Juegos. No importa cuántas medallas consiga ese mismo país.'),
      articulo(`${ID}_impulso`,'Impulso continental',TEXTO_IMPULSO)];
    if(e.incorporacionInicial){const p=pais(e.incorporacionInicial);a.push(articulo(`${ID}_entrada`,'Una puerta de entrada',e.anfitrionDesbloqueadoAutomaticamente?`Como anfitrión de la primera edición africana, ${p.nombre} se incorpora permanentemente a tu proyecto olímpico.`:`El país anfitrión aún no figura en el catálogo deportivo. ${p.nombre} se incorpora permanentemente a tu proyecto como puerta de entrada al continente, sin recibir la condición de anfitrión.`,{pais:p.nombre,paisCodigo:p.codigo}));}
    return a;
  }
  function portadaPrevia(c=estadoCarrera){const e=estado(c);if(!activa(c))return null;return {edicion:e.edicion,anio:e.anio,ciudad:e.sede.ciudad,era:RTGPeriodico.era(e.anio),leido:e.previaLeida,previaPorFinGlobales:true,noticias:previas(e).slice(0,1)};}
  function cambiar(ch){const e=estado();if(!e)return;guardarCambiosPlantillaC214({[CAMPO]:{...e,...ch}});}
  function leerPrevia(){if(activa()&&!estado().previaLeida)cambiar({previaLeida:true});}
  function aceptarPrevia(){if(!activa()||estado().introVista||estado().previaAceptada===true)return false;cambiar({previaLeida:true,previaAceptada:true});actualizarHubCarrera();mostrarPantalla(pantallaCarrera);return true;}
  // Las crónicas ya guardadas no deben volver a revelar el peso interno.
  function textoNoticia(n){return n.tipo===`${ID}_impulso`?TEXTO_IMPULSO:n.texto;}
  function resultado(e){
    const n=e.medallistas.length,m=e.cantidadDesbloqueados;
    const titulo=n===0?'Una cita histórica sin podios africanos':n===1?'Un país abre el camino':n<=3?'África deja su huella en el medallero':'El continente cambia el equilibrio olímpico';
    let texto=n===0?'La edición fue histórica por su sede, pero el impulso africano no se tradujo en podios para tu delegación.':n===1?`${nombres(e.medallistas)} consiguió abrirse paso hasta el podio en una edición histórica.`:n<=3?`${nombres(e.medallistas)} consiguieron subir al podio. El éxito de varias delegaciones africanas deja una huella clara en esta edición.`:`${nombres(e.medallistas)} consiguieron subir al podio. La primera edición africana abre una nueva etapa para el continente dentro de tu proyecto.`;
    const consecuencia=m===0?(n?'No quedan países africanos elegibles para incorporar.':'No se consiguen incorporaciones adicionales.'):m===1?`Un nuevo país africano se incorpora a tu colección: ${nombres(e.desbloqueados)}.`:`${m} nuevos países africanos se incorporan a tu colección: ${nombres(e.desbloqueados)}.`;
    if(m<n&&m>0)texto+=' Se han agotado los candidatos elegibles; no hay recompensas sustitutivas.';
    return articulo(`${ID}_final`,titulo,texto,{consecuencia});
  }
  function participantesValidos(reg,anterior){return reg.resultados.filter(r=>africano(r.paisCodigo)&&!r.sancionado&&!r.retirado&&(!anterior||(!RTGSanLuis.banPais(r.paisCodigo,anterior)&&!RTGSanLuis.banDeporte(r.paisCodigo,r.deporteCodigo,anterior))));}
  function cerrar(c,reg,anterior){
    const e=estado(anterior);if(!activa(anterior)||e.edicion!==reg.edicion)return null;
    const filas=participantesValidos(reg,anterior),participantes=[...new Set(filas.map(r=>r.paisCodigo))],medallistas=[...new Set(filas.filter(r=>total(r)>0).map(r=>r.paisCodigo))];
    const bombo=elegibles(anterior).filter(k=>!c.paisesDesbloqueados.includes(k));
    const desbloqueados=extraer(bombo,medallistas.length,aleatorio(e.semilla));
    const final={...e,consumido:true,participantes,medallistas,bombo,desbloqueados,cantidadDesbloqueados:desbloqueados.length};
    c[CAMPO]=final;c.paisesDesbloqueados=[...new Set([...c.paisesDesbloqueados,...desbloqueados])];
    // El historial conserva una copia del acontecimiento, incluida la previa.
    reg.porFinGlobales=structuredClone(final);
    reg.periodico??={edicion:reg.edicion,anio:reg.anio,ciudad:reg.ciudad,era:RTGPeriodico.era(reg.anio),leido:false,noticias:[]};
    reg.periodico.noticias.unshift(resultado(final),...previas(final));
    return final;
  }
  function nodo(tag,texto,cl,parent){const n=document.createElement(tag);if(cl)n.className=cl;n.textContent=texto;if(parent)parent.append(n);return n;}
  function cerrarModal(){RTGLegadoAnfitrion.cerrarModalResolucion();}
  function mostrarIntro(continuar=null){
    const e=estado();if(!activa()||e.introVista)return false;
    const m=el('modalLegadoAnfitrionC2138');if(!m?.classList.contains('oculto'))return true;
    if(e.previaAceptada!==true){RTGPeriodico.abrir();return true;}
    const confirmar=accion=>()=>{cambiar({introVista:true});cerrarModal();if(accion)accion();};
    const acciones=[{texto:'Continuar',accion:confirmar(continuar)}];
    if(estadoCarrera.fasePlantillaC214==='activa')acciones.unshift({texto:'Revisar mi plantilla',sec:true,accion:confirmar(abrirPlantillaC201)});
    RTGLegadoAnfitrion.modalResolucion('★ ACONTECIMIENTO HISTÓRICO','POR FIN GLOBALES','Por primera vez, la llama olímpica llega a África. Esta edición puede abrir una nueva etapa para tu delegación.',acciones);
    const box=el('contenidoCrisisC2158'),cab=nodo('div','','globales-sede-c2159',box);
    cab.append(crearBanderaC201(pais(e.paisAnfitrion)??{codigo:e.paisAnfitrion,nombre:e.sede.pais}));nodo('strong',`${e.sede.ciudad} ${e.anio}`,'',cab);
    const bonus=nodo('section','','globales-bloque-c2159',box);nodo('h3','Impulso continental','globales-kicker-c2159',bonus);
    const nums=nodo('div','','globales-numeros-c2159',bonus);
    for(const [v,t] of [['+2','Combinaciones no azules'],['+1','Combinaciones azules']]){const n=nodo('div','','globales-cifra-c2159',nums);nodo('strong',v,'',n);nodo('small',t,'',n);}
    nodo('p','Para países africanos, solo durante estos Juegos. Máximo 10. Las sanciones siguen vigentes.','',bonus);
    const reto=nodo('section','','globales-bloque-c2159',box);nodo('h3','Desafío histórico','globales-kicker-c2159',reto);nodo('strong','1 país africano medallista = 1 nuevo país africano','',reto);nodo('p','Cuenta países distintos, no medallas. El sorteo se resolverá después de los Juegos, hasta agotar los países disponibles.','',reto);
    if(e.incorporacionInicial){const n=nodo('section','','globales-bloque-c2159',box);nodo('h3','Una puerta de entrada','globales-kicker-c2159',n);const p=pais(e.incorporacionInicial);n.append(crearBanderaC201(p));nodo('strong',p.nombre,'',n);nodo('p',e.anfitrionDesbloqueadoAutomaticamente?'Se incorpora permanentemente a tu colección como anfitrión.':'Se incorpora permanentemente a tu colección porque el anfitrión no es jugable. Añádelo a tu plantilla si quieres que pueda participar.','',n);}
    return true;
  }
  let reloj=null;
  function mostrarFinalPendiente(){
    const e=estado();if(!e?.consumido||e.finalVisto)return false;
    const m=el('modalLegadoAnfitrionC2138');if(!m?.classList.contains('oculto'))return true;
    const c=estadoCarrera,fin=resultado(e),revelar=e.sorteoIniciado||!e.desbloqueados.length;
    const continuar=()=>{cambiar({finalVisto:true});cerrarModal();actualizarHubCarrera();if(!pantallaCarrera.classList.contains('oculto'))mostrarSiguienteRecompensaPendiente();};
    RTGLegadoAnfitrion.modalResolucion('★ POR FIN GLOBALES',fin.titular,fin.texto,[{texto:revelar?'Continuar':'Revelar incorporaciones',accion:()=>{if(revelar)continuar();else animar();}}]);
    const box=el('contenidoCrisisC2158');const resumen=nodo('div','','globales-numeros-c2159',box);
    for(const [v,t] of [[e.medallistas.length,'Países medallistas'],[e.cantidadDesbloqueados,'Nuevas incorporaciones']]){const n=nodo('div','','globales-cifra-c2159',resumen);nodo('strong',String(v),'',n);nodo('small',t,'',n);}
    if(e.medallistas.length)nodo('p',`Medallistas: ${nombres(e.medallistas)}.`,'',box);
    const lista=nodo('div','','globales-sorteo-c2159 sorteo-nivel3',box);
    const texto=nodo('p',revelar?fin.consecuencia:'Los nuevos países se han sorteado entre los candidatos disponibles. Descubre quiénes se incorporan.','globales-premio-c2159',box);
    let tarjetas=[];
    function pintar(codigos){lista.replaceChildren();tarjetas=RTGProgresionCarrera.tarjetasSorteo(codigos,lista);}
    function final(){pintar(e.desbloqueados);for(const t of tarjetas)t.classList.add('sorteo-nivel3-ganador');texto.textContent=fin.consecuencia;const b=el('accionesLegadoAnfitrionC2138').children[0];b.disabled=false;b.textContent='Continuar';b.onclick=null; // El listener original no debe iniciar una segunda animación.
      // Sustituir el botón por uno con una única acción, también en DOM de pruebas.
      const a=el('accionesLegadoAnfitrionC2138');a.replaceChildren();const nuevo=nodo('button','Continuar','boton boton-principal',a);nuevo.type='button';nuevo.onclick=()=>{try{continuar();}catch(err){avisarErrorGuardado(err);}};nuevo.focus();}
    function animar(){
      if(estado()?.sorteoIniciado)return;
      cambiar({sorteoIniciado:true});const b=el('accionesLegadoAnfitrionC2138').children[0];b.disabled=true;b.textContent='Sorteando…';
      if(reloj!==null)clearInterval(reloj);
      let paso=0;const elegidos=new Set();
      reloj=setInterval(()=>{
        if(estadoCarrera!==c||estado()?.finalVisto||m.classList.contains('oculto')){clearInterval(reloj);reloj=null;return;}
        const turno=Math.floor(paso/12),ganador=e.desbloqueados[turno],pool=e.bombo.filter(k=>!elegidos.has(k));
        if(turno>=e.desbloqueados.length){clearInterval(reloj);reloj=null;final();return;}
        const indice=paso%12===11?pool.indexOf(ganador):(pool.indexOf(ganador)+paso%12+1)%pool.length;
        tarjetas.forEach((t,i)=>{const k=e.bombo[i];t.classList.toggle('sorteo-nivel3-activo',k===pool[indice]&&paso%12!==11);t.classList.toggle('sorteo-nivel3-ganador',elegidos.has(k)||k===ganador&&paso%12===11);});
        if(paso%12===11)elegidos.add(ganador);paso++;
      },90);
    }
    if(revelar){pintar(e.desbloqueados);for(const t of tarjetas)t.classList.add('sorteo-nivel3-ganador');}else pintar(e.bombo);
    return true;
  }
  function resolverPrueba(){if(estado()?.consumido&&!estado().finalVisto)cambiar({finalVisto:true,sorteoIniciado:Boolean(estado().desbloqueados.length)});}
  function validar(c){
    const e=estado(c);if(e===null){if(c.historialEdiciones?.some(r=>r.porFinGlobales))throw Error('POR FIN GLOBALES: falta el estado de un acontecimiento archivado.');return;}
    const ok=(b)=>{if(!b)throw Error('POR FIN GLOBALES: estado no válido.');};
    const ent=n=>Number.isSafeInteger(n),bool=x=>typeof x==='boolean',lista=a=>Array.isArray(a)&&a.every(africano)&&new Set(a).size===a.length;
    ok(e&&typeof e==='object'&&!Array.isArray(e)&&e.version===1&&ent(e.edicion)&&e.edicion>0&&e.edicion<=c.juegosDisputados+1&&ent(e.anio)&&e.sede&&africa(e.sede)&&e.sede.anio===e.anio&&e.sede.codigoPais===e.paisAnfitrion&&typeof e.sede.ciudad==='string'&&typeof e.sede.pais==='string'&&typeof e.paisAnfitrion==='string'&&ent(e.semilla)&&e.semilla>=0&&e.semilla<=4294967295);
    ok((e.previaAceptada===undefined||bool(e.previaAceptada)&&(!e.previaAceptada||e.previaLeida))&&['consumido','anfitrionDesbloqueadoAutomaticamente','introVista','previaLeida','finalVisto','sorteoIniciado'].every(k=>bool(e[k]))&&['coleccionInicialAfricana','participantes','medallistas','bombo','desbloqueados'].every(k=>lista(e[k])));
    ok(e.coleccionInicialAfricana.every(k=>c.paisesDesbloqueados.includes(k))&&(e.incorporacionInicial===null||africano(e.incorporacionInicial)&&c.paisesDesbloqueados.includes(e.incorporacionInicial)&&e.coleccionInicialAfricana.length===0));
    ok(e.anfitrionDesbloqueadoAutomaticamente===(e.incorporacionInicial===e.paisAnfitrion)&&e.medallistas.every(k=>e.participantes.includes(k))&&e.desbloqueados.every(k=>e.bombo.includes(k)&&c.paisesDesbloqueados.includes(k))&&e.bombo.every(k=>!e.coleccionInicialAfricana.includes(k)&&k!==e.incorporacionInicial&&!e.participantes.includes(k))&&e.cantidadDesbloqueados===e.desbloqueados.length&&e.desbloqueados.length===Math.min(e.medallistas.length,e.bombo.length)&&(!e.finalVisto||!e.desbloqueados.length||e.sorteoIniciado));
    const s=e.consumido?sedeHist(c,c.historialEdiciones[e.edicion-1]):RTGLegadoAnfitrion.sede(c);
    ok(s&&s.anio===e.anio&&s.ciudad===e.sede.ciudad&&s.codigoPais===e.paisAnfitrion&&s.pais===e.sede.pais&&africa(s)&&!c.historialEdiciones.slice(0,e.edicion-1).some(r=>africa(sedeHist(c,r))));
    if(!e.consumido)ok(!RTGLegadoAnfitrion.plan(c)?.especial&&!c.historialEdiciones.some(r=>r.porFinGlobales)&&e.edicion===c.juegosDisputados+1&&!e.finalVisto&&!e.sorteoIniciado&&!e.participantes.length&&!e.medallistas.length&&!e.bombo.length&&!e.desbloqueados.length);
    else{const r=c.historialEdiciones[e.edicion-1],filas=participantesValidos(r,null),ps=[...new Set(filas.map(x=>x.paisCodigo))],ms=[...new Set(filas.filter(x=>total(x)>0).map(x=>x.paisCodigo))];ok(e.edicion<=c.juegosDisputados&&ps.length===e.participantes.length&&ps.every(k=>e.participantes.includes(k))&&ms.length===e.medallistas.length&&ms.every(k=>e.medallistas.includes(k))&&e.participantes.every(k=>c.paisesDesbloqueados.includes(k))&&JSON.stringify(extraer(e.bombo,e.medallistas.length,aleatorio(e.semilla)))===JSON.stringify(e.desbloqueados));
      const h=r.porFinGlobales;ok(c.historialEdiciones.filter(x=>x.porFinGlobales).length===1&&h&&Object.keys(e).filter(k=>!['finalVisto','sorteoIniciado'].includes(k)).every(k=>JSON.stringify(h[k])===JSON.stringify(e[k])));}
  }
  return {ID,CAMPO,africano,estado,activa,proxima,preparar,impulso,pesoPais,portadaPrevia,leerPrevia,aceptarPrevia,textoNoticia,cerrar,validar,mostrarIntro,mostrarFinalPendiente,resultado,elegibles,resolverPrueba};
})();
