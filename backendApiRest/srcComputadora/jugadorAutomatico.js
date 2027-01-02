class JugadorAutomatico {

    constructor(motor, estrategia) {
        this.motor = motor;
        this.estrategia = estrategia;
    }

    elegirMovimiento(estado) {
        const movimientos = this.motor.jugadasValidas(estado);

        if (movimientos.length === 0) {
            return null;
        }

        const estadoPublico = this.motor.obtenerEstadoPublico(estado);

        return this.estrategia.elegirMovimiento(estadoPublico, movimientos);
    }
}

module.exports = JugadorAutomatico;