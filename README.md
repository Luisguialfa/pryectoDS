# pryectoDS

## Aplicacion web

La aplicación web se encuentra en `apps/web` y utiliza React, TypeScript y Vite.
Comparte los tipos, las peticiones al API y los recursos de idioma con la
aplicación móvil mediante @salon/compartido.

Desde la raíz del proyecto:

1. Instalar las dependencias con npm install.
2. Copiar `apps/web/.env.example` como `apps/web/.env.local` y configurar `VITE_API_URL`.
3. Iniciar el servidor del API y ejecutar npm run web.
4. Abrir la dirección que indica Vite y pulsar **Probar conexión** para consultar `GET /api/salud`.

El API debe permitir peticiones desde el origen de la aplicación web.

Para compilar la aplicación web, ejecutar npm run build --workspace=@salon/web.
