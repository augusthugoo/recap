# RECAP by HUAU | ADR y decisiones

**Foundation 0.5 · 13/12/2026 · Alcance funcional consolidado; arquitectura candidata con evidencia local. No autorización de lanzamiento.**
| ID | Estado | Decisión |
|---|---|---|
| ADR-001–007 | A | Marca, independencia, M4/Confianza/RED congelados, prior 3.500, cinco partidos, unanimidad, orden aceptación, optimización |
| ADR-008 | A | Beta pública cuando lista, sin fecha fija, no ranking; solo partidos desde lanzamiento |
| ADR-009 | A | 30 días retrospectivos, 20 días confirmar, 48 h solicitud anulación, unanimidad, admin excepcional y replay |
| ADR-010 | A | Mobile-first PWA; sesión persistente al perfil, cuatro destinos; perfiles/historial autenticados |
| ADR-011 | A | Todos con cuenta, rechazo terminal, avisos internos sin push/mail |
| ADR-012 | A | País/región ISO estático, localidad libre; estadísticas admin agregadas; menores como HUAU con verificación legal |
| ADR-013 | T candidato | Bloques exactos por componente + kernel en franjas, evidencia local; sin truncar correlaciones |
| ADR-014 | T candidato | Motor Python separado de API, blobs R2 y manifiestos D1; no contratar runtime hasta medir coste |
| ADR-015 | T candidato | RED único por persona/país, mixto modalidades, conforme al laboratorio |
| ADR-016 | T candidato | Índices de prefijo y keyset; agregados diarios, notificaciones por eventos, presupuesto por endpoint |
| ADR-017 | T candidato | Tema oscuro inicial, Montserrat autoalojada, componentes compartidos; revisión visual pendiente |
| ADR-018 | T candidato | Solicitud de anulación vence 20 días desde solicitud si no unanimidad; no cambia partido; reversible, documentado |

A = acuerdo de usuario. T = decisión técnica/de UX delegada, provisional hasta pruebas. No cambiar matemática sin aprobación explícita. Reemplaza D01–D06/D14/D15 del borrador original en lo resuelto; D07–D13 continúan como gates de ingeniería.

## Bloqueos / preguntas agrupadas (no requieren respuesta ahora)
- G1: runtime Python desplegado, memoria, latencia, coste, codec y recuperación, fencing/atomicidad D1, benchmarks RED a escala, confianza singles sin calibración específica, alta tardía, datos reales. Si singles no se valida, solicitar decisión explícita sobre mostrar «en validación» en beta en lugar de un número no respaldado.
- G2: referencia visual actual, prototipo y contraste, revisión integral. No afirmar aprobación final de pantallas.
- G3: inspeccionar reglas de menores/privacidad HUAU y adaptación jurídica, dominio/remitente/infraestructura, autorización de gasto (si necesario), fecha efectiva de lanzamiento. No solicitar nada de esto mientras no sea necesario.
- No abrir cuentas ni modificar producción HUAU; no iniciar código productivo hasta G1/G2. Mantener versiones del motor y ledger; ranking posterior requiere evidencia real.

Registro: ID, fecha, estado, evidencia, alternativas, decisión, consecuencias, pruebas, dueño. Toda modificación matemática requiere oracle, regresión y autorización separada.

## ADR-019 — Free First (A, 12/12/2026)
250 registrados escenario inicial favorable, evaluar conectividad completa; 500/1000 crecimiento. Priorizar cuota cero, evaluar gasto cuando la escala lo justifique; autorización previa.
## ADR-020 — Triángulo compacto y runtime JS (T candidato, supersede ADR-014 en preferencia runtime)
Python oracle intacto; JS primero con evidencia local, sin servidor externo obligatorio. Codec triangular sin pérdida y recibo/guardia transaccional para publicación, R2 candidato. G1 abierto. No decisión matemática nueva; no cambio de fórmulas.


## Actualización 0.4
ADR-021 (T candidato): exportar inferencia congelada de dobles a JS, sin reentrenar. ADR-022 (T candidato): RED por etapas, optimización exacta por conjuntos compactos; candidato Queues con ledger duradero; ver 14. G1 sigue abierto.


## Actualización 0.5
ADR candidato: aceptación y job atómicos mediante triggers y transacción; adaptador D1 pendiente. Huella canónica e idempotencia, aceptación en orden confirmado. Maqueta HTML no productiva; aprobación visual pendiente. Ver 15.
