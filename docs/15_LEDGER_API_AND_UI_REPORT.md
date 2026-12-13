# RECAP Foundation 0.5 — Registro transaccional, contrato API y prototipo
13/12/2026. Entrega experimental local. No desplegar el SQL ni el HTML como aplicación de producción. Las decisiones anteriores aprobadas permanecen vigentes. El ZIP del algoritmo y el de identidad son los originales sin modificar.

## 1. Contrato de orden y estado
Confirmar en orden de aceptación (accepted_seq monotónico, asignado al completar unanimidad), no en orden de played_at: coincide con el ledger histórico de la referencia (motor anterior, no implementación M4). La fecha real gobierna ventanas de 30 días, RED e inactividad. No se admite juego anterior a lanzamiento efectivo. 20 días desde creación, límite exclusivo; 48 h desde confirmación para solicitar anulación unánime. El plazo para completar votos de anulación sigue pendiente de detalle operativo. No corregir un resultado confirmado mediante resta de delta. Una anulación requiere replay exacto desde checkpoint anterior. No se implementó anulación en este nuevo spike; los laboratorios anteriores prueban partes de la reconstrucción.

Estados internos: pending → rejected | expired | accepted → applied → voided (el último mediante publicación de replay, no probado aquí). accepted significa confirmación unánime y trabajo pendiente, no rating publicado. Lecturas de pendientes vencidos no escriben; una nueva carga exacta puede liberar la huella de uno vencido si aún es elegible. Huella canonicaliza equipos, invierte los marcadores si se invierten lados, incluye modalidad, formato, best_of y fecha/hora; no pretende detectar duplicados con distinta hora. Reintentos de envío con clave igual y hash igual devuelven mismo ID; si hash diferente, conflicto. Rechazo definitivo, sin edición de aprobaciones; nuevo partido requiere todas las confirmaciones nuevas.

## 2. Spike SQLite reproducible
`lab/ledger/schema.sql`, `probe.py`, `measure.py`. Ejecutar con Python 3 estándar en esa carpeta: `python probe.py && python measure.py`. Usa archivos temporales, WAL y dos conexiones independientes en carrera de últimas aprobaciones. La autorización del laboratorio es actor explícito, no cookies reales. El servicio de producción obtendrá identidad desde sesión y verificará estado de cuenta. Los triggers de decisión comprueban plazo y estado, y generan aceptación y job en la misma transacción. La publicación comprueba versión esperada y primer job pendiente; aborta toda transacción si falla. La prueba simula un blob por nombre, no guarda matrices ni verifica contenido en R2. Escrituras de proyecciones, lease con fencing distribuido, replay por generación y entrega de cola no se implementaron aquí. No es una migración D1: Python usa BEGIN IMMEDIATE, que requiere adaptar a batch D1, precondiciones y triggers probados remotamente. No exponer ejecución SQL directa.

24 escenarios locales pasaron: ver `run.log` y `results.json`. Incluyen última aprobación concurrente, intento ajeno, repetición, conflicto de payload, duplicado con lados invertidos, rechazo, vencimiento, reenvío tras rechazo/vencimiento, marcadores, 30 días, fecha de lanzamiento, jugador inexistente, fechas tardías, fallo antes de commit, recibo duplicado, publicación obsoleta y fuera de orden.

## 3. Consumo
`measure.py` construye historia artificial de 100/1.000/10.000 partidos aplicados (no temporadas realistas), cuenta instrucciones de máquina virtual SQLite con progress handler de un paso. Antes de corregir el predicado del índice parcial, el envío requería 1.055/3.755/30.755 instrucciones. Después, los resultados son:

| Operación | 100 | 1.000 | 10.000 |
|---|---:|---:|---:|
| Alta de dobles | 767 | 767 | 767 |
| Confirmación intermedia | 167 | 167 | 167 |
| Última confirmación + job | 576 | 576 | 576 |
| Publicación mínima | 259 | 259 | 259 |

Índice parcial de fingerprint y cola pendiente; no recorrido lineal del historial en esos escenarios. VM steps no son rows read, coste monetario ni número de requests D1. No incluyen auth, indicadores, proyecciones, R2, cola, auditoría completa ni latencia. Presupuestos v0.4 siguen candidatos; registrar meta de D1 en pruebas end-to-end. Evitar índices redundantes; no añadir escritura por visita.

## 4. Contrato HTTP candidato de implementación
Todos los endpoints /v1/app y /v1/admin requieren autenticación, admin también rol server-side. Respuestas de lectura no provocan cálculos ni escrituras. Timestamps UTC ISO-8601 en transporte, epoch en spike; formato unificado antes de migración. DTO devuelve solo campos públicos deportivos a otros usuarios. No exponer fechas de nacimiento ni correo de otros jugadores. Rating null hasta quinto partido por modalidad. RED único, etiqueta y fecha de corte. Confianza singles sin porcentaje mientras no exista validación específica. Los endpoints anteriores de 04 son conceptuales; este mapa concreta su prefijo y estructura como candidato, no implementación HTTP.

| Ruta | Entrada / salida esencial |
|---|---|
| GET /v1/app/me/dashboard?mode=doubles | profile, rating summary, counts, limited notices, recentMatches, generation/asOf; un resumen autenticado, sin consulta global |
| GET /v1/app/players?q=&country=&cursor=&limit=20 | items[id,publicCode,displayName,location,rating], nextCursor; mínimo de caracteres o ID exacto; recientes propio en endpoint separado si conviene |
| GET /v1/app/players/:id?mode=singles | DTO deportivo, asOf, sin PII |
| GET /v1/app/matches?mode=&status=&cursor=&limit=20 | items, nextCursor; keyset, no N+1 |
| GET /v1/app/players/:id/matches?mode=&cursor= | historial aplicado visible a autenticados; pendientes/rechazos solo participantes |
| POST /v1/app/matches | mode, format, bestOf, teams[2], games[[a,b]], playedAt, timezone; Idempotency-Key; 201 pending, repetición 200 mismo recurso |
| POST /v1/app/matches/:id/decision | decision accept/reject; actor de sesión; devuelve status + missing; 409 si conflicto |
| POST /v1/app/matches/:id/void-requests | solicitud en plazo; diseño aprobado, implementación pendiente |
| POST /v1/app/void-requests/:id/decision | accept/reject; unanimidad; implementación pendiente |
| POST /v1/app/notices/:id/read | evento idempotente; los pendientes no desaparecen hasta resolución |
| GET /v1/admin/aggregates?period=&country= | agregados precalculados + asOf |
| GET /v1/admin/jobs?status=&cursor= | operativa, sin blobs ni secretos |

Errores estructurados {code, message, requestId}; 400 formato inválido, 401 sesión, 403 permiso, 404 recurso no visible, 409 conflicto/duplicado, 422 dominio inválido, 429 límite, 503 temporal. No afirmar éxito si motor no publicó. Reintentos solo con claves estables; cola no es autoridad. Prever versión de esquema y motor en proyección. Validar DTO y scopes en servidor; no confiar en IDs de actor de cliente.

## 5. Prototipo navegable
`prototype/index.html`, autocontenido sin dependencias externas, con wordmark blanco original y #AAFF00. No solicita credenciales, no usa persistencia, no llama al motor, no envía datos. Landing, login de demo, perfil singles/dobles, jugador provisional, búsqueda, registro y revisión, historial, aceptar/rechazar y avisos, vista de ajustes ilustrativa. Valores, usuarios y resultados ficticios; perfiles ajenos no incluyen historial en esta maqueta. Tipografía del sistema por ahora, no auditoría de las apps de referencia. No es una implementación React ni PWA instalable. El admin, alta real, anulación, privacidad y estados completos quedan para etapas siguientes. Navegación y layout candidatos; sin aprobación visual definitiva.

`prototype/test_ui.py` usa Playwright y Chromium local. La política del navegador de laboratorio bloqueó file://; se verificó el mismo HTML mediante set_content. Durante QA se detectó colisión de nombre JS `matches` con método de elemento DOM en un handler; corregida y smoke verde. Prueba landing, login demo, modalidad, búsqueda, provisional, validación jugadores, registro/revisión, rechazo y aviso. Perfil sin scroll horizontal a 360, 390, 768 y 1280 px. No es QA Safari real ni auditoría accesibilidad integral. Capturas en `prototype/*.png`. Para abrir fuera del entorno, guardar el HTML y abrirlo en navegador; si iOS muestra una vista estática, usar navegador de escritorio o servir localmente con Python HTTP server. No alojar públicamente como beta.

## 6. Paso a desarrollo
Propuesta: no continuar indefinidamente diseñando laboratorios. Iniciar bootstrap local de React/TS/Vite, contratos de dominio y estructura de rutas después de aprobar la maqueta como orientación visual, manteniendo G1/G2 explícitos. Separar interfaz/fixtures de integración real del motor. Antes de cualquier despliegue: verificar minors HUAU y textos, fijar entorno y versiones; crear recursos RECAP aislados solo con autorización, probar D1 batch, R2, Queues y límites reales Free; completar port y equivalencia de features/confianza/RED y altas tardías; resolver singles; probar anulación/seguridad/recovery. La Foundation v1.0 no está congelada, no se creó repo ni recursos y no se contrató nada. La aprobación de bootstrap local no equivale a lanzamiento. No modificar HUAU.
