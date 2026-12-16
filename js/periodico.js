/* C2.0.3 — Archivo editorial de Carrera. No modifica resultados ni EXP. */
const RTGPeriodico = (() => {
  const total = r => (r.oros||0)+(r.platas||0)+(r.bronces||0);
  const era = y => y<1948?'pioneros':y<1976?'renacimiento':y<2004?'expansion':y<2028?'digital':'futuro';
  const cabeceras = {pioneros:'THE OLYMPIC HERALD',renacimiento:'THE OLYMPIC HERALD',expansion:'OLYMPIC SPORT',digital:'RTG NEWS',futuro:'RTG // FUTURE'};
  const normalizarCabecera = valor => typeof valor==='string' ? valor.trim().slice(0,60) : '';
  function nombreCabecera(epoca){
    const clave=Object.hasOwn(cabeceras,epoca)?epoca:'pioneros';
    return normalizarCabecera(estadoCarrera?.cabecerasPeriodico?.[clave])||cabeceras[clave];
  }
  // La época disponible depende de los próximos Juegos de la Carrera, no de la portada abierta.
  function cabecerasDisponibles(){
    const claves=Object.keys(cabeceras);
    const anio=obtenerSedeSiguienteCarrera()?.anio ?? estadoCarrera?.candidaturasSede?.anio;
    const actual=era(Number(anio)||1896);
    return claves.slice(0,claves.indexOf(actual)+1);
  }
  function editarCabeceras(){
    const disponibles=cabecerasDisponibles();
    for(const clave of Object.keys(cabeceras)){
      const campo=document.querySelector('#cabecera-'+clave);
      const permitido=disponibles.includes(clave);
      campo.disabled=!permitido;
      campo.closest('label').style.display=permitido?'':'none';
      campo.value=permitido?nombreCabecera(clave):'';
      campo.placeholder=cabeceras[clave];
    }
    document.querySelector('#modalCabecerasPeriodico').showModal();
  }
  function guardarCabeceras(evento){
    evento.preventDefault();
    const nombres={...estadoCarrera.cabecerasPeriodico};
    for(const clave of cabecerasDisponibles()){
      const nombre=normalizarCabecera(document.querySelector('#cabecera-'+clave).value);
      if(nombre && nombre!==cabeceras[clave]) nombres[clave]=nombre;
      else delete nombres[clave];
    }
    estadoCarrera.cabecerasPeriodico=nombres;
    guardarCarrera(estadoCarrera);
    document.querySelector('#modalCabecerasPeriodico').close();
    render();
  }
  function cancelarCabeceras(){document.querySelector('#modalCabecerasPeriodico').close();}
  // Detector: registra hechos verificables; no redacta titulares.
  const raras = new Set(['amuleto','abuela','prestado','horarios','insomnio','nacionalizacion','material_perdido','secreto']);
  const pesoLogro = l => ({ceremonia_inauguracion:46,sin_usar_reroll:15,tres_azules:25,cuatro_rojos:25,todo_verde_azul:35,todo_rojo:35,medallas_exactamente_22:42,equilibrio_perfecto:45,reroll_20_veces:36,record_deportivo_5:54,record_deportivo_10:73,record_deportivo_20:90,cien_oros:96,cien_medallas_atletismo:91,cien_medallas_espana:91,cien_medallas_mismo_pais:91,diez_medallas_paises_rojos:91,oro_todos_paises:94,superar_record_10:90,superar_record_20:96,tres_muy_decepcionantes:76,cero_medallas:83}[l.id]??(l.categoria==='acumulativo'?82:68));
  function generar(edicion, resultados, anterior, records, logros){
    const noticias=[], porPais=new Map(), historial=anterior.historial||[];
    // Carrera siempre comienza en Atenas. No depender del tipo numérico del año.
    const inaugural=Number(edicion.edicion)===1;
    function crear(r){return {paisCodigo:r?.pais.codigo||'',pais:r?.pais.nombre||edicion.nombreDelegacion||'Delegación',deporteCodigo:r?.deporte.codigo||'',deporte:r?.deporte.nombre||'',resultado:{oros:r?.oros??edicion.oros,platas:r?.platas??edicion.platas,bronces:r?.bronces??edicion.bronces},color:r?.color||'',fuentes:[],relevancia:0,enfoque:'',hechos:{records:[],logros:[]}};}
    function destacar(n,p,enfoque,fuente){if(p>n.relevancia){n.relevancia=p;n.enfoque=enfoque;}if(fuente&&!n.fuentes.includes(fuente))n.fuentes.push(fuente);}
    const global=crear(null);
    function encontrar(r){let n=porPais.get(r.pais.codigo);if(!n){n=crear(r);porPais.set(r.pais.codigo,n);}return n;}
    for(const r of resultados){
      const n=encontrar(r), h=n.hechos, p=anterior.paises[r.pais.codigo]||{}, d=anterior.deportes[r.deporte.codigo]||{}, med=total(r);
      if(med>0 && r.color==='rojo'){h.rojo=true;destacar(n,r.oros?100:93,r.oros?'hazanaOro':'hazanaMedalla','hazaña');}
      h.participacionesAntes=p.participaciones||0;
      if(!inaugural && r.oros>0 && !p.oros){h.primerOro=true;destacar(n,79,'primerOro','primer oro');}
      if(!inaugural && med>0 && !total(p)){h.primeraMedalla=true;destacar(n,75,'primeraMedalla','primera medalla');}
      if(!inaugural && r.oros>0 && !d.oros){h.oroDeporte=true;destacar(n,72,'oroDeporte','primer oro deportivo');}
      // Los regresos usan años de la simulación, no el reloj real ni un supuesto
      // número de Juegos. Racha: participaciones del mismo país en ese deporte.
      if(med>0 && Number.isFinite(edicion.anio) && total(p)>0){
        const tipo=r.oros>0&&p.oros>0?'oro':(!r.oros?'medalla':null);
        if(tipo){
          const ultima=[...historial].reverse().find(e=>e.resultados?.some(x=>x.paisCodigo===r.pais.codigo&&(tipo==='oro'?x.oros>0:total(x)>0)));
          const anos=edicion.anio-ultima?.anio;
          if(Number.isFinite(ultima?.anio)&&anos>=20){h.regreso={tipo,anio:ultima.anio,anos};destacar(n,tipo==='oro'?89:82,tipo==='oro'?'regresoOro':'regresoMedalla','regreso');}
        }
      }
      if(r.oros>0){let consecutivas=1;
        for(let i=historial.length-1;i>=0;i--){const a=historial[i].resultados?.find(x=>!x.sancionado&&!x.retirado&&x.paisCodigo===r.pais.codigo&&x.deporteCodigo===r.deporte.codigo);if(!a)continue;if(a.oros>0)consecutivas++;else break;}
        if(consecutivas>=3 && (consecutivas===3||consecutivas===5||consecutivas%10===0)){h.racha=consecutivas;destacar(n,consecutivas>=10?90:80,'racha','racha');}
      }
      const i=Number(r.fortuna?.indice)||0, id=r.historiaFinal?.id||r.noticia?.id||'';
      if(r.anfitrion){h.anfitrion={indice:i};if(Math.abs(i)>=2)destacar(n,97,'anfitrion','anfitrión');else if(Math.abs(i)>=.75)destacar(n,79,'anfitrion','anfitrión');else if(n.relevancia)destacar(n,n.relevancia+2,n.enfoque,'anfitrión');}
      if(r.color==='azul'&&!med){h.favoritoVacio=true;destacar(n,88,'favoritoVacio','decepción');}
      if(Math.abs(i)>=.75){h.indice=i;if(i>=4)destacar(n,101+Math.min(i,30),'extraordinaria','rendimiento');else if(Math.abs(i)>=2)destacar(n, i>0?82:65,i>0?'sorpresa':'decepcion','rendimiento');}
      // La previa y su desenlace son la historia de ESTA partida, incluso
      // cuando el rendimiento termina dentro de las previsiones.
      if((r.noticia || r.historiaFinal)&&(!inaugural||Math.abs(i)>=2||h.rojo||h.favoritoVacio)){
        h.narrativa={id,indice:i,previa:r.noticia?.texto||'',tituloPrevia:r.noticia?.titulo||'',final:r.historiaFinal?.texto||''};
        const peso=raras.has(id)?(Math.abs(i)>=2?98:94):(Math.abs(i)>=2?93:Math.abs(i)>=.75?88:82);
        destacar(n,peso,'narrativa','narrativa');
      }
    }
    for(const rec of inaugural?[]:(records||[])){
      const deportivo=rec.tipo?.startsWith('record_deporte');
      const r=deportivo?resultados.find(r=>r.pais.nombre===rec.paisNombre):null;
      const n=r?encontrar(r):global;
      const unidad=rec.tipo?.endsWith('oros')?'oros':'medallas';
      const marcaAnterior=r?anterior.deportes[r.deporte.codigo]?.[unidad==='oros'?'recordOros':'recordMedallas']:anterior.globales?.[unidad];
      const origen=historial.find(e=>e.edicion===marcaAnterior?.edicion);
      n.hechos.records.push({...rec,anterior:marcaAnterior?.valor,origen:marcaAnterior?{pais:marcaAnterior.paisNombre||'',paisCodigo:marcaAnterior.paisCodigo||'',edicion:marcaAnterior.edicion,ciudad:origen?.ciudad||origen?.sede?.ciudad||'',anio:origen?.anio??origen?.sede?.anio??null}:null});
      const edad=rec.antiguedadSuperada||0;
      if(!n.fuentes.includes('récord'))n.fuentes.push('récord');
      // Una marca joven es un dato de archivo, no un acontecimiento editorial.
      if(edad>=5)destacar(n,Math.min(96,84+edad),r?'recordAntiguo':'recordGlobal','récord');
    }

    const logrosInaugurales=new Set([LOGRO_SIN_MEDALLA_C2140B,LOGRO_SIN_ORO_C2140B,'medalla_pais_rojo','oro_pais_rojo','pais_azul_sin_medalla','ocho_oros_natacion','cero_medallas','tres_muy_decepcionantes']);
    for(const l of [...(logros||[])].filter(l=>!inaugural||logrosInaugurales.has(l.id)).sort((a,b)=>pesoLogro(b)-pesoLogro(a))){
      // Si el logro describe una hazaña que ya tiene crónica, no abrir otra.
      const coincide=r=>[LOGRO_SIN_MEDALLA_C2140B,LOGRO_SIN_ORO_C2140B].includes(l.id)?cumpleLogroHistoricoC2140b(l.id,r):l.id==='oro_pais_rojo'?r.color==='rojo'&&r.oros>0:l.id==='medalla_pais_rojo'?r.color==='rojo'&&total(r)>0:l.id==='pais_azul_sin_medalla'?r.color==='azul'&&total(r)===0:l.id==='ocho_oros_natacion'?r.deporte.codigo==='natacion'&&r.oros===8:false;
      let n=resultados.filter(coincide).map(encontrar).sort((a,b)=>b.relevancia-a.relevancia)[0]||global;
      if(['superar_record_10','superar_record_20'].includes(l.id))n=[...porPais.values()].filter(x=>x.hechos.records.some(r=>r.antiguedadSuperada>=(l.objetivo||(l.id.endsWith('20')?20:10)))).sort((a,b)=>b.relevancia-a.relevancia)[0]||global;
      n.hechos.logros.push({id:l.id,nombre:l.nombre,descripcion:l.descripcion,objetivo:l.objetivo,categoria:l.categoria});
      // En un artículo ya existente, el récord o la hazaña debe seguir siendo
      // el ángulo principal, aunque también desbloquee una recompensa.
      const rutinario=['tres_records_edicion','record_oros_tres_veces','record_medallas_tres_veces'].includes(l.id);
      if(rutinario){if(!n.fuentes.includes('logro'))n.fuentes.push('logro');}
      else destacar(n,n===global?pesoLogro(l):(n.relevancia||pesoLogro(l)),'logro','logro');
    }
    noticias.push(...[...porPais.values()].filter(n=>n.relevancia>0&&(!inaugural||Math.abs(n.hechos.indice||0)>=2||n.hechos.rojo||n.hechos.favoritoVacio||n.hechos.logros.length)));
    // La crónica de conjunto usa el historial ANTERIOR y los resultados de hoy.
    const mejor=historial.filter(e=>Number.isFinite(e.total)).reduce((a,b)=>!a||b.total>a.total||(b.total===a.total&&b.oros>a.oros)?b:a,null);
    const previa=historial.at(-1);
    // La última edición que alcanzó o superó la cosecha actual delimita
    // una comparación histórica estricta (no una racha inventada).
    const comparables=historial.filter(e=>Number.isFinite(e.total));
    const indiceReferencia=comparables.findLastIndex(e=>e.total>=edicion.total);
    const desde=indiceReferencia>=0&&comparables.length-1-indiceReferencia>=2?comparables[indiceReferencia]:null;
    const vacios=resultados.filter(r=>!total(r)).map(r=>r.deporte.nombre);
    const positivos=resultados.filter(r=>total(r)>0&&Number(r.fortuna?.indice)>=1.25).sort((a,b)=>b.fortuna.indice-a.fortuna.indice);
    const negativos=resultados.filter(r=>Number(r.fortuna?.indice)<=-1.25).sort((a,b)=>a.fortuna.indice-b.fortuna.indice);
    const lider=[...resultados].filter(r=>total(r)>0).sort((a,b)=>total(b)-total(a)||b.oros-a.oros)[0];
    const dato=r=>r?{pais:r.pais.nombre,deporte:r.deporte.nombre,oros:r.oros,platas:r.platas,bronces:r.bronces}:null;
    global.hechos.balance={participantes:resultados.length,vacios,desde:desde?{total:desde.total,oros:desde.oros,anio:desde.anio,ciudad:desde.ciudad,edicion:desde.edicion}:null,mejor:mejor?{total:mejor.total,oros:mejor.oros,anio:mejor.anio,ciudad:mejor.ciudad}:null,previa:previa?{total:previa.total,oros:previa.oros,anio:previa.anio,ciudad:previa.ciudad}:null,sorpresa:dato(positivos[0]),decepcion:dato(negativos[0]),lider:dato(lider)};
    // Siempre hay crónica de conjunto en ediciones normales; los grandes logros
    // conservan su propio enfoque. Una marca reciente nunca ocupa la portada sola.
    if(global.relevancia>=65){noticias.push(global);}
    else if(resultados.length>1||!noticias.length){global.enfoque=edicion.total?'balance':'balanceVacio';global.relevancia=Math.max(50,global.relevancia);if(!global.fuentes.includes('balance'))global.fuentes.push('balance');noticias.push(global);}
    if(inaugural){global.enfoque='inaugural';global.relevancia=1000;if(!noticias.includes(global))noticias.push(global);}
    noticias.sort((a,b)=>b.relevancia-a.relevancia);
    const epoca=era(edicion.anio||1896);
    const elegir=RTGRedaccion.selector(historial,edicion.edicion,epoca);
    for(const n of noticias){Object.assign(n,RTGRedaccion.redactar(n,edicion,elegir));n.fragmentos=[n.texto];}
    // Los deportes fundacionales se presentan juntos en Atenas; después, cada
    // primera participación válida tiene su propia crónica, incluso sin medalla.
    if(!inaugural){const vistos=new Set(historial.flatMap(e=>(e.resultados||[]).filter(r=>!r.sancionado&&!r.retirado).map(r=>r.deporteCodigo)));
      for(const r of resultados){const d=r.deporte.codigo;if(vistos.has(d))continue;vistos.add(d);
        const prev=anterior.deportes[d];
        // En archivos antiguos sin resultados completos, no inventar un debut.
        if(prev?.apariciones>0&&!historial.some(e=>e.resultados?.some(x=>x.deporteCodigo===d)))continue;
        const i=Number(r.fortuna?.indice)||0,valor=i>=5?'legendaria':i>=2?'memorable':i>=.75?'buena':i<=-2?'muy decepcionante':i<=-.75?'discreta':'correcta';
        const candidatos=(anterior.coleccion||[]).map(p=>({p,nota:Number(p.notas?.[d])||0})).sort((a,b)=>b.nota-a.nota||a.p.codigo.localeCompare(b.p.codigo));
        const mejor=candidatos[0];const pista=mejor&&['amarillo','verde','azul'].includes(obtenerColor(mejor.nota,d))?` Entre los países de nuestra colección, ${mejor.p.nombre} destaca por su nivel en esta disciplina.`:'';
        const texto=`${r.deporte.nombre} debuta en el programa de nuestra delegación en ${edicion.ciudad} ${edicion.anio}${edicion.anio===1904&&['boxeo','saltos'].includes(d)?', como deporte de exhibición':''}. ${r.pais.nombre} firma una actuación ${valor}: ${total(r)?RTGRedaccion.metales(r):'sin medallas'}.${pista}`;
        noticias.push({...crear(r),tipo:'estreno_deporte',titular:`${r.deporte.nombre} se abre paso en los Juegos`,texto,fragmentos:[texto],plantilla:'estreno:deporte',relevancia:70,enfoque:'estreno',fuentes:['estreno']});
      }}
    return {edicion:edicion.edicion,anio:edicion.anio,ciudad:edicion.ciudad,era:epoca,leido:false,versionRedaccion:3,...(inaugural?{versionInauguralC2147:1}:{}),hechosGlobales:global.hechos,records:(records||[]).map(r=>({...r})),historias:resultados.filter(r=>r.noticia||r.historiaFinal).map(r=>({paisCodigo:r.pais.codigo,deporteCodigo:r.deporte.codigo,previa:r.noticia?{...r.noticia}:null,final:r.historiaFinal?{...r.historiaFinal}:null})),logros:(logros||[]).map(l=>({id:l.id,nombre:l.nombre})),noticias};
  }
  function repararInaugural(c){
    const e=c?.historialEdiciones?.[0];
    if(!e||Number(e.edicion)!==1||e.periodico?.versionInauguralC2147===1||!Array.isArray(e.resultados))return false;
    if(Number(e.anio??e.sede?.anio??1896)!==1896)return false;
    const anterior=e.periodico;
    // Reconstruir solo la edición inaugural con los hechos guardados. Las historias
    // originales (si se conservaron), las medallas y los desarrollos no se sortean.
    const resultados=e.resultados.filter(r=>!r.sancionado&&!r.retirado).map(r=>{
      const historia=anterior?.historias?.find(h=>h.paisCodigo===r.paisCodigo&&h.deporteCodigo===r.deporteCodigo);
      return {...r,pais:PAISES.find(p=>p.codigo===r.paisCodigo)||{codigo:r.paisCodigo,nombre:r.paisNombre||r.paisCodigo},deporte:DEPORTES.find(d=>d.codigo===r.deporteCodigo)||{codigo:r.deporteCodigo,nombre:r.deporteNombre||r.deporteCodigo},fortuna:{indice:Number(r.fortunaIndice)||0},noticia:historia?.previa||null,historiaFinal:historia?.final||null};
    });
    const ids=[...new Set([...(e.logros||[]),...Object.keys(c.detalleLogros||{}).filter(id=>c.detalleLogros[id]?.edicion===1)])];
    const logros=ids.map(id=>LOGROS.find(l=>l.id===id)).filter(Boolean);
    const portada=generar({...e,anio:1896,ciudad:e.ciudad||e.sede?.ciudad||'Atenas'},resultados,{paises:{},deportes:{},globales:{},historial:[]},[],logros);
    // Mantener la lectura, los datos de archivo y cualquier mejora ya liquidada.
    portada.leido=anterior?.leido??false;
    if(Array.isArray(anterior?.records))portada.records=anterior.records;
    if(Array.isArray(anterior?.historias))portada.historias=anterior.historias;
    for(const m of RTGDesarrolloCarrera.estado(c).mejoras.filter(m=>m.edicion===1)){
      let n=portada.noticias.find(n=>n.paisCodigo===m.pais&&n.deporteCodigo===m.deporte);
      if(!n){const r=resultados.find(r=>r.pais.codigo===m.pais&&r.deporte.codigo===m.deporte);if(!r)continue;n={paisCodigo:m.pais,pais:r.pais.nombre,deporteCodigo:m.deporte,deporte:r.deporte.nombre,resultado:{oros:r.oros,platas:r.platas,bronces:r.bronces},titular:`${r.pais.nombre} escribe una página de historia`,texto:`${r.pais.nombre} supera las expectativas en ${r.deporte.nombre}, con ${RTGRedaccion.metales(r)}.`};portada.noticias.push(n);}
      n.tipo='desarrollo_espontaneo';n.desarrollo=m.desarrollo;n.texto+=' Su éxito deja una huella duradera en el deporte nacional.';n.fragmentos=[n.texto];
    }
    c.historialEdiciones[0]={...e,periodico:portada};delete c.historialEdiciones[0].periodicoError;return true;
  }
  let indice=0;
  const archivo=()=> {const a=(estadoCarrera?.historialEdiciones||[]).filter(e=>e.periodico).map(e=>e.periodico);const previa=RTGSanLuis.portadaPrevia();if(previa)a.push(previa);const globales=RTGPorFinGlobales.portadaPrevia();if(globales)a.push(globales);return a;};
  function actualizar(){const b=document.querySelector('#estadoPeriodico');if(b){const a=archivo(),n=a.filter(e=>!e.leido).length;b.textContent=n?`${n} edición(es) sin leer`:`${a.length} portadas archivadas`;}}
  function render(){
    const a=archivo(),e=a[indice],root=document.querySelector('#portadaPeriodico');root.replaceChildren();
    const crear=(tag,txt,cl,parent=root)=>{const el=document.createElement(tag);if(cl)el.className=cl;el.textContent=txt;parent.append(el);return el;};
    document.querySelector('#periodicoAnterior').disabled=indice<=0;
    document.querySelector('#periodicoSiguiente').disabled=indice>=a.length-1;
    const campo=document.querySelector('#periodicoNumero');
    campo.value=e?String(e.edicion):'';
    campo.disabled=!e;
    document.querySelector('#periodicoIr').disabled=!e;
    document.querySelector('#periodicoPagina').textContent=a.length?`(${indice+1}/${a.length} portadas)`:'Sin ediciones';
    document.querySelector('#periodicoAviso').textContent='';
    root.className='periodico-portada '+(e?.era||'pioneros');
    const continuar=document.querySelector('#continuarPreviaSanLuis1904');
    continuar.classList.toggle('oculto',!e?.previaSanLuis||Boolean(RTGSanLuis.evento()?.previaAceptada));
    document.querySelector('#continuarPreviaGlobalesC2162').classList.toggle('oculto',!e?.previaPorFinGlobales||Boolean(RTGPorFinGlobales.estado()?.previaAceptada||RTGPorFinGlobales.estado()?.introVista));
    if(!e){crear('h2','Tu historia aún está por escribir');crear('p','Las portadas se guardan desde la primera edición disputada con esta actualización.');return;}
    if(!e.leido){if(e.previaSanLuis)RTGSanLuis.leerPrevia();else if(e.previaPorFinGlobales)RTGPorFinGlobales.leerPrevia();else{e.leido=true;guardarCarrera(estadoCarrera);}actualizar();}
    crear('p',`CRÓNICAS OLÍMPICAS · Nº ${String(e.edicion).padStart(3,'0')}`,'periodico-kicker');
    crear('h2',nombreCabecera(e.era),'periodico-cabecera');
    crear('p',`${e.ciudad} ${e.anio??''}`,'periodico-fecha');
    e.noticias.forEach((n,i)=>{
      const art=crear('article','','periodico-articulo '+(i===0?'principal':i<3?'secundario':'interior'));
      if(i===3)crear('p','Más noticias de la edición','periodico-kicker',art);
      crear('p',`${n.pais}${n.deporte?' · '+n.deporte:''}`,'periodico-kicker',art);
      crear('h3',n.titular,'',art);
      if(n.paisCodigo){const p=PAISES.find(p=>p.codigo===n.paisCodigo);if(p)art.append(crearBanderaC201(p));}
      crear('p',RTGPorFinGlobales.textoNoticia(n)||n.fragmentos?.join(' ')||'','periodico-texto',art);
      if(n.consecuencia)crear('p',n.consecuencia,'consecuencia-legado-c2141',art);
      if(n.desarrollo)crear('p',`Desarrollo deportivo ${n.desarrollo>0?'+':''}${n.desarrollo}`,'desarrollo-c2141 '+(n.desarrollo>0?'positivo':'negativo'),art);
      const r=n.resultado;if(!n.tipo?.startsWith('por_fin_globales_')&&!['sanluis_previa','sanluis_sancion','sanluis_sancion_cumplida'].includes(n.tipo))crear('p',`🥇 ${r.oros}   🥈 ${r.platas}   🥉 ${r.bronces}`,'periodico-medallas',art);
      if(n.tipo==='sanluis_final'){crear('p','Conoce la historia real de la maratón de San Luis 1904','periodico-texto',art);const enlace=crear('a','Ver vídeo de Sports Data','boton boton-secundario',art);enlace.href=RTGSanLuis.VIDEO;enlace.target='_blank';enlace.rel='noopener noreferrer';RTGSanLuis.marcarFinal();}
    });
  }
  function abrir(){indice=Math.max(0,archivo().length-1);render();mostrarPantalla(document.querySelector('#pantallaPeriodico'));}
  function abrirSanLuisFinal(){const a=archivo();indice=a.findIndex(e=>e.anio===1904&&!e.previaSanLuis);if(indice<0)indice=Math.max(0,a.length-1);render();mostrarPantalla(document.querySelector('#pantallaPeriodico'));}
  function mover(delta){indice=Math.max(0,Math.min(archivo().length-1,indice+delta));render();}
  function ir(evento){
    evento.preventDefault();
    const campo=document.querySelector('#periodicoNumero');
    const numero=Number(campo.value);
    const destino=archivo().findIndex(e=>Number(e.edicion)===numero);
    if(!campo.value.trim()||!Number.isSafeInteger(numero)||numero<1||destino<0){
      document.querySelector('#periodicoAviso').textContent='No hay portada para esa edición.';
      return;
    }
    indice=destino;
    render();
  }
  return {generar,repararInaugural,era,actualizar,abrir,abrirSanLuisFinal,mover,ir,editarCabeceras,guardarCabeceras,cancelarCabeceras};
})();
