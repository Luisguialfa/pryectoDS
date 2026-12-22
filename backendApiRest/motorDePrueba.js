const Juego = require('./motorDeJuego');

class MotorDePrueba extends Juego {

    constructor() {
        super("Contador");
    }

    crearEstadoInicial(configuracion) {
        return {
            jugador1Id: configuracion.jugador1Id,
            jugador2Id: configuracion.jugador2Id,
            jugadorActual: configuracion.jugador1Id,
            contador: 0,
            ganador: null,
            limite: configuracion.limite
        }
    }

    validarMovimiento(estado, movimiento) {
        if(!estado || !movimiento ){
            return {
                valido: false,
                motivo: "Estado o movimiento no proporcionado"
            }
        } 
        if(this.juegoTerminado(estado)){
            return {
                valido: false,
                motivo: "El juego ya ha terminado"
            }
        }
        if(movimiento.cantidad !== 1 && movimiento.cantidad !== 2){
            return {
                valido: false,
                motivo: "Movimiento no válido"
            }
        }
        if(estado.contador + movimiento.cantidad > estado.limite){
            return {
                valido: false,
                motivo: "Movimiento excede el límite"
            }
        }
        return {
            valido: true,
            motivo: null
        }
    }

    aplicarMovimiento(estado, movimiento) {
    const nuevoEstado = { ...estado };

    nuevoEstado.contador += movimiento.cantidad;

    if (this.juegoTerminado(nuevoEstado)) {
        nuevoEstado.ganador = nuevoEstado.jugadorActual;
        nuevoEstado.jugadorActual = null;
    } else {
        nuevoEstado.jugadorActual =
            nuevoEstado.jugadorActual === nuevoEstado.jugador1Id
                ? nuevoEstado.jugador2Id
                : nuevoEstado.jugador1Id;
    }

        return nuevoEstado;
    }

    juegoTerminado(estado) {
        return estado.contador === estado.limite;
    }
}

module.exports = MotorDePrueba;