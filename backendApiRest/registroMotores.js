const Juego = require('./motorDeJuego');

class RegistroMotores {
    #motores;

    constructor() {
        this.#motores = new Map();
    }

    registrarMotor(motor) {
        if (!(motor instanceof Juego)) {
            throw new Error("Motor inválido");
        }

        const tipo = motor.tipo.toLowerCase();

        if (this.#motores.has(tipo)) {
            throw new Error("Motor ya registrado");
        }

        this.#motores.set(tipo, motor);
    }

    obtenerMotor(tipo) {
        return this.#motores.get(tipo.toLowerCase());
    }

    existeMotor(tipo) {
        return this.#motores.has(tipo.toLowerCase());
    }

    listarMotores() {
        return Array.from(this.#motores.keys());
    }
}

module.exports = RegistroMotores;