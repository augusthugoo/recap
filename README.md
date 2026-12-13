# RECAP Core Platform · Bootstrap 0.1
Primer código frontend React/TypeScript, NO beta productiva. Incluye Foundation 0.5 (documentación y referencias), la maqueta HTML aprobable y el ADR de flujo único. El motor, auth, D1, R2, queues, migraciones y publicación todavía no están conectados.

## Abrir inmediatamente
Desde Finder, abrir `preview.html` con Chrome: es el prototipo interactivo 0.5, sin dependencias.

## Proyecto React
Desde la carpeta descomprimida, ejecutar `nvm use 22.16.0`, `pnpm install`, `pnpm typecheck`, `pnpm dev`. La instalación y el typecheck completo no se ejecutaron en el entorno de preparación (sin acceso npm). Si falla, guardar el mensaje y no actualizar Node, Wrangler ni HUAU. El servidor escucha solo en 127.0.0.1. No subir ni desplegar antes de revisar instalación y lockfile.

No hay ningún secreto ni configuración remota. Se utilizará una sola rama main y un único flujo de publicación; staging remoto solo para pruebas especiales. Ver docs/16_DEVELOPMENT_WORKFLOW.md.
