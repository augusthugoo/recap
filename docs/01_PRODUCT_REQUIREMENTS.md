# RECAP by HUAU | PRD

**Foundation 0.5 · 13/12/2026 · Alcance funcional consolidado; arquitectura candidata con evidencia local. No autorización de lanzamiento.**

## Visión y alcance
Usuario primario: jugador que quiere registrar partidos reales y conocer su nivel sin depender de un torneo. Secundarios: administrador de la beta pública y, después, organizador o líder autorizado. Experiencia móvil primero, desktop adaptable, en español inicialmente; preparar i18n sin duplicar interfaz (P). Promesa: registrar de forma sencilla y mostrar evolución respaldada por evidencia, no certificar un nivel absoluto.

| ID | Requisito | Estado |
|---|---|---|
| PR-01 | Landing con explicación de tres señales, entrada y acceso | A |
| PR-02 | Registro, login, recuperación y verificación de correo | A/P detalle de auth |
| PR-03 | Perfil único, nombre/apellido, fecha de nacimiento privada, país/región ISO, localidad opcional libre, perfil deportivo; identificador RECAP público | A/P alias |
| PR-04 | Buscar jugadores habilitados para un encuentro, sin revelar correo | A |
| PR-05 | Cargar singles/dobles con participantes, fecha real, formato y todos los parciales | A |
| PR-06 | Confirmar unánimemente particulares, autor cuenta como aprobador; pendiente hasta aprobación completa | A |
| PR-07 | Historial personal y ajeno autenticado, paginado; detalle de partido, estado, marcadores y variación propia si disponible | A/P detalle |
| PR-08 | Perfil: rating y confiabilidad por modalidad, RED según contrato del motor, visibilidad desde quinto partido | A |
| PR-09 | Bandeja de pendientes y avisos exclusivamente internos, visibles al entrar | A |
| PR-10 | Rechazo/impugnación, anulación unánime, auditoría y soporte básico | A/P flujo |
| PR-11 | Admin: agregados de usuarios, edad, geografía, actividad, partidos, salud del motor, incidentes y auditoría sin edición arbitraria de ratings | A |
| PR-12 | Control de privacidad, términos, exportación y solicitud de baja | P/B legal |

Fuera: ranking público, ligas, clubes administrables, mensajería, pagos, reservas, importaciones masivas de históricos, API HUAU automática, estadísticas avanzadas, apps nativas y social feed. Orígenes torneo/líder existen en contrato histórico pero no se habilitan por defecto en MVP; solo cuando existan permisos y pruebas. No pedir datos DUPR para dar nivel.

## Reglas deportivas
- Un encuentro a un juego o mejor de tres cuenta una vez; guardar cada juego; no permitir empate, marcador imposible o tercer juego después de 2–0. Los cuatro formatos del motor son `traditional11`, `traditional15`, `rally21`, `rally15`. Fin con diferencia de dos conforme a scoring_v13; otros formatos requieren nuevo contrato, no se aceptan silenciosamente.
- Guardar `played_at` y `accepted_at` (última aprobación), aplicar en orden de aceptación asignado por servidor. Una carga tardía dentro del plazo usa estado vigente en ese orden; no rebobina por fecha jugada. Carga hasta 30 días desde juego; solo desde lanzamiento efectivo. Confirmaciones hasta 20 días desde creación. Vencidos no puntúan.
- Todos los encuentros particulares confirmados cuentan; no modo “sin rating”. No se fuerza que toda victoria suba ni toda derrota baje. Explicar sorpresa respecto a expectativa; no prometer delta antes de aplicar.
- Rating no cambia por inactividad ni por RED. La confiabilidad puede cambiar con actualidad/evidencia; la curva histórica 30/60 días es hipótesis, no sobreescribir el modelo congelado. RED puede variar por actividad de la red. 0–4 partidos: mostrar “Calculando nivel” y progreso, no número 3.500 público ni en API pública. Beta pública; perfiles e historial deportivo solo de usuarios autenticados; sin rankings públicos.
- No mostrar comparabilidad nacional certificada. Los niveles absolutos, los umbrales históricos 80/6 y la validación con datos reales siguen abiertos.

## Criterios de éxito propuestos
Medir tiempo de carga de partido, tasa de finalización y confirmación, duplicados bloqueados, incidentes, p95 de latencia, coste por usuario activo y cobertura de cruces entre comunidades. Objetivo exploratorio: registro habitual en ≤60 s tras encontrar jugadores, sin errores críticos ni discrepancias con oracle. No se fija objetivo de adopción ficticio.

## Preguntas a cerrar
Edad/política exacta de menores y retención: verificar HUAU y revisión legal. Confiabilidad singles: evidencia pendiente; ver 05/12. No fecha comprometida de lanzamiento. Ver 11.


## Contratos de producto cerrados
Registro: modalidad, equipos completos con usuarios existentes, «Recién jugado» o fecha/hora manual, formato, juegos exactos, revisar y enviar. Un rechazo cierra registro y avisa sin atribución pública obligatoria. Reutilizar formulario para nueva carga es decisión técnica reversible; nuevas aprobaciones siempre. Anulación solicitada dentro de 48 h desde última confirmación, unanimidad; excepción administrativa auditada después del plazo. Avisos pendientes se conservan hasta resolver, novedades informativas hasta leer/descartar. Settings: edición perfil, correo, credencial, idioma, privacidad, soporte, términos, baja y cierre sesión; sin canales externos de notificación deportiva.
Campos de onboarding: nombre, apellido, email, credencial, nacimiento, país, división administrativa si existe; localidad libre complementaria. Año de inicio, foto, club, mano dominante y género deportivo como campos opcionales (propuesta delegada; preferir post-onboarding, sin exigirlos). No publicar nacimiento ni datos de contacto. ID no secuencial opaco. Catálogos ISO versionados, sin consulta D1. Para país sin divisiones admitir nulo controlado. Beta pública no equivale a certificación: historial fuente inmutable y versión del motor permiten futuras recalibraciones evaluadas, sin reset individual ni automático.
