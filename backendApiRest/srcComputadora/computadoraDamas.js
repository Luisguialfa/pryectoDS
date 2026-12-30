class ComputadoraDamas {

    constructor(motor) {
        this.motor = motor;
    }

    elegirMovimiento(estado) {
        const movimientos = this.motor.obtenerMovimientosLegales(estado);
        if (movimientos.length === 0) {
            return null;
        }
        let mejorMovimiento = null;
        let mejorPuntaje = -Infinity;
        for (const movimiento of movimientos) {
            const puntaje = this.#evaluarMovimiento(estado, movimiento);
            if (puntaje > mejorPuntaje) {
                mejorPuntaje = puntaje;
                mejorMovimiento = movimiento;
            }
        }
        return mejorMovimiento;
    }

    #evaluarMovimiento(estado, movimiento) {
        let puntaje = 0;

        const { origen, destino, capturada } = movimiento;
        const tablero = estado.tablero.casillas;

        const ficha = tablero[origen.fila][origen.columna].ficha;

        // Simular el movimiento
        const nuevoEstado = this.motor.aplicarMovimiento(estado, movimiento);

        // Ganar la partida
        if (nuevoEstado.ganador === estado.jugadorActual) {
            return 1000;
        }

        // Capturar una ficha
        if (capturada) {
            const enemiga = tablero[capturada.fila][capturada.columna].ficha;

            if (enemiga.includes("corona")) {
                puntaje += 50;
            } else {
                puntaje += 30;
            }
        }

        // Conseguir una coronación
        const nuevaFicha = nuevoEstado.tablero.casillas
            [destino.fila][destino.columna].ficha;

        if (!ficha.includes("corona") && nuevaFicha.includes("corona")) {
            puntaje += 25;
        }

        // Continuar capturando
        if (nuevoEstado.capturaEnCurso) {
            puntaje += 15;
            return puntaje;
        }

        // Avanzar una ficha normal
        if (!ficha.includes("corona")) {
            puntaje += 5;
        }

        // Evaluar posibles capturas del rival
        const movimientosRival = this.motor.obtenerMovimientosLegales(nuevoEstado);

        for (const jugada of movimientosRival) {
            if (jugada.capturada) {
                puntaje -= 20;
                break;
            }
        }

        return puntaje;
    }
}

module.exports = ComputadoraDamas;