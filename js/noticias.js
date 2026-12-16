/* ROAD TO GOLD · Catálogo narrativo. Ficción deportiva, sin efectos sobre el motor.
   Pesos relativos: habitual 100, singular 40, rara 15, excepcional 5, humana poco frecuente 20.
   Los textos usan {pais} y {deporte}; no requieren gentilicios. */
const RTGNoticias = (() => {
  const equipo = d => d.categoria === 'equipo';
  const duelo = d => equipo(d) || ['combate','raqueta'].includes(d.categoria);
  const altura = d => ['atletismo','ciclismo','remo','natacion','piraguismo'].includes(d.codigo);
  const material = d => ['remo','piraguismo','ciclismo','tiro','tiroarco','esgrima','tenis','tenismesa','badminton'].includes(d.codigo);
  const aire = d => ['atletismo','remo','piraguismo','ciclismo','futbol','rugby','hockey','tiroarco','tenis'].includes(d.codigo);
  const siempre = () => true;
  const individual = c => !equipo(c.deporte);
  const colectivo = c => equipo(c.deporte);
  const directo = c => duelo(c.deporte);
  const medallas = c => c.resultado && c.resultado.oros+c.resultado.platas+c.resultado.bronces > 0;
  const pocas = c => c.numeroPruebas <= 5;
  const futuro = () => false; // anfitrión, clima y husos: activar al integrar Carrera.
  const previa = (id, signo, peso, apta, titulo, texto, bueno, neutro, malo) => ({id, fase:'previa', signo, peso, apta, titulo, texto, desenlaces:{bueno,neutro,malo}});
  const final = (id, signo, peso, apta, textos) => ({id, fase:'final', signo,peso,apta,textos});
  const catalogo = [
    previa('nacionalizacion',1,15,c=>individual(c)&&c.nota<=4&&c.notaEfectiva-c.nota>=1.5,'Nacionalización exprés','{pais} incorpora a una figura de reconocido nivel tras completar su nacionalización a tiempo para los Juegos.','La nueva incorporación se convierte en un ídolo nacional.','El estreno olímpico de la nueva incorporación deja sensaciones dispares.','La nueva figura no consigue responder a las expectativas.'),
    previa('entrenador',1,100,siempre,'Una revolución en los entrenamientos','Un nuevo entrenador renueva los métodos de trabajo de {pais} en {deporte}.','La revolución del entrenador da sus frutos.','El nuevo método deja sensaciones correctas, sin grandes sorpresas.','El cambio de entrenador no se traduce en los resultados esperados.'),
    previa('tecnologia',1,40,siempre,'Tecnología al servicio del deporte','{pais} incorpora herramientas de inteligencia artificial al análisis de su preparación.','La apuesta tecnológica parece haber dado sus frutos.','La innovación no altera significativamente el balance olímpico.','Ni los nuevos algoritmos consiguen evitar la decepción.'),
    previa('generacion',1,100,c=>c.nota>=4,'Una generación que invita a soñar','Una nueva hornada de talentos despierta el optimismo en {pais}.','La nueva generación confirma las buenas sensaciones.','Los jóvenes dejan detalles de su potencial, sin dar aún el salto definitivo.','La nueva generación tendrá que esperar para confirmar su potencial.'),
    previa('union',1,100,colectivo,'La unión hace la fuerza','El equipo de {pais} transmite una química excepcional durante la preparación.','El entendimiento colectivo marca la diferencia.','El equipo mantiene la cohesión en una actuación correcta.','La buena química no basta para cumplir las expectativas.'),
    previa('regreso',1,40,c=>c.nota>=5,'El gran regreso','Una figura veterana de {pais} vuelve a competir con la ilusión de una última aventura olímpica.','El regreso se convierte en una de las grandes historias de la delegación.','La vuelta deja un balance discreto, pero digno.','El regreso no tiene el final soñado.'),
    previa('enamoramiento',1,20,individual,'Una motivación inesperada','Una de las figuras de {pais} afronta los Juegos con renovada ilusión tras iniciar una relación sentimental.','El gran momento personal encuentra su reflejo en la competición.','La ilusión personal acompaña una actuación sin sobresaltos.','La felicidad fuera de la pista no garantiza el éxito deportivo.'),
    previa('inversion',1,40,c=>c.nota<=7,'Una inversión histórica','La federación de {pais} ha reforzado sus recursos de preparación olímpica en {deporte}.','La inversión recibe una recompensa deportiva.','La inversión deja un balance correcto; queda trabajo por hacer.','Los recursos adicionales no se traducen en el salto esperado.'),
    previa('secreto',1,40,siempre,'El secreto del éxito','El cuerpo técnico de {pais} ensaya una técnica poco convencional y guarda con celo los detalles.','El método secreto parece haber marcado la diferencia.','El misterio termina con un resultado dentro de lo previsto.','La fórmula secreta no consigue cambiar los pronósticos.'),
    previa('altura',1,100,c=>altura(c.deporte),'Una concentración en altura','{pais} completa una exigente concentración en altura con excelentes sensaciones físicas.','El trabajo en altura se refleja en una gran actuación.','La concentración permite afrontar unos Juegos correctos.','El esfuerzo de la concentración no obtiene la recompensa esperada.'),
    previa('aprender',1,100,c=>c.nota<=7,'Aprendiendo de los mejores','{pais} ultima su preparación junto a especialistas de una de las grandes potencias de {deporte}.','Las lecciones aprendidas se traducen en un salto competitivo.','La experiencia internacional deja un balance razonable.','El aprendizaje no basta para cambiar el resultado olímpico.'),
    previa('dron',1,5,directo,'Un dron bajo sospecha','Un polémico sistema de vigilancia de entrenamientos rivales marca la preparación de {pais}.','El controvertido método parece haber aportado una ventaja competitiva.','La polémica termina eclipsando un resultado poco sorprendente.','La polémica en torno al espionaje acaba acompañando una decepción deportiva.'),
    previa('viral_positivo',1,20,individual,'Una estrella viral','Una figura de {pais} se convierte en un fenómeno en redes y recibe una inesperada oleada de apoyo.','El apoyo de sus seguidores acompaña una actuación memorable.','La fama inesperada no cambia el balance deportivo.','La popularidad no se traduce en el éxito esperado.'),
    previa('lesion',-1,100,c=>c.nota>=5,'Una baja de última hora','Una de las principales bazas de {pais} causa baja por lesión durante la preparación.','La delegación se sobrepone a la ausencia y supera las expectativas.','{pais} logra minimizar el impacto de la baja.','La ausencia de una de sus figuras termina pasando factura.'),
    previa('dopaje',-1,40,siempre,'Una sanción altera los planes','En el universo ficticio de estos Juegos, un caso de dopaje obliga a {pais} a prescindir de parte de sus efectivos.','El resto de la delegación se repone del contratiempo y responde en la competición.','La delegación logra mantener un balance dentro de lo previsto.','La sanción condiciona una actuación por debajo de las expectativas.'),
    previa('salud_mental',-1,40,c=>c.nota>=4,'Una renuncia difícil','Una figura de {pais} decide priorizar su salud mental y renuncia a competir en los Juegos.','El resto de la delegación consigue superar las dificultades deportivas.','La delegación completa una actuación dentro de lo esperado.','La ausencia limita las opciones deportivas de la delegación.'),
    previa('egos',-1,100,c=>colectivo(c)||['remo','piraguismo','ciclismo','gimnasia','saltos','tenis','tenismesa','badminton'].includes(c.deporte.codigo),'Lucha de egos','Las diferencias internas entre figuras del equipo de {pais} complican la preparación.','El equipo deja atrás las diferencias cuando más importa.','El equipo contiene las tensiones y cumple razonablemente.','Las diferencias internas terminan pesando en la competición.'),
    previa('corrupcion',-1,40,siempre,'Crisis en la federación','Una investigación ficticia por irregularidades federativas altera la preparación de {pais}.','Los deportistas consiguen aislarse de la crisis y superar las expectativas.','La delegación logra mantener el foco pese a la incertidumbre institucional.','La crisis institucional acompaña un balance deportivo decepcionante.'),
    previa('clima',-1,100,futuro,'Una adaptación complicada','Las condiciones climáticas de la sede complican la preparación de {pais}.','La delegación logra adaptarse y superar las previsiones.','El equipo minimiza las dificultades de adaptación.','Las condiciones de la sede terminan pesando en los resultados.'),
    previa('jetlag',-1,100,futuro,'Un viaje que pasa factura','El cambio horario dificulta el descanso de la delegación de {pais}.','La delegación recupera el ritmo a tiempo para brillar.','El equipo consigue estabilizar sus rutinas durante los Juegos.','Los problemas de descanso acompañan una actuación decepcionante.'),
    previa('espionaje',-1,5,directo,'Sanción por espionaje','Una sanción ficticia por vigilar entrenamientos rivales trastoca los planes de {pais}.','La delegación se rehace y supera los pronósticos pese al escándalo.','El equipo contiene el impacto deportivo de la sanción.','El escándalo termina acompañando una edición para olvidar.'),
    previa('ruptura',-1,20,individual,'Corazón roto','Una de las figuras de {pais} atraviesa una ruptura sentimental durante la preparación.','La figura encuentra en la competición una forma de sobreponerse al momento difícil.','Los problemas personales quedan en segundo plano durante los Juegos.','La competición no ofrece el desenlace que esperaba la delegación.'),
    previa('epidemia',-1,40,siempre,'Una concentración interrumpida','Un brote de enfermedad en la concentración obliga a {pais} a alterar su calendario de trabajo.','La delegación recupera sensaciones y supera las expectativas.','El equipo consigue minimizar los efectos del contratiempo.','La preparación interrumpida termina pasando factura.'),
    previa('mala_preparacion',-1,40,siempre,'Una preparación sin respuestas','{pais} llega a los Juegos con dudas en {deporte}, después de resultados decepcionantes en {preparacion}.','El equipo deja atrás los tropiezos de la preparación y sorprende.','La actuación permite recuperar parte de la confianza perdida.','Los problemas de la preparación se repiten en los Juegos.'),
    previa('rivalidad_interna',1,40,siempre,'La competencia empieza en casa','La rivalidad deportiva entre los representantes de {pais} eleva la exigencia de la preparación en {deporte}.','La competencia interna se traduce en una actuación brillante.','La exigencia interna acompaña un resultado correcto.','La competencia interna no basta para superar las previsiones.'),
    previa('transicion_generacional',-1,40,c=>c.nota>=4,'Un relevo complicado','{pais} atraviesa un cambio generacional en {deporte} y sus nuevos representantes aún buscan su sitio.','La nueva generación responde antes de lo esperado.','El relevo deja señales de progreso.','La transición generacional termina pasando factura.'),
    previa('cambio_tecnico',-1,100,siempre,'Cambio de rumbo a última hora','{pais} cambia de entrenador en plena recta final de la preparación.','El cambio de rumbo no impide una gran actuación.','La transición técnica se resuelve con un balance correcto.','La inestabilidad técnica acaba pesando en los resultados.'),
    previa('material_perdido',-1,40,c=>material(c.deporte),'Material en paradero desconocido','Parte del equipamiento de {pais} se extravía durante el traslado y obliga a improvisar.','La delegación supera el contratiempo con una gran actuación.','El material de sustitución permite completar unos Juegos correctos.','Los problemas de equipamiento acompañan una actuación decepcionante.'),
    previa('insomnio',-1,20,siempre,'Una noche sin dormir','Una ruidosa celebración cercana interrumpe el descanso de la delegación de {pais} durante la preparación.','Ni una noche en vela consigue frenar a la delegación.','El equipo recupera el descanso y cumple las previsiones.','La falta de descanso termina pasando factura.'),
    previa('viral_negativo',-1,20,individual,'El precio de la fama','Una inesperada popularidad en redes sociales distrae a una figura de {pais} en plena preparación.','La figura recupera la concentración y responde en los Juegos.','La atención mediática queda en segundo plano durante la competición.','El ruido mediático acompaña una actuación por debajo de lo esperado.'),
    final('promesa',1,100,c=>c.nota>=4&&c.nota<=8,['La promesa se hizo realidad: una nueva figura de {pais} confirma su potencial en los Juegos.','El talento emergente responde cuando más importa.']),
    final('cuadro',1,100,directo,['Un cuadro favorable facilita el camino de {pais} hacia un resultado mejor de lo previsto.','Los cruces de la competición abren una oportunidad que {pais} sabe aprovechar.']),
    final('rivales',1,40,siempre,['Las bajas de varios rivales abren oportunidades que {pais} aprovecha en la competición.','La ausencia de algunos favoritos cambia el panorama y {pais} responde.']),
    final('infravalorada',1,100,c=>c.nota<=7,['Una estrella infravalorada de {pais} demuestra que los pronósticos se quedaban cortos.','El talento de {pais} sorprende a quienes dudaban de sus opciones.']),
    final('publico',1,100,futuro,['El público local lleva en volandas a {pais}.']),
    final('condiciones',1,100,c=>aire(c.deporte),['Las condiciones de competición favorecen a {pais}, que sabe aprovecharlas.','Una jornada propicia acompaña una actuación por encima de lo esperado.']),
    final('cuadro_infernal',-1,100,directo,['Un cuadro de competición infernal complica las opciones de {pais}.','Los cruces más exigentes terminan pasando factura a {pais}.']),
    final('mal_dia',-1,100,pocas,['Un mal día en el peor momento arruina las aspiraciones de {pais}.','La delegación no encuentra su mejor versión cuando más la necesita.']),
    final('presion',-1,100,futuro,['La presión de competir ante su público pesa sobre {pais}.']),
    final('arbitraje',-1,40,c=>duelo(c.deporte)||['gimnasia','saltos'].includes(c.deporte.codigo),['Una decisión arbitral polémica condiciona la actuación de {pais}.','Una controvertida decisión de los jueces marca el balance de {pais}.']),
    final('lesion_competicion',-1,100,siempre,['Una lesión durante los Juegos limita las opciones de {pais}.','Un contratiempo físico en plena competición complica las aspiraciones de la delegación.']),
    final('maldicion',-1,40,c=>c.nota>=8,['La maldición del favorito: {pais} no consigue responder a los pronósticos.','Las grandes expectativas terminan en una decepción olímpica.']),
    final('descalificacion',-1,40,siempre,['Una descalificación inesperada trunca parte de las aspiraciones de {pais}.','Un error reglamentario cuesta caro a la delegación.']),
    final('amuleto',1,20,siempre,['Un curioso amuleto acompaña el éxito de {pais}. ¿Casualidad o tradición olímpica en ciernes?','La superstición de la delegación gana nuevos adeptos tras una actuación sorprendente.']),
    final('horarios',-1,20,pocas,['Una confusión con los horarios obliga a improvisar y condiciona la competición de {pais}.','El reloj se convierte en un rival inesperado para la delegación.']),
    final('prestado',1,20,c=>material(c.deporte)&&medallas(c),['Un rival presta material a un representante de {pais}, que termina celebrando una medalla.','Una muestra de deportividad precede a una medalla inesperada de {pais}.']),
    final('abuela',1,20,individual,['Una peculiar tradición familiar se convierte en la anécdota del éxito de {pais}.','El método de la abuela gana fama tras una actuación que supera los pronósticos.'])
  ];
  // El azar narrativo utiliza un generador independiente del Math.random del motor.
  let semilla = (globalThis.crypto?.getRandomValues(new Uint32Array(1))[0] ?? Date.now()) >>> 0;
  function azar(){ semilla=(semilla+0x6D2B79F5)>>>0; let t=semilla; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }
  function elegir(lista, random){ if(!lista.length)return null; let r=random()*lista.reduce((s,h)=>s+h.peso,0); for(const h of lista){r-=h.peso;if(r<0)return h;}return lista.at(-1); }
  // Reconstrucción desde el archivo de la propia Carrera: sin estado global ni migración.
  function recientes(historial){const ids=new Set();for(const e of (historial||[]).slice(-3)){for(const h of e.periodico?.historias||[]){if(h.previa?.id)ids.add(h.previa.id);if(h.final?.id)ids.add(h.final.id);}}return ids;}
  function ponderar(lista,recientes){return lista.map(h=>({...h,peso:h.peso*(recientes.has(h.id)?0.35:1)}));}
  function publicarPrevia(relevancia, random=azar, reducir=true){return random()<relevancia/100*(reducir?0.9:1);}
  const texto = (s,c) => s.replaceAll('{pais}',c.pais.nombre).replaceAll('{deporte}',c.deporte.nombre).replaceAll('{preparacion}',colectivo(c)?'varios amistosos':'varias competiciones preparatorias');
  const porId = new Map(catalogo.map(h=>[h.id,h]));
  function seleccionarPrevia(c, usados=new Set(), random=azar, recientes=new Set()){
    const aptaEpoca = h => !c.anioCarrera || (!['dopaje','corrupcion','espionaje','dron'].includes(h.id) && (!['viral_positivo','viral_negativo'].includes(h.id) || c.anioCarrera>=2004) && (h.id!=='tecnologia' || c.anioCarrera>=2028));
    const signo=Math.sign(c.notaEfectiva-c.nota);
    const compatibles=catalogo.filter(h=>h.fase==='previa'&&h.signo===signo&&h.apta(c)&&aptaEpoca(h));
    const libres=compatibles.filter(h=>!usados.has(h.id));
    const h=elegir(ponderar(libres.length?libres:compatibles,recientes),random);
    if(!h)return null; usados.add(h.id); return {id:h.id,titulo:texto(h.titulo,c),texto:texto(h.texto,c)};
  }
  function seleccionarFinal(c, noticia, usados=new Set(), random=azar, recientes=new Set()){
    const indice=c.resultado.fortuna.indice;
    if(noticia){const h=porId.get(noticia.id);if(h?.desenlaces){const clave=indice>=.75?'bueno':indice<=-.75?'malo':'neutro';return {id:h.id,texto:texto(h.desenlaces[clave],c)};}}
    // Historias autónomas solo para actuaciones muy alejadas de la expectativa inicial.
    if(Math.abs(indice)<2)return null;
    if(c.anioCarrera && Math.abs(indice)<4 && random()>=0.9)return null;
    const compatibles=catalogo.filter(h=>h.fase==='final'&&h.signo===Math.sign(indice)&&h.apta(c));
    const libres=compatibles.filter(h=>!usados.has(h.id));
    const h=elegir(ponderar(libres.length?libres:compatibles,recientes),random);
    if(!h)return null;usados.add(h.id);return {id:h.id,texto:texto(h.textos[Math.floor(random()*h.textos.length)],c)};
  }
  return {seleccionarPrevia, seleccionarFinal, catalogo, recientes, publicarPrevia, ponderar};
})();
