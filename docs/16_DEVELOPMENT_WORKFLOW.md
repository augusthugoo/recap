# ADR — Flujo único de publicación (13 diciembre 2026)
- Un repositorio privado, `main` como fuente de verdad. Desarrollo y pruebas locales. Un único push por entrega validada; no duplicar despliegues staging/production.
- Staging remoto queda reservado a pruebas especiales de D1/R2/Queues, concurrencia, migraciones y motor. No es obligatorio en cada cambio de interfaz. No se comparte ningún binding con producción.
- Durante el bootstrap, no se configura deploy automático ni se habilita producción. Antes de publicar: validar seguridad, migraciones, equivalencia y compatibilidad. Luego automatizar una única publicación productiva por cambio aprobado.
- Mantener el token de cuenta en Keychain, no en git. No usar credenciales HUAU. Account ID, DB IDs y bindings verificados antes de operaciones remotas. No se ejecutó ninguna operación remota en este paquete.
- Dependencias frontend candidatas tomadas del package.json de HUAU; no se presupone compatibilidad en Catalina. Wrangler queda fuera del bootstrap debido al fallo de esbuild observado.
- Este ADR complementa Foundation 0.5 y sustituye interpretaciones de despliegue doble obligatorio. Los gates de lanzamiento siguen abiertos.
