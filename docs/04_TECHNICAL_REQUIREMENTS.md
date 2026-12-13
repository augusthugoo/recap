# RECAP by HUAU | Arquitectura y contratos técnicos

**Foundation 0.5 · 13/12/2026 · Alcance funcional consolidado; arquitectura candidata con evidencia local. No autorización de lanzamiento.**

## Stack base propuesto
React + TypeScript + Vite, pnpm monorepo, Workers para API y static assets, D1 SQLite + Drizzle, Better Auth para cuentas y sesiones, Brevo para correo transaccional, R2 opcional para avatars y estado binario, Zod, Vitest y Playwright, GitHub CI/CD. PWA responsive sin necesidad de app nativa. Reutilizar experiencia HUAU, no copiar su código o base productiva automáticamente. Versiones concretas y compatibilidad con Mac/CI se fijan antes de bootstrap; Node 22.16.0 fue referencia HUAU, no se presupone compatible con dependencias nuevas.

```
apps/web          interfaz y rutas
apps/api          HTTP Worker, auth, DTO, repositorios
packages/domain   reglas de partido, estados, contratos
packages/db       schema y migraciones
packages/engine-contract  interfaces, serialización y versiones
engine-reference  ZIP original inmutable fuera del bundle público
engine-runtime    implementación equivalente (runtime por aprobar)
packages/ui       tokens/componentes, accesibilidad
fixtures/ tests/ docs/ ops/
```
Frontend no accede directo a D1 ni conoce modelo interno. API no ejecuta RED ni replay dentro de una lectura. Motor consume hechos aceptados y produce proyecciones. El runtime Python de laboratorio usa numpy/scipy/pandas/networkx/joblib: **no se asume que pueda desplegarse tal cual en Workers**. Preferir candidato Python aislado con NumPy/joblib/NetworkX, Workers solo API y auth; comparar runtime container o servicio privado y port TS/WASM solo si justificado; no dividir matrices por comunidades artificialmente. No añadir colas/DO/servicios pagos sin justificar necesidad. D1 `batch()` transaccional reduce viajes, no rows read; necesidad de serialización y CAS ver 03.

## API preliminar (P)
| Método y ruta | Contrato |
|---|---|
| GET /v1/me | identidad + configuración mínima |
| GET /v1/players?q=&cursor=&limit= | proyección pública autorizada, cursor opaco |
| GET /v1/players/:id?mode= | estado visible y asof, no features internas |
| GET /v1/matches?status=&mode=&cursor= | historial propio, paginado |
| POST /v1/matches | mode, format, bestOf, playedAt, teams, games, idempotency key |
| GET /v1/matches/:id | autorizado, detalle + status |
| POST /v1/matches/:id/decision | approve/reject, revision, clave idempotente |
| POST /v1/matches/:id/void-requests | razón, idempotencia |
| POST /v1/void-requests/:id/vote | approve/reject |
| GET /v1/notifications?cursor= | avisos propios |
| POST /v1/notifications/:id/read | marca idempotente |
| PATCH /v1/me/profile | campos permitidos, validación |

Contratos JSON tipados; cursor estable y validado; máximo 20 por defecto/50 máximo (P); errores `code`, `requestId`, mensajes traducibles, sin stack. HTTP 401/403/404/409/422/429/503 según caso; 202 o estado explícito para procesamiento pendiente. No utilizar GET para escrituras o sincronizaciones. Auth endpoints oficiales del adaptador y cookie segura same-origin. `mode` enum singles/doubles. Valores no visibles se devuelven null y estado, no rating oculto en payload. Proyecciones con generación y `calculatedAt`.

## Ejecución y ambientes
Local D1 + fixtures y simulador de correo; staging con cuenta/proyecto, D1/R2/secrets separados de producción (misma cuenta RECAP si presupuestos compartidos son aceptables); production solo con aprobación. Identificadores de cuenta/base verificados por script guard antes de migrar. Nunca asumir que `--env staging` garantiza seguridad. Preview no recibe credenciales de prod. CI typecheck, lint, unit, integration, build, e2e, migrations fresh/upgrade. Deployment controlado y rollback de código compatible con esquema; cambios destructivos en fases y backup/restauración probada. Secrets vía CI/Cloudflare, nunca git. Observabilidad con correlation ID sin PII; salud del motor y cola. No se creó ninguna cuenta ni repositorio en este trabajo.

## Correo
Brevo con API key y remitente de RECAP verificado, SPF/DKIM/DMARC según proveedor y dominio. Outbox persistente, envío solo tras commit, retry limitado y dedupe lógico; proveedor puede entregar dos veces ante fallo ambiguo, no garantizar exactamente una entrega. Correo no modifica resultados directamente: enlace a sesión autenticada. Medir cuota; no enviar por navegación. Sin correo ni push de actividad deportiva; Brevo solo auth/seguridad y soporte importante.


## Decisiones técnicas delegadas y límites
Workers/D1/R2 con API privada; motor Python fuera del proceso de lectura y del request de confirmación. Workers tienen 128 MB de memoria incluso en plan pago (docs consultadas 12/12/2026); no prometer ejecutar matrices densas de 5k+ dentro de Workers. Evaluar Cloudflare Containers y alternativa de servicio Python persistente, costes y cold start antes de contratar. No se ha contratado nada. Un escritor por modalidad con bloqueo/fence persistido; eventos en ledger y job atómicos, reintentos idempotentes; transporte elegido tras spike. D1 batch transaccional, CAS no-op no basta: diseñar condición que aborte toda publicación stale y probarla. R2 con blobs inmutables antes de commit; limpieza de huérfanos fuera del hot path.
Endpoints adicionales: GET /v1/me/dashboard (resumen + avisos limitados), GET /v1/players/:id/matches (solo autenticado y DTO deportivo), GET /v1/admin/aggregates (rol admin), GET /v1/admin/jobs (rol operador). Primer render una solicitud autenticada coalescida; GET sin mutaciones. DTO response incluye processed_through y asof; rating null hasta 5. No exposición de secretos ni features. Operaciones administrativas de anulación requieren motivo y auditoría. Referencias: https://developers.cloudflare.com/workers/platform/limits/ ; https://developers.cloudflare.com/containers/platform/limits/ ; https://developers.cloudflare.com/d1/sql-api/sql-statements/ .

## Actualización 0.3 (prevalece sobre candidato 0.2)
Primera ruta de runtime: JavaScript Float64Array triangular en Workers, con Python como oracle. Runtime externo queda alternativa, no dependencia inicial. Pruebas remotas de CPU 10 ms, memoria y pipeline completo aún pendientes. R2 uso bajo cuota candidato, no activar facturación.


## Actualización 0.4
Pipeline candidato de jobs duraderos y colas con IDs pequeños, generación inmutable de RED y publicación con guardia. Ver 14; Free first, sin contratación.


## Actualización 0.5
Mapa de API candidato y DTO en 15. Requiere adaptación de transacciones a D1, verificación de seguridad y cuotas remotas. No código productivo.
