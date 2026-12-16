# C2.0.4 — Criterio editorial

Base: C2.0.3. Sin cambios en motor, datos, reglas de récords, EXP, logros, guardado ni estilos. Las portadas antiguas no se reescriben.

- Las previas y desenlaces del simulador entran en la mesa de redacción incluso con rendimiento neutro. Prioridad editorial mayor que marcas jóvenes. Los casos con narrativa propia conservan ese enfoque salvo grandes hitos que pueden combinarse.
- Los récords con menos de cinco defensas se guardan como datos, no como titulares ni como coletillas numéricas. El umbral es provisional; no afecta al registro deportivo. Los logros de récords rutinarios también se conservan sin titular automático.
- La crónica general compara con la mejor edición anterior por medallas (desempate por oros), enumera los deportes sin metal y destaca sorpresas, decepciones o la mayor cosecha deportiva. Los grandes logros generales pueden ocupar su lugar e incorporar contexto.
- Se archivan previas y desenlaces originales y todos los récords de la edición; versión de redacción 2.

Pruebas: `node pruebas/c201.cjs` y `node pruebas/c204.cjs`. La segunda sustituye las expectativas editoriales de c203.cjs. Incluye escenario España/Tenis con previa real del catálogo, desenlace neutro y dos récords jóvenes, y crónica de conjunto. Muestras generadas en MUESTRAS_C2.0.4.md. No se ha comprobado visualmente en navegador.

Instalación: sobre la copia C2.0.3, extraer el parche manteniendo las rutas. No sustituir la versión publicada.
