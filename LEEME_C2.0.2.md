# C2.0.2 — El periódico olímpico
Copia independiente de C2.0.1. Abrir index.html o servir la carpeta localmente. Para conservar una Carrera en curso usar la misma ubicación/origen del prototipo previo y sustituir sus archivos; no mezclar con la versión publicada. La clave de guardado de C2.0.1 se conserva. Portadas desde la primera edición jugada con esta versión; no se reconstruyen noticias antiguas.

Periódico en el hub: última portada, flechas, indicador de ediciones sin leer. Tres titulares destacados y resto en interior. Agrupa acontecimientos por país/deporte y los globales en un balance. Cinco estilos por año histórico: hasta 1936, 1948–1972, 1976–2000, 2004–2024 y 2028+. Noticias ficticias reutilizadas en Carrera, con filtro de anacronismos y exclusión de escándalos asociados a países reales. No cambia el motor ni la EXP. Récords, logros y primeras medallas/oros salen de la información registrada.

Base de datos: JS del usuario incorporado sin alteraciones, Excel del prototipo sincronizado con las notas y los ID materializados como enteros para que Python pueda leerlos sin recalcular fórmulas. No sustituir el Excel maestro del usuario con esta copia si contiene otros cambios de trabajo.

Pruebas: node pruebas/c201.cjs. Incluye registro, persistencia, agrupación, eras y navegación en DOM simulado. No se pudo validar una partida visual completa en Chromium (arranque sin respuesta).
