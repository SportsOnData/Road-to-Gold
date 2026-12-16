/* C2.1.14: modo local aislado. Motor deportivo común, sin escrituras de Carrera. */
window.RTGBatalla = (() => {
  const el = id => document.getElementById(id);
  const pantalla = el('pantallaBatalla');
  const contenido = el('batallaContenido');
  const nombresColor = {rojo:'Muy débil',naranja:'Débil',amarillo:'Media',verde:'Fuerte',azul:'Élite'};
  const simbolos = {rojo:'×',naranja:'→',amarillo:'↑',verde:'↑↑',azul:'★'};
  let estado = null;
  let relojSorteo=null, relojRevelar=null, relojAvanzar=null;
  function cancelarRelojes(){clearInterval(relojSorteo);clearTimeout(relojRevelar);clearTimeout(relojAvanzar);relojSorteo=relojRevelar=relojAvanzar=null;}
  function nodo(tag, texto, clase) { const n=document.createElement(tag); if(texto!==undefined)n.textContent=texto; if(clase)n.className=clase; return n; }
  function boton(texto, accion, principal=false) {const b=nodo('button',texto,'boton '+(principal?'boton-principal':'boton-secundario'));b.type='button';b.addEventListener('click',accion);return b;}
  function bandera(p) {const n=nodo('span',undefined,'batalla-bandera');const img=nodo('img'), alt=nodo('span',p.codigo);n.append(img,alt);cargarBandera(img,alt,p);return n;}
  function limpiar(titulo,sub) {contenido.replaceChildren(nodo('h2',titulo),nodo('p',sub,'batalla-ayuda'));}
  function nombre(i){return estado.jugadores[i].nombre;}
  function crear(nombre1,nombre2,manual=null){
    const deportes=manual===null?seleccionarDeportes():DEPORTES.filter(d=>estaActivo(d)&&manual.includes(d.codigo));
    if(!deportes.length || (manual!==null&&manual.length!==deportes.length))throw Error('Selecciona al menos un deporte activo, sin duplicados.');const paises=PAISES.filter(estaActivo);
    if(!deportes.length||paises.length<deportes.length*2)throw Error('No hay suficientes países disponibles para dos delegaciones.');
    const primero=Math.random()<.5?0:1;
    const nombres=[nombre1,nombre2].map((n,i)=>String(n||'').trim().slice(0,30)||`Jugador ${i+1}`);
    if(nombres[0].toLocaleLowerCase()===nombres[1].toLocaleLowerCase()){nombres[0]+=' (1)';nombres[1]+=' (2)';}
    const s={deportes,paises,jugadores:nombres.map(nombre=>({nombre,rerollDisponible:true,paises:[],asignaciones:[],total:{oros:0,platas:0,bronces:0}})),primero,turno:0,fase:'draft',descartados:[],seleccion:null,orden:[],indice:0};sortearPais(s);return s;
  }
  function turno(s){const ronda=Math.floor(s.turno/2);return (ronda%2===0?s.primero:1-s.primero) ^ (s.turno%2);}
  function disponible(s,codigo){return s.paises.find(p=>p.codigo===codigo&&!s.descartados.includes(codigo)&&!s.jugadores.some(j=>j.paises.includes(p)));}
  function sortearPais(s,aleatorio=false){
    if(s.fase!=='draft'||s.seleccion!==null)return s.seleccion;
    const j=s.jugadores[turno(s)];
    const libres=s.deportes.filter(d=>!j.asignaciones.some(a=>a.deporte===d));
    const candidatos=s.paises.filter(p=>disponible(s,p.codigo));
    if(!candidatos.length||!libres.length)throw Error('No quedan opciones para el sorteo.');
    const pesos=candidatos.map(p=>aleatorio?1:calcularPesoPaisCondicionado(p,libres));
    let r=Math.random()*pesos.reduce((a,b)=>a+b,0);
    let indice=pesos.findIndex(p=>(r-=p)<=0);
    if(indice<0)indice=candidatos.length-1;
    s.seleccion=candidatos[indice].codigo;
    return s.seleccion;
  }
  function asignar(s,codigo,deporte,aleatorio=false){if(s.fase!=='draft'||s.seleccion!==codigo)return false;const j=s.jugadores[turno(s)],p=disponible(s,codigo),d=s.deportes.find(d=>d.codigo===deporte);if(!p||!d||j.asignaciones.some(a=>a.deporte===d))return false;j.paises.push(p);j.asignaciones.push({pais:p,deporte:d});s.turno++;s.seleccion=null;if(s.turno===s.deportes.length*2)s.fase='listo';else sortearPais(s,aleatorio);return true;}
  function puedeReroll(s){return s.fase==='draft'&&s.seleccion!==null&&s.jugadores[turno(s)].rerollDisponible&&s.paises.length-s.descartados.length>s.deportes.length*2;}
  function usarReroll(s){
    if(!puedeReroll(s))return false;
    s.jugadores[turno(s)].rerollDisponible=false;
    s.descartados.push(s.seleccion);s.seleccion=null;sortearPais(s);return true;
  }
  function draftAleatorio(s){
    if(s.fase!=='draft'||s.turno!==0||!s.seleccion)return false;
    // Como en Partida rápida: conservar el primer país y completar con países al azar.
    while(s.fase==='draft'){
      const j=s.jugadores[turno(s)],d=s.deportes.find(d=>!j.asignaciones.some(a=>a.deporte===d));
      if(!asignar(s,s.seleccion,d.codigo,true))throw Error('No se pudo completar el draft aleatorio.');
    }
    return true;
  }
  function preparar(s){
    if(s.fase!=='listo')return false;
    for(const j of s.jugadores)j.preparacion=prepararPreviaOlimpica(j.asignaciones.map(a=>({...a,color:obtenerColor(obtenerNotaPais(a.pais,a.deporte.codigo),a.deporte.codigo)})),null);
    s.fase='previa';return true;
  }
  function simular(s){
    if(s.fase==='listo')preparar(s);
    if(s.fase!=='previa')return false;
    for(const j of s.jugadores){
      const usadas=new Set();
      for(const a of j.asignaciones){
        const f=j.preparacion.find(f=>f.deporte===a.deporte);
        a.medallas=simularDeporteExperimentalDetallado(f.nota,f.numeroPruebas,f.variabilidad,f.notaEfectiva);
        a.fortuna=calcularFortunaResultado(f.nota,f.numeroPruebas,f.variabilidad,a.medallas);
        a.historiaFinal=RTGNoticias.seleccionarFinal({...f,resultado:{...a.medallas,fortuna:a.fortuna}},f.noticia,usadas);
      }
    }
    s.orden=ordenarResultadosCeremonia(s.deportes.map(deporte=>({deporte}))).map(r=>r.deporte);s.indice=0;s.fase='ceremonia';return true;
  }
  function indicador(f){
    const n=nodo('div',undefined,`indicador-fortuna ${f.clase}`);
    n.append(nodo('strong',`${f.simbolo} ${f.indice>=0?'+':''}${f.indice.toFixed(2)}`),nodo('small',f.texto));n.title=`Esperado: ${f.puntuacionEsperada.toFixed(1)} puntos. Obtenido: ${f.puntuacionReal} puntos.`;return n;
  }
  function renderPrevia(s){
    limpiar('Previa olímpica','Las noticias de ambas delegaciones antes de competir.');
    const g=nodo('div',undefined,'batalla-duelo');
    s.jugadores.forEach((j,i)=>{const c=nodo('section',undefined,`batalla-equipo batalla-equipo-${i}`);c.append(nodo('h3',j.nombre));const noticias=j.preparacion.filter(f=>f.noticia).sort((a,b)=>b.relevancia-a.relevancia);if(!noticias.length)c.append(nodo('p','Sin noticias destacadas.','batalla-ayuda'));for(const f of noticias){const n=nodo('article',undefined,'noticia-previa');const t=nodo('div');t.append(nodo('p',`${f.pais.nombre} · ${f.deporte.nombre}`,'identidad-noticia-previa'),nodo('h2',f.noticia.titulo),nodo('p',f.noticia.texto,'cuerpo-noticia-previa'));n.append(t,bandera(f.pais));c.append(n);}g.append(c);});contenido.append(g,boton('Continuar a los JJOO',()=>{if(simular(s))render();},true));
  }
  function revelar(s){if(s.fase!=='ceremonia')return false;const d=s.orden[s.indice];for(const j of s.jugadores){const a=j.asignaciones.find(a=>a.deporte===d);for(const k of ['oros','platas','bronces'])j.total[k]+=a.medallas[k];}s.indice++;if(s.indice===s.orden.length)s.fase='final';return true;}
  function comparar(a,b){return a.oros-b.oros||a.platas-b.platas||a.bronces-b.bronces;}
  function medallas(m){return `🥇 ${m.oros}   🥈 ${m.platas}   🥉 ${m.bronces}`;}
  function marcador(){const g=nodo('div',undefined,'batalla-duelo');estado.jugadores.forEach((j,i)=>{const c=nodo('article',undefined,`batalla-equipo batalla-equipo-${i}`);c.append(nodo('h3',j.nombre),nodo('p',medallas(j.total)));g.append(c);});contenido.append(g);}
  function listaDeportes(){const g=nodo('div',undefined,'batalla-deportes');estado.deportes.forEach(d=>g.append(nodo('span',d.nombre)));contenido.append(g);}
  function equipos(){const g=nodo('div',undefined,'batalla-duelo');estado.jugadores.forEach((j,i)=>{const c=nodo('article',undefined,`batalla-equipo batalla-equipo-${i}`);c.append(nodo('h3',`${j.nombre} · ${j.paises.length}/${estado.deportes.length}`));const f=nodo('div',undefined,'batalla-minibanderas');j.paises.forEach(p=>{const b=bandera(p);b.title=p.nombre;f.append(b);});c.append(f);g.append(c);});contenido.append(g);}
  function colores(p,ds){const g=nodo('span',undefined,'batalla-colores');ds.forEach(d=>{const c=obtenerColor(obtenerNotaPais(p,d.codigo),d.codigo);const n=nodo('span',simbolos[c],`batalla-color batalla-${c}`);n.title=`${d.nombre}: ${nombresColor[c]}`;n.setAttribute('aria-label',n.title);const item=nodo('span',undefined,'batalla-nota');item.append(nodo('span',d.nombre,'batalla-nota-deporte'),n);g.append(item);});return g;}
  function paisBoton(p,accion){const b=boton('',accion);b.classList.add('batalla-pais');b.append(bandera(p),nodo('strong',p.nombre));return b;}
  function render(){
    const s=estado;
    if(s.fase==='draft'){
      const i=turno(s);limpiar(`Turno de ${nombre(i)}`,`Elección ${s.turno+1} de ${s.deportes.length*2} · Coloca el país sorteado en un deporte libre.`);
      const zona=nodo('section',undefined,'pais-actual batalla-pais-actual');zona.append(nodo('p','País sorteado','etiqueta'));
      const carta=nodo('div',undefined,'carta-pais');const p=disponible(s,s.seleccion);
      const marco=nodo('div',undefined,'marco-bandera'),img=nodo('img'),alt=nodo('span','?','bandera-alternativa');marco.append(img,alt);img.style.display='none';
      const cuerpo=nodo('div'), nombreCarta=nodo('h2','Sorteando país…'), ayuda=nodo('p','Sorteando país...');cuerpo.append(nombreCarta,ayuda);carta.append(marco,cuerpo);zona.append(carta);contenido.append(zona);
      const acciones=nodo('div',undefined,'acciones-draft');
      const auto=boton('⚡ Draft aleatorio',()=>{if(relojSorteo===null&&draftAleatorio(s))render();});
      const reroll=boton(s.jugadores[i].rerollDisponible?'↻ Usar reroll':'↻ Reroll utilizado',()=>{if(relojSorteo===null&&usarReroll(s))render();});
      auto.disabled=reroll.disabled=true;
      if(s.jugadores[i].rerollDisponible&&!puedeReroll(s))reroll.title='No quedan países de reserva suficientes.';
      acciones.append(auto,reroll);zona.append(acciones);
      const libres=[];const g=nodo('div',undefined,'batalla-tableros');s.jugadores.forEach((j,k)=>{const sec=nodo('section',undefined,'zona-deportes batalla-tablero'+(k===i?' turno-activo':''));const enc=nodo('div',undefined,'encabezado-seccion');const h=nodo('div');h.append(nodo('p',`${j.asignaciones.length}/${s.deportes.length} · ${k===i?'TU TURNO':'EN ESPERA'}`,'etiqueta'),nodo('h2',j.nombre));enc.append(h);sec.append(enc);const tablero=nodo('div',undefined,'tablero-deportes');s.deportes.forEach(d=>{const a=j.asignaciones.find(a=>a.deporte===d);const tarjeta=nodo('button',undefined,'tarjeta-deporte');tarjeta.type='button';tarjeta.dataset.codigo=d.codigo;tarjeta.append(nodo('h3',d.nombre),nodo('p',`${d.tamanoSimulacion} pruebas`,'numero-pruebas'));if(a){tarjeta.classList.add('ocupada',obtenerColor(obtenerNotaPais(a.pais,d.codigo),d.codigo));const colocado=nodo('div',undefined,'pais-colocado'),m=nodo('div',undefined,'marco-bandera'),im=nodo('img'),al=nodo('span',a.pais.codigo,'bandera-alternativa');m.append(im,al);cargarBandera(im,al,a.pais);colocado.append(m,nodo('strong',a.pais.nombre));tarjeta.append(colocado);}else tarjeta.append(nodo('div','Pulsa para asignar','hueco'));tarjeta.disabled=true;if(!a&&k===i)libres.push(tarjeta);tarjeta.addEventListener('click',()=>{if(k===turno(s)&&relojSorteo===null&&asignar(s,s.seleccion,d.codigo))render();});tablero.append(tarjeta);});sec.append(tablero);g.append(sec);});contenido.append(g);
      if(p){let cambios=0;const candidatos=s.paises.filter(p=>disponible(s,p.codigo));
        const mostrar=q=>{nombreCarta.textContent=q.nombre;cargarBandera(img,alt,q);carta.classList.remove('sorteando');void carta.offsetWidth;carta.classList.add('sorteando');};
        relojSorteo=setInterval(()=>{if(estado!==s){cancelarRelojes();return;}mostrar(candidatos[Math.floor(Math.random()*candidatos.length)]);if(++cambios>=10){clearInterval(relojSorteo);relojSorteo=null;mostrar(p);ayuda.textContent='Elige un deporte libre.';libres.forEach(b=>b.disabled=false);auto.disabled=s.turno!==0;reroll.disabled=!puedeReroll(s);}},70);
      }
    }else if(s.fase==='listo'){
      limpiar('¡Todo preparado!','Las dos delegaciones están listas. La victoria se decide por oros, platas y bronces, en ese orden.');equipos();contenido.append(boton('Disputar JJOO',()=>{if(preparar(s)){if(s.jugadores.some(j=>j.preparacion.some(f=>f.noticia)))render();else if(simular(s))render();}},true));
    }else if(s.fase==='previa'){renderPrevia(s);
    }else if(s.fase==='ceremonia'){renderCeremonia(s);
    }else if(s.fase==='final'){
      const final=s.fase==='final',c=comparar(s.jugadores[0].total,s.jugadores[1].total);limpiar(final?(c===0?'¡Empate!':`¡Victoria de ${nombre(c>0?0:1)}!`):`Ceremonia · ${s.indice+1}/${s.orden.length}`,final?'Medallero final':'Cada deporte se revela para los dos jugadores.');marcador();
      {const tabla=nodo('div',undefined,'batalla-historial');for(const d of s.orden){const r=nodo('div',undefined,'batalla-fila');r.append(nodo('strong',d.nombre));s.jugadores.forEach(j=>{const a=j.asignaciones.find(a=>a.deporte===d);const n=nodo('div');n.append(bandera(a.pais),nodo('span',a.pais.nombre),nodo('span',medallas(a.medallas)),indicador(a.fortuna));if(a.historiaFinal)n.append(nodo('p',a.historiaFinal.texto,'historia-resultado'));r.append(n);});tabla.append(r);}contenido.append(tabla,boton('Nueva batalla',abrir,true));}
    }
  }
  function renderCeremonia(s){
    const d=s.orden[s.indice];contenido.replaceChildren();
    const marco=nodo('section',undefined,'marco-ceremonia batalla-marco-ceremonia');
    const cab=nodo('header',undefined,'batalla-cabecera-ceremonia');
    const saltar=boton('Saltar ceremonia',()=>{cancelarRelojes();while(s.fase==='ceremonia')revelar(s);render();});
    cab.append(saltar,nodo('p',`DEPORTE ${s.indice+1} DE ${s.orden.length}`,'progreso-ceremonia'));marco.append(cab);
    const cuerpo=nodo('div',undefined,'contenido-ceremonia');
    const pres=nodo('div',undefined,'presentacion-ceremonia');pres.append(nodo('p','ROAD TO GOLD','marca'),nodo('h1',d.nombre),nodo('p',`${d.tamanoSimulacion} pruebas`,'pruebas-ceremonia'));cuerpo.append(pres);
    const duelo=nodo('div',undefined,'batalla-duelo batalla-ceremonia-duelo'), vistas=[];
    function medallero(m,clase){const g=nodo('div',undefined,clase);for(const [k,emoji,label] of [['oros','🥇','Oros'],['platas','🥈','Platas'],['bronces','🥉','Bronces']]){const n=nodo('div',undefined,clase==='medallas-ceremonia'?'medalla-ceremonia':'batalla-acumulada');n.append(nodo('span',emoji),nodo('strong',String(m[k])),nodo('small',label));g.append(n);}return g;}
    for(const j of s.jugadores){const a=j.asignaciones.find(a=>a.deporte===d), color=obtenerColor(obtenerNotaPais(a.pais,d.codigo),d.codigo);
      const panel=nodo('article',undefined,`batalla-panel-ceremonia eleccion-${color}`), identidad=nodo('div',undefined,'batalla-identidad-ceremonia');
      const flag=nodo('div',undefined,'bandera-ceremonia marco-bandera'),im=nodo('img'),al=nodo('span',a.pais.codigo,'bandera-alternativa');flag.append(im,al);cargarBandera(im,al,a.pais);
      identidad.append(nodo('h3',j.nombre),flag,nodo('h2',a.pais.nombre));panel.append(identidad);
      const resultado=nodo('div',undefined,'resultado-ceremonia oculto');resultado.append(medallero(a.medallas,'medallas-ceremonia'));panel.append(resultado);
      const acum=nodo('div',undefined,'acumulado-ceremonia');acum.append(nodo('span','Medallero de la delegación','etiqueta-acumulado'),medallero(j.total,'medallas-acumuladas'));panel.append(acum);duelo.append(panel);vistas.push({j,a,resultado,acum});
    }
    cuerpo.append(duelo);const siguiente=boton(s.indice===s.orden.length-1?'Ver medallero final':'Siguiente deporte',()=>{cancelarRelojes();render();},true);siguiente.classList.add('boton-siguiente-deporte');siguiente.disabled=true;cuerpo.append(siguiente);marco.append(cuerpo);contenido.append(marco);
    relojRevelar=setTimeout(()=>{if(estado!==s||s.fase!=='ceremonia')return;revelar(s);for(const {j,a,resultado,acum} of vistas){resultado.classList.remove('oculto');const fortuna=a.fortuna;const frase=obtenerFraseActuacion(fortuna.clase);if(frase)resultado.append(nodo('p',frase,`texto-actuacion-ceremonia ${fortuna.clase}`));acum.replaceChildren(nodo('span','Medallero de la delegación','etiqueta-acumulado'),medallero(j.total,'medallas-acumuladas'));}siguiente.disabled=false;relojAvanzar=setTimeout(()=>{if(estado===s)render();},TIEMPO_LECTURA_CEREMONIA);},TIEMPO_PRESENTACION_CEREMONIA);
  }
  function abrir(){cancelarRelojes();estado=null;el('batallaError').textContent='';el('batallaConfig').classList.remove('oculto');contenido.replaceChildren();mostrarPantalla(pantalla);}
  const manual=el('batallaDeportesManual'),modo=el('batallaModoDeportes');
  const deportesActivos=DEPORTES.filter(estaActivo), maxDeportes=Math.min(deportesActivos.length,Math.floor(PAISES.filter(estaActivo).length/2));
  const controles=nodo('div',undefined,'batalla-manual-controles'), contador=nodo('p',undefined,'batalla-ayuda');
  const checks=[];
  function actualizarManual(){
    const n=checks.filter(c=>c.checked).length;
    contador.textContent=`${n} seleccionados · máximo ${maxDeportes} (dos países distintos por deporte)`;
    checks.forEach(c=>{c.disabled=!c.checked&&n>=maxDeportes;});
  }
  controles.append(boton(maxDeportes===deportesActivos.length?'Todos':`Seleccionar ${maxDeportes}`,()=>{checks.forEach((c,i)=>{c.checked=i<maxDeportes;});actualizarManual();}),boton('Vaciar',()=>{checks.forEach(c=>{c.checked=false;});actualizarManual();}),contador);
  manual.append(controles);
  deportesActivos.forEach(d=>{const l=nodo('label'),c=nodo('input');c.type='checkbox';c.value=d.codigo;c.checked=false;c.addEventListener('change',actualizarManual);checks.push(c);l.append(c,nodo('span',d.nombre));manual.append(l);});
  actualizarManual();
  modo.addEventListener('change',()=>manual.classList.toggle('oculto',modo.value!=='manual'));
  el('botonBatallaRapida').addEventListener('click',abrir);
  el('batallaConfig').addEventListener('submit',e=>{e.preventDefault();try{estado=crear(el('batallaNombre1').value,el('batallaNombre2').value,modo.value==='manual'?Array.from(manual.querySelectorAll('input:checked'),c=>c.value):null);el('batallaConfig').classList.add('oculto');render();}catch(err){el('batallaError').textContent=err.message;}});
  el('batallaSalir').addEventListener('click',()=>{if(estado&&estado.fase!=='final'&&!window.confirm('¿Abandonar esta batalla?'))return;cancelarRelojes();estado=null;mostrarPantalla(pantallaInicio);});
  return {crear,sortearPais,asignar,preparar,simular,revelar,turno,comparar,usarReroll,puedeReroll,draftAleatorio};
})();
