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

    const nuevoEstado = motor.aplicarMovimiento(estado, movimiento);

    return {
        valido: true,
        motivo: null,
        estado: nuevoEstado
    };
}

module.exports = procesarMovimiento;