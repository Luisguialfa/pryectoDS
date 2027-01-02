# API REST - Damas

## 1. Información general

URL base de desarrollo: http://localhost:3000/api

Todas las solicitudes requieren autenticación mediante Supabase.

### Headers

```http
Content-Type: application/json
Authorization: Bearer <access_token>
```

## 2. Inicializar partida

**POST** `/juegos/inicializar`

Crea el estado inicial de una partida de damas.

### Entrada

```json
{
    "juego": "damas",
    "configuracion": {
        "jugador2Id": "id-segundo-jugador",
        "dimension": 12
    }
}
```

| Campo | Tipo | Descripción |
|---|---|---|
| juego | string | Identificador del motor |
| jugador2Id | string | Identificador del segundo jugador |
| dimension | integer | Cantidad de filas y columnas |

### Restricciones

- El tablero debe ser cuadrado.
- La dimensión mínima es 12.
- La dimensión debe ser par.
- El motor no establece una dimensión máxima.
- El primer jugador se obtiene del token de autenticación.

### Salida

Ejemplo simplificado, omitiendo las casillas del tablero.

```json
{
    "juego": "damas",
    "estado": {
        "jugador1Id": "id-jugador-1",
        "jugador2Id": "id-jugador-2",
        "jugadorActual": "id-jugador-1",
        "ganador": null,
        "capturaEnCurso": null,
        "tablero": {
            "filas": 12,
            "columnas": 12,
            "casillas": []
        }
    }
}
```

## 3. Estructura del estado

| Atributo | Tipo | Descripción |
|---|---|---|
| jugador1Id | string | Jugador de fichas blancas |
| jugador2Id | string | Jugador de fichas negras |
| jugadorActual | string/null | ID del jugador que tiene el turno |
| ganador | string/null | ID del ganador |
| capturaEnCurso | object/null | Posición de la ficha que debe continuar capturando |
| tablero | object | Estado actual del tablero |

## 4. Estructura del tablero

Las casillas se representan mediante una matriz bidimensional.

```js
estado.tablero.casillas[fila][columna]
```

Las coordenadas comienzan en 0.

En un tablero de 12x12, las filas y columnas van de 0 a 11.

### Ejemplos de casillas

```json
[
    {
        "fondo": "clara"
    },
    {
        "fondo": "oscura"
    },
    {
        "fondo": "oscura",
        "ficha": "blanca"
    },
    {
        "fondo": "oscura",
        "ficha": "negra-corona"
    }
]
```

### Valores posibles

| Atributo | Valor | Representación |
|---|---|---|
| fondo | clara | Casilla clara |
| fondo | oscura | Casilla oscura |
| ficha | blanca | Ficha blanca |
| ficha | negra | Ficha negra |
| ficha | blanca-corona | Corona blanca |
| ficha | negra-corona | Corona negra |

Una casilla vacía carece del atributo ficha.

Las fichas blancas comienzan abajo y avanzan hacia filas menores.
Las fichas negras comienzan arriba y avanzan hacia filas mayores.

## 5. Realizar movimiento

**POST** `/juegos/movimiento`

### Entrada

El frontend debe enviar el último estado completo recibido del servidor.

```js
{
    juego: "damas",
    estado: estadoActual,
    movimiento: {
        origen: {
            fila: 7,
            columna: 0
        },
        destino: {
            fila: 6,
            columna: 1
        }
    }
}
```

Este ejemplo corresponde al tablero inicial de 12x12.

| Campo | Descripción |
|---|---|
| origen | Posición de la ficha seleccionada |
| destino | Posición donde se desea colocar la ficha |

La identidad del jugador se obtiene del token de autenticación.

El motor determina automáticamente las capturas, coronaciones y cambios de turno.

### Respuesta válida

```js
{
    valido: true,
    motivo: null,
    estado: estadoActualizado
}
```

### Respuesta inválida

```js
{
    valido: false,
    motivo: "MOVIMIENTO_NO_DIAGONAL",
    estado: estadoAnterior
}
```

## 6. Capturas consecutivas

Cuando una ficha puede continuar capturando, el servidor mantiene
el turno del jugador y devuelve la posición de dicha ficha.

```json
{
    "capturaEnCurso": {
        "fila": 5,
        "columna": 2
    }
}
```

La interfaz debe permitir continuar únicamente con esa ficha.

Cada captura se envía como una solicitud de movimiento independiente.

## 7. Finalización de la partida

La partida termina cuando un jugador se queda sin fichas
o sin movimientos legales.

Ejemplo de los campos correspondientes.

```json
{
    "ganador": "id-jugador-1",
    "jugadorActual": null,
    "capturaEnCurso": null
}
```

La interfaz debe mostrar al ganador y deshabilitar los movimientos.

## 8. Motivos de movimientos inválidos

| Motivo | Descripción |
|---|---|
| DATOS_INVALIDOS | Información incompleta |
| PARTIDA_FINALIZADA | Partida terminada |
| POSICION_INVALIDA | Coordenadas inválidas |
| FICHA_NO_PROPIA | Ficha ajena o casilla vacía |
| DESTINO_OCUPADO | Casilla ocupada |
| MOVIMIENTO_NO_DIAGONAL | Movimiento fuera de la diagonal |
| CONTINUAR_CAPTURA | Debe continuar con la misma ficha |
| CAPTURA_OBLIGATORIA | Existe una captura disponible |
| ESTADO_CAPTURA_INVALIDO | Estado de captura inconsistente |
| MOVIMIENTO_INVALIDO | Movimiento contrario a las reglas |
| No es el turno del jugador | Turno incorrecto |
| El jugador no pertenece a la partida | Usuario ajeno |
| La partida ha terminado | Partida finalizada |
| Juego no encontrado | Motor inexistente |

## 9. Códigos HTTP

| Código | Descripción |
|---|---|
| 200 | Solicitud procesada |
| 400 | Datos incompletos o configuración inválida |
| 401 | Autenticación inválida |
| 404 | Motor no encontrado al inicializar |
| 500 | Error interno del servidor |

Un movimiento rechazado por las reglas del juego devuelve HTTP 200
con el atributo valido en false.

## 10. Flujo recomendado para el frontend

1. Autenticar al usuario mediante Supabase.
2. Solicitar la inicialización de la partida.
3. Guardar el estado recibido.
4. Renderizar el tablero.
5. Seleccionar una ficha y un destino.
6. Enviar el movimiento al servidor.
7. Verificar el atributo valido.
8. Actualizar el tablero con el estado recibido.
9. Verificar capturas consecutivas, turno y ganador.
10. Repetir hasta finalizar la partida.

## 11. Limitaciones actuales

- El estado de la partida se administra temporalmente desde el cliente.
- La persistencia de partidas está pendiente.
- La sincronización entre dispositivos está pendiente.
- El modo contra la computadora está pendiente.
- La existencia del segundo jugador todavía no se verifica.

## Modalidades de juego

El motor de damas permite jugar contra otra persona o contra la computadora.

La modalidad se selecciona mediante el atributo `modo` dentro de `configuracion`.

| Modalidad | Valor |
|---|---|
| Contra otra persona | `multijugador` |
| Contra la computadora | `computadora` |

Si se omite el atributo `modo`, se utiliza multijugador por defecto.

### Partida multijugador

```json
{
    "juego": "damas",
    "configuracion": {
        "modo": "multijugador",
        "jugador2Id": "id-del-oponente",
        "dimension": 12
    }
}
```

### Partida contra la computadora

```json
{
    "juego": "damas",
    "configuracion": {
        "modo": "computadora",
        "dimension": 12
    }
}
```

El servidor asigna automáticamente el identificador "CPU" al segundo jugador.

### Funcionamiento de la computadora

- El usuario controla las fichas blancas.
- La computadora controla las fichas negras.
- El usuario realiza el primer movimiento.
- La computadora responde automáticamente cuando le corresponde jugar.
- La computadora puede realizar capturas consecutivas.
- El servidor devuelve el estado actualizado después de completar el turno de la computadora.

### Estrategia de la computadora

La computadora utiliza una estrategia heurística de dificultad media
que evalúa los movimientos disponibles según los siguientes criterios.

- Posibilidad de ganar la partida.
- Captura de fichas enemigas.
- Prioridad de captura de coronas.
- Posibilidad de coronación.
- Capturas consecutivas.
- Riesgo de permitir capturas al adversario.

### Consideraciones para el frontend

Se utiliza el mismo endpoint de movimientos para ambas modalidades.

El frontend únicamente debe enviar el movimiento del usuario.
El servidor procesa automáticamente el turno de la computadora.

Si el usuario tiene una captura consecutiva pendiente, conserva
su turno hasta completar la secuencia.

El frontend debe utilizar el estado devuelto por el servidor
para actualizar el tablero.

Esta versión está destinada a pruebas de integración.