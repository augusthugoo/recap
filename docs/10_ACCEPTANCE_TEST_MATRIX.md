# RECAP by HUAU | Matriz de aceptación

**Foundation 0.5 · 13/12/2026 · Alcance funcional consolidado; arquitectura candidata con evidencia local. No autorización de lanzamiento.**

Cada prueba indica resultado esperado, no ejecutado. U=unit, I=integración, E=e2e, P=performance, S=seguridad, O=oracle. P0 bloquea piloto. Datos exclusivamente ficticios hasta autorización.

| ID | Prioridad/tipo | Escenario y resultado esperado |
|---|---|---|
| A01 | P0 E | Alta, verificar, retomar onboarding, país/región requeridos donde existan; localidad opcional; identidad única |
| A02 | P0 S | Recuperar correo desconocido no revela existencia; sesión revocada no muta |
| A03 | P0 E | 0–4 partidos por modalidad: API y UI sin rating; 5.º visible provisional |
| A04 | P0 I | Singles 2 y dobles 4 distintos, usuario incluido; duplicado jugador falla |
| A05 | P0 U | Cuatro formatos, win-by-two, 11–9/12–10 válidos, 11–10/15–0 inválidos a 11 |
| A06 | P0 U | BO3 termina a 2 victorias; 3.er juego tras 2–0 rechazado; cuenta 1 |
| A07 | P0 I | Aprobaciones 2/4 unánimes, autor incluido, ajeno 403 |
| A08 | P0 I | Dos últimas aprobaciones concurrentes crean una aceptación/job/seq |
| A09 | P0 I | Reintento misma key/body devuelve mismo recurso; key/body distinto conflicto |
| A10 | P0 I | Invertir A/B y parciales detecta duplicado; rematch legítimo permitido |
| A11 | P0 I | Fecha futura rechazada; borde 30 días desde juego, 20 desde registro, fecha efectiva lanzamiento; vencido no puntúa |
| A12 | P0 I | Rechazo no aplica; nueva carga requiere nuevas aprobaciones |
| A13 | P0 O | Confirmación tardía respeta accepted_seq, no played_at; inactividad usa fecha real |
| A14 | P0 O | Fixture M4 por paso reproduce mu, cov, deltas, counts, predicción dentro de tolerancia |
| A15 | P0 O | Pareja 3.5/6.0, repetición y rotación; reproducir oracle y reportar sesgo residual |
| A16 | P0 O | 11–0 vs 11–1, victoria pobre y derrota favorable, pesos y BO3 equivalentes |
| A17 | P0 O | Alta tardía conserva cov y prior; modos aislados; jugador ajeno mu no cambia |
| A18 | P0 O | Auxiliares fast/medium y 16 features, salida confidence y visibilidad equivalentes |
| A19 | P0 O | RED reproduce 13 invariantes, 50 vs 500, países, pendientes, independencia marcador |
| A20 | P0 I | Crash antes/después de snapshot y commit; stale fence aborta todas escrituras |
| A21 | P0 I | Reintento tras commit no aplica dos veces; recibo persistido; jobs no perdidos |
| A22 | P0 I/O | Anulación solicitada ≤48 h, no unánime no cambia; unánime replay orden aceptación y proyecciones coherentes; excepción admin auditada |
| A23 | P0 I | Lectura concurrente durante replay muestra generación vieja completa o nueva completa |
| A24 | P0 S | Usuario no consulta recurso privado de otro, no altera origen, no invoca admin |
| A25 | P0 S | PII no aparece en búsqueda ni caches; payload/SQLi/XSS rechazados; rate limit |
| A26 | P1 E | Sin red guarda borrador, retry no duplica; errores accesibles y recuperables |
| A27 | P0 I | Aviso interno post evento, dedupe; sin correo deportivo; auth correo independiente |
| A28 | P0 P | Perfil jamás ejecuta motor; budget de 07 medido a 1k/10k/100k filas |
| A29 | P0 P | Búsqueda/historial keyset estable, sin N+1; consumo y payload registrados |
| A30 | P0 P | Engine y RED benchmark cardinalidad, CPU/memoria/storage/replay; no OOM ni datos perdidos |
| A31 | P0 I | Restore D1 y snapshots consistentes; hashes y secuencia verificados |
| A32 | P0 S | Staging sin prod bindings/secret; migración con target erróneo aborta |
| A33 | P1 E | 360px, desktop, teclado, foco, contraste, textos largos, sin scroll horizontal |
| A34 | P0 E | Ranking público desactivado tanto UI como API; no datos oficiales inventados |
| A35 | P0 E | Aviso de piloto/limitaciones, términos/privacidad, export/baja según política |
| A36 | P0 I | Admin auditado puede reintentar y autorizar anulación excepcional con replay, nunca ajustar mu ni aceptar en nombre de otro |
| A37 | P0 O | Inactividad no cambia mu; recalcular confianza/RED según asof aprobado |
| A38 | P1 E | Assets logo correctos y #AAFF00; fuentes locales; no duplicar navegación |

## Registro QA
Cada ejecución: ID, commit, environment y DB id no secreto, fixture/hash, fecha, resultado, logs y responsable. Estados NOT_RUN/PASS/FAIL/BLOCKED; no cambiar expected para aprobar un test. Automatizar unit/integration/oracle/CI y persistir e2e manual. Regresión de funciones existentes por lote. G3 exige P0 PASS y P1 con excepción explícita. G4 no se deriva automáticamente de G3; evidencia estadística real y aprobación adicional.


## Extensión de aceptación 0.2
A39 P0: anónimo solo landing/legal/auth; sesión válida abre perfil; CTA registrar retoma destino; historial ajeno requiere auth. A40 P0: sin cuenta no se puede seleccionar jugador; nada de invitaciones pendientes. A41 P0: avisos en perfil persisten hasta lectura/resolución, no push/mail; no consultas de polling. A42 P0: campos ISO sin D1 en catálogo; localidad libre normalizada; nacimiento privado y flujo menor según política. A43 P0: admin agregados con watermark y actualización idempotente, sin PII. A44 P0: cancelación ordinaria y solicitud en plazo; rechazo de voto deja válido; ningún delta inverso manual. A45 P0: RED único país, confianza singles no fingir calibración. A46 P0: bloque merge y altas, codec/restart/replay equivalentes oracle; A47 P0: límites por endpoint verificados en D1, CPU/mem y coste en runtime candidato. A48 P0: beta pública solo desde lanzamiento configurable; no fecha fija.
Evidencia parcial de laboratorio (no marcar tests integrales PASS): A14/A22/A30 prototipo de M4 y replay de mu/cov/counts; A19 13 tests RED originales PASS; A18 smoke confianza, sin equivalencia features completa; A28/A29 SQL local planes indexados (no D1). El resto sigue NOT_RUN/BLOCKED. Ver 12 y resultados brutos.

## Evidencia 0.3
Seis restores/replays de filtros y seis pruebas de fallo local pasaron; cuatro escenarios de equivalencia JS final pasaron. No cerrar tests de runtime, D1/R2, concurrencia real o confianza/RED; evidencia en doc 13.


## Actualización 0.5
24 pruebas adicionales locales de ledger y smoke de navegación Chromium verificados en 15. No sustituyen pruebas integrales de aceptación, D1, R2 ni motor.
