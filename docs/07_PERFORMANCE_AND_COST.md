# RECAP by HUAU | Presupuesto de rendimiento y coste

**Foundation 0.5 · 13/12/2026 · Alcance funcional consolidado; arquitectura candidata con evidencia local. No autorización de lanzamiento.**

## Mandamientos
Lectura de perfil jamás calcula motor. Paginar keyset, limitar campos, evitar N+1, consultas duplicadas, polling global y escrituras por abrir pantalla. Coalescer solicitudes del mismo cliente, invalidar selectivamente y cachear solo datos permitidos por política. Índices según EXPLAIN QUERY PLAN y telemetría. No optimizar solo número de queries: filas leídas, escritas (incluyendo índices), CPU, bytes y latencia por endpoint; batch reduce viajes, no filas. No llenar D1 de snapshots densos. No eliminar evidencia requerida para replay.

## Presupuestos iniciales P (no mediciones)
Medir endpoint completo incluyendo sesión, queries y proyección en staging; budgets incluyen lecturas del backend por petición, no jobs asíncronos. Proponer p95 lectura API <350 ms excluyendo red cliente, p95 registro/confirmación <700 ms sin motor ni correo, y respuesta visible de procesamiento eventual según benchmark. No bloquear por un SLO inventado si el motor exacto no cabe; resolver ADR.

| Operación | Queries/round trips objetivo | Rows read objetivo | Rows written objetivo |
|---|---:|---:|---:|
| Perfil propio/ajeno | ≤4 | ≤25 | 0 |
| Buscar 20 jugadores | ≤3 | ≤80 | 0 |
| Historial 20 encuentros | ≤4 | ≤180 | 0 |
| Detalle partido | ≤4 | ≤40 | 0 |
| Registrar dobles | ≤4 viajes | ≤100 | ≤45 |
| Confirmación no final | ≤4 | ≤60 | ≤20 |
| Aceptación final | ≤5 | ≤100 | ≤35 |
| Procesar rating/RED/replay | por benchmark | por benchmark | por benchmark |

No contabilizar `batch` como una sola sentencia: registrar statements y viajes separadamente. Presupuestos son hipótesis revisables con fixtures, no garantía del plan gratuito. Instrumentar meta.rows_read/rows_written por statement, latencia, status, tamaño, requestId, sin SQL params sensibles. Capturar también fallos; revisar top consultas y métricas dashboard. Test de cardinalidad: misma página a 1k/10k/100k filas, la lectura indexada no debería escalar linealmente con población. Cache privada corta para proyecciones propias y revalidación tras cambios; nunca cache pública de auth/datos privados. Evitar invalidar todo por cada match; versión de proyección.

## Coste ilustrativo (sin cálculo motor)
Para U activos/día, R = U*(p*25+s*80+h*180+m*100+c*100), donde p=perfiles/día, s=búsquedas, h=páginas historial, m=registros, c=confirmaciones. Ejemplo U=1000,p=5,s=2,h=1,m=.5,c=1.5: 665.000 filas/día si se alcanza el presupuesto por operación. No incluye jobs, notificaciones, otras lecturas ni tráfico abusivo. Medir con escenarios reales y pico x3. Cuotas/precios se verifican antes de activar cada plan; alerta propuesta 50/75/90% y circuit breaker para operaciones no críticas, sin perder hechos aceptados. No abrir cuentas para eludir límites.

## El coste dominante que no debemos ocultar
M4 tiene matriz float64 N×N; 8*N² bytes por modelo sin overhead. Con tres matrices (principal, fast, medium) por cada una de dos modalidades con N jugadores activos en ambas: 48*N² bytes. N=155: 1.15 MB; N=1.000: 48 MB; N=5.000: 1.2 GB; N=10.000: 4.8 GB (decimales, solo matrices, no copias ni otros datos). Actualización rank-one densa O(N²) en referencia; no presupuestar 4 filas de estado como coste total. Covarianzas entre componentes sin conexión pueden ser cero; cualquier optimización por bloques exactos debe probar fusión correcta y equivalencia, no usar clubes como bloques. Explorar serialización triangular/compresión sin pérdida, checkpoints y runtime con estado caliente, no subir/leer matriz completa en cada visita. R2 no es una solución automática de cómputo. RED incluye grafo y cálculos leave-root-out; medir por N, E, densidad y ventana; no recalcular en cada confirmación de usuario. Free Workers CPU de 10 ms incluso cron según docs consultados; no asumir cabida. Evaluar presupuesto real y backend antes de implementar. Métricas: tiempo/CPU/memoria por partido y por lote, bytes snapshots, R2 operaciones, throughput y atraso, replay, freshness RED/confianza, coste estimado por volumen.

## Benchmarks obligatorios G1
Fixtures 155/550/1k/5k/10k (escalonado si recursos limitan), parejas fijas, comunidades aisladas y conectadas, alta de jugador, ráfaga simultánea y replay; comparar Python oracle y runtime candidato. Medir p50/p95/p99, memoria peak, tiempo frío/caliente, costo de serialización y recuperación. Si no entra en presupuesto, proponer plan pago o servicio dedicado y pedir aprobación; nunca aproximar silenciosamente. Referencias oficiales: https://developers.cloudflare.com/d1/observability/find-expensive-queries/ ; https://developers.cloudflare.com/d1/worker-api/return-object/ ; https://developers.cloudflare.com/workers/platform/limits/ .


## Resultados 0.2 y decisiones de coste
Ver 12. A 10k un solo modelo denso necesita 800 MB y tarda mediana ~232 ms en este entorno; tres modelos por modalidad multiplican memoria y trabajo; no convertir tiempo local a CPU Workers. Matrices en bloques exactos ahorran espacio cuando los grupos aún no se conectan; peor caso sigue O(N²). Usar runtime Python separado, estado caliente por lotes, snapshots binarios por componente, checkpoint ajustado a mediciones. Evitar escribir R2 matriz total por cada partido si se puede agrupar publicación sin perder hechos; medir latencia y recuperación. Perfil/búsqueda/historial local usaron índices con VM steps estables entre 10k y 100k; son proxies, no rows_read D1. Presupuestos 0.1 siguen targets pendientes de medición remota. Agregados admin diarios por lotes incrementales con watermark (reconciliar tras anulaciones); nunca escanear toda la base al abrir panel. No registrar actividad en cada page view; última actividad derivada de hechos deportivos o actualización acotada si necesaria. Metadatos de notificaciones por evento, no polling; lecturas al entrar o interacción, no consultas por cada icono. Catálogo ISO local cacheable. Bloquear release por regresión de consumo demostrada, no por números teóricos.

## Actualización 0.3 — Free First
Ver doc 13 para escenario de carga 250/500/1000 y mediciones de codec/kernel JS compacto. Priorizar Workers Free, no contratar runtime externo. 250 activos/día: 166250 reads/18750 writes según supuestos, no métricas D1. Medir también snapshot bytes, R2 operaciones y CPU fría, y no imponer ahorro a costa de matemática.


## Actualización 0.4
Distinguir DAU de población matemática y componente máximo. 1300 DAU implican 97500 writes/día en proyección parcial anterior; no es capacidad medida. RED y confianza evidencia local en 14.


## Actualización 0.5
Registro de dobles: predicado de índice parcial corregido; 767 instrucciones VM SQLite a 100/1000/10000 partidos históricos; antes 1055/3755/30755. No rows D1. Ver 15.
