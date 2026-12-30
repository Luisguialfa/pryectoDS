const ComputadoraDamas = require('./srcComputadora/computadoraDamas');
function procesarMovimiento(registro, juego, estado, movimiento, usuarioId) {

    if (!registro.existeMotor(juego)) {
        return {
            valido: false,
            motivo: "Juego no encontrado",
            estado
        };
    }

    const motor = registro.obtenerMotor(juego);

    if (usuarioId !== estado.jugador1Id &&
        usuarioId !== estado.jugador2Id) {
        return {
            valido: false,
            motivo: "El jugador no pertenece a la partida",
            estado
        };
    }

    if (motor.juegoTerminado(estado)) {
        return {
            valido: false,
            motivo: "La partida ha terminado",
            estado
        };
    }

    if (estado.jugadorActual !== usuarioId) {
        return {
            valido: false,
            motivo: "No es el turno del jugador",
            estado
        };
    }

    const validacion = motor.validarMovimiento(estado, movimiento);

    if (!validacion.valido) {
        return {
            valido: false,
            motivo: validacion.motivo,
            estado
        };
    }

    let nuevoEstado = motor.aplicarMovimiento(estado, movimiento);

    if (motor.tipo === "damas" && nuevoEstado.jugadorActual === "CPU") {
        nuevoEstado = ejecutarTurnoComputadora(motor, nuevoEstado);
    }

    return {
        valido: true,
        motivo: null,
        estado: nuevoEstado
    };

    function ejecutarTurnoComputadora(motor, estado) {
    const computadora = new ComputadoraDamas(motor);

    while (estado.jugadorActual === "CPU" &&
           !motor.juegoTerminado(estado)) {

        const movimiento = computadora.elegirMovimiento(estado);

        if (!movimiento) {
            break;
        }

        estado = motor.aplicarMovimiento(estado, movimiento);
    }

    return estado;
}
}

module.exports = procesarMovimiento;