/* C2.1.56 · Entrenamiento mediante ofertas. Las notas base y el motor no se modifican. */
const RTGEntrenamiento=(()=>{
  const CAMPO='entrenamientoC2154',el=id=>document.getElementById(id),pais=k=>PAISES.find(p=>p.codigo===k),dep=k=>DEPORTES.find(d=>d.codigo===k);
  const CONFIG=Object.freeze({nivel:10,peso:2,descansoCombinacion:10,descansoPais:10,descansoGlobal:3,rechazo:4,desastre:100,malusAbandono:10,recargoFijos:1.2,candidatas:32,diversidad:5});
  const inicial=()=>({version:2,prueba:false,tutorial:false,activo:null,anteriores:[],ofertas:null,ofertasVistas:false,memoria:[],esperaHasta:0,recompensa:null});
  const med=r=>r.oros+r.platas+r.bronces;
  const total=p=>p.intentos.reduce((a,r)=>a+med(r),0);
  const limite=p=>p.hibrido?5:3;
  const clamp=x=>Math.max(0,Math.min(10,x));
  const par=p=>`${p.pais}|${p.deporte}`;
  const nota=(c,k,d)=>clamp(obtenerNotaPais(pais(k),d)+RTGLegadoAnfitrion.estructural(k,d,c));
  const legal=(c,k,d)=>!RTGSanLuis.banPais(k,c)&&!RTGSanLuis.banDeporte(k,d,c)&&!RTGSanLuis.banGlobal(d,c);
  const colores=['rojo','naranja','amarillo','verde','azul'];
  function enriquecerAnterior(c,p){
    const q={...p,descuento:false,extraordinario:false,desastroso:false,resolucionVista:true,decisionExcelencia:null,esperaDecision:false,pausas:[],legado:true};
    q.intentos=p.intentos.map(i=>{const e=c.historialEdiciones[i.edicion-1],r=e?.resultados.find(r=>r.paisCodigo===p.pais&&r.deporteCodigo===p.deporte&&!r.sancionado&&!r.retirado);return {...i,participo:true,aparecio:true,nota:r?.notaCompeticion??r?.notaAnfitrion??null,variabilidad:dep(p.deporte).variabilidad+(e?.anio===1904?1:0),modoHistorico:e?.anio===1904&&c.eventoSanLuis1904?.pais===p.pais&&p.deporte==='atletismo'&&['exito','agotamiento'].includes(c.eventoSanLuis1904.resultado)?c.eventoSanLuis1904.resultado:null};});
    return q;
  }
  function convertir(c,s){
    if(!s)return inicial();if(s.version!==1)return s;
    const t={...inicial(),prueba:s.prueba,tutorial:s.tutorial,anteriores:s.anteriores.map(p=>enriquecerAnterior(c,p))};
    for(const p of t.anteriores)if(p.estado==='fallido')t.esperaHasta=Math.max(t.esperaHasta,p.fin+CONFIG.descansoGlobal);
    if(s.activo){t.activo=enriquecerAnterior(c,s.activo);if(t.activo.estado==='validacion'&&!t.activo.hibrido&&total(t.activo)>=t.activo.objetivo)t.activo.esperaDecision=true;}
    return t;
  }
  const estado=(c=estadoCarrera)=>convertir(c,c?.[CAMPO]);
  function migrar(c){
    if(c?.[CAMPO]?.version===1)c[CAMPO]=convertir(c,c[CAMPO]);
    const p=c?.[CAMPO]?.activo;if(p?.estado!=='validacion')return;
    // Devolver solo las oportunidades ausentes del proyecto todavía activo.
    // Los programas cerrados y sus consecuencias no se recalculan.
    const ausentes=p.intentos.filter(i=>i.aparecio===false&&!i.participo&&!i.fueraPlantilla);
    if(ausentes.length){p.intentos=p.intentos.filter(i=>!ausentes.includes(i));p.pausas.push(...ausentes.map(i=>({edicion:i.edicion,motivo:'País ausente del draft'})));p.pausas.sort((a,b)=>a.edicion-b.edicion);RTGHistorialDesarrollo.actualizarTemporal(c,p.id+':temporal',limite(p)-p.intentos.length);}
    // Una transición que acaba de producirse en la versión anterior merece el aviso nuevo.
    if(p.validacionVista===undefined)p.validacionVista=p.validacion!==c.juegosDisputados;
  }
  const disponible=(c=estadoCarrera)=>!!c&&(c.nivel>=CONFIG.nivel||estado(c).prueba);
  const activo=(c=estadoCarrera)=>estado(c).activo;
  function programa(c,k,d){
    if(!pais(k)||!dep(d))return null;const a=nota(c,k,d),r=RTGCalibracionEntrenamiento[d]?.programas[a];if(!r)return null;
    return {pais:k,deporte:d,base:a,destino:r[0],preparacion:r[1],objetivo:r[2],hibrido:r[3],probabilidad:r[4],ajustado:r[5]};
  }
  function bloqueo(c,k,d){
    if(!disponible(c))return 'Disponible en el nivel 10.';const s=estado(c),n=c.juegosDisputados;
    if(s.activo)return 'Ya hay un programa activo.';if(RTGLegadoAnfitrion.plan(c)||c.eventoSanLuis1904?.draft)return 'Termina primero la edición en curso.';
    if(!c.paisesDesbloqueados.includes(k)||!c.deportesDesbloqueados.includes(d)||!pais(k)||!dep(d)||!estaActivo(pais(k))||!estaActivo(dep(d)))return 'Combinación no disponible.';
    if(!programa(c,k,d))return 'Máximo potencial alcanzado.';
    let espera=Math.max(0,s.esperaHasta-n),paisBloqueado=0;
    for(const p of s.anteriores){
      if(p.estado==='fallido'&&p.pais===k)paisBloqueado=Math.max(paisBloqueado,p.fin+(p.desastroso?CONFIG.desastre:CONFIG.descansoPais)-n);
      if(p.estado!=='maximo'&&p.pais===k&&p.deporte===d)espera=Math.max(espera,p.fin+CONFIG.descansoCombinacion-n);
    }
    if(paisBloqueado>0)return `País sin acceso a entrenamiento durante ${paisBloqueado} ediciones.`;
    return espera>0?`Descanso: ${espera} ediciones restantes.`:null;
  }
  function opciones(c,filtro=()=>true){
    if(!disponible(c)||activo(c)||RTGLegadoAnfitrion.plan(c)||c.eventoSanLuis1904?.draft||estado(c).esperaHasta>c.juegosDisputados)return [];
    return c.paisesDesbloqueados.flatMap(k=>c.deportesDesbloqueados.flatMap(d=>{const q=programa(c,k,d);return q&&filtro(q)&&!bloqueo(c,k,d)?[q]:[];}));
  }
  function elegirPonderado(a,peso,rng){let x=rng()*a.reduce((s,v)=>s+peso(v),0);for(const v of a)if((x-=peso(v))<0)return v;return a.at(-1);}
  function diversidad(tanda){
    if(tanda.length<2)return 0;let s=0,n=0;const impactos=['Bajo','Medio','Alto','Muy alto'];
    for(let i=0;i<tanda.length;i++)for(let j=i+1;j<tanda.length;j++){
      const a=tanda[i],b=tanda[j],ai=colores.indexOf(obtenerColor(a.base,a.deporte)),af=colores.indexOf(obtenerColor(a.destino,a.deporte)),bi=colores.indexOf(obtenerColor(b.base,b.deporte)),bf=colores.indexOf(obtenerColor(b.destino,b.deporte));
      const ia=impactos.indexOf(RTGCalibracionEntrenamiento[a.deporte].impacto),ib=impactos.indexOf(RTGCalibracionEntrenamiento[b.deporte].impacto);
      s+=.20*(.7*Number(a.deporte!==b.deporte)+.3*Number(dep(a.deporte).categoria!==dep(b.deporte).categoria))+.20*Math.min(Math.abs(a.preparacion-b.preparacion)/8,1)+.20*(Math.abs(ai-bi)+Math.abs(af-bf))/8+.15*Math.abs(ia-ib)/3+.15*Math.abs((a.destino-a.base)-(b.destino-b.base))/2+.10*Number(a.hibrido!==b.hibrido);n++;
    }return s/n;
  }
  function generar(c,rng=Math.random,conservar=[]){
    const pool=opciones(c),mem=estado(c).memoria,porPais=new Map(),wc=new Map(),wd=new Map(),fijos=new Set(conservar.map(x=>x.pais));
    for(const q of pool)if(!fijos.has(q.pais)){if(!porPais.has(q.pais))porPais.set(q.pais,[]);porPais.get(q.pais).push(q);}
    for(let i=0;i<mem.length;i++){const edad=mem.length-1-i;for(const p of mem[i]){wc.set(p.pais,[.8,.9,.95][edad]);wd.set(par(p),[.5,.7,.85][edad]);}}
    const cuantos=Math.min(3-conservar.length,porPais.size);if(cuantos<=0)return conservar.slice();const candidatas=[];
    for(let i=0;i<CONFIG.candidatas;i++){
      const ks=[...porPais.keys()],t=conservar.slice();for(let j=0;j<cuantos;j++){const k=elegirPonderado(ks,k=>wc.get(k)??1,rng);ks.splice(ks.indexOf(k),1);t.push(elegirPonderado(porPais.get(k),q=>wd.get(par(q))??1,rng));}candidatas.push(t);
    }
    // Evitar tres disciplinas idénticas si existe una alternativa legal, sin
    // imponer cuotas de colores, duración o atractivo. Nunca cambiar una oferta válida.
    let candidatasValidas=candidatas.filter(t=>t.length!==3||new Set(t.map(q=>q.deporte)).size>1);
    if(!candidatasValidas.length){const t=candidatas[0].slice(),d=t[0].deporte,alternativas=pool.filter(q=>q.deporte!==d&&!fijos.has(q.pais));if(t.length===3&&alternativas.length){const q=elegirPonderado(alternativas,q=>wd.get(par(q))??1,rng);const j=t.findIndex(x=>x.pais===q.pais);t[j>=conservar.length?j:conservar.length]=q;candidatasValidas=[t];}else candidatasValidas=candidatas;}
    return elegirPonderado(candidatasValidas,t=>Math.exp(CONFIG.diversidad*diversidad(t)),rng);
  }
  function guardar(s){guardarCambiosPlantillaC214({[CAMPO]:s});}
  function asegurarOfertas(c=estadoCarrera){
    const s=estado(c);if(!disponible(c)||s.activo||s.recompensa||s.esperaHasta>c.juegosDisputados||RTGLegadoAnfitrion.plan(c)||c.eventoSanLuis1904?.draft)return s.ofertas??[];
    if(s.ofertas){
      const preservadas=s.ofertas.filter(q=>!bloqueo(c,q.pais,q.deporte)).map(q=>nota(c,q.pais,q.deporte)===q.base?q:programa(c,q.pais,q.deporte));
      if(preservadas.length===s.ofertas.length&&preservadas.every((p,i)=>p===s.ofertas[i]))return s.ofertas;
      const reemplazos=generar(c,Math.random,preservadas).slice(preservadas.length),ids=new Set(preservadas.map(par));
      // Mantener la posición de las opciones aún válidas.
      const t=s.ofertas.flatMap(q=>ids.has(par(q))?[preservadas.find(p=>par(p)===par(q))]:reemplazos.length?[reemplazos.shift()]:[]);t.push(...reemplazos);
      const next={...s,ofertas:t.length?t:null,memoria:t.length?[...s.memoria.slice(0,-1),t.map(q=>({pais:q.pais,deporte:q.deporte}))].slice(-3):s.memoria};guardar(next);return t;
    }
    const t=generar(c);if(!t.length)return [];
    guardar({...s,ofertas:t,ofertasVistas:false,memoria:[...s.memoria,t.map(q=>({pais:q.pais,deporte:q.deporte}))].slice(-3)});return t;
  }
  function especiales(c=estadoCarrera){const r=estado(c).recompensa;return r?opciones(c,q=>q.pais===r.pais||q.deporte===r.deporte).map(q=>({...q,preparacion:Math.max(1,Math.floor(q.preparacion/2)),descuento:true})):[];}
  function iniciar(k,d){
    const c=estadoCarrera;if(!c||bloqueo(c,k,d))return false;
    const r=estado(c).recompensa;if(!r)asegurarOfertas(c);const s=structuredClone(estado(c)),p=(r?especiales(c):s.ofertas??[]).find(q=>q.pais===k&&q.deporte===d);if(!p)return false;
    s.activo={...p,descuento:!!r,id:`training:${c.juegosDisputados}:${k}:${d}`,inicio:c.juegosDisputados,estado:'preparacion',restantes:p.preparacion,intentos:[],pausas:[],validacion:null,fin:null,aplicado:0,provisional:0,decisionExcelencia:null,esperaDecision:false,extraordinario:false,desastroso:false,resolucionVista:true};
    s.ofertas=null;s.ofertasVistas=false;s.recompensa=null;guardar(s);return true;
  }
  function rechazar(){const c=estadoCarrera,s=structuredClone(estado(c));if(s.activo||(!s.recompensa&&!s.ofertas?.length)||RTGLegadoAnfitrion.plan(c)||c.eventoSanLuis1904?.draft)return false;s.esperaHasta=c.juegosDisputados+(s.recompensa?CONFIG.descansoGlobal:CONFIG.rechazo);s.recompensa=null;s.ofertas=null;s.ofertasVistas=false;guardar(s);return true;}
  function prioridad(c=estadoCarrera){const p=activo(c);return p?.estado==='validacion'&&obtenerPlantillaCarrera(c).includes(p.pais)&&legal(c,p.pais,p.deporte)&&(!RTGSanLuis.proxima(c)||!c.eventoSanLuis1904?.programa||c.eventoSanLuis1904.programa.includes(p.deporte))?p:null;}
  function peso(k,c=estadoCarrera){return prioridad(c)?.pais===k?CONFIG.peso:1;}
  function deporteObligatorio(c=estadoCarrera){return prioridad(c)?.deporte??null;}
  function modificador(k,d,c=estadoCarrera){const p=activo(c);if(p?.estado!=='validacion'||p.pais!==k||p.deporte!==d||!legal(c,k,d))return 0;return Math.max(0,Math.min(p.destino-p.base,10-nota(c,k,d)));}
  function penalizacion(k,d,c=estadoCarrera){return estado(c).anteriores.some(p=>p.estado==='abandonado'&&p.pais===k&&p.deporte===d&&c.juegosDisputados<p.fin+CONFIG.malusAbandono)?-1:0;}
  function noticia(reg,p,titular,texto){if(!reg)return;reg.periodico??={edicion:reg.edicion,anio:reg.anio,ciudad:reg.ciudad,leido:false,noticias:[]};reg.periodico.noticias.unshift({tipo:'entrenamiento',pais:pais(p.pais).nombre,paisCodigo:p.pais,deporte:dep(p.deporte).nombre,deporteCodigo:p.deporte,titular,texto,resultado:p.intentos.reduce((a,r)=>({oros:a.oros+r.oros,platas:a.platas+r.platas,bronces:a.bronces+r.bronces}),{oros:0,platas:0,bronces:0}),...(p.aplicado?{desarrollo:p.aplicado}:{})});reg.periodico.leido=false;}
  function cerrarPrograma(c,reg,p,resultado,{extra=false,desastre=false}={}){
    const s=c[CAMPO],n=c.juegosDisputados;p.estado=resultado;p.fin=n;p.esperaDecision=false;p.resolucionVista=false;p.extraordinario=extra;p.desastroso=desastre;
    const nombre=`${pais(p.pais).nombre} · ${dep(p.deporte).nombre}`;
    if(resultado==='completado'){
      p.aplicado=RTGLegadoAnfitrion.cambiarEstructura(c.legadoAnfitrion,p.pais,p.deporte,Math.min(p.destino-p.base,10-nota(c,p.pais,p.deporte)));
      noticia(reg,p,extra?'Un programa que funciona':'El trabajo da sus frutos',`${nombre}: ${total(p)} medallas en ${p.intentos.length} oportunidades. ${extra?'Los resultados extraordinarios permiten trasladar el método a un nuevo proyecto con la mitad de preparación.':'La mejora se consolida de forma permanente.'}`);
      if(extra)s.recompensa={pais:p.pais,deporte:p.deporte,fin:n,programaId:p.id,vista:false};
    }else if(resultado==='maximo')noticia(reg,p,'Máximo potencial alcanzado',`${nombre} ha llegado al máximo nivel por su desarrollo deportivo. El programa termina sin penalización ni descanso.`);
    else if(resultado==='abandonado'){
      s.esperaHasta=n+CONFIG.descansoGlobal;
      noticia(reg,p,'Un proyecto abandonado',`${nombre}: la delegación renuncia al programa. La disciplina pierde impulso durante los próximos diez JJOO.`);
    }else{
      s.esperaHasta=n+CONFIG.descansoGlobal;
      noticia(reg,p,desastre?'Entrenamiento desastroso':'Un proyecto sin frutos',`${nombre}: ${total(p)} medallas en ${p.intentos.length} oportunidades. ${desastre?'La federación ha perdido la confianza en los métodos de entrenamiento y rechaza cualquier nuevo programa durante 100 JJOO.':'La mejora provisional termina sin cambio permanente.'}`);
    }
    s.anteriores.push(p);s.activo=null;s.ofertas=null;s.ofertasVistas=false;
  }
  function paisesSorteados(anterior,reg){const plan=RTGLegadoAnfitrion.plan(anterior),n=plan?.plazas??plan?.programa.length??reg.resultados.length;return [...new Set([...(plan?.orden.slice(0,n+Number(!!reg.rerollUsado))??[]),...reg.resultados.map(r=>r.paisCodigo)])];}
  function oportunidad(anterior,reg,p){
    if(!legal(anterior,p.pais,p.deporte))return 'Sanción reglamentaria';
    if(reg.resultados.some(r=>r.paisCodigo===p.pais&&r.deporteCodigo===p.deporte&&(r.sancionado||r.retirado)))return 'Exclusión histórica';
    const plan=RTGLegadoAnfitrion.plan(anterior);
    // Solo cuenta un país realmente revelado, incluido el descartado por reroll.
    // El plan contiene el orden de la plantilla efectiva (incluida la localía).
    if(plan&&!plan.programa.includes(p.deporte)||RTGSanLuis.proxima(anterior)&&!(plan?.programa??reg.resultados.map(r=>r.deporteCodigo)).includes(p.deporte))return 'Disciplina fuera del programa';
    if(!(reg.paisesSorteados??paisesSorteados(anterior,reg)).includes(p.pais)){
      // La selección gestionada por el jugador, no la sustitución automática de localía.
      return (reg.plantillaGestion??anterior.plantillaActiva??obtenerPlantillaCarrera(anterior)).includes(p.pais)?'País ausente del draft':null;
    }
    if(plan&&!reg.resultados.some(r=>r.paisCodigo===p.pais&&r.deporteCodigo===p.deporte&&!r.sancionado&&!r.retirado)){
      // Reservar el deporte desde el principio es responsabilidad del jugador.
      // Solo pausamos si ninguna asignación global legal habría permitido usarlo.
      // Si hubo reroll, también cuenta la oportunidad que existía antes de descartarlo.
      const n=plan.plazas??plan.programa.length,final=reg.resultados.map(r=>r.paisCodigo),inicial=plan.orden.slice(0,n);
      const viable=ks=>ks.includes(p.pais)&&Boolean(RTGLegadoAnfitrion.emparejar(anterior,ks.filter(k=>k!==p.pais),plan.programa.filter(d=>d!==p.deporte)));
      if(final.length===n&&!viable(final)&&!viable(inicial))return 'Asignación impedida por las reglas del draft';
    }
    return null;
  }
  function notaCompeticion(anterior,p,r){
    if(Number.isInteger(r?.notaCompeticion))return r.notaCompeticion;
    const previa=RTGLegadoAnfitrion.componentes(pais(p.pais),p.deporte,anterior).previa;
    const host=RTGLegadoAnfitrion.sede(anterior)?.codigoPais===p.pais;
    return host?RTGAnfitrion.mejorar(previa,p.deporte):previa;
  }
  function cerrar(c,reg,anterior){
    if(!anterior[CAMPO])return;const s=structuredClone(estado(anterior));c[CAMPO]=s;const p=s.activo,n=reg.edicion;
    for(const cancel of s.anteriores.filter(x=>x.estado==='abandonado'&&x.fin===0&&n===1))noticia(reg,cancel,'Un proyecto abandonado',`${pais(cancel.pais).nombre} renunció al programa en ${dep(cancel.deporte).nombre} antes de los primeros Juegos.`);
    if(!p)return;
    if(p.intentos.some(i=>i.edicion===n)||p.pausas.some(i=>i.edicion===n)||p.validacion===n)return;
    if(nota(c,p.pais,p.deporte)===10){cerrarPrograma(c,reg,p,'maximo');return;}
    if(p.estado==='preparacion'){
      if(--p.restantes===0){p.estado='validacion';p.validacion=n;p.validacionVista=false;p.provisional=Math.max(0,Math.min(p.destino-p.base,10-nota(c,p.pais,p.deporte)));noticia(reg,p,'El trabajo empieza a dar sus frutos',`${pais(p.pais).nombre} inicia la fase de ${p.hibrido?'consolidación':'validación'} en ${dep(p.deporte).nombre}.`);}return;
    }
    if(p.esperaDecision)throw Error('Debes resolver la apuesta por la excelencia antes de disputar otra edición.');
    const pausa=oportunidad(anterior,reg,p);if(pausa){p.pausas.push({edicion:n,motivo:pausa});return;}
    const r=reg.resultados.find(x=>x.paisCodigo===p.pais&&x.deporteCodigo===p.deporte&&!x.sancionado&&!x.retirado),aparecio=(reg.paisesSorteados??paisesSorteados(anterior,reg)).includes(p.pais),sl=anterior.eventoSanLuis1904;
    const modoHistorico=reg.anio===1904&&sl?.pais===p.pais&&p.deporte==='atletismo'&&['exito','agotamiento'].includes(sl.resultado)?sl.resultado:null;
    p.intentos.push({edicion:n,reglaC2162:true,...(!aparecio&&!r?{fueraPlantilla:true}:{}),oros:r?.oros??0,platas:r?.platas??0,bronces:r?.bronces??0,participo:!!r,aparecio:!!r||aparecio,nota:notaCompeticion(anterior,p,r),variabilidad:dep(p.deporte).variabilidad+(reg.anio===1904?1:0),modoHistorico});
    const m=total(p),l=limite(p),i=p.intentos.length;
    if(p.hibrido){if(m>=1||i===l)cerrarPrograma(c,reg,p,m>=1||p.intentos.some(x=>x.participo)?'completado':'fallido');return;}
    if(m>=p.objetivo&&i<l){if(p.descuento){cerrarPrograma(c,reg,p,'completado');return;}if(p.decisionExcelencia!=='excelencia')p.esperaDecision=true;return;}
    if(i<l)return;
    if(m>=p.objetivo){const cola=p.descuento?null:RTGExtremosEntrenamiento.cola(dep(p.deporte),p.intentos);p.colaExtra=cola;cerrarPrograma(c,reg,p,'completado',{extra:cola!==null&&cola<=.1+1e-12});}
    else{const cola=p.intentos.every(x=>x.aparecio)?RTGExtremosEntrenamiento.cola(dep(p.deporte),p.intentos,true):null;p.colaDesastre=cola;cerrarPrograma(c,reg,p,'fallido',{desastre:cola!==null&&cola<=.05+1e-12});}
  }
  function historial(c,n){
    const s=estado(c);for(const p of [...s.anteriores,...(s.activo?[s.activo]:[])]){
      if(p.validacion!==null){const id=p.id+':temporal',lim=limite(p),rest=p.fin===null?lim-p.intentos.length:0;
        if(p.provisional)RTGHistorialDesarrollo.registrar(c,{id,source:'training',pais:p.pais,deporte:p.deporte,tipo:'temporal',valor:p.provisional,edicion:p.validacion,motivo:'Entrenamiento · Mejora provisional inicial (sujeta a otros cambios estructurales)',duracionInicial:lim,secuencia:Array(lim).fill(p.provisional),restantes:rest,fin:p.fin});
        RTGHistorialDesarrollo.actualizarTemporal(c,id,rest,p.fin);
      }
      if(p.fin===n&&p.aplicado)RTGHistorialDesarrollo.registrar(c,{id:p.id+':permanente',source:'training',pais:p.pais,deporte:p.deporte,tipo:'permanente',valor:p.aplicado,edicion:n,motivo:'Entrenamiento · Programa consolidado',desempeno:`${total(p)} medallas en ${p.intentos.length} oportunidades`});
      if(p.estado==='abandonado'){
        const id=p.id+':abandono',rest=Math.max(0,p.fin+CONFIG.malusAbandono-n),fin=rest?null:p.fin+CONFIG.malusAbandono;
        RTGHistorialDesarrollo.registrar(c,{id,source:'training',pais:p.pais,deporte:p.deporte,tipo:'temporal',valor:-1,edicion:p.fin,motivo:'Entrenamiento · Un proyecto abandonado (ediciones de calendario)',duracionInicial:CONFIG.malusAbandono,secuencia:Array(CONFIG.malusAbandono).fill(-1),restantes:rest,fin});
        RTGHistorialDesarrollo.actualizarTemporal(c,id,rest,fin);
      }
    }
  }
  function transaccionResolucion(fn){
    const c=estadoCarrera;if(RTGLegadoAnfitrion.plan(c)||c.eventoSanLuis1904?.draft)return false;
    const copia={...c,[CAMPO]:structuredClone(estado(c)),legadoAnfitrion:structuredClone(c.legadoAnfitrion),historialDesarrolloC2152:structuredClone(RTGHistorialDesarrollo.estado(c)),historialEdiciones:[...c.historialEdiciones]};
    const n=c.juegosDisputados,reg=n?structuredClone(c.historialEdiciones[n-1]):null;if(reg)copia.historialEdiciones[n-1]=reg;
    if(!fn(copia,reg,copia[CAMPO].activo))return false;historial(copia,n);
    guardarCambiosPlantillaC214({[CAMPO]:copia[CAMPO],legadoAnfitrion:copia.legadoAnfitrion,historialDesarrolloC2152:copia.historialDesarrolloC2152,historialEdiciones:copia.historialEdiciones});return true;
  }
  function decidirExcelencia(excelencia){return transaccionResolucion((c,reg,p)=>{if(!p?.esperaDecision||p.hibrido||p.descuento||total(p)<p.objetivo)return false;p.esperaDecision=false;p.decisionExcelencia=excelencia?'excelencia':'consolidar';if(!excelencia)cerrarPrograma(c,reg,p,'completado');return true;});}
  function abandonar(){return transaccionResolucion((c,reg,p)=>{if(!p||p.esperaDecision||p.decisionExcelencia==='excelencia')return false;cerrarPrograma(c,reg,p,'abandonado');return true;});}
 function validarV1(c){const s=c[CAMPO];if(s===undefined)return;const ok=b=>{if(!b)throw Error('Entrenamiento: guardado no válido.');},ent=n=>Number.isSafeInteger(n),ed=n=>ent(n)&&n>=0&&n<=c.juegosDisputados;ok(s&&s.version===1&&typeof s.prueba==='boolean'&&typeof s.tutorial==='boolean'&&Array.isArray(s.anteriores));const ids=new Set();for(const p of [...s.anteriores,...(s.activo?[s.activo]:[])]){ok(p&&typeof p.id==='string'&&!ids.has(p.id)&&pais(p.pais)&&dep(p.deporte)&&c.paisesDesbloqueados.includes(p.pais)&&c.deportesDesbloqueados.includes(p.deporte)&&ed(p.inicio)&&ent(p.base)&&p.base>=0&&p.base<10&&p.destino===(obtenerLimitesColor(p.deporte).find(x=>x>p.base)??p.base+1)&&ent(p.preparacion)&&p.preparacion>0&&ent(p.objetivo)&&p.objetivo>=1&&p.objetivo<=3*dep(p.deporte).tamanoSimulacion&&typeof p.hibrido==='boolean'&&Array.isArray(p.intentos)&&p.intentos.length<=(p.hibrido?5:3)&&ent(p.restantes)&&p.restantes>=0&&p.restantes<=p.preparacion&&ent(p.aplicado)&&p.aplicado>=0&&p.aplicado<=p.destino-p.base&&ent(p.provisional)&&p.provisional>=0&&p.provisional<=p.destino-p.base);ids.add(p.id);let ant=p.validacion;for(const i of p.intentos){ok(ed(i.edicion)&&i.edicion>ant&&['oros','platas','bronces'].every(k=>ent(i[k])&&i[k]>=0)&&med(i)<=dep(p.deporte).tamanoSimulacion);const real=c.historialEdiciones[i.edicion-1]?.resultados.find(r=>r.paisCodigo===p.pais&&r.deporteCodigo===p.deporte&&!r.sancionado&&!r.retirado);ok(real&&['oros','platas','bronces'].every(k=>real[k]===i[k]));ant=i.edicion;}if(p===s.activo){ok(['preparacion','validacion'].includes(p.estado)&&p.fin===null&&p.aplicado===0);if(p.estado==='preparacion')ok(p.restantes>0&&p.validacion===null&&!p.intentos.length&&p.restantes===p.preparacion-(c.juegosDisputados-p.inicio));else ok(p.restantes===0&&ed(p.validacion)&&p.validacion===p.inicio+p.preparacion&&p.intentos.length<(p.hibrido?5:3));}else{const total=p.intentos.reduce((a,i)=>a+med(i),0);ok(['completado','fallido'].includes(p.estado)&&ed(p.fin)&&ed(p.validacion)&&p.validacion===p.inicio+p.preparacion&&p.fin===ant&&p.restantes===0&&(p.hibrido?(p.estado==='completado'&&(total>=1||p.intentos.length===5)&&p.intentos.slice(0,-1).every(i=>med(i)===0)):(p.intentos.length===3&&(p.estado==='completado')===(total>=p.objetivo)))&&(p.estado!=='fallido'||p.aplicado===0));}}}
  function validar(c){
    const s=c[CAMPO];if(s===undefined)return;if(s?.version===1){validarV1(c);return;}
    const ok=b=>{if(!b)throw Error('Entrenamiento C2.1.56: guardado no válido.');},ent=n=>Number.isSafeInteger(n),ed=n=>ent(n)&&n>=0&&n<=c.juegosDisputados,boo=n=>typeof n==='boolean';
    const pk=k=>pais(k)&&c.paisesDesbloqueados.includes(k),dk=d=>dep(d)&&c.deportesDesbloqueados.includes(d);
    const pair=q=>q&&pk(q.pais)&&dk(q.deporte),prob=x=>Number.isFinite(x)&&x>=0&&x<=1;
    const qok=q=>pair(q)&&ent(q.base)&&q.base>=0&&q.base<10&&q.destino===(obtenerLimitesColor(q.deporte).find(x=>x>q.base)??q.base+1)&&ent(q.preparacion)&&q.preparacion>0&&ent(q.objetivo)&&q.objetivo>=1&&q.objetivo<=3*dep(q.deporte).tamanoSimulacion&&boo(q.hibrido)&&prob(q.probabilidad)&&boo(q.ajustado);
    const tanda=(a,f)=>Array.isArray(a)&&a.length>=1&&a.length<=3&&a.every(f)&&new Set(a.map(q=>q.pais)).size===a.length;
    ok(s&&s.version===2&&boo(s.prueba)&&boo(s.tutorial)&&boo(s.ofertasVistas)&&ent(s.esperaHasta)&&s.esperaHasta>=0&&s.esperaHasta<=c.juegosDisputados+CONFIG.rechazo&&Array.isArray(s.anteriores)&&Array.isArray(s.memoria)&&s.memoria.length<=3&&s.memoria.every(a=>tanda(a,pair))&&(s.ofertas===null||tanda(s.ofertas,qok))&&!(s.activo&&(s.ofertas!==null||s.recompensa!==null))&&!(s.ofertas!==null&&s.recompensa!==null));
    const ids=new Set();
    for(const p of [...s.anteriores,...(s.activo?[s.activo]:[])]){
      ok(qok(p)&&typeof p.id==='string'&&!ids.has(p.id)&&ed(p.inicio)&&ent(p.restantes)&&p.restantes>=0&&p.restantes<=p.preparacion&&ent(p.aplicado)&&p.aplicado>=0&&p.aplicado<=p.destino-p.base&&ent(p.provisional)&&p.provisional>=0&&p.provisional<=p.destino-p.base&&['descuento','extraordinario','desastroso','resolucionVista','esperaDecision'].every(k=>boo(p[k]))&&[null,'excelencia','consolidar'].includes(p.decisionExcelencia)&&(p.legado===undefined||p.legado===true)&&Array.isArray(p.intentos)&&p.intentos.length<=limite(p)&&Array.isArray(p.pausas));ids.add(p.id);
      ok((p.validacionVista===undefined||boo(p.validacionVista)&&p.validacion!==null)&&(p.validacion===null||ed(p.validacion)&&p.validacion===p.inicio+p.preparacion));let anterior=p.validacion??p.inicio;const usadas=new Set();
      for(const i of p.intentos){
        ok(ed(i.edicion)&&i.edicion>anterior&&p.validacion!==null&&['oros','platas','bronces'].every(k=>ent(i[k])&&i[k]>=0)&&med(i)<=dep(p.deporte).tamanoSimulacion&&boo(i.participo)&&boo(i.aparecio)&&(i.reglaC2162===undefined||i.reglaC2162===true&&(i.aparecio||i.fueraPlantilla===true))&&(!i.participo||i.aparecio)&&(i.nota===null&&p.legado||ent(i.nota)&&i.nota>=0&&i.nota<=10)&&ent(i.variabilidad)&&i.variabilidad>=1&&i.variabilidad<=6&&[null,'exito','agotamiento'].includes(i.modoHistorico));
        const e=c.historialEdiciones[i.edicion-1],r=e?.resultados.find(r=>r.paisCodigo===p.pais&&r.deporteCodigo===p.deporte&&!r.sancionado&&!r.retirado);
        ok(i.participo?!!r&&['oros','platas','bronces'].every(k=>r[k]===i[k])&&(!Number.isInteger(r.notaCompeticion)||i.nota===r.notaCompeticion):!r&&med(i)===0);
        if(e?.paisesSorteados)ok(i.aparecio===e.paisesSorteados.includes(p.pais));else if(i.participo)ok(i.aparecio);
        if(i.fueraPlantilla!==undefined)ok(i.fueraPlantilla===true&&!i.aparecio&&!i.participo&&med(i)===0&&Array.isArray(e.plantillaGestion)&&!e.plantillaGestion.includes(p.pais));
        usadas.add(i.edicion);anterior=i.edicion;
      }
      let pausaAnterior=p.validacion??p.inicio;for(const i of p.pausas){ok(ed(i.edicion)&&p.validacion!==null&&i.edicion>pausaAnterior&&!usadas.has(i.edicion)&&typeof i.motivo==='string');pausaAnterior=i.edicion;usadas.add(i.edicion);}
      if(!p.legado&&p.validacion!==null){const hasta=p.fin??c.juegosDisputados;for(let i=p.validacion+1;i<=hasta;i++)if(i!==p.fin||!['maximo','abandonado'].includes(p.estado))ok(usadas.has(i));}
      const m=total(p),participaciones=p.intentos.some(i=>i.participo),cumplido=m>=p.objetivo;
      if(p===s.activo){ok(['preparacion','validacion'].includes(p.estado)&&p.fin===null&&p.aplicado===0&&!p.extraordinario&&!p.desastroso);
        if(p.estado==='preparacion')ok(p.restantes>0&&p.validacion===null&&!p.intentos.length&&!p.pausas.length&&p.restantes===p.preparacion-(c.juegosDisputados-p.inicio));
        else ok(p.restantes===0&&p.validacion!==null&&p.intentos.length<limite(p)&&(!p.hibrido||m===0)&&(!p.esperaDecision||!p.hibrido&&!p.descuento&&cumplido&&p.decisionExcelencia===null)&&(!cumplido||p.hibrido||p.esperaDecision||p.decisionExcelencia==='excelencia'));
      }else{
        ok(['completado','fallido','abandonado','maximo'].includes(p.estado)&&ed(p.fin)&&p.fin>=p.inicio&&p.fin>=anterior&&p.fin>=pausaAnterior&&!p.esperaDecision&&(p.estado==='completado'||p.aplicado===0));
        if(['completado','fallido'].includes(p.estado)){ok(p.validacion!==null&&p.restantes===0&&p.fin===anterior);if(p.hibrido)ok(p.estado==='completado'?(m>=1||p.intentos.length===5&&participaciones):m===0&&p.intentos.length===5&&!participaciones);else ok(p.estado==='completado'?cumplido&&(p.legado||p.intentos.length===3||p.decisionExcelencia==='consolidar'||p.descuento):!cumplido&&p.intentos.length===3);}
      }
      ok(!p.extraordinario||p.estado==='completado'&&!p.hibrido&&!p.descuento&&p.intentos.length===3&&prob(p.colaExtra)&&p.colaExtra<=.1+1e-12);
      ok(!p.desastroso||p.estado==='fallido'&&!p.hibrido&&p.intentos.length===3&&p.intentos.every(i=>i.aparecio)&&prob(p.colaDesastre)&&p.colaDesastre<=.05+1e-12);
    }
    if(s.recompensa!==null){const r=s.recompensa;ok(pair(r)&&ed(r.fin)&&boo(r.vista)&&s.anteriores.some(p=>p.id===r.programaId&&p.pais===r.pais&&p.deporte===r.deporte&&p.fin===r.fin&&p.extraordinario));}
  }
  function advertenciaMitad(p){return p?.estado==='validacion'&&!p.intentos.some(i=>i.participo)&&p.intentos.length>=Math.floor(limite(p)/2)&&!p.esperaDecision;}
  function actualidad(c=estadoCarrera){
    if(!disponible(c))return null;const s=estado(c),p=s.activo;
    if(p){const detalle=p.estado==='preparacion'?`${p.restantes} ediciones de preparación`:`${limite(p)-p.intentos.length} de ${limite(p)} oportunidades restantes · ${p.hibrido?(p.intentos.some(i=>i.participo)?'Participación mínima cumplida':'Falta una participación efectiva'):`${total(p)}/${p.objetivo} medallas`}`;return {detalleRojo:Boolean(p.intentos.at(-1)?.fueraPlantilla&&p.intentos.at(-1).edicion===c.juegosDisputados),signo:p.intentos.at(-1)?.fueraPlantilla&&p.intentos.at(-1).edicion===c.juegosDisputados?'↓':'↑',texto:`Entrenamiento · ${pais(p.pais).nombre} · ${dep(p.deporte).nombre}`,detalle:detalle+(p.intentos.at(-1)?.fueraPlantilla&&p.intentos.at(-1).edicion===c.juegosDisputados?` · ${pais(p.pais).nombre} no ha participado porque no estaba en la plantilla activa. Se ha consumido una oportunidad.`:'')+(p.esperaDecision?' · Decisión pendiente':p.decisionExcelencia==='excelencia'?' · Apuesta por la excelencia':'')};}
    const omitido=s.anteriores.findLast(p=>p.fin===c.juegosDisputados&&p.intentos.at(-1)?.edicion===c.juegosDisputados&&p.intentos.at(-1)?.fueraPlantilla);
    if(omitido)return {signo:'↓',detalleRojo:true,texto:`Entrenamiento · ${pais(omitido.pais).nombre} · ${dep(omitido.deporte).nombre}`,detalle:`${pais(omitido.pais).nombre} no ha participado porque no estaba en la plantilla activa. Se ha consumido una oportunidad. 0 de ${limite(omitido)} oportunidades restantes.`};
    if(s.recompensa)return {signo:'↑',texto:'Un programa que funciona',detalle:'Elige un nuevo proyecto con la mitad de preparación.'};
    if(s.ofertas?.length)return {signo:'•',texto:'Nuevas oportunidades de entrenamiento',detalle:'Elige un programa antes de los próximos Juegos.'};
    if(s.esperaHasta>c.juegosDisputados)return {signo:'•',texto:'Entrenamiento · Línea disponible próximamente',detalle:`${s.esperaHasta-c.juegosDisputados} ediciones de descanso.`};
    return null;
  }
 // Tutorial C2.1.55: ejemplos visuales, sin fórmulas ni notas internas.
 const tutorial=[
 {titulo:'Construye el futuro',sub:'Una apuesta a largo plazo',texto:'Recibe hasta tres ofertas de países distintos de toda tu colección. Elige un proyecto o descarta las ofertas: esperarás cuatro ediciones. Solo puedes tener un programa activo.',visual:'inicio'},
 {titulo:'Un paso cada vez',sub:'Del potencial a la excelencia',texto:'Cada programa te acerca al siguiente color. Las transformaciones más grandes y el acceso a la élite necesitan más tiempo. Incluso un azul puede reforzarse hasta su máximo potencial.',visual:'colores'},
 {titulo:'El deporte importa',sub:'El tiempo tiene un precio',texto:'La preparación depende de cuánto hay que mejorar, del nivel de destino y del impacto del deporte. Las disciplinas con muchas medallas en juego requieren más inversión. Atletismo y Natación requieren también más preparación por su presencia habitual en el programa.',visual:'coste'},
 {titulo:'Demuestra el progreso',sub:'Desarrollo competitivo',texto:'Tras la preparación, la mejora es provisional. Consigue el objetivo acumulado de medallas en tres oportunidades de draft para hacerla permanente. Si no lo consigues, pierdes la mejora provisional. Si lo consigues antes de plazo, puedes consolidar o apostar por la excelencia.',visual:'competitivo'},
 {titulo:'Construir antes de competir',sub:'Desarrollo de base',texto:'Cuando aspirar a una medalla todavía es poco realista, la mejora está garantizada. Se consolida tras cinco oportunidades de draft si has utilizado la combinación al menos una vez, o antes si consigues una medalla.',visual:'base'},
 {titulo:'Haz historia',sub:'Prioridad y legado',texto:'Durante la validación, el país tiene prioridad ×2 si está en plantilla y su deporte se añade como alternativa si no estaba previsto. No añade una plaza. Si está en plantilla pero no aparece, o no puede competir legalmente, el plazo se detiene. Dejarlo fuera de la plantilla, asignarlo a otra disciplina o descartarlo tras aparecer consume una oportunidad sin sumar medallas.',visual:'final'}
 ];
 let paso=0,repetirTutorial=false,seleccion=null,animarOfertas=false;
 function texto(tag,t,parent){const e=document.createElement(tag);e.textContent=t;parent.append(e);return e;}
 function nodo(tag,t,parent,clase){const e=texto(tag,t,parent);if(clase)e.className=clase;return e;}
 function visualTutorial(parent,tipo){
  const v=nodo('div','',parent,'ent-tutorial-visual-c2155');
  const item=(icon,t,sub)=>{const a=nodo('div','',v,'ent-tutorial-item-c2155');nodo('span',icon,a,'ent-tutorial-icon-c2155');nodo('strong',t,a);if(sub)nodo('small',sub,a);return a;};
  const flecha=()=>nodo('span','→',v,'ent-tutorial-flecha-c2155');
  const color=(co)=>nodo('span',co,v,'entrenamiento-color-c2154 '+co);
  const puntos=(n)=>{const a=nodo('div','',v,'ent-tutorial-puntos-c2155');for(let i=1;i<=n;i++)nodo('span',String(i),a);};
  if(tipo==='inicio'){item('🇧🇦','Bosnia','Esgrima');item('🇦🇴','Angola','Balonmano');item('🇮🇸','Islandia','Natación');nodo('strong','Elige una de las tres oportunidades',v,'ent-tutorial-ancho-c2155');}
  if(tipo==='colores'){v.classList.add('ent-tutorial-colores-c2155');color('rojo');flecha();color('naranja');flecha();color('amarillo');flecha();color('verde');flecha();color('azul');}
  if(tipo==='coste'){item('↗','Transformación','Mayor recorrido');item('★','Destino','Alcanzar la élite');item('🏅','Impacto','Más medallas');nodo('strong','Los tres factores determinan la preparación',v,'ent-tutorial-ancho-c2155');nodo('small','Por ejemplo, desarrollar Atletismo suele necesitar más tiempo que Tenis.',v,'ent-tutorial-ancho-c2155');}
  if(tipo==='competitivo'){item('◷','Preparación','Mejora provisional');flecha();puntos(3);nodo('small','Tres oportunidades de draft · suma de medallas',v,'ent-tutorial-ancho-c2155');nodo('strong','Objetivo cumplido → mejora permanente',v,'ent-tutorial-exito-c2155 ent-tutorial-ancho-c2155');nodo('small','Objetivo no cumplido → termina la mejora provisional',v,'ent-tutorial-ancho-c2155');}
  if(tipo==='base'){puntos(5);nodo('small','Cinco oportunidades de draft · mínimo una participación',v,'ent-tutorial-ancho-c2155');nodo('strong','✓ Mejora garantizada',v,'ent-tutorial-exito-c2155 ent-tutorial-ancho-c2155');nodo('small','🏅 Una medalla adelanta la consolidación',v,'ent-tutorial-ancho-c2155');}
  if(tipo==='final'){item('⚑','Prioridad','País y deporte');flecha();item('↗','Desarrollo','Historia permanente');nodo('small','Una gran actuación puede darte otro proyecto con −50 % de preparación. Un fracaso desastroso, si el país apareció en todos los drafts, puede bloquearlo 100 JJOO.',v,'ent-tutorial-ancho-c2155');}
 }
 function renderTutorial(box){
  const t=tutorial[paso];box.classList.add('ent-tutorial-c2155');
  const cab=nodo('div','',box,'ent-tutorial-cab-c2155');nodo('span','ENTRENAMIENTO · GUÍA',cab);nodo('span',`${paso+1} / ${tutorial.length}`,cab);
  const barra=nodo('div','',box,'ent-tutorial-barra-c2155');barra.setAttribute('role','progressbar');barra.setAttribute('aria-label','Progreso del tutorial');barra.setAttribute('aria-valuemin','0');barra.setAttribute('aria-valuemax',String(tutorial.length));barra.setAttribute('aria-valuenow',String(paso+1));for(let i=0;i<tutorial.length;i++)nodo('span','',barra,i<=paso?'visto':'');
  nodo('p',t.sub,box,'ent-tutorial-sub-c2155');nodo('h2',t.titulo,box,'ent-tutorial-titulo-c2155');visualTutorial(box,t.visual);nodo('p',t.texto,box,'ent-tutorial-texto-c2155');
  const acciones=nodo('div','',box,'ent-tutorial-acciones-c2155');const anterior=nodo('button','Anterior',acciones,'boton boton-secundario');anterior.type='button';anterior.disabled=paso===0;anterior.onclick=()=>{paso--;render();};
  if(repetirTutorial){acciones.classList.add('ent-tutorial-relectura-c2155');const salir=nodo('button','Cerrar guía',acciones,'boton boton-secundario');salir.type='button';salir.onclick=()=>{repetirTutorial=false;render();};}
  const b=nodo('button',paso===tutorial.length-1?'Comenzar':'Siguiente',box,'boton boton-principal ent-tutorial-siguiente-c2155');b.type='button';b.onclick=()=>{if(paso<tutorial.length-1){paso++;render();}else{if(!estado().tutorial)guardarCambiosPlantillaC214({[CAMPO]:{...estado(),tutorial:true}});repetirTutorial=false;render();}};
 }
  function boton(parent,label,accion,sec=false){const b=nodo('button',label,parent,'boton '+(sec?'boton-secundario':'boton-principal'));b.type='button';b.onclick=()=>{try{accion();}catch(e){avisarErrorGuardado(e);}};return b;}
  function identidad(parent,q){const cab=nodo('div','',parent,'ent56-identidad');cab.append(crearBanderaC201(pais(q.pais)));const t=nodo('div','',cab,'ent56-identidad-texto');nodo('small',pais(q.pais).nombre,t);nodo('h2',dep(q.deporte).nombre,t);return cab;}
  function cambio(parent,q){const fila=nodo('div','',parent,'ent56-colores');const a=obtenerColor(q.base,q.deporte),b=obtenerColor(q.destino,q.deporte);nodo('span',a,fila,'entrenamiento-color-c2154 '+a);nodo('span','→',fila,'ent56-flecha');nodo('span',b,fila,'entrenamiento-color-c2154 '+b);if(a===b)nodo('small','Refuerzo de élite',fila);return fila;}
  function condiciones(parent,q){const datos=nodo('div','',parent,'ent56-datos'),a=nodo('div','',datos),b=nodo('div','',datos);nodo('small','Preparación',a);nodo('strong',`${q.preparacion} JJOO`,a);nodo('small','Validación',b);nodo('strong',q.hibrido?'5 oportunidades':`${q.objetivo} medallas`,b);nodo('small',q.hibrido?'Mínimo una participación':'En 3 oportunidades',b);nodo('p',q.hibrido?'✓ Mejora garantizada si compites al menos una vez. Una medalla adelanta la consolidación.':'Consolidación por resultados',parent,q.hibrido?'ent56-positivo':'ent56-dorado');if(q.descuento)nodo('p','−50 % de preparación · Programa especial',parent,'ent56-dorado');}
  function avisoSancion(q,c=estadoCarrera){const ban=RTGSanLuis.banPais(q.pais,c),restr=RTGSanLuis.etiqueta(q.pais,c);if(ban)return `${restr}. ${ban.remainingEditions<=q.preparacion?'La sanción prevista terminará durante la preparación.':'La validación se detendrá mientras exista una prohibición real.'}`;if(RTGSanLuis.banDeporte(q.pais,q.deporte,c)||RTGSanLuis.banGlobal(q.deporte,c))return (restr||'Disciplina temporalmente sancionada.')+' Puedes iniciar la preparación igualmente.';return '';}
  function carta(parent,q,i,especial=false){const card=nodo('article','',parent,'ent56-oferta'+(seleccion===par(q)?' seleccionada':''));card.style.setProperty?.('--orden',i);identidad(card,q);cambio(card,q);condiciones(card,q);const av=avisoSancion(q);if(av)nodo('p',av,card,'ent56-aviso');const b=boton(card,seleccion===par(q)?'✓ Seleccionada':'Consultar programa',()=>{seleccion=par(q);render();},seleccion!==par(q));b.setAttribute('aria-pressed',String(seleccion===par(q)));return card;}
  function volverHub(){seleccion=null;animarOfertas=false;actualizarHubCarrera();mostrarPantalla(pantallaCarrera);}
  function confirmarOferta(q){
    const av=avisoSancion(q),texto=`${pais(q.pais).nombre} · ${dep(q.deporte).nombre}. ${q.preparacion} ediciones de preparación. ${q.hibrido?'Mejora garantizada si utilizas la combinación al menos una vez en cinco oportunidades de draft. Una medalla la adelanta.':`Objetivo: ${q.objetivo} medallas en tres oportunidades de draft.`}${av?' Atención: '+av:''}`;
    RTGLegadoAnfitrion.modalResolucion('ENTRENAMIENTO','¿Iniciar este programa?',texto,[{texto:'Iniciar programa',accion:()=>{if(!iniciar(q.pais,q.deporte))return false;seleccion=null;RTGLegadoAnfitrion.cerrarModalResolucion();render();}},{texto:'Reconsiderar',sec:true,accion:RTGLegadoAnfitrion.cerrarModalResolucion}]);
  }
  function confirmarRechazo(continuar=null){const esp=!!estado().recompensa,n=esp?CONFIG.descansoGlobal:CONFIG.rechazo;return RTGLegadoAnfitrion.modalResolucion('ENTRENAMIENTO',continuar?'¿Comenzar los JJOO sin elegir?':'¿Descartar las oportunidades?',`La línea quedará vacía. No recibirás nuevas ofertas durante las siguientes ${n} ediciones olímpicas.`,[{texto:continuar?'Revisar oportunidades':'Reconsiderar',sec:true,accion:()=>{RTGLegadoAnfitrion.cerrarModalResolucion();if(continuar)abrir();}},{texto:continuar?'Descartar y comenzar':'Confirmar rechazo',accion:()=>{if(!rechazar())return false;RTGLegadoAnfitrion.cerrarModalResolucion();seleccion=null;if(continuar)continuar();else render();}}]);}
  function detalleOferta(box,q){const a=nodo('div','',box,'ent56-seguimiento');nodo('p','PROGRAMA SELECCIONADO',a,'ent56-kicker');identidad(a,q);cambio(a,q);condiciones(a,q);nodo('p','No necesitas utilizar al país durante la preparación. En validación, inclúyelo en plantilla para obtener prioridad y su deporte como alternativa.',a);const av=avisoSancion(q);if(av)nodo('p',av,a,'ent56-aviso');boton(a,'Iniciar programa',()=>confirmarOferta(q));boton(a,'Volver a comparar',()=>{seleccion=null;render();},true);}
  function fechaEdicion(n){if(n===0)return 'Antes de Atenas 1896';const e=estadoCarrera.historialEdiciones[n-1];if(e)return `${e.ciudad||e.sede?.ciudad||'Edición '+n} ${e.anio??e.sede?.anio??''}`.trim();const s=SEDES_HISTORICAS[n-1]??estadoCarrera.sedesFuturas?.find(s=>s.anio===SEDES_HISTORICAS.at(-1).anio+4*(n-SEDES_HISTORICAS.length));return s?`${s.ciudad} ${s.anio}`:`Edición ${n}`;}
  function barra(parent,n,max){const p=nodo('progress','',parent,'ent56-barra');p.max=max;p.value=n;p.setAttribute('aria-label',`${n} de ${max}`);}
  function seguimiento(box,p){const a=nodo('article','',box,'ent56-seguimiento');nodo('p',p.estado==='preparacion'?'PROYECTO EN PREPARACIÓN':'EL MOMENTO DE DEMOSTRARLO',a,'ent56-kicker');identidad(a,p);cambio(a,p);
    if(p.estado==='preparacion'){
      nodo('h3',`${p.restantes} ediciones de preparación restantes`,a);barra(a,p.preparacion-p.restantes,p.preparacion);nodo('small',`Inicio: ${fechaEdicion(p.inicio)} · Fin previsto: ${fechaEdicion(p.inicio+p.preparacion)}`,a);nodo('p',p.hibrido?'Después: cinco oportunidades de draft y al menos una participación efectiva.':`Después: ${p.objetivo} medallas en tres oportunidades de draft.`,a);
    }else{
      nodo('p',p.esperaDecision||p.decisionExcelencia==='excelencia'?'✓ Mejora asegurada · Apuesta por la excelencia':'Mejora provisional activa',a,'ent56-positivo');
      nodo('h3',p.hibrido?(p.intentos.some(i=>i.participo)?'✓ Participación mínima cumplida':'Falta una participación efectiva'):`${total(p)} / ${p.objetivo} medallas`,a);barra(a,p.hibrido?Number(p.intentos.some(i=>i.participo)):Math.min(total(p),p.objetivo),p.hibrido?1:p.objetivo);
      nodo('p',`${limite(p)-p.intentos.length} de ${limite(p)} oportunidades restantes`,a,'ent56-dorado');const pasos=nodo('div','',a,'ent56-intentos');for(let i=0;i<limite(p);i++){const x=p.intentos[i],t=nodo('div','',pasos,'ent56-intento');nodo('small',x?fechaEdicion(x.edicion):`Oportunidad ${i+1}`,t);nodo('strong',x?x.participo?`${med(x)} med.`:x.aparecio?'No utilizado':x.fueraPlantilla?'Fuera de plantilla':'Ausente':'Pendiente',t);if(x?.participo)nodo('small',`${x.oros} O · ${x.platas} P · ${x.bronces} B`,t);}
      if(p.pausas.length)nodo('small',`Ediciones sin consumir oportunidades: ${p.pausas.map(x=>`${fechaEdicion(x.edicion)} (${x.motivo})`).join(' · ')}`,a);
      for(const x of p.intentos.filter(i=>i.fueraPlantilla))nodo('p',`${fechaEdicion(x.edicion)} · ${pais(p.pais).nombre} no ha participado porque no estaba en la plantilla activa. Se ha consumido una oportunidad.`,a,'aviso-negativo-c2142');
      nodo('small','Prioridad ×2 y deporte alternativo si las reglas lo permiten.',a);
      if(p.esperaDecision)boton(a,'Resolver objetivo cumplido',()=>mostrarDecision());
      if(p.hibrido)nodo('small','Una medalla permite consolidar antes de la quinta oportunidad.',a);
    }
    const b=boton(a,'Abandonar programa',()=>RTGLegadoAnfitrion.modalResolucion('ENTRENAMIENTO','¿Abandonar el proyecto?',`Perderás el progreso y la mejora provisional. ${pais(p.pais).nombre} sufrirá una pérdida temporal de rendimiento en ${dep(p.deporte).nombre} durante diez JJOO consecutivos. Nuevas ofertas tras tres ediciones; esta combinación descansará diez.`,[{texto:'Conservar proyecto',sec:true,accion:RTGLegadoAnfitrion.cerrarModalResolucion},{texto:'Abandonar',accion:()=>{if(!abandonar())return false;RTGLegadoAnfitrion.cerrarModalResolucion();despuesDecision();}}]),true);b.classList.add('ent56-abandonar');b.disabled=p.esperaDecision||p.decisionExcelencia==='excelencia'||RTGLegadoAnfitrion.enCurso();
  }
  function renderHistorial(box,s){if(!s.anteriores.length)return;const detalles=nodo('details','',box,'ent56-historial');nodo('summary','Historial de programas y bloqueos',detalles);for(const p of s.anteriores.slice().reverse()){const card=nodo('div','',detalles,'ent56-registro');nodo('strong',`${pais(p.pais).nombre} · ${dep(p.deporte).nombre}`,card);nodo('small',`${fechaEdicion(p.inicio)} → ${fechaEdicion(p.fin)}`,card);nodo('p',p.desastroso?'Entrenamiento desastroso':p.extraordinario?'Un programa que funciona':({completado:'Consolidado',fallido:'No consolidado',abandonado:'Abandonado',maximo:'Máximo potencial alcanzado'})[p.estado],card,p.desastroso||p.estado==='fallido'?'ent56-negativo':'ent56-dorado');if(p.validacion!==null)nodo('small',`${total(p)} medallas · ${p.intentos.filter(i=>i.participo).length}/${p.intentos.length} participaciones efectivas`,card);if(p.desastroso){const rest=Math.max(0,p.fin+CONFIG.desastre-estadoCarrera.juegosDisputados);nodo('p',rest?`Bloqueo de país: ${rest} ediciones restantes · Fin del bloqueo: ${fechaEdicion(p.fin+CONFIG.desastre)}`:'Bloqueo finalizado',card,'ent56-aviso');}if(p.estado==='abandonado'&&penalizacion(p.pais,p.deporte))nodo('small',`Deterioro temporal: ${p.fin+CONFIG.malusAbandono-estadoCarrera.juegosDisputados} ediciones restantes`,card);}}
  function render(){
    const c=estadoCarrera,box=el('contenidoEntrenamientoC2154');box.replaceChildren();box.classList.remove('ent-tutorial-c2155');let s=estado(c);el('repetirTutorialEntrenamientoC2155').classList.toggle('oculto',!disponible(c)||!s.tutorial||repetirTutorial);
    if(!disponible(c)){texto('p','Se desbloqueará en el nivel 10.',box);return;}if(!s.tutorial||repetirTutorial){renderTutorial(box);return;}
    if(s.activo){seguimiento(box,s.activo);renderHistorial(box,s);boton(box,'Volver al inicio',volverHub,true);return;}
    if(s.recompensa){
      nodo('p','ÉXITO EXTRAORDINARIO',box,'ent56-kicker');nodo('h2','Un programa que funciona',box);nodo('p',`Elige otro deporte de ${pais(s.recompensa.pais).nombre} u otro país en ${dep(s.recompensa.deporte).nombre}. La preparación cuesta la mitad (mínimo una edición).`,box);const qs=especiales(c);
      if(qs.length){const sel=nodo('select','',box);sel.setAttribute('aria-label','Proyecto especial');const vacio=nodo('option','Elige un proyecto',sel);vacio.value='';for(const q of qs){const o=nodo('option',`${pais(q.pais).nombre} · ${dep(q.deporte).nombre} · ${q.preparacion} JJOO`,sel);o.value=par(q);}sel.value=seleccion??'';sel.onchange=()=>{seleccion=sel.value||null;render();};const q=qs.find(q=>par(q)===seleccion);if(q)detalleOferta(box,q);boton(box,'Renunciar al programa especial',()=>confirmarRechazo(),true);}
      else{nodo('p','No hay combinaciones legales disponibles para aprovechar el descuento.',box);boton(box,'Continuar con ofertas ordinarias',()=>{guardar({...estado(),recompensa:null});render();});}
    }else if(s.esperaHasta>c.juegosDisputados){nodo('p','LÍNEA LIBRE · DESCANSO',box,'ent56-kicker');nodo('h2',`Nuevas ofertas en ${s.esperaHasta-c.juegosDisputados} JJOO`,box);nodo('small',`Disponibles después de ${fechaEdicion(s.esperaHasta)}`,box);}
    else{
      const ofertas=asegurarOfertas();s=estado();if(ofertas.length&&!s.ofertasVistas){animarOfertas=true;guardar({...s,ofertasVistas:true});s=estado();}nodo('p','DESARROLLO DEPORTIVO · 0 / 1 LÍNEAS',box,'ent56-kicker');nodo('h2','Nuevas oportunidades',box);
      if(!ofertas.length)nodo('p','No hay combinaciones elegibles en este momento. El sistema volverá a buscar oportunidades al avanzar la Carrera.',box);
      else{
        nodo('p','Elige cómo quieres construir el futuro de tu delegación. Las ofertas se conservarán hasta comenzar los próximos Juegos.',box);
        const grid=nodo('div','',box,'ent56-ofertas'+(animarOfertas?' ent56-revelar':''));ofertas.forEach((q,i)=>carta(grid,q,i));
        if(animarOfertas)animarOfertas=false;
        const q=ofertas.find(q=>par(q)===seleccion);if(q)detalleOferta(box,q);
        boton(box,'Consultar mis estadísticas',()=>abrirPantallaEstadisticas('resumen'),true);boton(box,'Descartar todas las ofertas',()=>confirmarRechazo(),true);
      }
    }
    renderHistorial(box,s);boton(box,'Volver al inicio',volverHub,true);
  }
  function abrir(){if(mostrarInicioValidacion(abrir))return;paso=0;repetirTutorial=false;seleccion=null;const s=estado();if(disponible()&&!s.activo&&!s.recompensa)asegurarOfertas();const t=estado();animarOfertas=!!t.ofertas?.length&&!t.ofertasVistas;if(animarOfertas||t.recompensa&&!t.recompensa.vista)guardar({...t,ofertasVistas:!!t.ofertas?.length||t.ofertasVistas,recompensa:t.recompensa?{...t.recompensa,vista:true}:null});render();mostrarPantalla(el('pantallaEntrenamientoC2154'));}
  function mostrarInicioValidacion(continuar=null){
    const p=activo();if(!p||p.estado!=='validacion'||p.validacionVista!==false||RTGLegadoAnfitrion.enCurso()||RTGSanLuis.draftEnCurso())return false;
    const modal=el('modalLegadoAnfitrionC2138');if(!modal?.classList.contains('oculto'))return true;
    const texto=`Tras ${p.preparacion} ${p.preparacion===1?'edición de preparación':'ediciones de preparación'}, ${pais(p.pais).nombre} está preparado para poner a prueba su nuevo nivel en ${dep(p.deporte).nombre}.`;
    const mostrado=RTGLegadoAnfitrion.modalResolucion('★ ENTRENAMIENTO · EN ACCIÓN','El programa está listo',texto,[{texto:'Ponerlo a prueba',accion:()=>{const s=structuredClone(estado());if(s.activo?.id!==p.id||s.activo.validacionVista!==false)return false;s.activo.validacionVista=true;guardar(s);RTGLegadoAnfitrion.cerrarModalResolucion();actualizarHubCarrera();if(continuar)continuar();else despuesDecision();}}]);
    const box=el('contenidoCrisisC2158');identidad(box,p);cambio(box,p);
    const objetivo=nodo('div','',box,'ent2162-objetivo');nodo('small',p.hibrido?'OBJETIVO DE BASE':'OBJETIVO ACUMULADO',objetivo);nodo('strong',p.hibrido?'1 medalla':`${p.objetivo} medallas`,objetivo);nodo('span',p.hibrido?'Consolida antes de plazo; también basta competir una vez en la disciplina.':`${total(p)} de ${p.objetivo} medallas conseguidas`,objetivo);
    const plazo=nodo('div','',box,'crisis-plazo-c2158');nodo('small','PLAZO DE VALIDACIÓN',plazo);nodo('strong',`${limite(p)-p.intentos.length} oportunidades restantes`,plazo);nodo('span','Recuerda incluir al país en tu plantilla activa. Dejarlo fuera consume una oportunidad, al igual que asignarlo a otro deporte. Si está en plantilla pero no aparece en el draft, no consume ninguna.',plazo);
    nodo('p','La mejora es provisional. Si cumples el objetivo, se consolida permanentemente; si no, desaparece.',box,'crisis-regla-c2158');return mostrado;
  }
  function mostrarDecision(){const p=activo();if(!p?.esperaDecision)return false;return RTGLegadoAnfitrion.modalResolucion('OBJETIVO CUMPLIDO','¿Apostar por la excelencia?',`${pais(p.pais).nombre} · ${dep(p.deporte).nombre}: ${total(p)} de ${p.objetivo} medallas. Tu mejora ya está asegurada. Puedes consolidar ahora y recibir nuevas ofertas, o completar las ${3-p.intentos.length} oportunidades restantes para optar a un programa especial con la mitad de preparación. Si eliges excelencia, no podrás volver atrás.`,[{texto:'Consolidar ahora',accion:()=>{if(!decidirExcelencia(false))return false;RTGLegadoAnfitrion.cerrarModalResolucion();despuesDecision();}},{texto:'Apostar por la excelencia',sec:true,accion:()=>{if(!decidirExcelencia(true))return false;RTGLegadoAnfitrion.cerrarModalResolucion();despuesDecision();}}]);}
  function despuesDecision(){if(!el('pantallaEntrenamientoC2154').classList.contains('oculto')){if(!mostrarResolucion())render();}else{actualizarHubCarrera();mostrarSiguienteRecompensaPendiente();}}
  function mostrarResolucion(){const p=estado().anteriores.find(x=>!x.resolucionVista);if(!p)return false;
    const titulo=p.extraordinario?'Un programa que funciona':p.desastroso?'Entrenamiento desastroso':({completado:'El trabajo da sus frutos',fallido:'Un proyecto sin frutos',abandonado:'Un proyecto abandonado',maximo:'Máximo potencial alcanzado'})[p.estado];
    const texto=`${pais(p.pais).nombre} · ${dep(p.deporte).nombre}. ${p.validacion!==null?`${total(p)} medallas en ${p.intentos.length} oportunidades. ${p.intentos.at(-1)?.fueraPlantilla?`${pais(p.pais).nombre} no ha participado porque no estaba en la plantilla activa. Se ha consumido una oportunidad. `:''}`:''}${p.extraordinario?'El proyecto ha superado las expectativas. Puedes elegir otro proyecto con la mitad de preparación.':p.desastroso?'La federación ha perdido la confianza en los métodos de entrenamiento. No aceptará ningún programa durante 100 JJOO, pero podrá seguir compitiendo y desarrollándose normalmente.':p.estado==='completado'?'La mejora se consolida de forma permanente.':p.estado==='maximo'?'Has alcanzado el nivel máximo mediante otros desarrollos. La línea queda libre sin penalización.':p.estado==='abandonado'?'Deterioro temporal de la disciplina durante diez ediciones.':'La mejora provisional termina. Descanso global de tres ediciones.'}`;
    const mostrado=RTGLegadoAnfitrion.modalResolucion('ENTRENAMIENTO',titulo,texto,[{texto:'Continuar',accion:()=>{const s=structuredClone(estado()),q=s.anteriores.find(x=>x.id===p.id);q.resolucionVista=true;guardar(s);RTGLegadoAnfitrion.cerrarModalResolucion();despuesDecision();}}]);const detalle=el('detalleLegadoC2141');detalle.textContent=p.extraordinario?'−50 % de preparación del siguiente proyecto':p.desastroso?'100 JJOO sin nuevos entrenamientos':p.estado==='completado'?'Mejora permanente consolidada':p.estado==='abandonado'?'Deterioro temporal durante 10 JJOO':p.estado==='maximo'?'Línea de entrenamiento libre':'Mejora provisional perdida';detalle.classList.toggle('aviso-positivo-c2142',p.estado==='completado'||p.estado==='maximo');detalle.classList.toggle('aviso-negativo-c2142',p.estado==='fallido'||p.estado==='abandonado');return mostrado;
  }
  function mostrarPendiente(){if(!disponible()||RTGLegadoAnfitrion.enCurso()||RTGSanLuis.draftEnCurso())return false;if(mostrarResolucion()||mostrarDecision()||mostrarInicioValidacion())return true;const s=estado();if(s.activo)return false;if(s.recompensa&&!s.recompensa.vista){abrir();return true;}if(!s.recompensa&&asegurarOfertas().length&&!estado().ofertasVistas){abrir();return true;}return false;}
  function antesDeJugar(continuar){if(!disponible()||RTGLegadoAnfitrion.enCurso()||RTGSanLuis.draftEnCurso())return false;if(mostrarPendiente())return true;if(estado().recompensa||estado().ofertas?.length)return confirmarRechazo(continuar);return false;}
  function resolverPrueba(){if(!disponible()||RTGLegadoAnfitrion.enCurso()||RTGSanLuis.draftEnCurso())return;if(activo()?.esperaDecision)decidirExcelencia(false);let s=estado();if(s.anteriores.some(p=>!p.resolucionVista)){guardar({...s,anteriores:s.anteriores.map(p=>({...p,resolucionVista:true}))});s=estado();}if(s.activo){if(s.activo.validacionVista===false)guardar({...s,activo:{...s.activo,validacionVista:true}});return;}const q=s.recompensa?especiales()[0]:asegurarOfertas()[0];if(q)iniciar(q.pais,q.deporte);else if(s.recompensa)guardar({...s,recompensa:null});}
  function actualizarDraft(final=false){const box=el(final?'avisoEntrenamientoFinalC2156':'avisoEntrenamientoDraftC2156');if(!box)return;box.replaceChildren();const p=modoJuegoActual===MODO_CARRERA?activo():null;const enPlantilla=p&&obtenerPlantillaCarrera().includes(p.pais);box.classList.toggle('oculto',p?.estado!=='validacion'||!enPlantilla);if(p?.estado!=='validacion'||!enPlantilla)return;
    nodo('strong',`Entrenamiento · ${pais(p.pais).nombre} · ${dep(p.deporte).nombre}`,box);nodo('small',`${limite(p)-p.intentos.length} oportunidades restantes · ${p.hibrido?(p.intentos.some(i=>i.participo)?'Participación mínima cumplida':'Falta una participación'):`${total(p)}/${p.objetivo} medallas`}`,box);
    const plan=RTGLegadoAnfitrion.plan();if(plan?.deporteExtra)nodo('small',`${plan.plazas} plazas · ${plan.programa.length} deportes. ${dep(plan.deporteExtra).nombre} es una alternativa adicional.`,box);
    if(!legal(estadoCarrera,p.pais,p.deporte)||(RTGSanLuis.proxima()&&plan&&!plan.programa.includes(p.deporte))){nodo('p','Validación en pausa por imposibilidad reglamentaria.',box,'ent56-aviso');return;}
    if(final){const reg={resultados:asignaciones.map(a=>({paisCodigo:a.pais.codigo,deporteCodigo:a.deporte.codigo,...(RTGSanLuis.excluido1904(a.pais.codigo,a.deporte.codigo)?{sancionado:true}:{})})),rerollUsado:rerollUsadoEnEdicion};const pausa=oportunidad(estadoCarrera,reg,p),asignada=reg.resultados.some(r=>r.paisCodigo===p.pais&&r.deporteCodigo===p.deporte&&!r.sancionado);if(pausa)nodo('p',`${pausa}. No se consume ninguna oportunidad.`,box,'ent56-aviso');else if(!asignada)nodo('p',`⚠ ${pais(p.pais).nombre} apareció en el draft, pero no has utilizado la combinación entrenada. Pierdes una oportunidad sin sumar medallas.${!p.hibrido&&p.decisionExcelencia!=='excelencia'?' Un fracaso desastroso puede bloquear sus entrenamientos durante 100 JJOO.':''}`,box,'ent56-aviso');}

  }
  function actualizar(){el('botonEntrenamientoC2154')?.classList.toggle('oculto',!disponible());const b=el('desbloquearEntrenamientoC2154');if(b)b.disabled=disponible();}
  function conectar(){el('repetirTutorialEntrenamientoC2155').addEventListener('click',()=>{paso=0;repetirTutorial=true;render();});el('botonEntrenamientoC2154').addEventListener('click',abrir);el('desbloquearEntrenamientoC2154').addEventListener('click',()=>{if(!estadoCarrera||disponible())return;guardar({...estado(),prueba:true});actualizar();abrir();});}
  return {CONFIG,CAMPO,estado,migrar,disponible,programa,bloqueo,generar,asegurarOfertas,especiales,iniciar,rechazar,activo,peso,deporteObligatorio,modificador,penalizacion,cerrar,historial,validar,actualidad,actualizar,conectar,abrir,mostrarPendiente,mostrarInicioValidacion,antesDeJugar,decidirExcelencia,abandonar,resolverPrueba,paisesSorteados,oportunidad,actualizarDraft,advertenciaMitad};
})();
