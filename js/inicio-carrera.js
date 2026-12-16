/* C2.1.46 · Inicio procedural. Sin simulación de medallas ni cambios de notas.
   Las reglas de acceso son independientes del catálogo deportivo generado por Excel. */
const RTGInicioCarrera = (() => {
  const CONFIG = Object.freeze({cantidad:10,careerMin:23,careerMax:27,contextMin:21,contextMax:29,
    elite:6,maxElite:1,potencia:4.75,maxPotencias:2,maxEspecialistas:2,cobertura:5,alternativas:3,asignaciones:5,intentos:3000});
  // Futuro: { COD: {tipo:'reservado', logroId:'...', recompensaAlternativa:'...'} }
  // reservado: seleccionable como emblema, no en packs ni recompensas ordinarias.
  // exclusivo: solo por su evento/logro. Ningún país actual está reservado.
  const REGLAS_PAISES = Object.freeze({});
  const regla = p => REGLAS_PAISES[typeof p==='string'?p:p?.codigo] || {tipo:'normal'};
  const seleccionable = p => estaActivo(p)&&regla(p).tipo!=='exclusivo';
  const companero = p => estaActivo(p)&&regla(p).tipo==='normal';
  const desbloqueoOrdinario = companero;
  const desbloqueoPorLogro = (p,id) => estaActivo(p)&&(regla(p).tipo==='normal'||regla(p).logroId===id);
  const programaInicial = () => [...ESTADO_INICIAL_CARRERA.deportesDesbloqueados];
  const nombre = k => PAISES.find(p=>p.codigo===k)?.nombre || k;
  function aviso(p){
    const r=regla(p);
    if(r.tipo!=='reservado')return '';
    return `Este país se desbloquea habitualmente mediante un logro o acontecimiento especial. Si lo eliges como emblema, la recompensa asociada deberá adaptarse.${r.recompensaAlternativa?' Recompensa alternativa: '+r.recompensaAlternativa:''}`;
  }
  function prepararCatalogo(programa=programaInicial(),paises=PAISES){
    const deportes=DEPORTES.filter(estaActivo).map(d=>d.codigo);
    if(!Array.isArray(programa)||programa.length!==7||new Set(programa).size!==7||!programa.every(d=>deportes.includes(d)))throw Error('Programa inicial no válido.');
    return paises.filter(estaActivo).map(p=>{
      const g=RTGFuerzaPais.calcularCareerStrength(p),c=RTGFuerzaPais.calcularContextStrength(p,programa);
      if(!g.valido||!c.valido)throw Error(`Perfil deportivo incompleto: ${p.nombre}.`);
      const max=Math.max(...deportes.map(d=>p.notas[d]));
      const mejores=deportes.filter(d=>p.notas[d]===max);
      const utiles=programa.map(d=>p.notas[d]>=obtenerLimitesColor(d)[1]);
      return {p,g:g.strength,c:c.strength,especialidad:mejores.length===1?mejores[0]:null,utiles};
    });
  }
  function complementariedad(pack){
    const cobertura=Array(7).fill(0);
    // Matching bipartito máximo por máscaras: cada país se usa como máximo una vez.
    let dp=new Uint8Array(128);dp[0]=1;
    for(const x of pack){
      const siguiente=dp.slice();
      for(let j=0;j<7;j++)if(x.utiles[j]){
        cobertura[j]++;
        for(let mask=0;mask<128;mask++)if(dp[mask]&&!(mask&(1<<j)))siguiente[mask|(1<<j)]=1;
      }
      dp=siguiente;
    }
    let asignaciones=0;
    for(let mask=0;mask<128;mask++)if(dp[mask]){
      let n=0,m=mask;while(m){m&=m-1;n++;}asignaciones=Math.max(asignaciones,n);
    }
    return {cobertura:cobertura.filter(n=>n>0).length,alternativas:cobertura.filter(n=>n>1).length,asignaciones};
  }
  function evaluar(pack){
    const g=pack.reduce((s,x)=>s+x.g,0),c=pack.reduce((s,x)=>s+x.c,0);
    const elite=pack.filter(x=>x.g>=CONFIG.elite).length,potencias=pack.filter(x=>x.g>=CONFIG.potencia).length;
    const especialistas=new Map();
    for(const x of pack)if(x.especialidad)especialistas.set(x.especialidad,(especialistas.get(x.especialidad)||0)+1);
    const maxEspecialistas=Math.max(0,...especialistas.values());
    const fuerzaValida=pack.length===CONFIG.cantidad&&new Set(pack.map(x=>x.p.codigo)).size===CONFIG.cantidad&&g>=CONFIG.careerMin&&g<=CONFIG.careerMax&&c>=CONFIG.contextMin&&c<=CONFIG.contextMax&&elite<=CONFIG.maxElite&&potencias<=CONFIG.maxPotencias&&maxEspecialistas<=CONFIG.maxEspecialistas;
    if(!fuerzaValida)return {g,c,elite,potencias,maxEspecialistas,valido:false};
    const comp=complementariedad(pack);
    return {g,c,elite,potencias,maxEspecialistas,...comp,valido:comp.cobertura>=CONFIG.cobertura&&comp.alternativas>=CONFIG.alternativas&&comp.asignaciones>=CONFIG.asignaciones};
  }
  function generar(codigo,programa=programaInicial(),rng=Math.random,paises=PAISES){
    const catalogo=prepararCatalogo(programa,paises),em=catalogo.find(x=>x.p.codigo===codigo&&seleccionable(x.p));
    if(!em)return null;
    const pool=catalogo.filter(x=>x!==em&&companero(x.p));
    if(pool.length<9)return null;
    // Mismo muestreo ponderado que el estudio C2: lambda varía por candidato.
    // Se acepta el primer pack válido, sin optimizarlo ni relajar filtros.
    for(let intento=0;intento<CONFIG.intentos;intento++){
      const lambda=.15+rng()*.85;
      const disponibles=pool.map(x=>({x,peso:Math.exp(-lambda*x.g)}));
      const pack=[em];
      while(pack.length<CONFIG.cantidad){
        let t=rng()*disponibles.reduce((s,x)=>s+x.peso,0),i=0;
        while(i<disponibles.length-1&&(t-=disponibles[i].peso)>0)i++;
        pack.push(disponibles.splice(i,1)[0].x);
      }
      if(evaluar(pack).valido)return pack.map(x=>x.p.codigo);
    }
    return null;
  }
  function elegir(codigo){
    if(!estadoCarrera||estadoCarrera.potenciaInicial||estadoCarrera.emblemCountryId)return false;
    const pack=generar(codigo);
    if(!pack)return false;
    guardarCambiosPlantillaC214({potenciaInicial:codigo,emblemCountryId:codigo,
      inicioProceduralC2146:{pack:[...pack],fase:'oculto'},
      paisesDesbloqueados:[...pack],plantillaActiva:[...pack],fasePlantillaC214:'atenas',incorporacionesParisC214:[]});
    return true;
  }
  const pendiente = c => !!c?.inicioProceduralC2146&&c.inicioProceduralC2146.fase!=='completo';
  function avanzar(fase){
    const inicio=estadoCarrera?.inicioProceduralC2146;
    const siguientes={oculto:'paises',paises:'deportes',deportes:'completo'};
    if(!inicio||siguientes[inicio.fase]!==fase)return false;
    guardarCambiosPlantillaC214({inicioProceduralC2146:{...inicio,fase},...(fase==='completo'?{tutorialInicialVisto:true}:{})});
    return true;
  }
  const el=id=>document.getElementById(id);
  const textoBusqueda=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es').trim();
  function buscar(texto){const q=textoBusqueda(texto);return PAISES.filter(seleccionable).filter(p=>textoBusqueda(p.nombre).includes(q)||textoBusqueda(p.codigo).includes(q)).sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));}
  let seleccionado=null;
  function panel(id){for(const k of ['inicioEmblemaElegir','inicioEmblemaConfirmar','inicioEmblemaColeccion','inicioEmblemaDeportes'])el(k).classList.toggle('oculto',k!==id);}
  function limpiarAviso(){el('inicioEmblemaError').textContent='';}
  function mostrarLista(){
    const lista=el('opcionesPackC201');lista.replaceChildren();
    const paises=buscar(el('buscarEmblemaC2146').value);
    el('inicioEmblemaCantidad').textContent=paises.length?`${paises.length} país${paises.length===1?'':'es'} disponible${paises.length===1?'':'s'}`:'No se han encontrado países.';
    for(const p of paises){
      const b=document.createElement('button');b.type='button';b.className='emblema-opcion-c2146';
      const n=document.createElement('strong');n.textContent=p.nombre;
      b.append(crearBanderaC201(p),n);b.addEventListener('click',()=>confirmar(p.codigo));lista.append(b);
    }
  }
  function confirmar(codigo){
    const p=PAISES.find(p=>p.codigo===codigo&&seleccionable(p));if(!p||estadoCarrera?.potenciaInicial)return;
    seleccionado=codigo;limpiarAviso();panel('inicioEmblemaConfirmar');
    const flag=el('confirmarEmblemaBandera');flag.replaceChildren(crearBanderaC201(p));
    el('confirmarEmblemaNombre').textContent=p.nombre;
    const mensaje=aviso(p);el('confirmarEmblemaAviso').textContent=mensaje;el('confirmarEmblemaAviso').classList.toggle('oculto',!mensaje);
    window.scrollTo?.(0,0);el('confirmarEmblemaSi').focus({preventScroll:true});
  }
  function aceptar(){
    if(!seleccionado)return;
    const b=el('confirmarEmblemaSi');b.disabled=true;limpiarAviso();
    try{if(!elegir(seleccionado)){el('inicioEmblemaError').textContent='No se ha encontrado una colección válida. No se ha iniciado la Carrera.';return;}seleccionado=null;render(true);}
    catch(e){el('inicioEmblemaError').textContent=e.message||'No se pudo guardar la Carrera.';}
    finally{b.disabled=false;}
  }
  function carta(pais,indice,revelada,animar){
    const a=document.createElement('article');a.className='emblema-carta-c2146'+(indice===0?' emblema-principal-c2146':'')+(revelada?' revelada':'')+(animar?' animar':'');
    a.style.setProperty?.('--retraso',`${indice*100}ms`);
    const interior=document.createElement('div');interior.className='emblema-interior-c2146';
    const frente=document.createElement('div');frente.className='emblema-cara-c2146 emblema-frente-c2146';
    if(revelada){const n=document.createElement('strong');n.textContent=pais.nombre;frente.append(crearBanderaC201(pais),n);if(indice===0){const t=document.createElement('small');t.textContent='PAÍS EMBLEMA';frente.append(t);}}
    else{frente.setAttribute('aria-hidden','true');}
    const reverso=document.createElement('div');reverso.className='emblema-cara-c2146 emblema-reverso-c2146';reverso.textContent='?';reverso.setAttribute('aria-hidden',revelada?'true':'false');
    interior.append(frente,reverso);a.append(interior);if(!revelada)a.setAttribute('aria-label','País por revelar');return a;
  }
  function render(animar=false){
    const inicio=estadoCarrera?.inicioProceduralC2146;
    if(animar)window.scrollTo?.(0,0);
    if(!inicio){panel('inicioEmblemaElegir');mostrarLista();return;}
    if(inicio.fase==='oculto'||inicio.fase==='paises'){
      panel('inicioEmblemaColeccion');const revelada=inicio.fase==='paises';
      el('inicioColeccionTitulo').textContent=revelada?'Esta es tu colección inicial':'Tu historia empieza aquí';
      el('inicioColeccionTexto').textContent=revelada?'Estos diez países formarán tu primera plantilla. Siete de ellos competirán en Atenas 1896.':'Tu emblema ya tiene un lugar en la delegación. Ha llegado el momento de conocer a sus compañeros.';
      const grid=el('inicioColeccionCartas');grid.replaceChildren();
      inicio.pack.forEach((k,i)=>{const p=PAISES.find(p=>p.codigo===k);if(p)grid.append(carta(p,i,i===0||revelada,animar&&(revelada?i>0:i===0)));});
      el('revelarPaisesC2146').classList.toggle('oculto',revelada);el('revelarDeportesC2146').classList.toggle('oculto',!revelada);
      (revelada?el('revelarDeportesC2146'):el('revelarPaisesC2146')).focus({preventScroll:true});
    }else if(inicio.fase==='deportes'){
      panel('inicioEmblemaDeportes');const grid=el('inicioDeportesCartas');grid.replaceChildren();
      estadoCarrera.deportesDesbloqueados.forEach((k,i)=>{const d=DEPORTES.find(d=>d.codigo===k);if(!d)return;const a=crearCartaDeporteTutorial(d);a.classList.remove('flip-pendiente');a.classList.add('flip-completado');if(animar){a.classList.add('deporte-revela-c2146');a.style.setProperty?.('--retraso',`${i*100}ms`);}grid.append(a);});
      el('inicioComenzarC2146').focus({preventScroll:true});
    }
  }
  function abrir(){limpiarAviso();seleccionado=null;el('buscarEmblemaC2146').value='';mostrarPantalla(el('pantallaPackC201'));render(false);}
  function accion(fase){limpiarAviso();try{if(!avanzar(fase))return;if(fase==='completo'){iniciarPartidaCarrera();return;}render(true);}catch(e){el('inicioEmblemaError').textContent=e.message||'No se pudo guardar la Carrera.';}}
  function conectar(){
    el('buscarEmblemaC2146').addEventListener('input',mostrarLista);
    el('confirmarEmblemaSi').addEventListener('click',aceptar);
    el('confirmarEmblemaNo').addEventListener('click',()=>{seleccionado=null;limpiarAviso();panel('inicioEmblemaElegir');el('buscarEmblemaC2146').focus();});
    el('revelarPaisesC2146').addEventListener('click',()=>accion('paises'));
    el('revelarDeportesC2146').addEventListener('click',()=>accion('deportes'));
    el('inicioComenzarC2146').addEventListener('click',()=>accion('completo'));
  }
  return Object.freeze({CONFIG,regla,seleccionable,companero,desbloqueoOrdinario,desbloqueoPorLogro,aviso,prepararCatalogo,evaluar,complementariedad,generar,elegir,pendiente,avanzar,buscar,abrir,conectar});
})();
