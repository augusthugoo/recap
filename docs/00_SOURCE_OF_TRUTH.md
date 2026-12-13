# RECAP by HUAU | Fuente de verdad

**Foundation 0.5 · 13/12/2026 · Alcance funcional consolidado; arquitectura candidata con evidencia local. No autorización de lanzamiento.**

## Propósito y jerarquía
Construir un producto independiente de HUAU Sports para registrar y evaluar partidos de pickleball, primero en Uruguay. Esta entrega consolida producto y ejecuta spikes aislados; no contiene código productivo ni despliegues. La identidad aprobada es RECAP — Rating & Evaluation of Competitive Athletes in Pickleball; firma HUAU, lima #AAFF00, negro y blanco. SVG canónicos en `reference/RECAP_identidad_definitiva.zip`.

Estados: **A** = acuerdo recuperado; **P** = propuesta para revisar; **B** = bloqueo de implementación o lanzamiento. Una aprobación general del enfoque no equivale a aprobar detalles nuevos. Un cambio posterior se registra en 11, se propaga a los documentos afectados y recibe versión. No sustituir una regla matemática por una preferencia estética o de coste.

Orden de precedencia: para matemáticas manda el código y calibración del cierre v30 del 05/11; para contrato deportivo manda su handoff original en lo que no haya sido reemplazado por el cierre; para alcance y navegación mandan las decisiones de diciembre; para arquitectura y UX esta Foundation propone un diseño a aprobar. El archivo antiguo HUAU es antecedente, no especificación de RECAP. Ante contradicción, registrar y resolver, no improvisar.

## Acuerdos recuperados (A)
- Producto independiente, rating propio sin DUPR como ancla; singles/dobles separados; inicio interno 3.500; oculto hasta cinco partidos confirmados por modalidad.
- M4, Confiabilidad 1.0 RC y RED 3.0 congelados como candidatos matemáticos de beta pública, sujetos a gates de seguridad y viabilidad, no estándar nacional validado. No ranking público aún.
- MVP: landing, cuenta, perfil, jugadores, registro, confirmación, historial y señales del motor; menú móvil sencillo centrado en registrar. Clubes, integración HUAU, estadísticas avanzadas y ranking público posteriores.
- Cuenta Cloudflare, D1 y repositorio independientes de HUAU; optimizar rows read, queries, coste y flujo desde el diseño; no programar hasta cerrar Foundation.

## Fuentes incluidas y trazabilidad
S1: `reference/PULSE_BY_HUAU_1_0_BETA_INTEGRADA_v30.zip` (52 archivos), informe maestro y código originales; referencia matemática. S2: `reference/HUAU_Sports_Foundation_v1_0.zip` (30/08/2026), estructura documental. S3: handoff HUAU 28/11: React/TS/Vite, Workers/D1/R2, Drizzle, Better Auth, Brevo; staging confundido con producción, consultas duplicadas, navegación única y fuentes locales. S4: decisiones recuperadas del chat 11/12 y chat actual 12/12. S5: identidad vectorial aprobada. Véase también `reference/SOURCES.md`.

## Puertas de salida
G0: alcance funcional acordado; política exacta de menores y revisión jurídica pendientes antes de abrir cuentas reales. G1: resolver viabilidad M4/Confiabilidad/RED, persistencia, contratos, presupuesto y modelo de amenazas; aprobar la arquitectura. G2: aprobar pantallas y matriz de aceptación. Solo entonces iniciar implementación en un repositorio nuevo. G3 (posterior): pruebas integrales y autorización de beta pública sin fecha comprometida. G4: autorización independiente de ranking nacional tras datos reales. Se ejecutaron 13 tests RED, equivalencia M4/auxiliares, replay local, smoke de confianza y pruebas SQLite; ver 12 y lab. No se validó runtime Cloudflare. No se ha provisionado infraestructura.


## Decisiones normativas de diciembre (sustituyen plazos/propuestas anteriores)
- Beta pública cuando esté lista, no fecha fija; solo partidos jugados desde fecha efectiva de lanzamiento, carga retrospectiva hasta 30 días; confirmación unánime dentro de 20 días desde registro; rechazo terminal, sin cambio deportivo; solicitud de anulación dentro de 48 h desde confirmación, unánime, fuera del plazo solo admin excepcional con auditoría. Replay por secuencia de aceptación (contrato 04/11), no por fecha jugada; guardar ambos tiempos.
- Landing pública móvil, CTA de registrar y acceso; sesión válida abre Mi RECAP; perfiles/historiales solo autenticados; sin rankings. Cuatro destinos: Mi RECAP, Jugadores, Registrar, Partidos. Avisos solo dentro de web, persistentes al entrar; ningún push ni correo deportivo. Todos los jugadores deben existir; no invitaciones ni cuentas fantasma.
- País y región ISO de catálogo estático; localidad libre complementaria normalizada; edad/fecha de nacimiento privada, política de menores equivalente a HUAU previa comprobación; admin con agregados demográficos, deportivos, actividad e integridad. Optimización obligatoria sin sacrificar seguridad ni exactitud.
- Delegación del usuario: decisiones técnicas reversibles dentro de alcance pueden resolverse sin consulta; costes externos, política legal, cambios matemáticos o funcionales materiales quedan explícitos para revisión agrupada. No asumir que todos los detalles de UI son definitivos.

## Actualización 0.3 — Free First
Se prioriza beta uruguaya de 200–250 jugadores registrados; evaluar 250 conectados, crecimiento 500/1000. No son límites del producto ni promesa de capacidad. Usuario admite evaluar plan de USD 5 al crecer, no autoriza contratación ahora. Escalar sin cambiar matemática. Documento 13 supersede preferencia técnica de runtime Python de 0.2: JS compacto primero; Python oracle preservado. G1 abierto.
