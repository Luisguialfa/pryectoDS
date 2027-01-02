const Juego = require('./motorDeJuego');
const { crearTablero } = require('../packages/compartido/src/tablero.ts');

class MotorDeMemoria extends Juego {

    constructor() {
        super('memoria');
    }

    crearEstadoInicial(configuracion) {
        return {
            jugador1Id: configuracion.jugador1Id,
            jugador2Id: configuracion.jugador2Id,
            jugadorActual: configuracion.jugador1Id,
            puntaje1: 0,
            puntaje2: 0,
            posicionPrimeraCarta: null,
            ganador: null,
            memoriaCPU: [],
            tablero: this.#crearTablero(configuracion.dimension)
        };
    }

    validarMovimiento(estado, movimiento) {
        if (!estado?.tablero || !movimiento) {
            return { valido: false, motivo: "DATOS_INVALIDOS" };
        }

        if (this.juegoTerminado(estado)) {
            return { valido: false, motivo: "PARTIDA_FINALIZADA" };
        }

        const { fila, columna } = movimiento;
        const tablero = estado.tablero;

        if (!Number.isInteger(fila) || !Number.isInteger(columna)) {
            return { valido: false, motivo: "POSICION_INVALIDA" };
        }

        if (fila < 0 || fila >= tablero.filas ||
            columna < 0 || columna >= tablero.columnas) {
            return { valido: false, motivo: "POSICION_INVALIDA" };
        }

        const carta = tablero.casillas[fila][columna];

        if (carta.encontrada) {
            return { valido: false, motivo: "PAREJA_ENCONTRADA" };
        }

        if (carta.fondo === "descubierta") {
            return { valido: false, motivo: "CARTA_DESCUBIERTA" };
        }

        return { valido: true, motivo: null };
    }

    aplicarMovimiento(estado, movimiento) {
        const nuevoEstado = structuredClone(estado);
        const tablero = nuevoEstado.tablero.casillas;
        const { fila, columna } = movimiento;

        // Primera selección
        if (!nuevoEstado.posicionPrimeraCarta) {
            nuevoEstado.posicionPrimeraCarta = { fila, columna };
            tablero[fila][columna].fondo = "descubierta";

            return nuevoEstado;
        }

        // Segunda selección
        const posicionPrimeraCarta = nuevoEstado.posicionPrimeraCarta;

        const primeraCarta = tablero[posicionPrimeraCarta.fila]
                                    [posicionPrimeraCarta.columna];

        const segundaCarta = tablero[fila][columna];

        segundaCarta.fondo = "descubierta";

        // Comparar las dos cartas
        if (primeraCarta.valor === segundaCarta.valor) {
            primeraCarta.encontrada = true;
            segundaCarta.encontrada = true;

            if (nuevoEstado.jugadorActual === nuevoEstado.jugador1Id) {
                nuevoEstado.puntaje1++;
            } else {
                nuevoEstado.puntaje2++;
            }

        } else {
            primeraCarta.fondo = "oculta";
            segundaCarta.fondo = "oculta";

            nuevoEstado.jugadorActual =
                nuevoEstado.jugadorActual === nuevoEstado.jugador1Id
                    ? nuevoEstado.jugador2Id
                    : nuevoEstado.jugador1Id;
        }

        nuevoEstado.posicionPrimeraCarta = null;
        
        if (this.juegoTerminado(nuevoEstado)) {
            nuevoEstado.jugadorActual = null;

            if (nuevoEstado.puntaje1 > nuevoEstado.puntaje2) {
                nuevoEstado.ganador = nuevoEstado.jugador1Id;
            } else if (nuevoEstado.puntaje2 > nuevoEstado.puntaje1) {
                nuevoEstado.ganador = nuevoEstado.jugador2Id;
            } else {
                nuevoEstado.ganador = "EMPATE";
            }
        }

        return nuevoEstado;
    }

    juegoTerminado(estado) {
        const totalCartas = estado.tablero.filas * estado.tablero.columnas;
        const totalParejas = totalCartas / 2;
        const parejasEncontradas = estado.puntaje1 + estado.puntaje2;

        return parejasEncontradas === totalParejas;
    }

    jugadasValidas(estado) {
        if (this.juegoTerminado(estado)) {
            return [];
        }

        const tablero = estado.tablero;
        const movimientos = [];

        for (let fila = 0; fila < tablero.filas; fila++) {
            for (let columna = 0; columna < tablero.columnas; columna++) {

                const carta = tablero.casillas[fila][columna];

                if (!carta.encontrada && carta.fondo === "oculta") {
                    movimientos.push({ fila, columna });
                }
            }
        }

        return movimientos;
    }

    #generarCartas(dimension) {
        const cantidadParejas = (dimension * dimension) / 2;
        const cartas = [];

        for (let i = 1; i <= cantidadParejas; i++) {
            cartas.push(i);
            cartas.push(i);
        }

        return cartas;
    }

    #mezclarCartas(cartas) {
        for (let i = cartas.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));

            const temporal = cartas[i];
            cartas[i] = cartas[j];
            cartas[j] = temporal;
        }

        return cartas;
    }

    #crearTablero(dimension) {
        if (!Number.isSafeInteger(dimension) ||
            dimension < 2 ||
            dimension % 2 !== 0) {
            throw new RangeError("La dimensión debe ser par y de mínimo 2");
        }

        const cartas = this.#generarCartas(dimension);
        this.#mezclarCartas(cartas);

        let indice = 0;

        return crearTablero(dimension, dimension, () => {
            return {
                fondo: "oculta",
                valor: cartas[indice++],
                encontrada: false
            };
        });
    }

    obtenerEstadoPublico(estado) {
        const estadoPublico = structuredClone(estado);
        delete estadoPublico.memoriaCPU;
        const tablero = estadoPublico.tablero;

        for (let fila = 0; fila < tablero.filas; fila++) {
            for (let columna = 0; columna < tablero.columnas; columna++) {

                const carta = tablero.casillas[fila][columna];

                if (carta.fondo === "oculta") {
                    delete carta.valor;
                }
            }
        }

        return estadoPublico;
    }
}

module.exports = MotorDeMemoria;