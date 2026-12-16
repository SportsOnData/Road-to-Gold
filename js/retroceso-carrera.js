/* C2.1.29: puntos de restauración anteriores a cada edición.
   El historial de resultados es acumulativo; se comparte su prefijo y se
   conserva el estado de lectura del periódico, único dato mutable del prefijo. */
const RTGRetrocesoCarrera = (() => {
  const LIMITE = 10;
  const clave = 'retrocesoCarrera';
  const estado = c => c?.[clave] || {puntos:[], pendiente:null};
  function captura(c) {
    const {historialEdiciones, [clave]:omitido, ...resto} = c;
    return {estado:structuredClone(resto), leidos:historialEdiciones.map(e=>!e.periodico?'-':e.periodico.leido===undefined?'u':e.periodico.leido?'1':'0').join('')};
  }
  function reconstruir(c,punto) {
    const r=structuredClone(punto.estado);
    r.historialEdiciones=structuredClone(c.historialEdiciones.slice(0,r.juegosDisputados));
    r.historialEdiciones.forEach((e,i)=>{if(e.periodico){const v=punto.leidos[i];if(v==='u')delete e.periodico.leido;else e.periodico.leido=v==='1';}});
    return r;
  }
  function validar(c,importado=false) {
    if(c[clave]===undefined)return;
    const h=c[clave], ok=(b)=>{if(!b)throw Error('Historial de retroceso no válido.');};
    ok(h&&typeof h==='object'&&!Array.isArray(h)&&Array.isArray(h.puntos)&&h.puntos.length<=LIMITE);
    function punto(p,n){ok(p&&p.estado&&typeof p.estado==='object'&&!Array.isArray(p.estado)&&!(clave in p.estado)&&!('historialEdiciones' in p.estado)&&p.estado.juegosDisputados===n&&p.estado.potenciaInicial===c.potenciaInicial&&typeof p.leidos==='string'&&p.leidos.length===n&&/^[01u-]*$/.test(p.leidos));if(importado)RTGGuardado.validar(reconstruir(c,p),true);}
    h.puntos.forEach((p,i)=>punto(p,c.juegosDisputados-h.puntos.length+i));
    ok(h.pendiente===null||typeof h.pendiente==='object');if(h.pendiente)punto(h.pendiente,c.juegosDisputados);
  }
  function preparar() {
    const c=estadoCarrera;if(!c?.potenciaInicial)return;
    const h=estado(c);
    // No fabricar una instantánea anterior a un evento histórico ya iniciado
    // en una versión antigua; conservar la existente si se reanuda el evento.
    if(c.eventoSanLuis1904&&!c.eventoSanLuis1904.completado)return;
    guardarCambiosPlantillaC214({[clave]:{puntos:h.puntos,pendiente:captura(c)}});
  }
  function registrar(c) {
    const h=estado(c),p=h.pendiente;
    c[clave]={puntos:p?.estado.juegosDisputados===c.juegosDisputados-1?[...h.puntos,p].slice(-LIMITE):[],pendiente:null};
  }
  function cantidad(c=estadoCarrera){return estado(c).puntos.length;}
  function actualizar(){const b=document.getElementById('retrocederEdicionCarrera'),t=document.getElementById('estadoRetrocesoCarrera');if(!b||!t)return;const n=cantidad();b.disabled=!n;t.textContent=n?`${n} edición(es) disponibles para retroceder.`:'Todavía no hay ediciones guardadas para retroceder.';}
  function retroceder(){
    if(!estadoCarrera||simulacionMasivaEnCurso||registroCarreraEnCurso)return false;
    const c=estadoCarrera,h=estado(c),p=h.puntos.at(-1);if(!p)return false;
    const etiqueta=obtenerEtiquetaEdicionCarrera(c.juegosDisputados,c.historialEdiciones.at(-1)?.sede);
    if(!window.confirm(`¿Retroceder ${etiqueta}? Se perderán sus resultados, logros, EXP, recompensas y todos los cambios posteriores. Podrás volver a disputar estos Juegos.`))return false;
    try{
      const anterior=reconstruir(c,p);anterior[clave]={puntos:h.puntos.slice(0,-1),pendiente:null};
      RTGRegresoEmblema.migrar(anterior);
      RTGHistorialDesarrollo.migrar(anterior);
      RTGDesarrolloCarrera.migrar(anterior);
      RTGEntrenamiento.migrar(anterior);
      migrarRecordsDeportivosC2165(anterior);
      RTGGuardado.escribir(anterior);
      RTGCelebracionesCarrera.cerrarModal();
      sincronizarDesbloqueoPlantillaC2147(anterior);
      estadoCarrera=anterior;ultimoRegistroCarrera=null;
      detenerSorteoSanLuis1904();limpiarTemporizadoresCeremonia();
      asignaciones=[];resultadosJuegos=[];paisesPendientes=[];deportesPartida=[];paisActual=null;rerollUsadoEnEdicion=false;rerollDisponible=false;esperandoPaisReroll=false;codigoPaisRerollEnEdicion='';sorteoEnCurso=false;
      modoJuegoActual=MODO_CARRERA;actualizarHubCarrera();mostrarPantalla(pantallaCarrera);return true;
    }catch(error){avisarErrorGuardado(error);return false;}
  }
  return {preparar,registrar,validar,cantidad,actualizar,retroceder};
})();
