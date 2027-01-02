class Juego{
    #tipo;
    constructor(tipo){
        if(new.target===Juego){
            throw new Error("No se puede instanciar la clase Juego directamente");
        }
        this.#tipo=tipo;
    }

    crearEstadoInicial(configuracion){
    }

    validarMovimiento(estado,movimiento){
    }

    aplicarMovimiento(estado,movimiento){
    }

    juegoTerminado(estado){
    }

    jugadasValidas(estado) {

    }

    obtenerEstadoPublico(estado) {
        return estado;
    }

    get tipo() {
        return this.#tipo;
    }

}
module.exports = Juego;