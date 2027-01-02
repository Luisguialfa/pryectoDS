const EstrategiaDamas = require('./srcComputadora/estrategiaDamas');
const EstrategiaMemoria = require('./srcComputadora/estrategiaMemoria');
const JugadorAutomatico = require('./srcComputadora/jugadorAutomatico');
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

    if (motor.tipo === "memoria" && nuevoEstado.jugador2Id === "CPU") {
        registrarRecuerdo(nuevoEstado, movimiento);
    }

    if (nuevoEstado.jugadorActual === "CPU") {
        nuevoEstado = ejecutarTurnoComputadora(motor, nuevoEstado);
    }

    return {
        valido: true,
        motivo: null,
        estado: nuevoEstado
    };

    function ejecutarTurnoComputadora(motor, estado) {
        while (estado.jugadorActual === "CPU" &&
            !motor.juegoTerminado(estado)) {

            let estrategia;

            if (motor.tipo === "damas") {
                estrategia = new EstrategiaDamas(motor);
            } else if (motor.tipo === "memoria") {
                estrategia = new EstrategiaMemoria(estado.memoriaCPU);
            } else {
                throw new Error("Estrategia no disponible");
            }

            const computadora = new JugadorAutomatico(motor, estrategia);
            const movimiento = computadora.elegirMovimiento(estado);

            if (!movimiento) {
                break;
            }

            estado = motor.aplicarMovimiento(estado, movimiento);

            if (motor.tipo === "memoria") {
                registrarRecuerdo(estado, movimiento);
            }
        }

        return estado;
    }

    
}

function registrarRecuerdo(estado, movimiento) {
    const { fila, columna } = movimiento;
    const carta = estado.tablero.casillas[fila][columna];

    const estrategia = new EstrategiaMemoria(estado.memoriaCPU);

    estrategia.recordarCarta(fila, columna, carta.valor);
}

module.exports = procesarMovimiento;