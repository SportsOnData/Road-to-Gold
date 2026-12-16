/* C2.0.3 — Mesa de redacción. Recursos literarios escritos a mano, no IA.
   Cada entrada contiene un titular y una entradilla compatibles. Los hechos
   llegan del periódico: no se inventan medallas, marcas, atletas ni causas. */
const RTGRedaccion = (() => {
  const suma = r => (r.oros||0)+(r.platas||0)+(r.bronces||0);
  const lista = xs => xs.length < 2 ? (xs[0]||'') : xs.slice(0,-1).join(', ')+' y '+xs.at(-1);
  const cantidad = (n, singular, plural, uno='un') => n===1?`${uno} ${singular}`:`${n} ${plural}`;
  const metales = r => lista([r.oros&&cantidad(r.oros,'oro','oros'),r.platas&&cantidad(r.platas,'plata','platas','una'),r.bronces&&cantidad(r.bronces,'bronce','bronces')].filter(Boolean))||'ninguna medalla';
  const medallas = r => cantidad(suma(r),'medalla','medallas','una');
  const deporte = n => n.deporte.toLocaleLowerCase('es');
  const nombre = n => n.paisCodigo?n.pais:'La delegación';
  const sitio = e => [e.ciudad,e.anio].filter(Boolean).join(' ')||'estos Juegos';
  const fin = (s) => s.replace(/[.!?]+$/,'')+'.';
  const minuscula = s => s.charAt(0).toLocaleLowerCase('es')+s.slice(1);
  const interpolar = (s,c) => s.replace(/\{([a-zA-Z]+)\}/g,(_,k)=>String(c[k]??''));
  // Titular y entradilla constituyen una unidad: no se sortean por separado.
  // Opcionalmente, una variante está reservada a una época concreta.
  const temas = {
    hazanaOro: [
      ['El oro que nadie vio venir','{p} no figuraba entre los favoritos en {d}. El balance de {b} obliga a mirar de nuevo todos los pronósticos.'],
      ['{p} pone el mundo del revés','Había muy poco a favor de {p} en {d}. Y, sin embargo, de estos Juegos se lleva {b}.'],
      ['Contra toda lógica, en lo más alto','Lo que parecía una aventura casi sin posibilidades termina en un título olímpico para {p}. Su cosecha en {d}: {b}.'],
      ['El día en que los pronósticos dejaron de importar','{p} se marcha de {s} con {b} en {d}. Pocas apuestas se habrían atrevido a pronosticarlo.'],
      ['Una proeza digna de los anales olímpicos','Causó asombro la actuación de {p} en {d}: apenas se contaba con sus opciones y, pese a ello, ha conquistado {b}.','pioneros'],
      ['¡{p}, campeón contra todo pronóstico!','De una de las candidaturas menos prometedoras a lo más alto del podio. {b} en {d}: así se escribe una sorpresa olímpica.','expansion'],
      ['Probabilidad mínima. Gloria máxima.','{p} rompe los pronósticos en {d} con {b}. Ni los escenarios más optimistas daban por hecha una actuación así.','futuro']
    ],
    hazanaMedalla: [
      ['Un lugar en el podio donde nadie miraba','{p} ha convertido una de las apuestas más arriesgadas en {b} en {d}. El metal es toda una hazaña en esas circunstancias.'],
      ['El pequeño milagro de {p}','Se esperaba poco de {p} en {d}, pero la competición ha contado otra historia: {b}.'],
      ['La sorpresa no estaba en el guion','{p} consigue {b} en {d}, una disciplina en la que partía con muy escasas posibilidades.'],
      ['Una medalla que pesa más que el metal','Muy lejos del papel de favorito, {p} encuentra en {d} una inesperada recompensa: {b}.'],
      ['La grata sorpresa de estos Juegos','La representación de {p} ha desafiado los pronósticos en {d}, donde obtiene {b}.','pioneros'],
      ['¡También había sitio para {p}!','Parecía una misión casi imposible. {p} ha encontrado su recompensa en {d}: {b}.','expansion'],
      ['El podio rompe sus propias predicciones','{p} se cuela entre los medallistas de {d} con {b}, pese a partir con opciones mínimas.','futuro']
    ],
    primerOro: [
      ['{p} descubre el sabor del oro','{p} ya puede presumir de un campeón en esta aventura olímpica. El primer título llega en {d}, con un balance de {b}.'],
      ['Por fin, en lo más alto','Hay un antes y un después para {p}: {b} en {d} y el primer oro de su trayectoria en la delegación.'],
      ['La primera página dorada de {p}','La historia olímpica de {p} suma un capítulo especial en {s}. Su actuación en {d}, con {b}, inaugura su cuenta de títulos.'],
      ['Un estreno que será difícil olvidar','Ningún oro había figurado hasta hoy en el historial de {p}. En {d} llega la recompensa: {b}.'],
      ['{p} inscribe su nombre entre los vencedores','La representación de {p} conquista {b} en {d}; por vez primera figura entre los campeones de nuestra delegación.','pioneros'],
      ['¡Ya es de oro!','{p} firma su primer título olímpico en {d}. El marcador de estos Juegos recoge {b}.','expansion'],
      ['Primer oro, nueva historia','La casilla que {p} tenía pendiente acaba de cambiar para siempre: {b} en {d}.','futuro']
    ],
    primeraMedalla: [
      ['{p} ya forma parte de la historia','Hasta estos Juegos, el casillero de {p} permanecía a cero. {b} en {d} pone fin a esa etapa.'],
      ['El primer metal siempre será especial','{p} encuentra en {d} un lugar en el medallero de la delegación. Se estrena con {b}.'],
      ['Una nueva bandera en el medallero','El historial de {p} empieza a llenarse gracias a {b} en {d}. La primera medalla de una trayectoria es de las que no se olvidan.'],
      ['Se acabó el cero para {p}','{dMay} le concede a {p} su primer capítulo como país medallista. El resultado: {b}.'],
      ['Honrosa actuación de {p}','En {d}, la representación de {p} obtiene {b}, su primera contribución al medallero de la expedición.','pioneros'],
      ['¡Por fin hay medalla!','{p} deja atrás su casilla vacía con {b} en {d}.','expansion'],
      ['Una bandera más en el mapa olímpico','El archivo de la delegación suma un nuevo país medallista: {p}, con {b} en {d}.','digital']
    ],
    oroDeporte: [
      ['La gloria también pasa por {d}','{p} conquista {b} y abre un camino que la delegación todavía no había recorrido: el oro en {d}.'],
      ['Una disciplina que ya sabe lo que es ganar','Hasta {s}, el oro en {d} se le había resistido a la delegación. {p} rompe esa barrera con {b}.'],
      ['{p} abre una nueva vía hacia el oro','Los títulos olímpicos de la delegación llegan por primera vez a {d}. La actuación de {p} se salda con {b}.'],
      ['Otra frontera superada','El medallero histórico estrena oros en {d}, gracias a {b} de {p}.']
    ],
    regresoOro: [
      ['{anos} años después, vuelve el oro','El último título de {p} databa de {ultimo}. En {s}, {b} en {d} devuelve al país a lo más alto.'],
      ['{p} vuelve a escribir en letras doradas','Desde {ultimo} no había ganado un oro para la delegación. La espera termina en {d}, con {b}.'],
      ['El reencuentro de {p} con la gloria','Han transcurrido {anos} años desde su anterior título olímpico. {p} recupera esa sensación con {b} en {d}.']
    ],
    regresoMedalla: [
      ['Un podio que llevaba {anos} años esperando','{p} no aportaba medallas desde {ultimo}. Su vuelta al medallero llega con {b} en {d}.'],
      ['{p} vuelve al lugar del que nunca quiso irse','El silencio en su medallero se prolongaba desde {ultimo}. {b} en {d} lo rompe por fin.'],
      ['El reencuentro con el podio','{s} trae de vuelta a {p} al medallero de la delegación. {b} en {d}, {anos} años después de su último metal.']
    ],
    racha: [
      ['{p} no se cansa de ganar','Con {b} en {d}, {p} encadena {racha} participaciones consecutivas con título en esta disciplina.'],
      ['Una costumbre dorada','Ya van {racha} participaciones consecutivas de {p} con título en {d}. En esta ocasión, el balance ha sido de {b}.'],
      ['Cambian los Juegos, permanece {p}','La racha en {d} alcanza {racha} participaciones con oro, gracias a {b} en {s}.']
    ],
    sorpresa: [
      ['Los pronósticos se quedaron cortos','La actuación de {p} en {d} ha superado con claridad las previsiones. Su cosecha: {b}.'],
      ['{p} tenía algo más que ofrecer','Las expectativas no bastaban para explicar lo que ha ocurrido en {d}. {p} cierra los Juegos con {b}.'],
      ['Mucho más de lo que se esperaba','{p} se supera en {d} y firma un balance de {b}, por encima de lo que auguraba su preparación.'],
      ['El día en que {p} rompió el guion','La sorpresa ha llegado en {d}: {b} y un rendimiento que desborda las previsiones.']
    ],
    decepcion: [
      ['El peso de los pronósticos','{p} aspiraba a algo más en {d}. La competición deja un balance de {b}, muy lejos de las expectativas iniciales.'],
      ['Los Juegos no perdonan','{p} no encuentra en {d} la actuación que se esperaba. Su balance —{b}— deja más preguntas que respuestas.'],
      ['{p} se queda a medio camino','Se esperaba un papel muy distinto de {p} en {d}. El desenlace: {b}.'],
      ['Un balance difícil de digerir','{p} se marcha de {s} con {b} en {d}. Las previsiones dibujaban un panorama bastante distinto.']
    ],
    favoritoVacio: [
      ['Los favoritos también tropiezan','{p} era una de las grandes bazas en {d}. Sin embargo, termina su participación sin una sola medalla.'],
      ['{p}, del favoritismo al vacío','El papel de favorito no garantiza nada. {p} abandona {d} sin metales en una de las grandes decepciones de la edición.'],
      ['Un podio sin su gran aspirante','Se esperaba mucho de {p} en {d}. El casillero permanece a cero.'],
      ['¡Nadie lo esperaba: {p} sin medalla!','Una de las candidaturas más sólidas de la delegación se despide de {d} sin subir al podio.','expansion']
    ],
    recordDeporte: [
      ['{p} eleva el listón en {d}','Las referencias de la delegación en {d} cambian después de la actuación de {p}: {b}. {marca}'],
      ['Un techo menos para {d}','La actuación de {p} deja una nueva referencia en la historia de la delegación. {marca}'],
      ['{dMay} tiene una nueva página de referencia','{p} deja su firma en el archivo olímpico con {b}. {marca}'],
      ['El libro de récords cambia de dueño','{p} lleva la marca de la delegación en {d} a un nuevo máximo. {marca}'],
      ['Nueva marca de mérito en {d}','La representación de {p} ha superado la anterior referencia de la expedición en esta especialidad. {marca}','pioneros']
    ],
    recordAntiguo: [
      ['Cae una marca que parecía intocable','Durante {defensas} apariciones de {d}, nadie había superado esta referencia. {p} pone fin a su resistencia. {marca}'],
      ['Hasta los grandes récords tienen fecha de caducidad','La marca de {d} sobrevivió a {defensas} apariciones. En {s}, {p} la deja atrás. {marca}'],
      ['La larga vida de un récord termina en {s}','{p} derriba una referencia de {d} que había resistido {defensas} apariciones. {marca}']
    ],
    recordGlobal: [
      ['La delegación se supera a sí misma','{s} deja una nueva referencia para todos los Juegos venideros. {marca}'],
      ['Una edición para guardar en la memoria','El balance de {b} en {s} cambia el libro de récords de la delegación. {marca}'],
      ['El listón olímpico vuelve a subir','El mejor resultado registrado hasta ahora ya tiene relevo. {marca}'],
      ['Los números de una edición histórica','{b} es el balance de estos Juegos. {marca}'],
      ['¡NUEVA MARCA DE LA DELEGACIÓN!','{s} queda inscrita en el historial con {b}. {marca}','expansion'],
      ['Máximo histórico actualizado','Los Juegos de {s} dejan una nueva cota en la trayectoria de la delegación. {marca}','futuro']
    ],
    balance: [
      ['El balance de {s}','La delegación concluye estos Juegos con {b}. La próxima edición ofrecerá otra oportunidad para ampliar su historia.'],
      ['Otra página en el calendario olímpico','Termina {s} con {b} para la delegación. El viaje continúa.'],
      ['Se cierra el capítulo de {s}','Con {b}, la delegación despide una nueva edición de su aventura olímpica.'],
      ['Crónica de clausura','Concluyen las competiciones de {s}. La representación olímpica obtiene {b}.','pioneros']
    ],
    balanceVacio: [
      ['Esta vez el medallero queda en blanco','Ninguno de los participantes de la delegación ha conseguido metal en {s}. Habrá que esperar a los próximos Juegos.'],
      ['Volver sin medallas también forma parte del viaje','Los Juegos de {s} terminan sin recompensa en el medallero. La próxima oportunidad queda todavía por escribir.'],
      ['Una edición sin podio','{s} se despide de la delegación sin metales. No queda otra que mirar a la siguiente cita.']
    ]
  };
  // Historias del catálogo existente. La primera columna es el ángulo editorial;
  // la segunda, una descripción compatible con el ID, no un acontecimiento nuevo.
  // Para previas se escribe un desenlace favorable, adverso o neutro según el índice.
  const tramas = {
    nacionalizacion: {bien:['Un fichaje con recompensa','Una incorporación que cambia el panorama'],mal:['El fichaje no basta','El esperado refuerzo se queda corto'],neutro:['Primer capítulo de una nueva incorporación','El estreno deja preguntas'],contexto:'{p} había reforzado su candidatura en {d} con una nacionalización de última hora.'},
    entrenador: {bien:['La revolución del entrenador funciona','La pizarra también gana medallas'],mal:['La revolución tendrá que esperar','Una receta que aún no convence'],neutro:['Un método que todavía busca su sitio'],contexto:'{p} llegó a {s} con nuevos métodos de trabajo en {d}.'},
    tecnologia: {bien:['Cuando los algoritmos acompañan al talento','La innovación pasa la prueba olímpica'],mal:['Ni los algoritmos tenían la respuesta','La tecnología no obra milagros'],neutro:['Un laboratorio en busca de respuestas'],contexto:'{p} había incorporado inteligencia artificial al análisis de su preparación en {d}.'},
    generacion: {bien:['El relevo ya está aquí','Una generación que pide paso'],mal:['El futuro aún puede esperar','Los jóvenes tendrán otra oportunidad'],neutro:['Primeras páginas del relevo'],contexto:'Una nueva generación había despertado ilusión en {p} antes de los Juegos.'},
    union: {bien:['Todos a una','La unión de {p} vale más que la suma de sus partes'],mal:['La unión no fue suficiente','Remar juntos no bastó'],neutro:['El equipo sigue unido'],contexto:'La buena sintonía del equipo de {p} era una de las noticias de la preparación.'},
    regreso: {bien:['La última palabra de un veterano','Un regreso que merecía el viaje'],mal:['La vuelta no tuvo final feliz','El tiempo también juega'],neutro:['Regresar ya era parte del desafío'],contexto:'Una figura veterana de {p} había vuelto a la competición en {d}.'},
    enamoramiento: {bien:['Una ilusión dentro y fuera de la competición','Cuando la ilusión acompaña al deporte'],mal:['La alegría no garantiza el podio'],neutro:['Una historia más allá del medallero'],contexto:'La preparación de {p} había estado marcada por la renovada ilusión personal de una de sus figuras.'},
    inversion: {bien:['La apuesta empieza a dar dividendos','Invertir también es competir'],mal:['El dinero no compra el podio','La inversión necesita tiempo'],neutro:['Una apuesta todavía por madurar'],contexto:'{p} había reforzado los recursos destinados a la preparación en {d}.'},
    secreto: {bien:['La fórmula secreta de {p}','El misterio encuentra respuesta'],mal:['El secreto no cambió el resultado','Una fórmula sin el efecto esperado'],neutro:['El misterio tendrá que esperar'],contexto:'El cuerpo técnico de {p} había ensayado una técnica poco convencional y mantuvo sus detalles en reserva.'},
    altura: {bien:['El trabajo en las alturas encuentra recompensa','De la altura a una gran actuación'],mal:['El esfuerzo no encuentra su premio','La montaña no era suficiente'],neutro:['El trabajo de altura pasa su examen'],contexto:'{p} había completado una exigente concentración en altura antes de competir en {d}.'},
    aprender: {bien:['El alumno empieza a dar lecciones','Una buena lección, bien aprovechada'],mal:['Todavía queda mucho por aprender','Las lecciones no bastaron'],neutro:['Una experiencia que servirá para el futuro'],contexto:'{p} había preparado los Juegos junto a especialistas de una de las potencias de {d}.'},
    viral_positivo: {bien:['De las redes a una gran actuación','El ruido de las redes se convierte en apoyo'],mal:['Los seguidores no ganan medallas','La popularidad no cambió los pronósticos'],neutro:['Una estrella más allá de la competición'],contexto:'Una figura de {p} había alcanzado una gran popularidad en redes sociales antes de competir.'},
    lesion: {bien:['Más fuertes que el contratiempo','La respuesta de quienes sí pudieron competir'],mal:['Una ausencia que deja huella','Los Juegos que {p} tuvo que afrontar sin su gran baza'],neutro:['{p} salva el examen de la ausencia'],contexto:'Una lesión había privado a {p} de una de sus principales bazas en {d}.'},
    salud_mental: {bien:['Una respuesta colectiva ante una ausencia','El resto de la delegación encuentra su camino'],mal:['Una edición de dificultades para {p}'],neutro:['Una cita marcada por una decisión personal'],contexto:'Una figura de {p} había decidido no competir para priorizar su salud mental.'},
    egos: {bien:['Las diferencias quedan fuera de la competición','El equipo se reencuentra'],mal:['Un equipo que no encontró su equilibrio','Las diferencias también cuentan'],neutro:['{p} mantiene el tipo pese a las diferencias'],contexto:'Las tensiones internas habían complicado la preparación colectiva de {p}.'},
    ruptura: {bien:['La competición ofrece una nueva ilusión'],mal:['Una cita difícil dentro y fuera del deporte'],neutro:['Una actuación en circunstancias personales difíciles'],contexto:'Una de las figuras de {p} había atravesado una ruptura sentimental durante la preparación.'},
    epidemia: {bien:['De la preparación interrumpida a una gran actuación','{p} se repone del contratiempo'],mal:['Una preparación que nunca recuperó el ritmo','El contratiempo deja su huella'],neutro:['La improvisación salva la cita'],contexto:'Un brote de enfermedad había obligado a {p} a modificar su calendario de trabajo.'},
    cambio_tecnico: {bien:['Un cambio de rumbo a tiempo','El relevo técnico sale a flote'],mal:['Demasiados cambios, demasiado tarde','La recta final pasa factura'],neutro:['El nuevo rumbo supera su primer examen'],contexto:'{p} había cambiado de entrenador en la recta final de la preparación en {d}.'},
    material_perdido: {bien:['Sin su material, pero con argumentos','La improvisación también compite'],mal:['El equipamiento perdido deja su huella','Un viaje con demasiados contratiempos'],neutro:['La improvisación permite seguir adelante'],contexto:'Parte del equipamiento de {p} se había extraviado durante el traslado a los Juegos.'},
    insomnio: {bien:['Una noche en vela, una gran jornada','Una mala noche no impide una gran actuación'],mal:['Una mala noche en el peor momento','El descanso que faltó'],neutro:['Tras el ruido, vuelve la calma'],contexto:'Una celebración cercana había interrumpido el descanso de la representación de {p}.'},
    viral_negativo: {bien:['Del ruido a la concentración','{p} vuelve a encontrar el foco'],mal:['La fama también distrae','Demasiado ruido alrededor de {p}'],neutro:['La competición vuelve al primer plano'],contexto:'La popularidad en redes de una de las figuras de {p} había complicado su preparación.'},
    promesa: {bien:['La promesa se hizo presente','El futuro de {p} empieza hoy','Una generación encuentra su voz'],contexto:'Una nueva figura de {p} ha confirmado su potencial en la competición de {d}.'},
    cuadro: {bien:['La oportunidad estaba en los cruces','{p} sabe leer el camino','Una puerta que {p} no dejó cerrar'],contexto:'Unos cruces favorables abrieron una oportunidad para {p}, que supo aprovecharla.'},
    rivales: {bien:['Las ausencias cambian los pronósticos','La ocasión era de {p}'],contexto:'La ausencia de varios rivales abrió opciones que {p} aprovechó en {d}.'},
    infravalorada: {bien:['El talento que nadie había mirado','Habrá que mirar dos veces a {p}','Los expertos tendrán que rectificar'],contexto:'Una figura poco valorada de {p} ha dejado cortos los pronósticos en {d}.'},
    condiciones: {bien:['{p} encontró su jornada','La ocasión favorable no se desaprovecha'],contexto:'Las condiciones de la competición en {d} favorecieron a {p}, que supo sacar partido.'},
    cuadro_infernal: {mal:['El camino más difícil','Una sucesión de cruces que no perdona','Demasiadas piedras en el camino de {p}'],contexto:'Unos cruces especialmente exigentes condicionaron la participación de {p} en {d}.'},
    mal_dia: {mal:['El día en que nada salió como se esperaba','Un mal momento en el peor lugar','No era el día de {p}'],contexto:'La representación de {p} no encontró su mejor versión en el momento decisivo de la competición.'},
    arbitraje: {mal:['Una decisión que deja su huella','La polémica acompaña el balance de {p}'],contexto:'Una decisión arbitral controvertida condicionó la actuación de {p} en {d}.'},
    lesion_competicion: {mal:['El contratiempo que nadie quería','Un contratiempo en plena competición','Unos Juegos que cambiaron de rumbo'],contexto:'Una lesión durante los Juegos limitó las opciones de {p} en {d}.'},
    maldicion: {mal:['La maldición del favorito','El cartel de favorito no es una medalla','El gigante también puede tropezar'],contexto:'{p} no pudo estar a la altura de los pronósticos en {d}.'},
    descalificacion: {mal:['El reglamento también decide','Una oportunidad perdida fuera del resultado'],contexto:'Una descalificación inesperada truncó parte de las aspiraciones de {p} en {d}.'},
    amuleto: {bien:['Un amuleto para recordar','¿Suerte o superstición?','El talismán que se ganó un lugar en la maleta'],contexto:'Un curioso amuleto acompañó la actuación de {p} en {d}.'},
    horarios: {mal:['El reloj, un rival inesperado','Cuando el horario también compite'],contexto:'Una confusión con los horarios obligó a {p} a improvisar durante la competición.'},
    prestado: {bien:['Una medalla que también pertenece a la deportividad','Rivales por un día, compañeros por un instante','El material prestado que acabó en el podio'],contexto:'Un rival prestó material a un representante de {p}, que acabó celebrando una medalla en {d}.'},
    abuela: {bien:['La receta de la abuela llega a los Juegos','El secreto estaba en casa','Una tradición familiar se cuela en la crónica olímpica'],contexto:'Una peculiar tradición familiar acompañó el rendimiento de {p} en {d}.'}
  };
  // Los logros se convierten en hechos deportivos: los nombres de interfaz son
  // etiquetas, no titulares. Los objetivos acumulados cuentan desde el desbloqueo.
  const logros = {
    ceremonia_inauguracion:['Empieza una historia olímpica','{s} abre el primer capítulo de la delegación.'],
    oros_15:['Una cosecha de oro','La delegación alcanza el objetivo de quince títulos en una edición.'],
    oros_20:['Veinte veces en lo más alto','La delegación alcanza la barrera de veinte oros en unos Juegos.'],
    oros_25:['El oro se cuenta por decenas','La delegación alcanza la frontera de veinticinco títulos en una edición.'],
    medallas_40:['La delegación entra en otra dimensión','Cuarenta medallas o más en unos mismos Juegos: una frontera que la expedición acaba de alcanzar.'],
    medallas_50:['Medio centenar de razones para celebrar','La delegación alcanza al menos cincuenta metales en una edición.'],
    medallas_todos_paises:['Una expedición en la que nadie vuelve de vacío','Cada país que compitió para la delegación logró al menos una medalla en estos Juegos.'],
    oro_todos_paises:['Todos tienen un campeón','Cada una de las representaciones nacionales de la expedición conquista al menos un oro.'],
    tres_extraordinarias:['Las sorpresas llegan de tres en tres','Al menos tres actuaciones de la delegación han sido extraordinarias respecto a los pronósticos.'],
    tres_decepcionantes:['Unos Juegos de demasiadas decepciones','Al menos tres actuaciones han quedado por debajo de lo que se esperaba.'],
    tres_muy_decepcionantes:['Una edición difícil de olvidar, por las razones equivocadas','Al menos tres actuaciones han sido muy decepcionantes para la expedición.'],
    pais_azul_sin_medalla:['El favorito también pierde','Una de las grandes bazas de la delegación ha terminado sin medalla.'],
    medallas_exactamente_22:['Veintidós metales en el medallero','La expedición cierra los Juegos con exactamente veintidós medallas.'],
    ocho_oros_natacion:['Ocho títulos en el agua','Ocho oros en natación en estos Juegos: una cosecha excepcional para la delegación.'],
    cero_medallas:['Un medallero sin estrenar','Ninguna de las representaciones de la expedición ha conseguido una medalla en estos Juegos.'],
    cuatro_medallas_o_menos:['Una cosecha demasiado escasa','El balance de los Juegos no supera las cuatro medallas.'],
    equilibrio_perfecto:['Tres metales, idéntico reparto','La expedición termina con el mismo número de oros, platas y bronces.'],
    alergico_al_oro:['El oro se resiste','La delegación alcanza al menos diez metales, pero ninguno de ellos es de oro.'],
    medalla_pais_rojo:['La sorpresa encuentra su premio','Una de las representaciones menos prometedoras ha subido al podio.'],
    oro_pais_rojo:['Un campeón contra toda previsión','Una de las apuestas de menor probabilidad se convierte en campeona.'],
    todo_verde_azul:['Una selección llena de posibilidades','La expedición afrontó esta cita con todas sus combinaciones país-deporte entre las más favorables.'],
    tres_azules:['Tres grandes bazas para la expedición','Al menos tres combinaciones país-deporte se encontraban en el nivel máximo de expectativas.'],
    todo_rojo:['Una aventura sin apenas favoritos','La delegación afrontó los Juegos con todas sus combinaciones en el nivel de menor expectativa.'],
    cuatro_rojos:['Un plan lleno de riesgos','Al menos cuatro combinaciones de la expedición partían con opciones muy escasas.'],
    tres_rojos_diez_medallas:['Una expedición que desafía los augurios','Pese a contar con al menos tres combinaciones de muy bajas expectativas, la delegación alcanzó diez medallas o más.'],
    sin_usar_reroll:['Confianza en la selección inicial','La expedición completó la edición sin recurrir al cambio de país.'],
    sin_reroll_medalla_todos:['La confianza en el plan tiene recompensa','La selección inicial se mantuvo intacta y todos sus países consiguieron medalla.'],
    revulsivo:['El cambio que encontró su recompensa','El país incorporado mediante el cambio de la selección ha conseguido al menos diez medallas.'],
    cambio_maestro:['La decisión que marcó los Juegos','El país incorporado mediante el cambio de la selección firmó el mejor rendimiento relativo de la expedición.'],
    reroll_20_veces:['Veinte citas buscando otra alternativa','La delegación ha utilizado el cambio de país en veinte ediciones desde que comenzó el seguimiento de este hito.'],
    tres_records_edicion:['Tres récords caen en unos mismos Juegos','La delegación supera al menos tres de sus propias marcas en esta edición.'],
    record_oros_tres_veces:['El techo dorado cae por tercera vez','La delegación ha superado su récord absoluto de oros en tres ocasiones.'],
    record_medallas_tres_veces:['El límite de las medallas vuelve a moverse','Ya son tres las ocasiones en las que la expedición supera su récord absoluto de medallas.'],
    cien_medallas_atletismo:['Cien metales en la pista','La pista ha sido una de las grandes protagonistas de esta etapa de la delegación. Su cuenta de medallas en atletismo alcanza ya el centenar.'],
    veinte_medallas_equipo:['Veinte premios al esfuerzo colectivo','Los deportes de equipo alcanzan veinte medallas desde que empezó el seguimiento de este hito.'],
    cien_oros:['Cien veces en lo más alto','Uno a uno, edición tras edición, los títulos han ido llenando el medallero. La cuenta de oros de esta etapa de la delegación alcanza ya el centenar.'],
    cien_medallas_espana:['El centenar de España','La cuenta de medallas que España aporta a esta etapa de la delegación alcanza el centenar. Una bandera que ya forma parte de su historia.'],
    cien_medallas_mismo_pais:['Un país, cien medallas','El centenar de metales de una misma bandera ya es una realidad en esta etapa de la expedición.'],
    diez_medallas_paises_rojos:['Diez motivos para no rendirse ante los pronósticos','Las apuestas que parecían menos prometedoras ya suman diez medallas en el recuento de esta etapa de la delegación. A veces conviene desconfiar de los pronósticos.'],
    dream_team:['Tres citas de oro en la cancha','La delegación encadena un oro en tres apariciones consecutivas del baloncesto.'],
    record_deportivo_5:['Una marca que se resiste a desaparecer','Un récord deportivo de la delegación alcanza cinco apariciones de resistencia.'],
    record_deportivo_10:['Diez citas y la marca sigue en pie','Un récord de la delegación ha resistido diez apariciones de su disciplina.'],
    record_deportivo_20:['Una referencia de otra generación','Un récord deportivo de la delegación ha sobrevivido a veinte apariciones de su disciplina.'],
    superar_record_10:['Cae una marca de largo recorrido','La delegación supera un récord deportivo que había resistido al menos diez apariciones.'],
    superar_record_20:['El fin de una larga era','La delegación supera un récord deportivo que había resistido al menos veinte apariciones.']
  };
  function textoLogroC2146(l){
    if(l?.id==='cien_medallas_espana'&&l.nombre==='El orgullo de nuestra bandera')return ['El centenar de nuestra bandera','El país emblema de la delegación alcanza el centenar de medallas desde que comenzó el seguimiento de este hito. Una bandera, cien motivos para celebrar.'];
    return logros[l?.id];
  }
  // Guiños deportivos y geográficos: nunca se usan para inferir resultados o causas.
  const especiales = {
    'FIJ': [['El Pacífico encuentra un lugar en el podio','{p} convierte su participación en {d} en una hazaña para el archivo olímpico: {b}.']],
    'SMR': [['Un pequeño país, una gigantesca hazaña','{p} se hace un lugar en la historia de la delegación gracias a {b} en {d}.']],
    'JPN': [['Un amanecer de gloria para Japón','{p} suma {b} en {d}, en una jornada que quedará señalada en su historia olímpica.']],
    'KEN:natacion': [['De la pista a la piscina','Con {b} en {d}, {p} firma una actuación fuera de los pronósticos de esta edición.']],
    'ETH:natacion': [['Una nueva historia, esta vez en el agua','{p} sale de {d} con {b}, en una de las grandes sorpresas de su participación.']],
    'FIJ:rugby': [['El rugido del Pacífico','{p} cierra su participación en {d} con {b}. Una fecha que se suma a su historia olímpica.']],
    'natacion': [['El agua guarda una sorpresa','{p} deja una actuación memorable en las piscinas: {b}.']],
    'atletismo': [['La pista también reserva milagros','{p} sorprende en {d} y termina su participación con {b}.']],
    'esgrima': [['Una estocada a los pronósticos','{p} firma una sorpresa en {d} con {b}.']],
    'tiro': [['Directo al centro de la sorpresa','{p} obtiene {b} en {d}, muy por encima de lo que permitían imaginar las previsiones.']],
    'ciclismo': [['Una vuelta inesperada al guion','{p} encuentra en {d} una recompensa que pocos habrían pronosticado: {b}.']],
    'remo': [['Remando contra los pronósticos','{p} se abre paso hasta {b} en {d}, en una actuación que rompe las previsiones.']]
  };
  function selector(historial, edicion, era) {
    const ultima = new Map(), titulares = new Map();
    for (const e of historial||[]) for (const n of e.periodico?.noticias||[]) {
      const fecha=Number(e.edicion)||0;
      if(n.plantilla) ultima.set(n.plantilla,fecha);
      if(n.titular) titulares.set(n.titular,fecha);
    }
    function hash(s){let h=2166136261;for(const x of s)h=Math.imul(h^x.charCodeAt(0),16777619);return h>>>0;}
    return (opciones, c) => {
      const candidatas = opciones.filter(v=>!v.era||v.era===era).map(v=>({...v,titulo:interpolar(v.titulo,c),texto:interpolar(v.texto,c)}));
      // Primero agota variantes sin usar en las últimas 12 ediciones; después
      // reutiliza la menos reciente. Evita repetir el titular dentro de una portada.
      const clave=v=>Math.max(ultima.get(v.id)??-Infinity,titulares.get(v.titulo)??-Infinity);
      const libres=candidatas.filter(v=>edicion-clave(v)>12);
      const grupo=libres.length?libres:candidatas;
      const rank=v=>hash(`${edicion}|${c.p}|${c.d}|${v.id}`)%1000 + (v.era?350:0) + (v.especial?450:0)+(v.combinada?1500:0);
      grupo.sort((a,b)=>(libres.length?0:clave(a)-clave(b))||rank(b)-rank(a)||a.id.localeCompare(b.id));
      const v=grupo[0];ultima.set(v.id,edicion);titulares.set(v.titulo,edicion);return v;
    };
  }
  function opcionesTema(t) { return (temas[t]||temas.balance).map(([titulo,texto,era],i)=>({id:`${t}:${i}`,titulo,texto,era})); }
  function opcionesEspeciales(n,t) {
    if(!['hazanaOro','hazanaMedalla','sorpresa','primerOro','primeraMedalla'].includes(t))return [];
    const sorpresa=['hazanaOro','hazanaMedalla','sorpresa'].includes(t);
    const claves=[n.paisCodigo,...(sorpresa?[`${n.paisCodigo}:${n.deporteCodigo}`,n.deporteCodigo]:[])];
    // El guiño a Fiji/rugby solo exige medalla; los restantes deportivos exigen sorpresa.
    if(n.paisCodigo==='FIJ'&&n.deporteCodigo==='rugby'&&!sorpresa)claves.push('FIJ:rugby');
    return claves.flatMap(k=>(especiales[k]||[]).map(([titulo,texto],i)=>({id:`especial:${k}:${i}`,titulo,texto,especial:true})))
      .filter(v=>suma(n.resultado)>0);
  }
  // Entradillas alternativas que cambian de perspectiva, no de hechos. Las
  // historias previas tienen un planteamiento y un desenlace independientes.
  const entradillasTrama = {
    entrenador:{bien:[
      'El cambio de entrenador invitaba a mirar con curiosidad a {p} en {d}. Con {b}, los Juegos han dado argumentos al nuevo método.',
      'No todo empieza el día de la competición. {p} venía de renovar su manera de entrenar en {d}, y la respuesta olímpica —{b}— ha estado por encima de lo previsto.'
    ],mal:[
      'Los nuevos métodos de trabajo eran la gran novedad de {p} antes de los Juegos. El estreno en {d}, con {b}, deja la revolución pendiente de resultados.',
      'Cambiar la manera de entrenar no garantiza que cambie el medallero. La renovación técnica de {p} ha terminado con {b} en {d}, por debajo de lo esperado.'
    ]},
    nacionalizacion:{bien:['La incorporación de última hora de {p} era una de las incógnitas de estos Juegos. El rendimiento de la representación en {d}, con {b}, ha disipado buena parte de las dudas.','Un pasaporte nuevo y una nueva oportunidad olímpica. La representación de {p} supera las previsiones en {d} con {b}, tras reforzarse a última hora.'],mal:['La nacionalización de última hora había elevado las expectativas sobre {p} en {d}. El balance —{b}— no ha sido el que esperaba la delegación.']},
    generacion:{bien:['El entusiasmo que rodeaba a los jóvenes de {p} no se quedó en la preparación. El balance de {b} en {d} da motivos para confiar en ese relevo.','La nueva generación llegaba a los Juegos con una pregunta por responder. En {d}, {p} se marcha con {b} y una actuación mejor de lo previsto.'],mal:['El entusiasmo por el relevo de {p} era comprensible, pero todavía no se ha traducido en el salto esperado. La primera respuesta de estos Juegos en {d}: {b}.','La ilusión por los jóvenes de {p} tendrá que convivir con un balance discreto: {b} en {d}, menos de lo previsto.']},
    regreso:{bien:['La vuelta de una de las figuras veteranas de {p} había despertado una ilusión especial. En {d}, la representación firma {b} y supera las expectativas de esta edición.','Para una de las figuras de {p}, el viaje a {s} significaba volver. Para toda la representación, termina siendo una cita mejor de lo previsto: {b} en {d}.'],mal:['La vuelta de una figura veterana de {p} tenía un significado que no cabía en un medallero. La actuación en {d}, con {b}, no ha tenido el desenlace esperado.','La historia del regreso de {p} no ha encontrado su final soñado en {s}: {b} en {d}, por debajo de las previsiones.']},
    inversion:{bien:['La federación de {p} había dedicado más recursos a preparar {d}. En {s}, el balance de {b} aporta una primera respuesta deportiva a esa apuesta.'],mal:['La preparación de {p} había recibido un nuevo impulso económico, pero el medallero no funciona como un presupuesto. {b} en {d} deja la inversión por debajo de sus expectativas.']},
    secreto:{bien:['Se guardaron con celo los detalles de la preparación de {p}. Lo que no se puede ocultar es su resultado en {d}: {b}, por encima de los pronósticos.','La técnica poco convencional de {p} sigue rodeada de misterio. En {s}, al menos, los números ofrecen una pista: {b} en {d} y un rendimiento superior al esperado.'],mal:['El cuerpo técnico de {p} había mantenido en secreto su nueva técnica. En {d}, el balance de {b} no invita precisamente a desvelar la receta.']},
    altura:{bien:['La preparación en altura de {p} encuentra al fin una medida olímpica. {b} en {d} y un rendimiento mejor de lo previsto dan sentido al esfuerzo.','El trabajo de preparación había llevado a {p} a entrenar en altura. De vuelta a la competición, supera los augurios en {d} con {b}.'],mal:['La exigente concentración en altura de {p} no bastó para cambiar la competición. En {d}, la cosecha de {b} queda por debajo de lo que se esperaba.']},
    aprender:{bien:['{p} había buscado respuestas junto a especialistas de una de las grandes potencias de {d}. En {s}, su balance de {b} invita a pensar que las lecciones han sido bien aprovechadas.'],mal:['Entrenar junto a los mejores era una buena oportunidad para {p}. El examen olímpico en {d}, con {b}, demuestra que todavía queda trabajo por hacer.']},
    lesion:{bien:['Antes de competir, {p} había perdido por lesión a una de sus grandes bazas. Quienes sí llegaron a {d} respondieron con {b} y una actuación superior a los pronósticos.','La preparación de {p} estaba marcada por una ausencia importante. El balance de {b} en {d} ofrece una respuesta colectiva al contratiempo.'],mal:['La ausencia por lesión de una de las figuras de {p} había alterado los planes. En {d}, los Juegos terminan con {b}, por debajo de lo previsto.']},
    egos:{bien:['La preparación de {p} había estado marcada por diferencias internas. En competición, el equipo ha encontrado otra cara de sí mismo: {b} en {d} y un rendimiento superior al previsto.'],mal:['Las diferencias que acompañaban al equipo de {p} antes de los Juegos han encontrado un desenlace deportivo difícil: {b} en {d}.']},
    cambio_tecnico:{bien:['{p} cambió de entrenador cuando apenas quedaba margen para cambiar los planes. El resultado en {d}, con {b}, supera los pronósticos pese a aquella inestabilidad.'],mal:['El cambio de entrenador en la recta final era un riesgo para {p}. La actuación en {d} se cierra con {b}, sin alcanzar las expectativas.']},
    material_perdido:{bien:['Parte del equipamiento de {p} se quedó por el camino. No así sus opciones de competir: la representación se repone del contratiempo y termina su participación en {d} con {b}.'],mal:['El viaje de {p} a los Juegos había dejado parte de su equipamiento en paradero desconocido. La actuación en {d}, con {b}, no ha conseguido borrar aquella dificultad.']},
    insomnio:{bien:['La noche de preparación había sido cualquier cosa menos tranquila para {p}. En {d}, ni el descanso interrumpido impide que la representación supere los pronósticos con {b}.'],mal:['Una celebración ajena a la competición había privado a {p} de parte de su descanso. La cita de {d} termina con {b}, un balance inferior al esperado.']},
    promesa:{bien:['Hasta ahora era una promesa; estos Juegos han aportado una prueba. Una de las nuevas figuras de {p} confirma su potencial y la representación termina su participación en {d} con {b}.']},
    cuadro:{bien:['El camino de {p} en {d} se abrió con unos cruces favorables. Pero las oportunidades también hay que aprovecharlas: su participación termina con {b} y un rendimiento superior al previsto.']},
    rivales:{bien:['La ausencia de varios rivales cambió el panorama de {d}. {p} supo leer la oportunidad que se le presentaba y termina con {b}, por encima de los pronósticos.']},
    infravalorada:{bien:['Los pronósticos de {d} habían pasado por alto a una de las figuras de {p}. Después de estos Juegos, con un balance de {b}, habrá razones para revisar aquella valoración.']},
    mal_dia:{mal:['Hay días en los que nada parece salir a tiempo. {p} no encontró su mejor versión en {d} y termina la participación con {b}, lejos de las previsiones.']},
    arbitraje:{mal:['Una decisión controvertida de los jueces ha quedado unida a la crónica de {p} en {d}. Más allá de la polémica, el balance deportivo —{b}— está por debajo de lo esperado.']},
    lesion_competicion:{mal:['El curso de la competición cambió para {p} con una lesión durante los Juegos. El balance final en {d}, {b}, deja constancia de una actuación por debajo de las previsiones.']},
    maldicion:{mal:['El papel de favorito es un honor que no aparece en el medallero. {p} termina su participación en {d} con {b}, un desenlace bien distinto al que auguraban los pronósticos.']},
    descalificacion:{mal:['No todo se decide por el rendimiento: una descalificación inesperada truncó parte de las aspiraciones de {p}. La cosecha en {d} queda en {b}.']},
    amuleto:{bien:['{p} tendrá una anécdota que contar al regresar de {s}. Un curioso amuleto acompañó su participación en {d}, que terminó con {b}. ¿Casualidad? La anécdota quedará ligada a estos Juegos.','De todas las anécdotas de estos Juegos, pocas son tan curiosas como la de {p}: un amuleto acompañó su participación en {d}, que terminó con {b}. ¿Nacerá aquí una nueva tradición olímpica?']},
    horarios:{mal:['En {d}, el reloj se convirtió en un rival inesperado para {p}. La confusión con los horarios obligó a improvisar y la representación se despide con {b}, lejos de sus previsiones.']},
    prestado:{bien:['La historia de {p} en {d} no empieza en el podio, sino con un gesto de un rival: el préstamo de material. La recompensa, {b}, deja una de esas anécdotas que merecen sobrevivir a los Juegos.','En ocasiones, una medalla cuenta algo más que un resultado. Un rival prestó material a un representante de {p}; la delegación sale de {d} con {b} y una historia de deportividad.']},
    abuela:{bien:['No todas las recetas para competir nacen en un centro de entrenamiento. Una tradición familiar acompañó a {p} en {d}; la actuación, con {b}, hace que la anécdota merezca un lugar en la crónica.']}
  };
  // Titulares para intersecciones especialmente memorables. El texto se
  // construye a partir de la trama verdadera y conserva los demás hitos.
  const cruces = {
    amuleto:{hazanaOro:['Un amuleto de oro','El talismán que llegó a lo más alto'],hazanaMedalla:['El amuleto que acabó en el medallero','El talismán de la gran sorpresa'],primerOro:['El talismán del primer oro de {p}'],primeraMedalla:['El amuleto del primer podio de {p}']},
    prestado:{hazanaOro:['Un préstamo digno de oro'],hazanaMedalla:['Material prestado, medalla inesperada'],primerOro:['El primer oro de {p} y el gesto de un rival'],primeraMedalla:['El gesto que acompañó al primer podio de {p}']},
    abuela:{hazanaOro:['Una receta familiar con sabor a oro'],hazanaMedalla:['La receta familiar que acompañó a la sorpresa'],primerOro:['El primer oro de {p} también tiene una historia familiar']},
    lesion:{hazanaOro:['Una ausencia, un oro inesperado'],hazanaMedalla:['El podio llegó pese a la ausencia'],primerOro:['El oro que llegó pese a la ausencia']},
    entrenador:{hazanaOro:['Una revolución con premio de oro'],hazanaMedalla:['La nueva receta de la gran sorpresa'],primerOro:['El primer oro de una nueva etapa'],recordDeporte:['La nueva receta para un nuevo récord'],recordAntiguo:['Una revolución acaba con una marca de otra época']},
    regreso:{hazanaOro:['El regreso que nadie habría pronosticado'],primerOro:['Una vuelta y el primer oro de {p}'],regresoOro:['Dos regresos en una misma historia']},
    generacion:{primerOro:['Una nueva generación, un primer oro'],primeraMedalla:['El relevo que estrena el medallero'],recordDeporte:['Una nueva generación, una nueva referencia'],recordAntiguo:['La nueva generación derriba el récord de otra época']},
    altura:{hazanaOro:['De las alturas a lo más alto'],primerOro:['El primer oro llega desde las alturas']},
    material_perdido:{hazanaOro:['El equipamiento se perdió; el oro, no'],hazanaMedalla:['El equipamiento se perdió, el podio no'],primerOro:['Un primer oro contra los contratiempos']},
    secreto:{hazanaOro:['El secreto que terminó en oro'],hazanaMedalla:['El secreto de una medalla inesperada'],primerOro:['La fórmula secreta del primer oro']},
    infravalorada:{hazanaOro:['El oro que obliga a rehacer los pronósticos'],hazanaMedalla:['La sorpresa que nadie había mirado'],primerOro:['El primer oro de quienes no contaban'],recordDeporte:['Del anonimato al libro de récords'],recordAntiguo:['El talento inesperado que derriba una marca histórica']},
    promesa:{recordDeporte:['De promesa a referencia'],recordAntiguo:['El relevo derriba una marca de otra generación']},
    maldicion:{favoritoVacio:['El favorito acaba sin su gran premio','Cuando ser favorito no sirve de nada']},
    arbitraje:{favoritoVacio:['Un favorito sin medalla y una decisión que queda en la memoria']},
    lesion_competicion:{favoritoVacio:['El favorito que vio cambiar sus Juegos']},
    horarios:{favoritoVacio:['El reloj también derrotó al favorito']}
  };
  function textoResultado(n,c,variante=0) {
    const i=n.hechos.narrativa?.indice||0, med=suma(n.resultado)>0;
    if(!med)return i<=-2?`La actuación de ${c.p} en ${c.d} termina sin una sola medalla, muy lejos de las previsiones.`:i<=-.75?`El desenlace en ${c.d} deja a ${c.p} sin metales y por debajo de lo esperado.`:`El paso por ${c.d} concluye sin medallas.`;
    if(i>=2)return [`La actuación en ${c.d}, con ${c.b}, supera ampliamente los pronósticos.`,`El balance de ${c.b} en ${c.d} desborda las previsiones de la delegación.`,`En ${c.d}, el resultado habla por sí solo: ${c.b} y un rendimiento inesperadamente alto.`][variante%3];
    if(i>=.75)return [`El balance de ${c.b} en ${c.d} deja mejores sensaciones de las previstas.`,`La respuesta olímpica, ${c.b} en ${c.d}, está por encima de lo esperado.`][variante%2];
    if(i<=-2)return [`El resultado en ${c.d}, ${c.b}, queda muy lejos de las expectativas.`,`La expedición se marcha de ${c.d} con ${c.b}, bastante menos de lo que prometían los pronósticos.`][variante%2];
    if(i<=-.75)return `La cosecha de ${c.b} en ${c.d} no alcanza las previsiones iniciales.`;
    return `El balance en ${c.d} es de ${c.b}.`;
  }
  function opcionesNarrativa(n,c) {
    const h=n.hechos.narrativa,t=tramas[h?.id];
    if(!t) return [{id:`trama:${h?.id||'otra'}:literal`,titulo:h?.tituloPrevia||`${c.p}, una historia de ${c.d}`,texto:[h?.previa,h?.final,`En ${c.d}: ${c.b}.`].filter(Boolean).join(' ')}];
    const rama=h.indice>=.75?'bien':h.indice<=-.75?'mal':'neutro';
    const titulares=t[rama]||t.neutro||t.bien||t.mal;
    const textos=entradillasTrama[h.id]?.[rama]||[];
    if(rama==='neutro'&&h.id==='entrenador')return [
      {id:'trama:entrenador:neutro:0',titulo:'La nueva receta aún está en pruebas',texto:`${c.p} llevó a ${c.s} una forma distinta de preparar el ${c.d}. El cambio de método deja ${c.b}; todavía es pronto para saber si será el comienzo de algo mayor.`},
      {id:'trama:entrenador:neutro:1',titulo:'Un primer examen para el nuevo método',texto:`El ${c.d} de ${c.p} ha sido un banco de pruebas para su entrenador. Los Juegos dejan ${c.b}, sin un salto claro respecto a las previsiones.`},
      {id:'trama:entrenador:neutro:2',titulo:'No todas las revoluciones son inmediatas',texto:`${c.p} cambió su preparación en ${c.d} antes de los Juegos. La primera respuesta, ${c.b}, no altera demasiado los pronósticos.`}];
    return titulares.map((titulo,i)=>({id:`trama:${h.id}:${rama}:${i}`,titulo,texto:textos[i%textos.length]||`${t.contexto} ${rama==='neutro'?(h.final||''):''} ${textoResultado(n,c,i)}`}));
  }
  function opcionesCruce(n,c,t) {
    const h=n.hechos.narrativa;
    if(!h)return [];
    // Un oro con fortuna negativa puede ocurrir en disciplinas numerosas.
    // Solo usar una narrativa de éxito si el índice realmente es favorable.
    const negativa=t==='favoritoVacio';
    if(negativa?h.indice>-.75:h.indice<.75)return [];
    const ts=cruces[h.id]?.[t]||[];
    const base=opcionesNarrativa(n,c);
    return ts.map((titulo,i)=>({id:`cruce:${h.id}:${t}:${i}`,titulo,texto:base[i%base.length].texto,especial:true,combinada:true}));
  }
  function marcaTexto(records) {
    return records.map(r=>{
      const oro=r.tipo?.endsWith('oros'), unidad=oro?'oro':'medalla', plural=oro?'oros':'medallas';
      const cuantia=v=>cantidad(v,unidad,plural,oro?'un':'una');
      const o=r.origen||{};
      const lugar=[o.ciudad,o.anio].filter(Boolean).join(' ')||(Number.isFinite(o.edicion)?`la edición ${o.edicion}`:'');
      const sujeto=o.pais?`La marca de ${o.pais}`:'La anterior marca';
      if(Number.isFinite(r.anterior)&&Number.isFinite(r.valor)){
        if(o.pais&&lugar)return `${o.pais} había fijado el récord de ${plural} en ${lugar}, con ${cuantia(r.anterior)}. La nueva referencia es de ${cuantia(r.valor)}.`;
        if(o.pais||lugar)return `${sujeto}${lugar?' de '+lugar:''}, de ${cuantia(r.anterior)}, deja paso a una de ${cuantia(r.valor)}.`;
        return `La anterior marca era de ${cuantia(r.anterior)}; ahora queda en ${cuantia(r.valor)}.`;
      }
      return Number.isFinite(r.valor)?`La nueva referencia queda fijada en ${cuantia(r.valor)}.`:fin(r.nombre||'');
    }).join(' ');
  }
  // Un ángulo por crónica, con una segunda observación sólo si aporta contexto.
  // El selector histórico evita repetir ángulos/formulaciones recientes.
  function angulosBalance(h,e,c){
    const vac=h.vacios.length, n=h.participantes, best=h.mejor, prev=h.previa;
    const lugar=x=>[x.ciudad,x.anio].filter(Boolean).join(' ')||'la edición anterior';
    const op=[];
    const agregar=(id,titulo,texto)=>op.push({id:`balance:${id}`,titulo,texto});
    const equipo=String(e.nombreDelegacion||'').trim();
    const base=equipo?`${equipo} cierra ${c.s} con ${c.b}.`:`${c.s} termina con ${c.b}.`;
    if(!e.total){
      agregar('vacio:1','Un regreso con las manos vacías',`${equipo?equipo+' se marcha de '+c.s+' sin medallas':c.s+' no deja ningún metal'}. Queda por ver qué disciplinas abrirán el medallero en la próxima cita.`);
      agregar('vacio:2','El podio tendrá que esperar',`Ninguna de las ${n} participaciones${equipo?' de '+equipo:''} terminó en el podio. Una edición para replantearse las próximas elecciones.`);
      return op;
    }
    if(h.sorpresa){const r=h.sorpresa;agregar('sorpresa:1','Donde menos se esperaba',`${base} La alegría menos previsible llegó de ${r.pais}: ${metales(r)} en ${r.deporte.toLowerCase()}.`);agregar('sorpresa:2','Los pronósticos no lo explican todo',`${r.pais} sorprendió en ${r.deporte.toLowerCase()} con ${metales(r)}. Una aportación inesperada a los ${e.total} metales${equipo?' de '+equipo:' de estos Juegos'}.`);}
    if(h.decepcion){const r=h.decepcion;agregar('decepcion:1','Una apuesta que no dio el fruto esperado',`${r.pais} rindió por debajo de lo previsto en ${r.deporte.toLowerCase()}, ${suma(r)?'con '+metales(r):'sin medallas'}. ${base}`);}
    if(prev){const dif=e.total-prev.total;agregar('previa:1',dif>0?'Un paso adelante':dif<0?'El ritmo se resiente':'La misma cosecha, otra edición',`${equipo?equipo+' consigue en '+c.s:c.s+' deja'} ${e.total} medallas, frente a las ${prev.total} de ${lugar(prev)}. ${e.oros>prev.oros?'Además, aumenta el número de títulos.':e.oros<prev.oros?'Esta vez hay menos títulos olímpicos.':'El número de oros se mantiene.'}`);}
    if(prev){const dif=e.total-prev.total;
      const cambio=dif===0?'La cifra de medallas no cambia':`${Math.abs(dif)} ${Math.abs(dif)===1?'medalla':'medallas'} ${dif>0?'más':'menos'} que en ${lugar(prev)}`;
      agregar('previa:2',dif>0?'La cosecha va a más':dif<0?'Un balance más discreto':'El medallero mantiene el pulso',`${base} ${cambio}${dif===0?' respecto a '+lugar(prev):''}.`);
      if(e.oros!==prev.oros)agregar('previa:3',e.oros>prev.oros?'Más veces en lo alto del podio':'El oro pierde terreno',`${base} En ${lugar(prev)} fueron ${prev.oros} oros; esta vez, ${e.oros}.`);
    }
    if(h.desde){const d=h.desde;
      agregar('desde:1','Los mejores Juegos desde '+lugar(d),`${base} No se veía una cosecha de medallas tan amplia desde ${lugar(d)}, cuando se lograron ${d.total}.`);
      agregar('desde:2','Una cosecha que devuelve la ilusión',`${base} Hay que remontarse a ${lugar(d)} para encontrar una edición con tantas medallas o más.`);
    }
    if(best){const dif=e.total-best.total;agregar('mejor:1',dif>0?'Una cosecha que supera las anteriores':dif===0?'A la altura de sus mejores Juegos':'Todavía hay un listón por alcanzar',`${base} ${dif>0?`Queda atrás la cosecha de ${best.total} medallas de ${lugar(best)}.`:dif===0?`Se iguala la cosecha de ${lugar(best)}.`:`La mejor cosecha sigue siendo la de ${lugar(best)}, con ${best.total} metales.`}`);}
    if(h.lider){const r=h.lider, m=suma(r);agregar('lider:1',`${r.pais}, motor del medallero`,`${r.pais} aportó ${metales(r)} en ${r.deporte.toLowerCase()}, la mayor cosecha de una disciplina${equipo?' de '+equipo:''}. ${m>e.total/2?'Más de la mitad de los metales llegaron por esa vía.':base}`);agregar('lider:2','El protagonismo de '+r.deporte.toLowerCase(),`${base} La mayor aportación fue la de ${r.pais} en ${r.deporte.toLowerCase()}: ${metales(r)}.`);}
    if(e.oros)agregar('oros:1','El peso del oro',`${e.oros===1?'Un solo título olímpico':`${e.oros} títulos olímpicos`} entre ${e.total} medallas${equipo?' de '+equipo:''}: ${e.oros*2>=e.total?'el oro tiene un peso notable en la cosecha.':'la mayor parte de la cosecha llegó en plata y bronce.'}`);
    else agregar('oros:0','Hubo podios, faltó el título',`${equipo?equipo+' suma en '+c.s:c.s+' deja'} ${c.b}, pero ningún oro. La próxima cita será otra ocasión para subir a lo más alto.`);
    if(vac===0&&n>1)agregar('reparto:pleno','Todos aportan al medallero',`${base} Las ${n} disciplinas aportaron al menos un metal.`);
    if(vac>0&&vac<n){
      agregar('reparto:1','Un medallero desigual',`${base} ${n-vac} de las ${n} disciplinas aportaron medallas; el resto no encontró recompensa.`);
      // Enumerar los deportes es sólo UNA alternativa, no una coletilla fija.
      if(e.edicion%4===0)agregar('vacios:1','Los podios que faltaron',`${lista(h.vacios)} ${vac===1?'se quedó':'se quedaron'} sin medallas. ${base}`);
    }
    agregar('cierre:1','El balance de '+c.s,`${base} ${n-vac} disciplinas contribuyeron al medallero.`);
    return op;
  }
  function opcionesBalance(h,e,c){
    const opciones=angulosBalance(h,e,c);
    // Dos de cada tres ediciones favorecen la comparación, sin consumir
    // azar del motor. El selector sigue evitando titulares recientes.
    const recientes=opciones.filter(v=>/^balance:(previa|desde):/.test(v.id));
    const historicas=recientes.filter(v=>v.id.startsWith('balance:desde:'));
    if(historicas.length&&e.edicion%3===0)return historicas;
    return recientes.length&&e.edicion%3!==1?recientes:opciones;
  }
  function nombrarDelegacion(texto,nombre,global){
    if(!nombre)return texto;
    // Sólo referencias al equipo del jugador, nunca la delegación nacional de una noticia.
    const patron=global?/\b(?:la delegación|la expedición|la representación olímpica|toda la delegación|toda la expedición)\b(?!\s+(?:del|de|nacional))/gi:/\b(?:la delegación|toda la delegación|toda la expedición)\b(?!\s+(?:del|de|nacional))/gi;
    return texto.split(nombre).map(fragmento=>fragmento.replace(/\bde la delegación\b(?!\s+(?:del|de|nacional))/gi,()=>`de ${nombre}`).replace(/\b(?:a la delegación|a toda la delegación)\b(?!\s+(?:del|de|nacional))/gi,()=>`a ${nombre}`).replace(patron,()=>nombre)).join(nombre);
  }
  const redundantes=new Set(['medalla_pais_rojo','oro_pais_rojo','pais_azul_sin_medalla','ocho_oros_natacion','superar_record_10','superar_record_20','cero_medallas']);
  function redactar(n,e,elegir) {
    const h=Number(e.edicion)===1&&Number(e.anio??1896)===1896?{...n.hechos,primerOro:false,primeraMedalla:false,oroDeporte:false}:n.hechos, r=n.resultado, records=(h.records||[]).filter(r=>(r.antiguedadSuperada||0)>=5), ls=h.logros||[], t=n.enfoque;
    const c={p:nombre(n),d:deporte(n),dMay:deporte(n).charAt(0).toUpperCase()+deporte(n).slice(1),s:sitio(e),b:metales(r),m:medallas(r),anos:h.regreso?.anos,ultimo:h.regreso?.anio,racha:h.racha,defensas:Math.max(0,...records.map(r=>r.antiguedadSuperada||0)),marca:marcaTexto(records)};
    let op;
    if(t==='inaugural'){
      const nombre=e.nombreDelegacion||'Nuestra delegación';
      const balance=e.total?`${nombre} inicia su historia con ${c.b}. ${h.balance?.vacios?.length?'No todas las disciplinas encontraron recompensa. ':''}${e.oros?'Los primeros títulos abren una nueva etapa.':'Los primeros podios son los cimientos de una historia que empieza.'}`:`${nombre} se marcha sin medallas, pero los primeros Juegos son el punto de partida de una historia por construir.`;
      const lider=h.balance?.lider,sorpresa=h.balance?.sorpresa;
      const protagonismo=lider?` ${lider.pais} lidera la cosecha de la delegación, con ${metales(lider)} en ${lider.deporte.toLowerCase()}.`:'';
      const inesperado=sorpresa&&(sorpresa.pais!==lider?.pais||sorpresa.deporte!==lider?.deporte)?` Entre las sorpresas destaca ${sorpresa.pais} en ${sorpresa.deporte.toLowerCase()}, con ${metales(sorpresa)}.`:'';
      op=[{id:'atena:1896',titulo:'El olimpismo vuelve a la vida',texto:`Más de quince siglos después de los antiguos Juegos, Atenas recupera el espíritu olímpico. ${balance}${protagonismo}${inesperado}`}];
    }else if(t==='extraordinaria'){
      const i=h.indice;const titulo=i>=20?`${c.p} desafía toda lógica`:i>=15?`Una actuación irrepetible de ${c.p}`:i>=8?`${c.p} rompe todas las previsiones`:i>=5?`Una hazaña histórica de ${c.p}`:`${c.p} firma una actuación extraordinaria`;
      op=[{id:'extraordinaria:'+ (i>=20?20:i>=15?15:i>=8?8:i>=5?5:4),titulo,texto:`${c.p} consigue ${c.b} en ${c.d}, en una actuación ${i>=8?'fuera de todas las expectativas':'muy por encima de lo previsto'}. ${i>=15?'La dimensión de la sorpresa convierte este resultado en una de las páginas más insólitas de los Juegos.':'El resultado deja una de las grandes historias de esta edición.'}`}];
    }else if(t==='anfitrion'){
      const i=h.anfitrion.indice;
      op=i>=2?[{id:'anfitrion:gran-exito',titulo:`${c.p} responde ante su público`,texto:`En ${c.s}, ${c.p} convierte la ventaja de competir en casa en una actuación extraordinaria: ${c.b} en ${c.d}.`},{id:'anfitrion:gran-exito:1',titulo:'La afición celebra una actuación memorable',texto:`La preparación y el ambiente local acompañan a ${c.p} en ${c.d}: ${c.b}, por encima de las expectativas.`}]:i<=-2?[{id:'anfitrion:gran-fracaso',titulo:'Ni siquiera competir en casa fue suficiente',texto:`Las expectativas eran altas para ${c.p} en ${c.s}, pero su balance en ${c.d}, ${c.b}, queda muy por debajo de ellas.`},{id:'anfitrion:gran-fracaso:1',titulo:`Una decepción ante la afición de ${c.p}`,texto:`La ventaja de localía no evita una actuación muy decepcionante en ${c.d}: ${c.b}.`}]:[{id:i>0?'anfitrion:positivo':'anfitrion:negativo',titulo:i>0?`${c.p} aprovecha sus Juegos de casa`:`${c.p} no cumple las expectativas locales`,texto:`En ${c.d}, ${c.p} termina con ${c.b}, ${i>0?'por encima':'por debajo'} de lo previsto para sus Juegos de casa.`}];
    }else if(t==='narrativa')op=opcionesNarrativa(n,c);
    else if(t==='logro'){
      const l=ls[0], par=textoLogroC2146(l);
      op=[{id:`logro:${l?.id||'desconocido'}`,titulo:par?.[0]||l?.nombre||'Una nueva página en el historial',texto:par?.[1]||l?.descripcion||'La delegación suma un nuevo hito a su trayectoria.'}];
    }else {const combinadas=opcionesCruce(n,c,t);op=combinadas.length?[...combinadas,...opcionesTema(t),...opcionesEspeciales(n,t)]:[...opcionesTema(t),...opcionesEspeciales(n,t)];}
    if(h.narrativa && t!=='narrativa' && t!=='anfitrion' && t!=='extraordinaria' && n.paisCodigo){
      const combinadas=opcionesCruce(n,c,t);
      if(t!=='recordAntiguo')op=combinadas.length?[...combinadas,...opcionesNarrativa(n,c).map(v=>({...v,combinada:true}))]:opcionesNarrativa(n,c).map(v=>({...v,combinada:true}));
    }
    if(!n.paisCodigo && ['balance','balanceVacio'].includes(t) && h.balance)op=opcionesBalance(h.balance,e,c);
    const elegido=elegir(op,c);
    const partes=[elegido.texto];
    // Un acontecimiento, una crónica. Se añaden hechos complementarios con
    // conectores semánticos, no etiquetas ni bloques de mensajes del sistema.
    if(n.paisCodigo){
      if(h.anfitrion&&t!=="anfitrion")partes.push(Math.abs(h.anfitrion.indice)<.75?"Como anfitrión, el país respondió a las expectativas de competir en casa.":h.anfitrion.indice>0?"El resultado supera incluso las expectativas de su nivel consolidado.":"El apoyo local no bastó para cumplir las expectativas de su nivel consolidado.");
      // Fundir hitos estrechamente relacionados en una sola frase. Evita
      // tres anuncios consecutivos de un mismo oro en el cuerpo de la crónica.
      const primerOroSinContar=h.primerOro&&(t!=='primerOro'||elegido.especial);
      const oroDeporteSinContar=h.oroDeporte&&t!=='oroDeporte';
      if(primerOroSinContar&&oroDeporteSinContar){
        partes.push(h.primeraMedalla?`Es su primer metal en la historia de la delegación y, a la vez, el primer título de toda la expedición en ${c.d}.`:`Es el primer oro de ${c.p} y el primero de toda la delegación en ${c.d}.`);
      }else if(primerOroSinContar){
        partes.push(h.primeraMedalla?'El país se estrena en el medallero de la mejor manera posible: con su primer título.':'Se trata del primer título que el país aporta a la delegación.');
      }else if(h.primeraMedalla&&(t!=='primeraMedalla'||elegido.especial)){
        partes.push(t==='primerOro'?'Hasta hoy ni siquiera había logrado su primera medalla.':'Es la primera vez que el país figura en el medallero de la delegación.');
      }
      if(oroDeporteSinContar&&!primerOroSinContar)partes.push(`Nunca antes había ganado la delegación un oro en ${c.d}.`);
      if(h.participacionesAntes>1&&(h.primerOro||h.primeraMedalla))partes.push(`La recompensa llega después de ${h.participacionesAntes} participaciones sin ${h.primerOro?'oro':'medalla'}.`);
      if(h.regreso&&!['regresoOro','regresoMedalla'].includes(t))partes.push(`Su anterior ${h.regreso.tipo==='oro'?'título':'metal'} se remontaba a ${h.regreso.anio}, hace ${h.regreso.anos} años.`);
      if(h.racha&&t!=='racha')partes.push(`Con este resultado encadena ${h.racha} participaciones con oro en ${c.d}.`);
      if(h.narrativa&&t!=='narrativa'&&!elegido.combinada){
        const trama=tramas[h.narrativa.id];
        if(trama)partes.push(interpolar(trama.contexto,c));
        else if(h.narrativa.final)partes.push(fin(h.narrativa.final));
      }
      if(records.length&&(!['recordDeporte','recordAntiguo'].includes(t)||elegido.combinada))partes.push(c.marca);
      if(h.rojo&&(!['hazanaOro','hazanaMedalla'].includes(t)||elegido.combinada||elegido.especial))partes.push('Y todo ello en una disciplina en la que partía con opciones mínimas.');
      if(records.length&&c.defensas>=5&&(t!=='recordAntiguo'||elegido.combinada))partes.push(`${records.length>1?"La más longeva de las marcas":"Esa marca"} llevaba ${c.defensas} apariciones de la disciplina sin ser superada.`);
    }
    // No repetir logros cuya condición ya está narrada por el resultado o récord.
    const restantes=ls.filter((l,i)=>!['tres_records_edicion','record_oros_tres_veces','record_medallas_tres_veces'].includes(l.id)&&!(t==='logro'&&i===0)&&!(n.paisCodigo&&redundantes.has(l.id))&&!(records.length&&['superar_record_10','superar_record_20'].includes(l.id)));
    const detalles=restantes.map(l=>textoLogroC2146(l)?.[1]).filter(Boolean);
    if(detalles.length){
      const sinRepetir=[...new Set(detalles)].filter(x=>!partes.includes(x));
      // Los hitos adicionales se conservan todos como datos, pero el cuerpo se
      // limita a los dos de mayor peso editorial para no parecer un informe.
      if(sinRepetir.length)partes.push(...sinRepetir.slice(0,2).map(x=>interpolar(x,c)));
    }
    if(!n.paisCodigo&&t==='logro'&&records.length)partes.push(c.marca);
    if(!n.paisCodigo&&t==='logro'&&h.balance&&e.total&&h.balance.sorpresa){const r=h.balance.sorpresa;partes.push(`También destacó ${r.pais} en ${r.deporte.toLowerCase()}, con ${metales(r)}.`);}
    const texto=partes.filter(Boolean).map(x=>x[0].toLocaleUpperCase('es')+x.slice(1)).join(' ').replace(/con ninguna medalla/g,'sin medallas').replace(/de ninguna medalla/g,'sin medallas');
    const equipo=String(e.nombreDelegacion||'').trim();
    let cuerpo=nombrarDelegacion(texto,equipo,!n.paisCodigo);
    if(t!=='inaugural'&&equipo&&!n.paisCodigo&&!cuerpo.includes(equipo))cuerpo=`${equipo} sigue escribiendo su historia. ${cuerpo}`;
    return {titular:nombrarDelegacion(elegido.titulo,equipo,!n.paisCodigo),texto:cuerpo,plantilla:elegido.id};
  }
  return {selector,redactar,metales,recursos:{temas,tramas,logros,especiales,entradillasTrama,cruces}};
})();
