# RECAP by HUAU | Modelo de datos

**Foundation 0.5 · 13/12/2026 · Alcance funcional consolidado; arquitectura candidata con evidencia local. No autorización de lanzamiento.**

## Separación de capas (P)
D1 es autoridad de cuentas, hechos deportivos, aprobaciones, orden de aceptación, auditoría y proyecciones de lectura. Estado matemático completo vive en un almacén de snapshots evaluado en G1; D1 guarda manifiestos/versiones y estado visible. R2 candidato para blobs binarios de matriz y checkpoints; no asumimos transacciones distribuidas. No una fila por celda de matriz en D1. No usar JSON gigante para búsqueda pública; normalizar los hechos y materializar consultas calientes. Todos los tiempos UTC; zona para presentación.

| Tabla lógica | Campos esenciales y claves |
|---|---|
| auth_* | esquema Better Auth fijado, cuentas/sesiones/verificaciones, separado de datos deportivos |
| player_profiles | id, user_id UNIQUE, first_name, last_name, search_name, public_code UNIQUE, country_iso, subdivision_iso, locality_text, locality_key, status, created_at; birth_date y campos privados en tabla restringida |
| matches | id, author_id, mode, format, best_of, played_at, timezone, origin, status, fingerprint, revision, created_at, expires_at, accepted_at, applied_at, accepted_seq UNIQUE nullable |
| match_participants | match_id, player_id, side A/B, position; PK(match_id,player_id), UNIQUE(match_id,side,position) |
| match_games | match_id, game_no, points_a, points_b; PK(match_id,game_no) |
| match_confirmations | match_id, player_id, decision, at, match_revision; PK(match_id,player_id,match_revision) |
| match_void_requests / votes | id, match_id, status, requester, reason, times; votes UNIQUE(request_id,player_id) |
| rating_state | player_id, mode, generation, mu, count, last_played_at, confidence nullable, asof, model_version; PK(player_id,mode,generation) |
| rating_history | player_id, mode, generation, accepted_seq, match_id, before/after, delta, visibility flags; PK(player_id,mode,generation,accepted_seq) |
| network_state | player_id, scope, generation, RED, asof, version; PK(player_id,scope,generation) |
| engine_manifest | scope, mode, version, generation, last_seq, state_uri, sha256, created_at, status; current pointer guarded by version |
| processing_jobs | id, event_id UNIQUE, type, seq, status, attempts, next_attempt_at, lease/fence, error_code |
| idempotency_keys | actor, operation, key, request_hash, resource_id, expiration; UNIQUE(actor,operation,key) |
| notifications | id, recipient, event_key UNIQUE per recipient, match_id, kind, created_at, read_at; outbox solo auth/seguridad si necesario |
| audit_events | id, actor, action, entity, request_id, reason, at, metadata mínima; append-only |

El esquema es conceptual, no migración ejecutable. Posibles auxiliares de features: contador por rival/compañero, residual rolling y fechas, solo si pruebas de equivalencia demuestran exactitud; alternativamente mantenerlos junto al estado de motor. `generation` permite replay sin exponer resultados parciales; limpiar generaciones viejas según política aprobada y backup.

## Índices por consulta
- `player_profiles(status,search_name,id)` según plan real y filtros; normalizar búsqueda en escritura, evitar `%texto%`. Si se necesita país como filtro frecuente, evaluar índice compuesto país+nombre. Exact match de código por UNIQUE.
- `match_participants(player_id,match_id)` para acceso/historial; si el plan ordena o escanea demasiado, proyección `player_match_index(player_id,mode,status,played_at,match_id)` indexada para keyset; medir coste de replicar 2/4 filas. No N+1 para parciales.
- `matches(status,accepted_seq)`, `matches(played_at,id)` para ventana RED si plan lo requiere; `rating_history(player_id,mode,generation,accepted_seq)` y `notifications(recipient,read_at,created_at,id)`.
- `processing_jobs(status,next_attempt_at,id)` y claves únicas de deduplicación; no indexar todos los campos. D1 también cobra escrituras de índices.

## Invariantes
Participantes registrados distintos 2/4, ambos equipos completos, actor particular pertenece al match, fecha no futura, marcador compatible; referencias FK y CHECK donde posible, el resto validación de dominio en servidor. Confirmación vinculada a revisión inmutable. Huella canonicaliza orden dentro del equipo e inversión A/B con marcadores invertidos, fecha y formato; sugerir detección cercana sin bloquear rematches legítimos. No fusionar por nombre. No editar match aplicado ni borrar evidencia para “corregir”. Baja/anonimización requiere política jurídica y preservación de reproducibilidad, no cascada destructiva indiscriminada.

## Consistencia
Aceptación serializa última aprobación y número secuencial; evento y job persistidos en misma transacción lógica, clave única. Un único escritor de estado por dominio de cálculo (G1), fencing frente a lease obsoleta. Snapshot inmutable se sube primero, verifica checksum, después commit D1 atómico que publica puntero y proyecciones compatibles, con CAS de versión que debe abortar TODA la unidad si falla. Blob huérfano se limpia después, nunca se referencia si commit falló. No confiar en `batch` solo para resolver carreras read-modify-write. Reintentos leen recibo de aplicación, no recalculan sobre estado nuevo. Replay prepara generación paralela y cambia puntero único al completarse; coherencia entre estado e historial y política de mensajes obligatorias. Pruebas de crash antes/después de commit y dos últimas confirmaciones simultáneas.


## Persistencia candidata 0.2
Añadir `player_private` (player_id, birth_date, género opcional, consentimiento/política versionados); `player_match_index` solo si prueba de join requiere (spike local confirma índice por jugador/modo/fecha/id); `admin_daily_aggregate` (day, scope, metric, value, schema_version), no cruzar grupos pequeños en exportaciones. `match_void_requests` incluye deadline, resultado y actor admin excepcional; votos solo participantes. PII en tabla/DTO separado; acceso auditable. Catálogo países/regiones en assets con código y versión, no tabla D1. Localidad normalizada Unicode, conservar valor original y permitir corrección controlada; no inferir domicilio de partidas.
Estado matemático se divide por modalidad y componentes de covarianza exactamente independientes, no por club ni país. Guardar únicamente componentes activos, serialización float64 binaria, formato versionado, map de IDs estable, contadores, residuos últimos 20 y estadísticas necesarias, hashes y accepted_seq. Snapshot inmutable por componente, manifest global por modalidad referencia blobs sin copiar los no cambiados. Fusión de componentes cuando un match los conecta; no partir componente por inactividad. D1 no guarda celdas ni snapshots completos. R2 candidato; estrategia de checkpoints por lote y presupuesto de bytes/recovery (no frecuencia fija). Hechos confirmados + estado versionado; replay desde anterior a secuencia omitida. Proyección de rating/historial y puntero publicados coherentemente; no marcar aplicado hasta commit. Para publicación grande por replay, preparar generación nueva en lotes invisibles, cambiar puntero atómico. Ver informe 12.
SQLite local: tres planes indexados ensayados a 1k/10k/100k filas, sin scan completo ni sort temporal. No son mediciones D1; medir meta real antes de validar.

## Actualización 0.3
Triángulo superior float64 como codec candidato de covarianza; restore exacto local. R2 blobs inmutables, puntero/recibo/proyecciones en batch D1 con guardia que aborta por versión obsoleta; no confiar solo en UPDATE con cero filas. Ver 13; prototipo local no certifica D1/R2.


## Actualización 0.5
Spike SQL local de registro, confirmación y guardia publicación: 24 pruebas, incluidas dos conexiones concurrentes. Índice parcial de huella/cola validado por VM steps; no migración de D1. Ver 15.
