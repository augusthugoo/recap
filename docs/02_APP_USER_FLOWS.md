# RECAP by HUAU | Flujos y pantallas

**Foundation 0.5 · 13/12/2026 · Alcance funcional consolidado; arquitectura candidata con evidencia local. No autorización de lanzamiento.**

## Navegación propuesta (P)
Landing pública fuera de sesión. Aplicación: barra inferior Mi RECAP | Jugadores | Registrar | Partidos. Inicio con sesión válida siempre Mi RECAP; CTA registrar conserva destino después de login. Desktop conserva los mismos destinos. Bandeja de pendientes dentro de Partidos; icono de aviso opcional enlaza a esa misma bandeja. No añadir ranking inactivo como pestaña.

| Ruta propuesta | Contenido | Estados |
|---|---|---|
| / | Marca, explicación, CTA | público |
| /login, /register, /verify, /reset | Auth | error, expirado, éxito |
| /app/profile | Resumen propio, selector singles/dobles, historial reciente | vacío, provisional, actualizado, en proceso |
| /app/players | búsqueda paginada | carga, sin resultados, error |
| /app/players/:id | perfil autorizado | restringido, no encontrado, provisional |
| /app/matches | pendientes e historial | pendiente, vencido, aplicado, rechazado, anulado |
| /app/matches/new | registro guiado | borrador local, error, éxito |
| /app/matches/:id | detalle, confirmar o impugnar | permisos por participante |
| /app/settings | cuenta, privacidad, soporte | guardado, error |
| /admin | piloto y estado motor | autorización server-side |

## F-01 alta
Landing → registro (correo, credencial, términos) → verificación → completar nacimiento, país/región y datos mínimos; localidad opcional → perfil sin rating. Si cierra navegador, retoma al volver. No mostrar datos internos ni revelar existencia de correo en recuperación. Duplicados de nombre permitidos; identidad única por cuenta y mecanismo de fusión auditado diferido. Cuenta pendiente no registra hasta habilitada.

## F-02 registrar
1. Elegir modalidad; usuario ocupa una plaza y no se puede duplicar. Seleccionar rival o compañero + dos rivales; búsqueda con debounce, prefijo indexado, límite y cursor; confirmar equipos.
2. Fecha/hora jugada (Recién jugado por defecto, modificable, zona local visible), formato y modalidad de uno/mejor de tres. Validar puntuación por juego, mostrar siguiente juego solo si corresponde.
3. Resumen de equipos y marcador; confirmar envío; mantener borrador local si falla red. `idempotency_key` estable al reintentar. Servidor valida nuevamente, genera registro pendiente y registra aprobación del autor.
4. Respuesta con ID y faltantes, no mostrar delta ni éxito aplicado. Aviso interno persistente, sin correo ni push. La lista se actualiza sin consultar todo el historial.

## F-03 confirmar / rechazar
Abrir pendiente propio → detalle completo → confirmar o rechazar. Acción repetida devuelve estado actual. Si falta otro participante queda pendiente. Si última aprobación válida: aceptación y trabajo persistidos de forma atómica; mostrar “Confirmado · procesando rating”. Al completarse, estado aplicado y variaciones. Si falla motor, no pedir al usuario repetir resultado; informar demora y reintentar internamente. Rechazo bloquea aceptación; cerrar registro rechazado, avisar a participantes; si se carga otra vez, nuevo registro con nueva unanimidad; no editar marcadores tras aprobaciones. Vence a 20 días de registro; lectura calcula estado efectivo sin escribir; limpieza por lote solo si necesaria.

## F-04 historial y perfil
Perfil obtiene estado precalculado de modalidad y fecha del último cálculo; historial paginado separado. Gráfico simple opcional a partir de puntos guardados, no descargar todo el historial. Ver partido muestra datos permitidos y explicación breve; ocultar estado interno de otros jugadores. Si 0–4, mostrar avance x/5. No mezclar modalidades. Confiabilidad es respaldo experimental, no calidad; RED es alcance de evidencia, no habilidad. Mostrar fecha de cálculo y etiquetas piloto.

## F-05 anulación
Solicitar dentro de 48 h desde confirmación sobre partido confirmado → informar que puede alterar otros ratings → recoger unanimidad → bloquear doble solicitud → programar replay supervisado → publicar generación nueva completa → notificar afectados. Si no hay unanimidad, no altera rating; fuera de plazo, excepción administrativa auditada ante error/fraude; nunca edición manual de mu. Las solicitudes no bloquean partidos posteriores; propuesta técnica: votación vence 20 días desde solicitud, sin unanimidad queda vigente; evaluar abuso.

## F-06 soporte y operación
Admin autorizado ve salud del motor, errores y trabajos pendientes; puede reintentar trabajo idempotente, nunca cambiar mu manualmente. Acciones sensibles con razón y auditoría. Usuario sin conexión puede guardar borrador pero no confirmar offline; al recuperar red verificar servidor. Estados de error recuperables, foco y teclado accesibles, sin spinner indefinido. No guardar credenciales ni scores privados en cachés compartidas.


## Flujos adicionales
Mi RECAP carga estado resumido y avisos no leídos; sin novedades, no renderizar tarjetas. Pendientes priorizados hasta resolución. Perfiles de terceros no muestran avisos, privacidad, nacimiento, contacto ni ajustes. Buscar por nombre/ID con prefijo y localidad/región como filtros, recientes sugeridos desde historial acotado. Settings sin preferencias push/email deportivo. Landing estática para anónimos; bootstrap de sesión autenticada sin parpadeo de landing. No precargar todos los jugadores. PWA assets estáticos, ninguna respuesta privada en service-worker cache compartida.
