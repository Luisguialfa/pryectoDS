const Juego = require('./motorDeJuego');

class MotorDePrueba extends Juego {

    constructor() {
        super("Contador");
    }

    crearEstadoInicial(configuracion) {
        return {
            contador: 0,
            turno: 1,
            ganador: null,
            limite: configuracion.limite
        }
    }

    validarMovimiento(estado, movimiento) {

    }

    aplicarMovimiento(estado, movimiento) {

    }

    juegoTerminado(estado) {

    }
}

module.exports = MotorDePrueba;