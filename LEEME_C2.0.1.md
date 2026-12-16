# Road to Gold — C2.0.1 · Prototipo independiente

## Cómo jugar
Descomprime el ZIP en una carpeta nueva, distinta de la publicada. Abre `index.html` o sirve la carpeta con `python -m http.server 8000` y visita `http://localhost:8000`. En el menú principal selecciona Modo Carrera. Elige España, Francia o Japón, continúa el tutorial y juega Atenas 1896. En el hub encontrarás **Plantilla activa** y **Colección de países**.

## Reglas y decisiones provisionales
- La colección se conserva en `paisesDesbloqueados`; `plantillaActiva` es un array independiente de 10 códigos. `potenciaInicial` guarda la decisión inicial, que solo puede tomarse una vez por Carrera.
- Países comunes: Etiopía, India, México, Argentina, Austria, Taipei, San Marino, Fiji y Cuba.
- El pack se incorpora a la colección y a la plantilla. Los desbloqueos posteriores solo incorporan a la colección. Para cambiar el roster, retira un país y añade otro; guarda al completar 10 plazas. Cancelar descarta los cambios. La plantilla se mantiene entre ediciones y se cierra antes de presentar los deportes.
- Siete deportes iniciales disponibles de Atenas: atletismo, natación, gimnasia, ciclismo, esgrima, tenis y tiro. No se inventan valoraciones para lucha ni halterofilia. Tras nuevos desbloqueos, se mantienen atletismo/natación y se sortean las otras disciplinas sin selección manual.
- Se conserva provisionalmente la EXP, los ocho niveles y la ampliación a ocho participantes de la beta. Para evitar recompensas duplicadas, los deportes de nivel 4/6/7 pasan a remo/piragüismo/escalada. El sorteo de nivel 7 pasa a Kenia/Bulgaria/Nueva Zelanda. Los logros específicos de España y Baloncesto se muestran cuando ese contenido está desbloqueado. No se ha diseñado todavía la progresión definitiva ni se añade presupuesto.
- Se mantienen datos, motor 2.1, noticias, laboratorio, cinco colores, amarillo luminoso y modo daltónico de la última cadena de parches disponible.

## Aislamiento
- Guardado de Carrera versión 2 en `rtg_c201_estadoCarrera`; no migra ni lee la Carrera beta. Récords, desafío diario y ajuste daltónico también tienen claves independientes. El prototipo no inicializa Analytics de producción.
- Se incluye el juego completo, no un parche para copiar sobre producción. La publicación y el ZIP original permanecen intactos.

## Verificación
`node pruebas/c201.cjs` ejecuta pruebas del modelo y 6.000 simulaciones reproducibles (2.000 por potencia). Comprueba selección única, capacidad, rechazo de duplicados/países no desbloqueados, separación colección/plantilla, guardado y recarga, motor y registro de edición, ampliación a 8 deportes, aislamiento del guardado y pool de Partida rápida. Utiliza DOM simulado; no sustituye una prueba visual.

Resultados de balance (draft condicionado; desempate por nota oculta y tamaño; sin reroll): España 12,86 medallas/4,11 oros; Francia 18,75/6,97; Japón 17,58/6,03. Rojos medios 0,88/0,81/0,85 respectivamente. Francia/Japón siguen por encima de la referencia inicial de unas 10 medallas.

Se comprobó sintaxis de todos los JavaScript y ausencia de IDs HTML duplicados. Chromium bloqueó la navegación local en el entorno de desarrollo, por lo que queda pendiente validar visualmente la interfaz y una partida completa en navegador real. Tampoco se verificaron de extremo a extremo todos los modales de niveles posteriores ni el Desafío diario.

No se han modificado los archivos de notas (el ZIP de base conserva Japón 2 y Fiji 1 en Atletismo; las decisiones posteriores de RTG 04 —Japón 3 y Fiji 0— están pendientes de integrarse en la base de datos oficial). La especificación recibida terminaba en «Inicialmente participan 7 países por»; el resto no se ha supuesto.
