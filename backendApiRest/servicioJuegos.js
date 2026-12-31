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

    // Estado justo después de la jugada del jugador, antes de que responda la computadora.
    // Con esto y los pasos de la computadora, la app puede mostrar cada jugada por separado.
    const estadoJugador = nuevoEstado;
    let pasosComputadora = [];

    if (motor.tipo === "damas" && nuevoEstado.jugadorActual === "CPU") {
        ({ estado: nuevoEstado, pasos: pasosComputadora } = ejecutarTurnoComputadora(motor, nuevoEstado));
    }

    return {
        valido: true,
        motivo: null,
        estado: nuevoEstado,
        estadoJugador,
        pasosComputadora
    };

    function ejecutarTurnoComputadora(motor, estado) {
    const computadora = new ComputadoraDamas(motor);
    const pasos = []; // cada jugada de la computadora con el estado que dejó

    while (estado.jugadorActual === "CPU" &&
           !motor.juegoTerminado(estado)) {

        const movimiento = computadora.elegirMovimiento(estado);

        if (!movimiento) {
            break;
        }

        estado = motor.aplicarMovimiento(estado, movimiento);
        pasos.push({ jugada: { origen: movimiento.origen, destino: movimiento.destino }, estado });
    }

    return { estado, pasos };
}
}

// Jugadas que el jugador puede hacer ahora (para marcarlas en el tablero).
// Las calcula el motor del juego; si no es su turno o el motor no lo permite, la lista va vacía.
function obtenerMovimientosDisponibles(registro, juego, estado, usuarioId) {
    const motor = registro.obtenerMotor(juego);
    if (!motor || typeof motor.obtenerMovimientosLegales !== 'function') {
        return [];
    }
    if (!estado || estado.jugadorActual !== usuarioId) {
        return [];
    }
    return motor.obtenerMovimientosLegales(estado)
        .map(({ origen, destino }) => ({ origen, destino }));
}

module.exports = procesarMovimiento;
module.exports.procesarMovimiento = procesarMovimiento;
module.exports.obtenerMovimientosDisponibles = obtenerMovimientosDisponibles;