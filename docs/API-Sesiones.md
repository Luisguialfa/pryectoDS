# API REST - Gestión de sesiones

## 1. Información general

URL base de desarrollo: http://localhost:3000/api

La API permite crear, consultar y gestionar partidas de Damas
y Memoria, tanto en modalidad multijugador como contra la computadora.

El backend administra el estado de las partidas mediante Supabase.

## 2. Autenticación

Todos los endpoints de juego requieren autenticación.

### Headers

```http
Content-Type: application/json
Authorization: Bearer <access_token>
```

El identificador del usuario se obtiene automáticamente
mediante el token de autenticación.

## 3. Crear una sesión

**POST** `/juegos/inicializar`

### Solicitud

```json
{
    "juego": "memoria",
    "configuracion": {
        "modo": "computadora",
        "dimension": 4,
        "cantidadPartidas": 1
    }
}
```

### Parámetros

| Campo | Tipo | Descripción |
|---|---|---|
| juego | string | Identificador del juego |
| modo | string | Modalidad de juego |
| dimension | integer | Dimensiones del tablero cuadrado |
| cantidadPartidas | integer | Cantidad de partidas de la sesión |

### Juegos disponibles

| Identificador | Juego | Dimensión |
|---|---|---|
| damas | Damas españolas | Par, mínimo 12 |
| memoria | Memoria | Par, mínimo 2 |

### Modalidades disponibles

| Identificador | Descripción |
|---|---|
| multijugador | Partida contra otro usuario |
| computadora | Partida contra el jugador automático |

Si se omite la modalidad, se utiliza multijugador.
Si se omite la cantidad de partidas, se utiliza 1.

### Respuesta multijugador - HTTP 201

```json
{
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "juego": "memoria",
    "modo": "multijugador",
    "estado_sesion": "esperando",
    "version": 0,
    "estado": null
}
```

En modalidad computadora, la sesión inicia activa y el atributo
estado contiene el tablero inicial.

## 4. Unirse a una sesión

**POST** `/sesiones/unirse`

Permite incorporar al segundo jugador de una sesión multijugador.

### Solicitud

```json
{
    "sesionId": "550e8400-e29b-41d4-a716-446655440000"
}
```

### Respuesta - HTTP 200

Ejemplo simplificado.

```js
{
    id: "550e8400-e29b-41d4-a716-446655440000",
    juego: "memoria",
    modo: "multijugador",
    estado_sesion: "activa",
    version: 1,
    estado: estadoInicial
}
```

### Restricciones

- La sesión debe existir.
- La sesión debe estar esperando un segundo jugador.
- El creador no puede incorporarse nuevamente.
- Se admite un máximo de dos jugadores.
- Las sesiones contra computadora no admiten incorporaciones.

## 5. Consultar una sesión

**GET** `/sesiones/:sesionId`

### Ejemplo

```http
GET /api/sesiones/550e8400-e29b-41d4-a716-446655440000
```

### Respuesta - HTTP 200

Ejemplo simplificado.

```js
{
    id: "550e8400-e29b-41d4-a716-446655440000",
    juego: "memoria",
    modo: "multijugador",
    estadoSesion: "activa",
    cantidadPartidas: 1,
    partidaActual: 1,
    victoriasJugador1: 0,
    victoriasJugador2: 0,
    version: 2,
    estado: estadoActual
}
```

Solo los usuarios pertenecientes a la sesión pueden consultarla.

Este endpoint permite:

- Consultar si el segundo jugador se incorporó.
- Recuperar el tablero actualizado.
- Consultar el turno actual.
- Recuperar la partida después de recargar la aplicación.
- Consultar los marcadores.

## 6. Realizar un movimiento

**POST** `/juegos/movimiento`

El servidor recupera el estado interno de la partida desde Supabase,
valida el movimiento y almacena el resultado.

### Solicitud de Damas

```json
{
    "sesionId": "550e8400-e29b-41d4-a716-446655440000",
    "version": 1,
    "movimiento": {
        "origen": {
            "fila": 7,
            "columna": 0
        },
        "destino": {
            "fila": 6,
            "columna": 1
        }
    }
}
```

### Solicitud de Memoria

```json
{
    "sesionId": "550e8400-e29b-41d4-a716-446655440000",
    "version": 1,
    "movimiento": {
        "fila": 0,
        "columna": 2
    }
}
```

### Respuesta válida

```js
{
    valido: true,
    motivo: null,
    version: 2,
    estado: estadoActualizado,
    eventos: []
}
```

### Respuesta inválida

```json
{
    "valido": false,
    "motivo": "No es el turno del jugador"
}
```

El frontend debe comprobar el atributo valido antes de actualizar
el tablero.

## 7. Control de versiones

Cada sesión mantiene una versión numérica que se incrementa
cuando se almacena una actualización.

| Acción | Versión |
|---|---|
| Crear sesión multijugador | 0 |
| Incorporar segundo jugador | 1 |
| Primer movimiento válido | 2 |
| Segundo movimiento válido | 3 |

El frontend debe enviar siempre la última versión recibida.

Si intenta realizar un movimiento con una versión desactualizada,
el servidor devuelve HTTP 409.

```json
{
    "error": "Tablero desactualizado"
}
```

En ese caso, el frontend debe consultar nuevamente la sesión
antes de permitir otra jugada.

## 8. Estados de una sesión

| Estado | Descripción |
|---|---|
| esperando | Esperando al segundo jugador |
| activa | Sesión disponible para jugar |
| suspendida | Sesión pausada |
| finalizada | Sesión concluida |
| cancelada | Sesión cancelada |

Los estados suspendida, finalizada y cancelada están contemplados
en la base de datos y pendientes de integración completa.

## 9. Jugador automático

El identificador reservado para la computadora es "CPU".

En esta modalidad:

- El usuario comienza la partida.
- La computadora ejecuta automáticamente sus movimientos.
- El servidor procesa los turnos consecutivos cuando corresponde.
- El frontend recibe el resultado actualizado de la solicitud.
- El frontend no debe solicitar movimientos en nombre de la CPU.

## 10. Códigos HTTP

| Código | Descripción |
|---|---|
| 200 | Solicitud procesada |
| 201 | Sesión creada |
| 400 | Solicitud inválida o sesión no disponible |
| 401 | Autenticación inválida |
| 403 | Usuario ajeno a la sesión |
| 404 | Sesión o motor inexistente |
| 409 | Conflicto de versión |
| 500 | Error interno del servidor |

Las jugadas rechazadas por las reglas del motor pueden devolver
HTTP 200 con valido en false.

## 11. Flujo recomendado para el frontend

1. Autenticar al usuario.
2. Seleccionar el juego y configurar la sesión.
3. Crear una sesión o incorporarse a una existente.
4. Guardar el identificador y la versión recibida.
5. Esperar al segundo jugador cuando corresponda.
6. Renderizar el estado público del tablero.
7. Enviar movimientos únicamente durante el turno correspondiente.
8. Procesar los eventos recibidos.
9. Actualizar el tablero y la versión.
10. Consultar periódicamente la sesión durante el turno del rival.
11. Comprobar el ganador de la partida.

## 12. Consideraciones de seguridad

- El backend mantiene el estado completo de las partidas.
- El frontend únicamente recibe el estado público.
- Las cartas ocultas de Memoria no incluyen su valor.
- Los recuerdos de la computadora permanecen en el servidor.
- Los movimientos se validan mediante el motor correspondiente.
- El frontend no debe modificar directamente las sesiones en Supabase.
- La identidad del jugador se determina mediante autenticación.

## 13. Funcionalidades pendientes

- Suspensión y reanudación de sesiones.
- Cancelación de sesiones.
- Gestión automática de múltiples partidas.
- Actualización del marcador acumulado.
- Sincronización de eventos entre jugadores remotos.
- Actualización automática en tiempo real.

## 14. Documentación específica

- [Motor de Damas](./API-Damas.md)
- [Motor de Memoria](./API-Memoria.md)