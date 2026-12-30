const Juego = require('./motorDeJuego');
const { crearTablero, mismaPosicion } = require('../packages/compartido/src/tablero.ts');

class MotorDeDamas extends Juego {

    constructor(){
        super('damas')
    }

    crearEstadoInicial(configuracion) {
        return {
            jugador1Id: configuracion.jugador1Id,
            jugador2Id: configuracion.jugador2Id,
            jugadorActual: configuracion.jugador1Id,
            ganador: null,
            capturaEnCurso: null,
            tablero: this.#crearTablero(configuracion.dimension)
        };
    }

    validarMovimiento(estado, movimiento) {
        if (!estado?.tablero || !movimiento) {
            return {
                valido: false,
                motivo: "DATOS_INVALIDOS"
            };
        }
        if (estado.ganador != null || estado.jugadorActual == null) {
            return {
                valido: false,
                motivo: "PARTIDA_FINALIZADA"
            };
        }
        const { origen, destino } = movimiento;
        const tablero = estado.tablero;
        if (!this.#posicionValida(tablero, origen) ||
            !this.#posicionValida(tablero, destino)) {
            return {
                valido: false,
                motivo: "POSICION_INVALIDA"
            };
        }
        if (!this.#esFichaPropia(estado, origen)) {
            return {
                valido: false,
                motivo: "FICHA_NO_PROPIA"
            };
        }
        if (tablero.casillas[destino.fila][destino.columna].ficha) {
            return {
                valido: false,
                motivo: "DESTINO_OCUPADO"
            };
        }
        if (!this.#esDiagonal(origen, destino)) {
            return {
                valido: false,
                motivo: "MOVIMIENTO_NO_DIAGONAL"
            };
        }
        if (estado.capturaEnCurso &&
            !mismaPosicion(origen, estado.capturaEnCurso)) {
            return {
                valido: false,
                motivo: "CONTINUAR_CAPTURA"
            };
        }
        const capturas = this.#obtenerCapturasDisponibles(estado);
        if (capturas.length > 0) {
            const capturaValida = capturas.find(captura =>
                mismaPosicion(captura.origen, origen) &&
                mismaPosicion(captura.destino, destino)
            );
            if (!capturaValida) {
                return {
                    valido: false,
                    motivo: "CAPTURA_OBLIGATORIA"
                };
            }
            return {
                valido: true,
                motivo: null
            };
        }
        if (estado.capturaEnCurso) {
            return {
                valido: false,
                motivo: "ESTADO_CAPTURA_INVALIDO"
            };
        }
        const ficha = tablero.casillas[origen.fila][origen.columna].ficha;
        const valido = this.#esCorona(ficha)
            ? this.#esMovimientoCorona(estado, origen, destino)
            : this.#esMovimientoSimple(estado, origen, destino);
        return {
            valido,
            motivo: valido ? null : "MOVIMIENTO_INVALIDO"
        };
    }

    aplicarMovimiento(estado, movimiento) {
        const { origen, destino } = movimiento;

        const captura = this.#obtenerCapturas(estado, origen)
            .find(c => mismaPosicion(c.destino, destino));

        const nuevoEstado = structuredClone(estado);
        const { casillas, filas } = nuevoEstado.tablero;

        const salida = casillas[origen.fila][origen.columna];
        const llegada = casillas[destino.fila][destino.columna];

        // Mover la ficha
        llegada.ficha = salida.ficha;
        delete salida.ficha;

        nuevoEstado.capturaEnCurso = null;

        // Eliminar la ficha capturada
        if (captura) {
            const { fila, columna } = captura.capturada;
            delete casillas[fila][columna].ficha;

            // Verificar capturas consecutivas
            if (this.#obtenerCapturas(nuevoEstado, destino).length > 0) {
                nuevoEstado.capturaEnCurso = {
                    fila: destino.fila,
                    columna: destino.columna
                };

                return nuevoEstado;
            }
        }

        // Coronación
        if (llegada.ficha === "blanca" && destino.fila === 0) {
            llegada.ficha = "blanca-corona";
        }

        if (llegada.ficha === "negra" && destino.fila === filas - 1) {
            llegada.ficha = "negra-corona";
        }

        // Cambiar turno
        nuevoEstado.jugadorActual =
            estado.jugadorActual === estado.jugador1Id
                ? estado.jugador2Id
                : estado.jugador1Id;

        // Verificar si el rival perdió
        if (this.juegoTerminado(nuevoEstado)) {
            nuevoEstado.ganador = estado.jugadorActual;
            nuevoEstado.jugadorActual = null;
        }

        return nuevoEstado;
    }

    juegoTerminado(estado) {
        if (estado.ganador !== null) {
            return true;
        }

        return this.obtenerMovimientosLegales(estado).length === 0;
    }

    #crearTablero(dimension) {
        if (!Number.isSafeInteger(dimension) ||
            dimension < 12 ||
            dimension > 20 ||
            dimension % 2 !== 0) {
            throw new RangeError("Usá una dimensión par entre 12 y 20");
        }
        const filasPorJugador = (dimension - 2) / 2;
        return crearTablero(dimension, dimension, ({ fila, columna }) => {
            if ((fila + columna) % 2 === 0) {
                return { fondo: 'clara' };
            }
            if (fila < filasPorJugador) {
                return { fondo: 'oscura', ficha: 'negra' };
            }
            if (fila >= dimension - filasPorJugador) {
                return { fondo: 'oscura', ficha: 'blanca' };
            }
            return { fondo: 'oscura' };
        });
    }

    #posicionValida(tablero, posicion) {
        if (!posicion) {
            return false;
        }
        const { fila, columna } = posicion;
        if (!Number.isInteger(fila) || !Number.isInteger(columna)) {
            return false;
        }
        if (fila >= 0 && fila < tablero.filas &&
            columna >= 0 && columna < tablero.columnas) {
            return true;
        }
        return false;
    }

    #esDiagonal(origen, destino) {
        const diferenciaFilas = Math.abs(destino.fila - origen.fila);
        const diferenciaColumnas = Math.abs(destino.columna - origen.columna);

        return diferenciaFilas === diferenciaColumnas && diferenciaFilas > 0;
    }

    #esFichaPropia(estado, posicion) {
        const { fila, columna } = posicion;
        const ficha = estado.tablero.casillas[fila][columna].ficha;

        if (!ficha) {
            return false;
        }

        if (estado.jugadorActual === estado.jugador1Id) {
            return ficha === "blanca" || ficha === "blanca-corona";
        }

        if (estado.jugadorActual === estado.jugador2Id) {
            return ficha === "negra" || ficha === "negra-corona";
        }

        return false;
    }

    #esCorona(ficha) {
        return ficha === "blanca-corona" ||
            ficha === "negra-corona";
    }

    #esMovimientoSimple(estado, origen, destino) {
        const tablero = estado.tablero;

        if (!this.#posicionValida(tablero, origen) ||
            !this.#posicionValida(tablero, destino)) {
            return false;
        }

        if (!this.#esFichaPropia(estado, origen)) {
            return false;
        }

        if (!this.#esDiagonal(origen, destino)) {
            return false;
        }

        const ficha = tablero.casillas[origen.fila][origen.columna].ficha;
        const casillaDestino = tablero.casillas[destino.fila][destino.columna];

        if (casillaDestino.ficha) {
            return false;
        }

        if (this.#esCorona(ficha)) {
            return false;
        }

        const direccion = estado.jugadorActual === estado.jugador1Id ? -1 : 1;

        return destino.fila - origen.fila === direccion;
    }

    #obtenerCapturasNormales(estado, origen) {
        const tablero = estado.tablero;
        const capturas = [];

        const direccion =
            estado.jugadorActual === estado.jugador1Id ? -1 : 1;

        const direcciones = [
            [direccion, -1],
            [direccion, 1]
        ];

        for (const [df, dc] of direcciones) {

            const intermedia = {
                fila: origen.fila + df,
                columna: origen.columna + dc
            };

            const destino = {
                fila: origen.fila + 2 * df,
                columna: origen.columna + 2 * dc
            };

            if (!this.#posicionValida(tablero, intermedia) ||
                !this.#posicionValida(tablero, destino)) {
                continue;
            }

            const casillaIntermedia =
                tablero.casillas[intermedia.fila][intermedia.columna];

            const casillaDestino =
                tablero.casillas[destino.fila][destino.columna];

            if (casillaIntermedia.ficha &&
                !this.#esFichaPropia(estado, intermedia) &&
                !casillaDestino.ficha) {

                capturas.push({
                    origen,
                    destino,
                    capturada: intermedia
                });
            }
        }

        return capturas;
    }

    #obtenerCapturasCorona(estado, origen) {
        const tablero = estado.tablero;
        const capturas = [];

        const direcciones = [
            [-1, -1],
            [-1, 1],
            [1, -1],
            [1, 1]
        ];

        for (const [df, dc] of direcciones) {
            let fila = origen.fila + df;
            let columna = origen.columna + dc;
            let enemiga = null;

            while (this.#posicionValida(tablero, { fila, columna })) {

                const casilla = tablero.casillas[fila][columna];

                if (casilla.ficha) {

                    if (this.#esFichaPropia(estado, { fila, columna })) {
                        break;
                    }

                    if (enemiga) {
                        break;
                    }

                    enemiga = { fila, columna };

                } else if (enemiga) {

                    capturas.push({
                        origen,
                        destino: { fila, columna },
                        capturada: enemiga
                    });
                }

                fila += df;
                columna += dc;
            }
        }

        return capturas;
    }

    #obtenerCapturas(estado, origen) {
        if (!this.#posicionValida(estado.tablero, origen)) {
            return [];
        }

        if (!this.#esFichaPropia(estado, origen)) {
            return [];
        }

        const ficha = estado.tablero.casillas
            [origen.fila][origen.columna].ficha;

        if (this.#esCorona(ficha)) {
            return this.#obtenerCapturasCorona(estado, origen);
        }

        return this.#obtenerCapturasNormales(estado, origen);
    }

    #esMovimientoCorona(estado, origen, destino) {
        const tablero = estado.tablero;

        if (!this.#posicionValida(tablero, origen) ||
            !this.#posicionValida(tablero, destino)) {
            return false;
        }

        if (!this.#esFichaPropia(estado, origen)) {
            return false;
        }

        const ficha = tablero.casillas[origen.fila][origen.columna].ficha;

        if (!this.#esCorona(ficha)) {
            return false;
        }

        if (!this.#esDiagonal(origen, destino)) {
            return false;
        }

        if (tablero.casillas[destino.fila][destino.columna].ficha) {
            return false;
        }

        const df = Math.sign(destino.fila - origen.fila);
        const dc = Math.sign(destino.columna - origen.columna);

        let fila = origen.fila + df;
        let columna = origen.columna + dc;

        while (fila !== destino.fila) {

            if (tablero.casillas[fila][columna].ficha) {
                return false;
            }

            fila += df;
            columna += dc;
        }

        return true;
    }

    #obtenerCapturasDisponibles(estado) {
        const tablero = estado.tablero;
        const capturas = [];

        if (estado.capturaEnCurso) {
            return this.#obtenerCapturas(
                estado,
                estado.capturaEnCurso
            );
        }

        for (let fila = 0; fila < tablero.filas; fila++) {
            for (let columna = 0; columna < tablero.columnas; columna++) {

                const posicion = { fila, columna };

                if (this.#esFichaPropia(estado, posicion)) {

                    const disponibles = this.#obtenerCapturas(
                        estado,
                        posicion
                    );

                    capturas.push(...disponibles);
                }
            }
        }

        return capturas;
    }

    obtenerMovimientosLegales(estado) {
        if (estado.ganador !== null || estado.jugadorActual === null) {
            return [];
        }

        const tablero = estado.tablero;
        const movimientos = [];

        // Las capturas son obligatorias
        const capturas = this.#obtenerCapturasDisponibles(estado);

        if (capturas.length > 0 || estado.capturaEnCurso) {
            return capturas;
        }

        const direcciones = [
            [-1, -1],
            [-1, 1],
            [1, -1],
            [1, 1]
        ];

        for (let fila = 0; fila < tablero.filas; fila++) {
            for (let columna = 0; columna < tablero.columnas; columna++) {

                const origen = { fila, columna };

                if (!this.#esFichaPropia(estado, origen)) {
                    continue;
                }

                const ficha = tablero.casillas[fila][columna].ficha;
                const esCorona = this.#esCorona(ficha);

                for (const [df, dc] of direcciones) {

                    let distancia = 1;

                    while (true) {
                        const destino = {
                            fila: fila + df * distancia,
                            columna: columna + dc * distancia
                        };

                        if (!this.#posicionValida(tablero, destino)) {
                            break;
                        }

                        const valido = esCorona
                            ? this.#esMovimientoCorona(estado, origen, destino)
                            : this.#esMovimientoSimple(estado, origen, destino);

                        if (!valido) {
                            break;
                        }

                        movimientos.push({ origen, destino });

                        if (!esCorona) {
                            break;
                        }

                        distancia++;
                    }
                }
            }
        }

        return movimientos;
    }
}
module.exports = MotorDeDamas;