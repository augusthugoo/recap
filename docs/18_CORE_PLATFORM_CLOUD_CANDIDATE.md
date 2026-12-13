# Core Platform 0.3 — candidato de integración cloud

Base exacta: `0509b0d75d03df3bbd1f89bb5487abdc5fca6dcd`.

- Better Auth 1.7.30 fijado. El laboratorio Node 22.16.0 usa `.recap-local/v03/` y genera un secreto nuevo, sin copiar la SQLite anterior. No se migran cuentas ficticias.
- Validación de perfiles compartida entre SQLite y D1, catálogo ISO estático. D1 crea ambas filas mediante `batch` y devuelve un DTO sin una lectura adicional; búsqueda acotada a 20 resultados, sin polling. No se han medido filas facturables ni CPU real.
- `worker.mjs` es un candidato, separado de `server.mjs`. Configuraciones Wrangler independientes para producción y staging, ambas con `ENABLE_CLOUD_API=false`, `workers_dev=false`, `preview_urls=false`. R2 y Queues no se vinculan todavía porque el motor no los usa. No ejecutar `wrangler deploy` ni aplicar migraciones en esta fase.
- El Worker exige HTTPS y origen configurado, secreto de autenticación y configuración Brevo; limita cuerpo POST, valida origen y lista de rutas, respuestas API sin caché. Sesiones verificadas y cookies seguras. Rate limit de Better Auth en base de datos, pendiente de prueba bajo concurrencia y medición; revisar abuso de correo y acceso a buscador antes de publicación.
- Brevo: adaptador de envío transaccional para verificación y recuperación, no credenciales reales ni envío efectivo. Los callbacks del Worker y el flujo de recuperación en UI requieren QA e implementación de interfaz respectivamente. El frontend sigue siendo exclusivamente la interfaz local de prueba y no está listo para usuarios externos.
- `pnpm schema:cloud` crea SQL candidato a partir del esquema que genera la dependencia instalada en SQLite en memoria; agrega tablas de perfiles y comprueba claves foráneas. Guarda `.recap-local/v03/0001_cloud_candidate.sql`. No ejecuta SQL remoto. Verificar la compatibilidad del esquema con D1 real y su repetibilidad antes de autorizar migraciones.
- Validación de entrega: 10 pruebas SQLite previas y 9 pruebas nuevas (adaptador D1 simulado sobre SQLite, Brevo con fetch simulado y configuración), 19/19. `node --check` para módulos API. No se instaló Better Auth 1.7.30 en el entorno de empaquetado; faltan instalación, generación de esquema y QA integral con la versión fijada. No hay despliegues ni cambios remotos.
- Pendientes obligatorios: integración Worker/D1 real en entorno excepcional de pruebas, verificación del remitente y dominio RECAP, gestión segura de secretos, recuperación en UI, límites de CPU y gasto, autorización del registro (menores, privacidad y términos), pruebas de concurrencia y abuso. Usar únicamente cuentas ficticias mientras tanto.

## Validación local

1. `nvm use 22.16.0`; `pnpm install && pnpm test && pnpm schema:cloud && pnpm typecheck && pnpm build`.
2. Dos terminales con Node 22.16.0: `pnpm dev:api` y `pnpm dev`. Abrir `http://127.0.0.1:5173`. Repetir registro ficticio, verificación local, sesión y búsqueda. No compartir enlaces de verificación.
3. Mantener ambas D1 remotas vacías hasta revisar estos resultados. No hacer push sin revisar el diff y las nuevas dependencias.
