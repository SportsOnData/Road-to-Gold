# Road to Gold · Registro de versiones

## C2.1.65 — Recuperar la gloria y nueva progresión
- Récords deportivos: solo referencias positivas, primera marca no batida, defensas desde la primera marca; reconstrucción de históricos sin retirar logros ni EXP ya concedidos. Mínimos absolutos de delegación intactos.
- Entrenamiento: ausencia voluntaria de plantilla consume oportunidad, ausencia del draft con país en plantilla no; impedimentos reglamentarios respetados. Recordatorio único al inicio de validación y aviso rojo de omisión.
- Nuevos logros por medallas/oros con un mismo país en diez deportes distintos (400/800 EXP); el de medallas concede sorteo persistente equiprobable entre hasta tres deportes colectivos bloqueados.
- Fortuna de Carrera respecto a nota estructural consolidada; simulación con nota efectiva. Sin desarrollo espontáneo de la pareja entrenada durante validación, incluida la edición de resolución.
- Recuperar la gloria: descenso estructural documentado, a un punto del umbral perdido, cinco actuaciones positivas o muy positivas sin negativas entre ellas; neutras conservan racha. +1 permanente, historial, celebración y noticia ordinaria. No acumula otra mejora estructural en la misma actuación.
- Nivel 11: elección de uno de los tres deportes bloqueados con mayor incremento de fuerza contextual media de toda la colección; 3900 EXP desde nivel 10, provisional. Guardado v3 y retroceso compatibles.
- Pruebas c2165 (70 ediciones hasta nivel 11 y casos dirigidos), c2156, c2163, c2162, c2160, c2159, c2157, c2152 y c2151 superadas. Sin nueva prueba visual en navegador real. No se distribuye base de datos.


## C2.1.64 — Limpieza de récords de delegación
- Solo flechas en las cuatro cronologías, sin barra de desplazamiento, contador ni ayuda. Texto central «Evolución histórica». Se retiran etiquetas y diferencias de las tarjetas históricas del menú. Celebraciones y guardados intactos. Suite c2163 superada; sin prueba visual nueva.


## C2.1.63 — Historia de los récords de la delegación
- Celebración persistente «Récord histórico» al batir el máximo absoluto de medallas u oros, también antes del desbloqueo de logros y después del nivel 10. Primer resultado solo establece referencia; empate y mínimos no generan avisos. Dos máximos en una edición comparten ventana. Logros de récord absoluto y de tres marcas batidas en una edición se integran sin repetir comparaciones globales ni conceder EXP extra; se conservan las comparaciones de deportes del logro.
- Récords: subpestañas Delegación (predeterminada) y Deportes (vista anterior). Cuatro cronologías estrictas de medallas/oros máximos/mínimos derivadas de resultados históricos. Sede y año, metales, diferencia, marca vigente, antigüedad y detalle de sus resultados. Flechas y desplazamiento horizontal táctil; celebraciones de hasta cinco marcas en vertical, más de cinco en carrusel desde la primera. Mínimos con estilo sobrio.
- Guardado v3 intacto: nuevo tipo opcional de aviso en la cola existente, validado contra el historial; confirmación persistente y retroceso habitual. No se fabrican avisos retrospectivos. Sin cambios en resultados, premios, logros, datos o motor. Pruebas c2163 (14 ediciones reales y casos dirigidos), c2147, c2151, c2152, c2156, c2157, c2159 y c2162 superadas; comprobación de las cuatro líneas del guardado Eggmuffin de 74 ediciones y prueba de interfaz móvil en Chromium con carga en memoria (navegación local bloqueada, almacenamiento simulado y recursos externos bloqueados).

## C2.1.62 — Ajustes del playtest de Carrera
- Equilibrio perfecto: EXP igual a oros de la edición ×100; condiciones intactas y premio histórico conservado.
- POR FIN GLOBALES: previa narrativa obligatoria antes de la presentación y del draft, sede/año dinámicos. Peso interno ×1,5 intacto y oculto también en crónicas antiguas al mostrarlas.
- Crisis: igualdad o superación de cualquiera de las dos referencias y rendimiento no negativo; aviso persistente específico si se alcanza la marca con rendimiento decepcionante. Protección por pérdida pendiente C2.1.61 intacta.
- Entrenamiento: aviso único al entrar en validación, objetivo y plazo destacados; solo consume oportunidad un país revelado y legalmente utilizable, aunque se descarte por reroll o se asigne a otro deporte. Ausencia o imposibilidad reglamentaria pausa. Calibración, preparación, objetivos, reglas híbridas y peso intactos.
- Guardado v3: campos opcionales, migración de ausencias en programas activos; no se recalculan premios ni crisis/programas cerrados. Pruebas c2162, c2160, c2159, c2157, c2156, c2152, c2151, c2141 y c2140b superadas. Motor/datos/calibraciones y bloque espontáneo idénticos. Sin verificación visual en navegador.

## C2.1.61 — Crisis: recuperación del punto perdido
- Sustituye la inmunidad vitalicia de C2.1.60 por bloqueo de nuevas crisis y rachas de la misma combinación país-deporte mientras no se haya recuperado la pérdida estructural. Una recuperación permanente permite una nueva crisis, desde una nueva racha de tres negativas. Otros deportes y bonus temporales no desbloquean esta protección.
- Guardados anteriores: reconstrucción mediante historial permanente posterior a la última pérdida; las crisis sin consecuencias que ya estaban activas se retiran al normalizar/restaurar sin tocar resultados históricos ni rehacer drafts preparados. Si faltan registros de recuperación, se conserva el bloqueo de forma prudente. Nuevas pérdidas guardan el nivel estructural previo (campo opcional, guardado v3).
- Se mantiene ×1,5 africano. Pruebas c2160 actualizada, c2141 y c2159; no comprobación visual en navegador.

## C2.1.60 — Presencia africana y protección de tradiciones
- POR FIN GLOBALES: peso de aparición africano ×1,5 en el orden ponderado del draft, multiplicativo con crisis y entrenamiento. Sin plaza garantizada; anfitrión, sanciones y planes existentes intactos.
- Crisis: máximo una pérdida estructural por combinación país-deporte en toda la Carrera, incluso tras recuperar nivel. Las crisis posteriores pueden aparecer y fracasar sin pérdida adicional. Historial existente como fuente de verdad; no se restituyen pérdidas antiguas. Avisos y periódico adaptados.
- Pruebas c2160 y c2159 superadas. Sin cambios en motor, datos, versión de guardado ni probabilidades de rendimiento. Duelo de gigantes queda como concepto exploratorio.


## C2.1.59 — POR FIN GLOBALES
- Primeros JJOO africanos de la Carrera, según sede confirmada y continente de catálogo, con comprobación del historial. Evento único. Prioridad sobre legado especial del anfitrión, nuevas crisis y regreso del emblema; sanciones y San Luis conservan prioridad. Localía ordinaria intacta.
- Países africanos elegibles de la colección: +2 de nota efectiva o +1 si azul según escala del deporte, después de localía y demás modificadores, cap 10. Solo esa edición. Sin cambios en notas base, motor ni desarrollo estructural.
- Si no hay africanos, anfitrión jugable incorporado permanentemente. Excepción técnica: anfitrión ausente del catálogo, un africano ordinario elegible aleatorio, sin localía. No regalar anfitrión si ya existe un africano. Historial previo africano o draft antiguo ya preparado: no introducir el evento retroactivamente ni repetirlo.
- Cada africano distinto medallista genera un sorteo uniforme sin reemplazo de un africano bloqueado elegible, limitado al catálogo; premios al cierre transaccional, revelación secuencial persistente. Previa del periódico, reglas, impulso, entrada y cuatro tonos de desenlace; modal previo con revisión de plantilla y final con sorteo. Registro histórico, guardado v3 y retroceso compatibles.
- Pruebas c2159, c2157, c2156, c2151, c2140b, c2141 y c2152 superadas; sintaxis JS correcta. Chromium bloquea navegación integrada. Balance pareado de 6.000 escenarios: medallistas africanos 24,5→44,8 % con asignación aleatoria y 38,3→58,1 % priorizando podio; Atletismo 84,4→97,1 % con esta última estrategia. Sin nerf. Estudio reproducible en pruebas/balance-c2159.cjs y JSON.

## C2.1.58 — Desarrollo visible y crisis en dos pantallas
- Desarrollo: «Todo» y «Temporal activo» ocultan efectos temporales finalizados, conservando el historial interno y las mejoras permanentes. Sin migración ni cambio de reglas.
- Crisis: pantalla de contexto con país/deporte y todas las participaciones de la racha (incluidas neutrales), bandera anfitriona, sede, año, medallas y rendimiento; segunda pantalla con marcas alternativas en una participación, plazo y consecuencias. Retroceso visual al contexto; introVista solo al aceptar. Recarga antes de aceptar vuelve al primer paso.
- Pruebas dirigidas c2141 y filtros/regresión de 45 ediciones c2152 superados; ambas suites completas excedieron el tiempo disponible tras esos bloques. Sin comprobación visual en navegador.

## C2.1.57 — Progresión hasta nivel 10
- Nivel 8: dos ofertas uniformes sin reemplazo del Top 5 de ganancia media contextual de toda la colección, usando perfiles estructurales. Nivel 9: cuatro ordinarios P10–P50 globales y especialista oculto del Top 3 (nota ≥7, brecha ≥3, fuerza ≤4,75); bombo uniforme, orden aleatorio y ganador persistente. Si faltan ordinarios, primero P<10 y luego los restantes por fuerza ascendente. Sin candidatos, resolver sin incorporación.
- EXP 7→8: 2700, 8→9: 3100, 9→10: 3500 (últimos dos provisionales). Entrenamiento normal nivel 10, administración intacta, sin botón saltar animación. Sin cambios en motor o notas base.
- Se conserva progresionC2117 y guardado v3; nuevas ofertas 8–10 y sorteoNivel9 {ganador,iniciado}, sin identificar al especialista. Simulador de pruebas resuelve el ganador persistido. Percentil por rango i/(N−1); impacto log(1+pruebas)/log(1+pruebas Atletismo), decisiones de implementación ante especificación sin fórmula exacta de normalización.
- Pruebas c2157, c2156, c2152 (45 ediciones y retroceso), c2151, c2141 y c2140b superadas. c2142 no completada dentro del límite de ejecución. Sin comprobación visual en navegador ni guardado personal de Bosnia; estudio de 2800 escenarios anterior no reproducido.


## C2.1.56 — Ofertas de entrenamiento
- Sustituye el selector libre por tres ofertas persistentes, países distintos, diversidad moderada y memoria de tres tandas. Rechazo: cuatro ediciones.
- Coste marginal actualizado, +20 % para atletismo y natación. Validación competitiva: tres ediciones elegibles; base: cinco y una participación mínima, primera medalla consolida. Abandono: deterioro temporal de diez ediciones y descansos.
- Excelencia, descuento del 50 % y desastre con bloqueo nacional de cien ediciones. Umbrales empíricos ajustados a notas efectivas; ausencias del draft protegen frente al desastre, omisiones voluntarias no.
- Prioridad ×2, deporte adicional sin plaza adicional, seguimiento, ofertas, avisos y tutorial. Guardado compatible.
- Pruebas c2156 y c2140b corregida para candidatos dinámicos. Sin cambios en datos ni motor. Revisión visual integral pendiente.


## C2.1.55 — Guía visual y recordatorio del emblema
- Tutorial de Entrenamiento en seis tarjetas visuales: combinación, colores, tres factores del coste, validación competitiva, desarrollo de base garantizado, prioridad y Desarrollo. Progreso visible, anterior/siguiente y botón «Ver guía» para repetirlo sin cambiar el guardado. Conserva el marcador de tutorial ya completado.
- Objetivo «¿Qué fue de…?» activo: estrella y texto de objetivo, oportunidades restantes en gestión de plantilla (activos y reservas), catálogo de países y carta actual del draft; estrella en lista de pendientes. Sin efecto sobre pesos, sanciones, colores, selección ni reglas. Se oculta tras la resolución y fuera de Carrera.
- El selector y la lógica de entrenamiento permanecen intactos. Nueva idea en diseño: ofrecer 3 o 5 programas cuando una línea esté vacía en vez de seleccionar a dedo; sin decidir todavía generación, caducidad ni renovación. No implementado. Ordenación O/P/B sigue pendiente.
- Pruebas c2154 ampliadas y c2152 superada; render aislado de seis pasos en Chromium 390 px sin desbordamiento de la tarjeta. Navegación del juego completo bloqueada por el entorno.

## C2.1.54 — Entrenamiento experimental
- Nuevo menú lateral Entrenamiento, futuro nivel 15; desbloqueo persistente de prueba en Herramientas de Carrera → Administración · Entrenamiento. No altera EXP ni el nivel máximo actual.
- Una línea; siguiente color a su límite inferior según escalas vigentes (azul: +1, máximo 10). Países/deportes desbloqueados. Modelo B de C2.1.53; sin recargo adicional por frecuencia de deportes fijos todavía.
- Tabla de calibración generada a partir de `RTG_entrenamiento/motor.json`, `programas.csv`, `impacto.csv` (40.000 tandas por perfil y nota). 230 tipos de programa, 819 combinaciones mejorables, 236 de base (P≥1 medalla en 3 intentos inferior a 40%). Base: B+1 edición, hasta cinco participaciones, mejora garantizada, una medalla adelanta el cierre. Competitivo: tres participaciones completas, objetivo entero cercano al 70% (60% destino azul); suelo de expectativa intermedia salvo seis tipos cuyo suelo produce éxito <40%, en los que se reduce al objetivo alcanzable. Sin descuentos extraordinarios aún.
- En validación: peso país ×2 dentro de plantilla, deporte fijo dentro del programa ordinario, si país en plantilla y legalmente elegible; San Luis, sanciones y deporte obligatorio de crisis conservan prioridad. No se altera motor ni variabilidad, no se añade participante. Las oportunidades solo se consumen con participación real en la combinación.
- Nota provisional vía componentes de legado, sin mutar catálogo: máximo incremento adquirido y límite del destino inicial; las mejoras estructurales concurrentes no se duplican y un retroceso no se recupera gratuitamente. Al cerrar se aplica delta estructural real; límite 10. Cooldown diez ediciones país-deporte tras resolución; fracaso: tres global y diez país, simultáneos. Noticias, Actualidad, tutoría y Desarrollo (temporal inicial nominal y permanente efectivo).
- Guardado v3 aditivo, exportación/importación/retroceso, pruebas c2154 específicas y regresiones c2138, c2141–43, c2150–52. Pendiente revisión visual en navegador y calibración final de coste/recargo fijo y acontecimiento de descuento.

## C2.1.53 — ¿Qué fue de…?
- Renombrado el evento del emblema a «¿Qué fue de [país]?» en su aviso y noticia inicial. Objetivo de cuatro oportunidades y prioridades intactos.
- Puede repetirse desde la primera edición que cierre al menos 80 años olímpicos después del último éxito/fracaso, con ocho ausencias reales. Ciclos archivados en `regresoEmblemaC2152.anteriores`; lista de deportes medallistas recalculada en cada activación.
- Acceso directo al detalle de medallero y récords por deporte del emblema desde popup y objetivo activo; consultar no consume oportunidades ni reconoce el aviso.
- Eliminada la exclusión mutua de regreso y desarrollo espontáneo: +1 del evento y mejora espontánea acumulables, limitados a 10, con noticias y registros independientes si ambos producen cambios.
- Pruebas c2152 ampliadas (recurrencia, prioridad, fechas, acumulación y navegación), 45 ediciones reales y guardado de Bosnia; regresiones c2141–43, c2150–51 superadas. Sin inspección visual real.

## C2.1.52 — Regreso del emblema e historial Desarrollo
- Evento único: ocho ediciones sin participación efectiva del emblema; aplazamiento ante eventos prioritarios. Cuatro oportunidades posteriores legalmente elegibles para su primera medalla en una disciplina nueva de esta Carrera; éxito +1 estructural limitado a 10, fracaso sin penalización. Sin doble mejora espontánea por la misma actuación premiada.
- Nueva sección lateral Desarrollo: Todo/Permanente/Temporal, orden reciente primero, origen, fecha, desempeño, duración y estado. Registra mejoras espontáneas, crisis, legado, localía, modificadores de San Luis y regreso del emblema; no modifica el catálogo base.
- Guardado v3 aditivo, exportación/importación y retroceso. Migración basada en hechos y snapshots disponibles, sin inventar fechas, causas o efectos. IDs estables; cinco registros recuperados del guardado de Bosnia de 18 ediciones.
- c2152 y regresiones c2138, c2141–43, c2147, c2150–51 superadas. c2140b conserva un fallo previo reproducido en C2.1.51: candidato esperado SMR, obtenido ANG en catálogo ampliado; bloque de sanciones superado. Sin verificación visual en navegador real.
- Pendiente aprobada, no implementada: orden por defecto oros/platas/bronces en medallero por deportes y futuro país×deporte; conservar filtros.

## C2.1.51 — Ceremonia ágil y comparativas visuales de récords
- Presentación país/deporte: 1.500 → 800 ms; lectura sin cambios (5.500 ms), animación intacta. Constante compartida por Carrera, rápida y batalla.
- Los ocho logros de récords tienen un desplegable común en celebración y catálogo. Defensa: bandera, país, marca, medallas, sede y progreso de defensas. Superación: comparación anterior/nueva, sedes, países, medallas y diferencia; los logros de récords múltiples muestran las marcas pertinentes. Se conserva el enlace a estadísticas en el catálogo.
- Reconstrucción desde el historial hasta la edición de obtención, sin cambiar estadísticas, requisitos, recompensas ni formato de guardado; las marcas posteriores no sustituyen las del logro. En progreso se identifican como referencias históricas, no como logros obtenidos. Actuaciones sancionadas/retiradas excluidas.
- Pruebas c2151 (ocho logros, historial sintético y guardado real, temporizadores y popup/catálogo), c2150, c2147, c2142 y c2143 superadas. Navegador real bloqueado por el entorno; inspección visual pendiente.

## C2.1.50 — Avisos de crisis y sanciones, récords y legado
- Crisis: ventana inicial persistente con país, deporte, historial de tres actuaciones negativas, objetivo exacto, plazo y consecuencia. Se muestra también en crisis activas de guardados anteriores sin aviso reconocido; no se reactiva una crisis ya resuelta. No cambia el detonante.
- Sanciones: aviso persistente al regresar al hub cuando expira una sanción, distinguiendo país, deporte y delegación. Sin avisos retrospectivos por sanciones ya cumplidas antes del parche.
- Logros de defensa: desplegable con referencias históricas en el catálogo y en la celebración. Cerrar el ciclo: narrativa ampliada y aclaración de que el −1 nacional afecta a todos los deportes durante dos oportunidades elegibles.
- Validación: importación del guardado real de Bosnia de 18 ediciones (Jamaica/Atletismo, crisis iniciada en Múnich 1972, plazo Barcelona 1992), confirmación persistente y fallo de escritura; simulación del aviso de expiración de Kenia. Suites c2138, c2141, c2142, c2147 y c2150 superadas. No inspección visual real.

## C2.1.49 — Corrección del bloqueo al comenzar los JJOO (instalación del usuario)
- Diagnóstico reproducido sobre `2.0.zip`: `js/noticias.js` antiguo carecía de `RTGNoticias.recientes` y `publicarPrevia`, utilizadas por `simulacion.js`; excepción al pulsar Comenzar Juegos. Restaurado el archivo exacto de C2.1.43. También restaurado `desarrollo-carrera.js` de C2.1.43, que integra la mejora espontánea en la crónica extraordinaria existente.
- Sin cambios en motor, catálogo local, sedes, Excel, progresión, formato de guardado o generador. No se exige borrar Carrera. Pruebas de clic con DOM simulado: Carrera con/sin previa, ceremonia, resultado y persistencia; partida rápida. c2143, c2146 y c2147 verificadas en la instalación suministrada (fixture c2147 evita duplicar Angola y admite más candidatos históricos). Navegador local bloqueado, sin inspección visual real.

## C2.1.47 — Comunicación de Carrera y ampliación de plantilla (base C2.1.46)
- Atenas 1896: portada inaugural obligatoria, balance de delegación y actuaciones relevantes; suprime primeros hitos rutinarios también en los textos complementarios. Repara una vez el periódico inaugural archivado a partir de resultados guardados, sin alterar medallas ni otras ediciones.
- Ventanas secuenciales de mejora espontánea y logros recién obtenidos; «Ver siguiente logro» cuando corresponda. EXP explícita y revelación de país con banderas de candidatos reales; el ganador se guarda antes de animar, no se vuelve a sortear. Se retiran los bloques fijos de logros recientes del hub y resumen, no el catálogo ni los récords.
- Plantilla disponible en cuanto la colección supera diez países, independientemente de nivel o vía de desbloqueo. Tutorial una sola vez, después de las celebraciones pendientes, sin interrumpir un draft preparado. Compatible con guardados previos.
- Nuevo módulo `celebraciones-carrera.js` y prueba `c2147.cjs`. Cola persistente, sin duplicar recompensas al recargar o retroceder. No cambia notas, motor, probabilidades, generador inicial ni catálogo de países; no añade eventos del emblema.
- Verificación: prueba dirigida de Atenas (27 metales, tres artículos), mejora de Bosnia, múltiples logros, revelación y recarga, undécimo país, migración y retroceso; regresiones c2126, c2127, c2128, c2130, c2132–c2134, c2140b–c2143, c2145–c2146. No comprobación visual en navegador; otras suites no completadas en esta sesión.

## C2.1.46 — País emblema y prólogo procedural (base C2.1.45)
- Elección libre de los 34 países activos como emblema. Colección inicial de diez países, emblema primero, nueve compañeros sorteados. Sin reroll, bonificación deportiva, nuevos países ni cambios de notas, motor o programa de Atenas.
- `RTGInicioCarrera` (`js/inicio-carrera.js`): CareerStrength total 23–27, ContextStrength total 21–29; máximo uno con fuerza ≥6, máximo dos con fuerza ≥4,75 (incluido el anterior), máximo dos países cuya única mejor nota global es el mismo deporte. Empates de mejores notas no cuentan como especialista exclusivo. Cobertura inicial ≥5 deportes amarillo o superior, ≥3 con dos alternativas, ≥5 asignaciones competitivas simultáneas mediante matching por máscaras. Muestreo ponderado como en estudio C2 (lambda aleatoria 0,15–1, peso exp(-lambda*CareerStrength)); primer candidato válido, hasta 3.000 intentos, nunca relaja filtros ni optimiza medallas. Si no encuentra pack, informa antes de iniciar. El programa inicial permanece fijo (Atletismo, Natación, Gimnasia, Ciclismo, Esgrima, Tenis, Tiro).
- Prólogo: fondo de estrellas CSS, buscador sin distinción de tildes, banderas, confirmación, emblema destacado, nueve cartas ocultas, revelación escalonada de países y deportes, comienzo directo de Atenas. Diseño responsive y respeto de movimiento reducido. No se muestran fuerzas o notas. El hub identifica el emblema.
- Guardado v3 aditivo: `emblemCountryId` y `inicioProceduralC2146={pack,fase}`. `potenciaInicial` conserva alias para dependencias existentes. Confirmar genera y guarda una sola vez; fases `oculto/paises/deportes/completo` persistentes. Se conserva colección al salir, importar y retroceder. Carreras existentes mantienen pack y logro históricos; se infiere su emblema de la potencia original. La normalización no añade el pack fijo a nuevas Carreras.
- Nuevas Carreras: «La Roja olímpica» se personaliza como «El orgullo de nuestra bandera», 100 medallas con el emblema desde desbloqueo de logros, mismo ID interno y 600 EXP; progreso, listado, recientes y periódico adaptados. En guardados anteriores se conserva el logro español original. No se añaden otros eventos o hitos.
- Categorías de acceso preparadas mediante `REGLAS_PAISES`: normal, reservado (emblema sí, compañeros/recompensas ordinarias no), exclusivo (solo logro/evento). Aviso al confirmar reservado, con campo de texto de recompensa alternativa. Ningún país categorizado todavía; el otorgamiento concreto de futuras recompensas alternativas requerirá definir su regla. Las ofertas ordinarias y el logro histórico existente respetan la clasificación.
- Pruebas: c2146, 34×60=2.040 packs válidos y 60 combinaciones distintas por emblema; búsqueda, confirmación, error de almacenamiento, fases, importación, retroceso, logro y clasificación ficticia; nueve emblemas ×5 ediciones reales con San Luis y recompensas. Regresiones c2126/c2127/c2128/c2129/c2130/c2132/c2133/c2134/c2136/c2138/c2140a/c2140b/c2141/c2142/c2143/c2145 con fixture de inicio histórico (solo pruebas). c2127 verifica incremento de una incorporación, no cifra fija anterior a los logros históricos. Sin validación visual: navegador bloquea HTML local (`ERR_BLOCKED_BY_ADMINISTRATOR`).

## C2.1.45 — Escala de cinco colores revisada (base C2.1.43)
- General: rojo 0–1, naranja 2–3, amarillo 4–6, verde 7–8, azul 9–10. Atletismo y Natación intactos. Se conserva la paleta cromática y los símbolos accesibles. Todos los modos comparten `obtenerColor`.
- Localía: se utiliza el siguiente umbral nuevo (2/3→4; 4/5/6→7); las especialidades azules mantienen +1 hasta 10. Sin modificar curvas, notas, sanciones, crisis o reglas del legado neutral. C2.1.44 experimental (empate exacto en legado) no aplicado.
- Desafíos: naranja sustituye GBR/CHN por KOR/JPN; amarillo CUB/ITA por MEX/USA. Mismos siete deportes, diez países, calendario, cuatro intentos diarios y premios por 5/6/7 asignaciones. Rojo/verde/azul intactos. Probabilidad exacta de oro con país uniforme sin reemplazo y elección aleatoria de deporte libre del color: rojo 8,45%, naranja 7,95→7,96%, amarillo 8,27→8,27%, verde 8,54%, azul 6,95%. Naranja bronce o mejor 79,75→85,27%; plata o mejor 41,12→45,71%. No son tasas humanas. Política de escasez también verificada (naranja oro 11,44→12,27%; amarillo 11,74% intacto).
- Logros existentes por rojo/verde/azul conservan condiciones; clasificación compartida actualizada, sin añadir logros ni alterar XP. Historial, intentos diarios previos y ceremonias ya simuladas conservan resultados y colores registrados; drafts especiales aún sin simular recalculan sus colores. Sin migración del formato v3. Angola y Bangladesh no añadidos.
- Pruebas: c2145 (todos los deportes y notas, localía, calendario, evaluación, calibración exacta, importación, cambio de escala durante legado y San Luis), c2134 adaptada a límites y estreno editorial, c2126/c2138/c2140b/c2141/c2142/c2143 y sintaxis JS pasan. Sin validación visual real.

## C2.1.43 — Renovación editorial
- Atenas 1896: portada propia, balance de debut, sin primeras medallas/oros/récords rutinarios ni logro inaugural como artículo. Las disciplinas fundacionales se presentan conjuntamente; las siguientes reciben crónica en su primera participación válida. La portada inaugural se conserva aunque haya desarrollo espontáneo.
- Titulares especiales desde fortuna +4, con escalones +5/+8/+15/+20, prioritarios frente a la trama rutinaria. Las mejoras espontáneas reutilizan la crónica extraordinaria cuando existe, con su consecuencia visible. Sin cambios de motor o umbrales de fortuna.
- Estrenos: sede/año, representante, actuación y medallas; pista del mejor país de la colección según perfil estructural, solo amarillo o superior. Se reconstruye el debut desde el historial, respetando sanciones y archivos antiguos; los deportes de exhibición de San Luis se identifican como tales.
- Catálogo: 47 familias (3 nuevas y ampliación de egos existente). Peso 20 para enamoramiento, ruptura, insomnio, viral positivo/negativo, amuleto, horarios, material prestado y tradición familiar; 5 para dron y espionaje (casos excepcionales; desactivados en Carrera por la política previa). Penalización ×0,35 de familias de las tres ediciones anteriores, sin impedir repetición. Malos resultados preparatorios con amistosos en equipo, rivalidad interna, transición generacional y egos en colectivos/disciplinas con equipos o parejas.
- Frecuencia rutinaria en Carrera: previa con relevancia <80 y final autónomo con 2≤|fortuna|<4 reducidos un 10% relativo; previas de alta relevancia, continuidad de previas ya publicadas, extremos y noticias obligatorias intactos. Sorteo de publicación separado del RNG deportivo; secuencias sembradas no necesariamente idénticas a versiones antiguas. No se altera la distribución del motor.
- Archivo editorial versión 3, sin migrar ni reescribir portadas anteriores. Prueba c2143 (catálogo, pesos, umbrales, estrenos, RNG, 15 ediciones reales y retroceso/importación). Próximo C2.1.44: informe masivo y mantenimiento. No se modifica Excel.

## C2.1.42 — Actualidad deportiva, cierre de acontecimientos y récords
- Nueva Actualidad deportiva dentro de Próximos JJOO (columna lateral en escritorio y sección integrada en móvil). Solo avisos vigentes de temporales, crisis, objetivos del legado y sanciones, con duración/plazo. Los objetivos normales de nivel conservan su ubicación mientras están activos.
- Draft: avisos discretos de potenciación/debilitamiento por disciplina, efectos nacionales y crisis de la combinación, con flecha de tendencia. Sin mostrar notas internas ni colores adicionales; aislado de otros modos, sin consumir RNG. Efectos suspendidos por sanción no se presentan como aprovechables.
- Las resoluciones de crisis y objetivos del legado del anfitrión abren un modal con país/deporte, marcas de referencia, actuación, intentos, balance y consecuencia. Confirmación persistente, sin duplicados al recargar y reversible al retroceder. Las resoluciones inmediatas del anfitrión incluyen el medallero real. Sin avisos retrospectivos por objetivos ya cerrados antes de actualizar.
- Polivalencia y objetivos del legado desaparecen del hub al completar o fallar; no se borran los estados ni recompensas pendientes. Crisis resuelta y temporales expirados dejan de figurar en Actualidad.
- Enlaces en los logros de defensa/antigüedad de récords a las marcas históricas reconstruidas desde resultados; hasta cuatro referencias relevantes y acceso desde la frase subrayada. Se distingue la marca superada de la vigente. Ver medallero usa color secundario subrayado.
- Pruebas c2142 (8 grupos), regresiones c2141, c2140b, c2140a, c2138 y c2134, sintaxis JS: pasan. Validación visual real bloqueada por el navegador del entorno. Sin simulación masiva ni modificaciones del motor, probabilidades, Excel o datos. Próximo: C2.1.43 narrativa; C2.1.44 simulaciones.

## C2.1.41 — Desarrollo espontáneo, crisis deportivas y legado recurrente
- Evolución estructural +1/+2 por actuaciones extraordinarias con los umbrales aprobados; límites 0–10, semilla guardada, sin cambios de base ni mejoras retrospectivas. Prioridad de consecuencias específicas de acontecimientos/objetivos. Periódico con desarrollo positivo o negativo.
- Una tradición en peligro: tres negativas sin positiva en combinación azul estructural; una crisis activa, otras ignoradas y contador reiniciado. Cinco ediciones de calendario para superar récord absoluto de oros o medallas (igualar si imposible superar). Deporte garantizado salvo sanción global; país con peso ×1,5 si está en plantilla y es elegible. Éxito conserva nivel, fracaso −1. Historial y enlace al récord de la combinación en hub.
- Legado recurrente: 18% después de dos oportunidades válidas sin evento y sin legado activo; historial de eventos/objetivos archivado, prioridad de San Luis, top-3 oculto. Narraciones personalizadas con consecuencias explícitas en cursiva. Sorteo deportivo ×1,5 para temporales positivos, adelantado desde C2.1.42.
- Dos botones de prueba que avanzan hasta crisis o mejora real (máximo 150 ediciones, sin resultados fabricados). El piloto intenta cumplir crisis. Adaptación del buscador del legado recurrente. Verificación c2141, c2140b, c2140a, c2138, c2134 y sintaxis; repetición final de regresión larga c2129 interrumpida por límite de ejecución. Pendiente visual y simulación masiva.

## C2.1.40b — San Luis y primeros podios/títulos históricos
- Nueva sanción de San Luis: `delegation_sport_event_ban`, Atletismo bloqueado para todos en Londres 1908. La disciplina conserva su tarjeta negra en programa y draft, pero no ocupa plaza ni entra en simulación. Se mantienen los cuatro JJOO de exclusión del país como alternativa. Los vetos individuales ya guardados se respetan.
- Comunicación de exclusión inmediata y sanción adicional, artículo separado de la decisión y artículo de cumplimiento en Londres. Se elimina la atribución contradictoria a Thomas Hicks en la rama con oro propio; las anécdotas históricas se conservan. Artículos administrativos sin medallero ficticio.
- `sin_medalla_olimpica` y `sin_oro_olimpico` booleanos (verano hasta París 2024) en los 34 países activos. Generador de Excel valida ambas columnas y su coherencia. Sin cambios en notas ni Excel local.
- Rompiendo el medallero: medalla con país sin medallas reales. Sorteo automático de un país activo sin oro aún fuera de colección; si no hay candidatos, derecho pendiente no bloqueante. San Marino es el único candidato actual si se consigue el logro con Bosnia. Un oro para la historia: oro con país sin títulos reales; sin recompensa ni EXP por ahora. Ambos pueden concederse a la vez. Comprobación retroactiva del historial válido después de desbloquear logros. El premio se persiste y no modifica plantilla ni se entrega con plan de edición abierto.
- Pruebas c2140b, c2126 adaptada a nueva sanción, c2140a, c2129, c2134, c2136 y c2138. Generador comprobado con copia temporal del Excel y columnas del usuario; notas intactas. Pendiente validación visual y simulación masiva. Este parche no incluye los bloques de desarrollo, crisis, recurrencia, actualidad ni redacción general.

## C2.1.40a — Primer parche incremental
- Cambio maestro: máximo de oros, al menos uno, empate válido; excluye sancionados y retirados.
- Anfitrión elegible seleccionado: fijo en plantilla, incluso al vaciar; tutorial actualizado.
- Pruebas c2140a y regresión c2138. Pendientes: San Luis, nuevos logros, crisis, desarrollo espontáneo, legado recurrente, sorteos, actualidad, enlaces y narrativa. No es la entrega completa C2.1.40.

## C2.1.39 — Información oculta y resolución del legado
- No revelar el top-3 garantizado del anfitrión durante el acontecimiento. Se conserva la mecánica.
- Neutral: mostrar solamente la decisión Exigir resultados / Cerrar el ciclo; revelar sus consecuencias exactas después de confirmar internamente la elección. La revelación pendiente se conserva al recargar, sin repetir efectos.
- Si un pleno de oros se clasificara como neutral, resolver el legado como bueno (serie positiva de seis oportunidades), sin cambiar la fortuna ni degradar una actuación muy buena. China/tenis de mesa: 200.000 simulaciones, 5.842 plenos, ninguno neutral; índice del pleno +1,928971. Barrido de 253 combinaciones deporte/nota entera: ningún pleno neutral.
- Pruebas cruzadas c2138 ampliadas: información oculta, ambas decisiones, recarga y pleno neutral hipotético. Control documental de cinco versiones desde RTG 02B.

## C2.1.38 — Clasificación obligatoria y legado del anfitrión
- Carrera: anfitrión elegible de la colección clasificado automáticamente; aviso y sustitución aleatoria temporal si falta en plantilla. Sanción total prevalece; veto deportivo restringe únicamente el deporte. Sorteo ordinario sin top-3, reroll protegido y comprobación de emparejamientos legales.
- Acontecimiento único: segunda oportunidad válida desde 1952, o tercera si la segunda fue anterior. Prioridad inferior a San Luis; aplazamiento persistente. Top-3 aleatorio exclusivo del evento. Fortuna del evento respecto a nota previa sin localía; simulación con nota efectiva.
- Cinco ramas, desarrollo estructural separado de datos históricos, series temporales deportivas y nacionales acumulables. Neutral: decisión y objetivo de cuatro oportunidades elegibles o retroceso nacional de dos. Efectos y objetivo no consumidos por sanción impeditiva; deporte ausente tampoco consume los específicos.
- Integración con periódico, hub, plantilla, fuerza, draft manual/automático, guardado/importación/exportación y retroceso. Estado aditivo legadoAnfitrion v1 dentro del guardado v3; recuperación de draft especial y ceremonia. Migración conservadora de oportunidades demostrables.
- Herramienta de pruebas para avanzar hasta el acontecimiento de legado. Se conserva la elección de sedes de C2.1.37 sin ampliarla.
- Pruebas cruzadas c2138 y regresiones recientes superadas; varios scripts históricos ya fallaban en C2.1.37. Pendiente validación visual y calibración deportiva.

## C2.1.37 — Elección de sede y recuperación de banderas
- Candidaturas sin textos de colección ni pistas estratégicas: marco verde discreto para países de la colección, selección independiente con fondo y marca. Pulsar una opción no confirma; se puede cambiar y se conserva al recargar. Jugar confirma la seleccionada o sortea uniformemente entre las tres si no hay selección. Se mantienen sedes ya confirmadas e históricas.
- Campo opcional `candidaturasSede.seleccion`, validado al importar; guardado v3 sin cambio de clave. Herramientas de simulación respetan selección y sorteo.
- Banderas: rutas comunes sin diacríticos, 173 imágenes originales recuperadas de C2.1.35 y dos alias para nombres de sedes (Azerbaiyán/Bielorrusia). El nombre visible no cambia. Bolivia, Eswatini y Madagascar no tenían imagen PNG en la fuente; siguen con alternativa textual.
- Se mantiene el logro de 10 ediciones; presentación a rediseñar posteriormente.
- Pruebas: c2136 actualizado, c2134, c2129 y c2130; sintaxis JS y archivos de banderas de todos los países de la base verificados. Pendiente validación visual y comprobación en la instalación del usuario.

## C2.1.36 — 8 diciembre 2026
- Logro acumulativo Potencia anfitriona: al menos un oro válido con el anfitrión en 10 ediciones distintas; se calcula sobre el historial completo (también partidas anteriores). Recompensa especial visible, sin EXP adicional; umbral provisional centralizado en OBJETIVO_ANFITRIONES.
- Recompensa: elegir una sede por edición futura sin sede confirmada; cronología fija hasta Brisbane 2032 y sedes futuras previamente asignadas intactas. Tres opciones persistentes con el generador y pesos existentes, países distintos si hay suficientes, excluidas Panem y Hogwarts. Se muestra si cada país está en la colección. Confirmación obligatoria antes de iniciar el draft; el efecto anfitrión no cambia.
- Panel de pruebas: Probar elección de sedes futuras. Simula hasta la primera sede futura no asignada (máximo 100 ediciones), guarda los resultados y habilita la recompensa por una marca de prueba persistente, sin fabricar el logro. Usar una copia de la Carrera. Las simulaciones masivas resuelven automáticamente las candidaturas por la primera opción.
- Guardado: campos aditivos candidaturasSede y pruebaEleccionSedes; misma clave y versión 3, importación y retroceso compatibles. Si no hay sede decidida, el periódico reconoce igualmente el año de la próxima edición.
- Pruebas: c2136.cjs (umbral, 32 ediciones reales simuladas, elección, oferta estable, importación, fallo de guardado, retroceso y 2.000 ofertas), regresiones c2129, c2130 y c2134. No validación visual real: Chromium del entorno bloquea navegación local.

## C2.1.35 — 8 diciembre 2026
- Carrera: aviso previo del anfitrión con nota secundaria en cursiva; se ocultan las pistas de color por deporte antes de asignar. El distintivo y la bonificación siguen activos.
- Draft: sin cambios en el sorteo ni garantía de aparición del anfitrión. Si participa efectivamente, su resultado abre la ceremonia; excluidos o retirados no tienen prioridad. El resto conserva el orden calculado por el sistema anterior.
- Ceremonia: barra vertical oculta, desplazamiento conservado y acceso por teclado.
- Desafíos: cuatro plenos nuevos (rojo, naranja, amarillo, verde), diez países, siete deportes, sin reroll; 5/6/7 asignaciones para bronce/plata/oro. Desempate solo por número de asignaciones objetivo. Calendario anterior hasta el 8/12/2026 inclusive; ampliación el 9/12, empezando por los nuevos retos. Respeta el identificador de desafío ya guardado.
- Sin cambios en motor, datos, claves o versión del guardado de Carrera.
- Pruebas: ampliación del script c2134.cjs (C2.1.35), sintaxis JS y cálculo exacto de dificultad. Pendiente comprobación visual en navegador y móvil.

## Base anterior: C2.1.34
Efecto anfitrión temporal, tutoriales separados, bonificación por color, integración con motor, fortuna y periódico. Véanse pruebas y LEEME históricos para versiones anteriores.
