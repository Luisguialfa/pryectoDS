# API REST - Memoria

## 1. Información general

El motor de Memoria permite jugar contra otro usuario o contra
la computadora mediante un tablero de dimensiones configurables.

Para consultar la autenticación, creación de sesiones y endpoints
comunes, revisar [API-Sesiones.md](./API-Sesiones.md).

## 2. Configuración de la partida

**POST** `/api/juegos/inicializar`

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

### Restricciones

- El tablero debe ser cuadrado.
- La dimensión debe ser par.
- La dimensión mínima es 2.
- Cada carta tiene exactamente una pareja.
- Las cartas se distribuyen aleatoriamente.
- Todas las cartas comienzan ocultas.

## 3. Estructura del estado

Ejemplo simplificado de una partida de Memoria.

```js
{
    jugador1Id: "id-jugador-1",
    jugador2Id: "CPU",
    jugadorActual: "id-jugador-1",
    puntaje1: 0,
    puntaje2: 0,
    posicionPrimeraCarta: null,
    ganador: null,
    tablero: {
        filas: 4,
        columnas: 4,
        casillas: []
    }
}
```

| Atributo | Descripción |
|---|---|
| jugador1Id | Identificador del primer jugador |
| jugador2Id | Identificador del rival o CPU |
| jugadorActual | Identificador del jugador con el turno |
| puntaje1 | Parejas encontradas por el jugador 1 |
| puntaje2 | Parejas encontradas por el jugador 2 |
| posicionPrimeraCarta | Coordenadas de la primera carta seleccionada |
| ganador | Identificador del ganador, EMPATE o null |
| tablero | Estado público del tablero |

## 4. Estructura de las cartas

Las cartas se almacenan en una matriz bidimensional.

```js
estado.tablero.casillas[fila][columna]
```

Las coordenadas comienzan en 0.

### Carta oculta

```json
{
    "fondo": "oculta",
    "encontrada": false
}
```

### Carta descubierta

```json
{
    "fondo": "descubierta",
    "valor": 5,
    "encontrada": false
}
```

### Carta cuya pareja fue encontrada

```json
{
    "fondo": "descubierta",
    "valor": 5,
    "encontrada": true
}
```

El atributo valor identifica la pareja a la que pertenece cada carta.

El frontend puede asociar cada valor numérico con una imagen,
símbolo o elemento gráfico.

Las cartas ocultas no incluyen el atributo valor.

## 5. Seleccionar una carta

**POST** `/api/juegos/movimiento`

Cada selección corresponde a una solicitud HTTP independiente.

```json
{
    "sesionId": "550e8400-e29b-41d4-a716-446655440000",
    "version": 1,
    "movimiento": {
        "fila": 2,
        "columna": 3
    }
}
```

### Comportamiento del turno

| Acción | Resultado |
|---|---|
| Primera selección | Se descubre la carta y se conserva el turno |
| Segunda selección correcta | Se suma un punto y se conserva el turno |
| Segunda selección incorrecta | Se ocultan ambas cartas y cambia el turno |
| Seleccionar una carta encontrada | Movimiento rechazado |
| Seleccionar dos veces la misma carta | Movimiento rechazado |

## 6. Eventos de la partida

El servidor devuelve un arreglo de eventos correspondiente
a las acciones procesadas durante la solicitud.

El frontend debe reproducirlos en el orden recibido antes
de mostrar el estado final del tablero.

### Carta descubierta

```json
{
    "tipo": "CARTA_DESCUBIERTA",
    "jugador": "id-jugador",
    "fila": 2,
    "columna": 3,
    "valor": 5
}
```

Permite mostrar el contenido de una carta seleccionada.

### Pareja correcta

```json
{
    "tipo": "PAREJA_CORRECTA",
    "jugador": "id-jugador"
}
```

Ambas cartas permanecen descubiertas.

### Pareja incorrecta

```json
{
    "tipo": "PAREJA_INCORRECTA",
    "jugador": "id-jugador"
}
```

El frontend debe permitir visualizar ambas cartas brevemente
antes de ocultarlas.

### Resumen de eventos

| Evento | Acción recomendada en la interfaz |
|---|---|
| CARTA_DESCUBIERTA | Animar el descubrimiento de la carta |
| PAREJA_CORRECTA | Mantener ambas cartas visibles |
| PAREJA_INCORRECTA | Ocultar ambas cartas después de mostrarlas |

## 7. Modo contra computadora

La computadora utiliza una estrategia de memoria limitada.

- Recuerda hasta seis cartas observadas.
- Aprovecha las parejas que recuerda.
- Selecciona cartas aleatoriamente cuando desconoce su ubicación.
- Conserva el turno mientras encuentre parejas.
- Utiliza las mismas reglas que el jugador humano.

Los movimientos de la computadora se procesan automáticamente
y se incluyen en los eventos de la respuesta.

## 8. Finalización de la partida

La partida termina cuando se encuentran todas las parejas.

El ganador será el jugador con mayor puntuación.

### Victoria

```json
{
    "puntaje1": 5,
    "puntaje2": 3,
    "jugadorActual": null,
    "ganador": "id-jugador-1"
}
```

### Empate

```json
{
    "puntaje1": 4,
    "puntaje2": 4,
    "jugadorActual": null,
    "ganador": "EMPATE"
}
```

El frontend debe deshabilitar las selecciones cuando
la partida haya terminado.

## 9. Motivos de movimientos inválidos

| Motivo | Descripción |
|---|---|
| DATOS_INVALIDOS | Información incompleta |
| POSICION_INVALIDA | Coordenadas incorrectas |
| CARTA_DESCUBIERTA | Carta previamente seleccionada |
| PAREJA_ENCONTRADA | Carta perteneciente a una pareja encontrada |
| PARTIDA_FINALIZADA | Partida terminada |
| No es el turno del jugador | Turno incorrecto |
| El jugador no pertenece a la partida | Usuario ajeno |
| La partida ha terminado | Partida finalizada |

## 10. Consideraciones para el frontend

- Utilizar siempre la última versión recibida.
- Enviar únicamente las coordenadas de la carta seleccionada,
  el identificador de sesión y la versión.
- Deshabilitar las cartas que ya fueron encontradas.
- Bloquear nuevas selecciones mientras se procesan las animaciones.
- Respetar el turno indicado por el servidor.
- Actualizar los puntajes utilizando el estado recibido.
- Consultar la sesión durante el turno del rival.
- Evitar calcular las parejas directamente en el frontend.

Actualmente los eventos se entregan al cliente que realiza
la solicitud. Su sincronización entre jugadores remotos
está pendiente de implementación.