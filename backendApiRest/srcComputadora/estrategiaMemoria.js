class EstrategiaMemoria {

    constructor(memoriaCPU) {
        this.cartasRecordadas = memoriaCPU;
        this.limiteMemoria = 6;
    }

    
    recordarCarta(fila, columna, valor) {
        const existe = this.cartasRecordadas.some(carta =>
            carta.fila === fila && carta.columna === columna
        );

        if (existe) {
            return;
        }

        this.cartasRecordadas.push({ fila, columna, valor });

        if (this.cartasRecordadas.length > this.limiteMemoria) {
            this.cartasRecordadas.shift();
        }
    }

    elegirMovimiento(estado, movimientos) {
        if (movimientos.length === 0) {
            return null;
        }

        // Obtener únicamente los recuerdos de cartas disponibles
        const disponibles = this.cartasRecordadas.filter(carta =>
            movimientos.some(movimiento =>
                movimiento.fila === carta.fila &&
                movimiento.columna === carta.columna
            )
        );

        // Buscar la pareja de la primera carta seleccionada
        if (estado.posicionPrimeraCarta) {
            const fila = estado.posicionPrimeraCarta.fila;
            const columna = estado.posicionPrimeraCarta.columna;

            const primeraCarta = estado.tablero.casillas[fila][columna];

            for (const carta of disponibles) {
                if (carta.valor === primeraCarta.valor) {
                    return {
                        fila: carta.fila,
                        columna: carta.columna
                    };
                }
            }
        }

        // Buscar una pareja que ya recuerde
        else {
            for (const primeraCarta of disponibles) {
                for (const segundaCarta of disponibles) {

                    if (primeraCarta !== segundaCarta &&
                        primeraCarta.valor === segundaCarta.valor) {

                        return {
                            fila: primeraCarta.fila,
                            columna: primeraCarta.columna
                        };
                    }
                }
            }
        }

        // Seleccionar una carta aleatoria
        const indice = Math.floor(Math.random() * movimientos.length);

        return movimientos[indice];
    }
}

module.exports = EstrategiaMemoria;