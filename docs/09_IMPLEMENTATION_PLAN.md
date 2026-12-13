# RECAP by HUAU | Plan y puertas de desarrollo

**Foundation 0.5 · 13/12/2026 · Alcance funcional consolidado; arquitectura candidata con evidencia local. No autorización de lanzamiento.**

## Estado actual
Foundation 0.1 en revisión. Ningún código productivo ni cuenta/DB/repo creado. No aplicar parches HUAU a RECAP. Alcance de MVP aprobado preliminarmente; cerrar decisiones con usuario antes de G0. No estimar días de lanzamiento sin validar motor.

| Fase | Entregables | Condición de salida |
|---|---|---|
| F0 producto | PRD, flujos, reglas de origen/privacidad, estados | G0: aprobación de 00–02 y ADR de producto |
| F1 diseño técnico | oracle, estrategia matrices, prototipo/benchmark aislado autorizado por delegación actual, modelo lógico/SQL, API, seguridad | G1: viabilidad runtime y costes demostrados, decisiones de persistencia aprobadas |
| F2 diseño UX | wireframes, sistema visual, prototipo, matriz pruebas | G2: aprobación integral de Foundation v1.0 y de inicio de programación |
| F3 bootstrap | repo independiente, pnpm, CI, local/staging, auth, migrations, fixtures | pruebas verdes, entornos verificados |
| F4 MVP base | landing, onboarding, perfil vacío, jugadores, navegación | accesibilidad y contratos |
| F5 ledger | carga, validación, confirmaciones, idempotencia, outbox, historial | concurrencia, crash tests |
| F6 engine | runtime exacto, snapshots, jobs, proyecciones, replay, confianza/RED | equivalencia oracle + performance |
| F7 operaciones | admin, avisos, privacidad, backups, QA persistente | G3: pruebas de aceptación, autorización piloto |
| F8 beta pública | acceso abierto al estar lista, con consentimiento, observabilidad y análisis de calibración | G4 separado: decidir ranking público |

F1 spike aislado autorizado; primera ronda ejecutada, ver 12. G1 sigue abierto para runtime, persistencia real, seguridad y costes. F2 puede avanzar en paralelo en diseño. Dependencias: no conectar motor productivo a ledger antes de validar aceptación/orden; no lanzamiento sin seguridad/restauración. Cada lote: contrato, diff acotado, pruebas, QA, aprobación, commit, despliegue verificado; no mezclar deuda ajena. Usar branches/PR y protección main, backups y rollback sin force-push ni git reset destructivo. Checkpoints de QA en repositorio; no depender de chat.

## Definition of Done
Funcionalidad cumple aceptación, contratos y permisos; datos migrables, budget medido, errores manejados, logs mínimos, tests reproducibles, documentación y ADR actualizados. CI verde no equivale a despliegue verificado; comprobar versión, health y smoke tests. No publicar una UI que simule un motor inexistente. Release notes separan funcionalidad real de piloto.


## Próximo lote técnico (sin preguntas individuales)
1. Extender oracle a altas tardías, fechas fuera de orden, simetría de equipos, múltiples semillas, validación de features/confianza y RED. 2. Definir codec binario y probar restore/crash/fencing/concurrencia con SQLite, después D1 staging. 3. Medir RED y confidence completos en poblaciones crecientes, coste de blobs/lotes y candidatos runtime con versiones fijadas. 4. Wireframes y prototipo navegable, auditoría visual, pruebas de accesibilidad. 5. Cerrar G1/G2 y congelar Foundation v1.0 antes de bootstrap productivo. No comprar servicios ni tocar HUAU. Sin fecha límite artificial. Las decisiones técnicas reversibles se documentan, las comerciales/legales/matemáticas materiales se agrupan.

## Actualización 0.3
Codec, restore de filtros, guardia SQL local y prototipo de actualización JS compacta: primer spike completado. Sigue abierto G1 para features/confianza/RED, alta tardía, serialización completa, D1/R2 real, concurrencia, cuotas y rendimiento end-to-end. No programar producto ni activar gasto aún.


## Actualización 0.5
Se propone avanzar hacia bootstrap local UI y dominio sin publicar ni conectar motor incompleto, tras aceptación de orientación visual. G1/G2 continúan abiertos para integración, producción y Foundation 1.0; no confundir bootstrap local con beta. Ver 15.
