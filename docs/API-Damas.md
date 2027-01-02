# API REST - Damas Españolas

## 1. Información general

El motor de Damas permite jugar contra otro usuario o contra
la computadora mediante un tablero de dimensiones configurables.

Para consultar la autenticación, creación de sesiones y endpoints
comunes, revisar [API-Sesiones.md](./API-Sesiones.md).

## 2. Configuración de la partida

**POST** `/api/juegos/inicializar`

```json
{
    "juego": "damas",
    "configuracion": {
        "modo": "computadora",
        "dimension": 12,
        "cantidadPartidas": 1
    }
}
```

### Restricciones

- El tablero debe ser cuadrado.
- La dimensión mínima es 12.
- La dimensión debe ser par.
- El motor no establece una dimensión máxima.
- El jugador 1 controla las fichas blancas.
- El jugador 2 controla las fichas negras.
- Las fichas blancas realizan el primer movimiento.

## 3. Estructura del estado

Ejemplo simplificado de una partida.

```js
{
    jugador1Id: "id-jugador-1",
    jugador2Id: "CPU",
    jugadorActual: "id-jugador-1",
    ganador: null,
    capturaEnCurso: null,
    tablero: {
        filas: 12,
        columnas: 12,
        casillas: []
    }
}
```

| Atributo | Descripción |
|---|---|
| jugador1Id | Identificador del jugador de fichas blancas |
| jugador2Id | Identificador del jugador de fichas negras |
| jugadorActual | Identificador del jugador con el turno |
| ganador | Identificador del ganador o null |
| capturaEnCurso | Posición de la ficha que debe continuar capturando |
| tablero | Estado actual del tablero |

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

Las casillas vacías carecen del atributo ficha.

## 5. Realizar un movimiento

**POST** `/api/juegos/movimiento`

```json
{
    "sesionId": "550e8400-e29b-41d4-a716-446655440000",
    "version": 0,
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

El ejemplo corresponde a una partida inicial de 12x12
contra la computadora.

| Campo | Descripción |
|---|---|
| sesionId | Identificador de la sesión |
| version | Última versión recibida del servidor |
| origen | Coordenadas de la ficha seleccionada |
| destino | Coordenadas de la casilla destino |

El servidor recupera el tablero desde la base de datos
y determina automáticamente la validez del movimiento.

## 6. Reglas implementadas

### Fichas normales

- Se desplazan una casilla diagonalmente hacia adelante.
- Las blancas avanzan hacia filas menores.
- Las negras avanzan hacia filas mayores.
- Capturan hacia adelante saltando una ficha rival.
- La casilla de destino debe estar disponible.

### Coronas

- Se desplazan diagonalmente en ambas direcciones.
- Pueden recorrer varias casillas.
- Pueden capturar fichas rivales a distancia.
- No pueden atravesar fichas propias.

### Capturas

- Las capturas son obligatorias.
- Si existen varias capturas disponibles, el jugador puede elegir.
- Una ficha puede realizar múltiples capturas consecutivas.
- Las fichas capturadas son eliminadas por el servidor.

### Coronación

Una ficha normal se convierte en corona cuando alcanza
la última fila del lado contrario al finalizar su secuencia.

## 7. Capturas consecutivas

Cuando una ficha puede continuar capturando, el servidor
mantiene el turno del jugador y devuelve su posición.

```json
{
    "capturaEnCurso": {
        "fila": 5,
        "columna": 2
    }
}
```

El frontend debe permitir continuar únicamente con esa ficha.

Cada captura del jugador humano se envía mediante
una solicitud de movimiento independiente.

## 8. Modo contra computadora

La computadora utiliza una estrategia heurística que evalúa
los movimientos disponibles mediante simulaciones.

Los criterios de evaluación incluyen:

- Posibilidad de ganar la partida.
- Captura de fichas enemigas.
- Prioridad de captura de coronas.
- Posibilidad de coronación.
- Capturas consecutivas.
- Riesgo de permitir capturas al adversario.

La computadora ejecuta automáticamente su turno.

El frontend recibe el tablero actualizado después de
completar las jugadas correspondientes.

## 9. Finalización de la partida

La partida termina cuando un jugador:

- Se queda sin fichas.
- Se queda sin movimientos legales.

Ejemplo de los atributos correspondientes.

```json
{
    "ganador": "id-jugador-1",
    "jugadorActual": null,
    "capturaEnCurso": null
}
```

El frontend debe mostrar el ganador y deshabilitar
los movimientos posteriores.

## 10. Motivos de movimientos inválidos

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

## 11. Consideraciones para el frontend

- Utilizar siempre la última versión recibida.
- Enviar únicamente el identificador de sesión, versión y movimiento.
- Actualizar el tablero con el estado devuelto por el servidor.
- Respetar las capturas consecutivas.
- Respetar el turno indicado por el servidor.
- Consultar la sesión durante el turno del rival.
- Deshabilitar movimientos después de finalizar la partida.

Actualmente el motor de Damas devuelve un arreglo de eventos vacío.
La interfaz puede comparar el tablero anterior con el actualizado
para identificar los cambios realizados.