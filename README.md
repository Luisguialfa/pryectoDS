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

Para utilizar Supabase Auth, configurar en `apps/web/.env.local` las variables
`VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` con la URL del proyecto
y su clave pública. Las claves privadas de Supabase se utilizan únicamente en el servidor.
El proveedor Google debe estar habilitado en Supabase Auth y la dirección de la
web debe estar incluida en las URL de redirección permitidas (por ejemplo, `http://localhost:5173/`).

Para compilar la aplicación web, ejecutar npm run build --workspace=@salon/web.

Para probar el dibujo de Damas y Memoria con distintos estilos, abrir
`http://localhost:5173/?prueba=tablero` mientras Vite está en ejecución.
Esta vista está disponible durante el desarrollo.

El selector de idioma aplica los textos de español e inglés de forma inmediata
y conserva la preferencia en el navegador. Para incorporar un idioma nuevo,
agregar sus textos al paquete compartido y registrarlo en el índice de idiomas.
