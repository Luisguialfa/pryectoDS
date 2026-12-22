const supabase = require('./supabase');
const assert = require('node:assert/strict');

async function testMotores() {
    try {
        // Autenticación
        const { data, error } = await supabase.auth.signInWithPassword({
            email: process.env.TEST_EMAIL,
            password: process.env.TEST_PASSWORD
        });

        if (error) {
            console.error("Error de autenticación:", error.message);
            return;
        }

        const token = data.session.access_token;
        const usuarioId = data.user.id;

        console.log("Inicio de sesión exitoso");

        // Estado inicial de prueba
        const estadoInicial = {
            jugador1Id: usuarioId,
            jugador2Id: "jugador-prueba-2",
            jugadorActual: usuarioId,
            contador: 0,
            ganador: null,
            limite: 10
        };

        // Función para enviar movimientos al API
        async function enviarMovimiento(juego, estado, cantidad) {
            const respuesta = await fetch(
                "http://localhost:3000/api/juegos/movimiento",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        juego,
                        estado,
                        movimiento: { cantidad }
                    })
                }
            );

            const resultado = await respuesta.json();

            console.log("HTTP:", respuesta.status);
            console.log(resultado);

            assert.equal(respuesta.status, 200);

            return resultado;
        }

        // PRUEBA 1
        console.log("\n--- Movimiento válido ---");

        const prueba1 = await enviarMovimiento(
            "contador", estadoInicial, 2
        );

        assert.equal(prueba1.valido, true);
        assert.equal(prueba1.estado.contador, 2);
        assert.equal(prueba1.estado.jugadorActual, "jugador-prueba-2");

        // PRUEBA 2
        console.log("\n--- Cantidad inválida ---");

        const prueba2 = await enviarMovimiento(
            "contador", estadoInicial, 5
        );

        assert.equal(prueba2.valido, false);
        assert.deepEqual(prueba2.estado, estadoInicial);

        // PRUEBA 3
        console.log("\n--- Turno incorrecto ---");

        const prueba3 = await enviarMovimiento(
            "contador", prueba1.estado, 1
        );

        assert.equal(prueba3.valido, false);
        assert.deepEqual(prueba3.estado, prueba1.estado);

        // PRUEBA 4
        console.log("\n--- Límite superado ---");

        const estadoLimite = {
            ...estadoInicial,
            contador: 9
        };

        const prueba4 = await enviarMovimiento(
            "contador", estadoLimite, 2
        );

        assert.equal(prueba4.valido, false);
        assert.deepEqual(prueba4.estado, estadoLimite);

        // PRUEBA 5
        console.log("\n--- Movimiento ganador ---");

        const prueba5 = await enviarMovimiento(
            "contador", estadoLimite, 1
        );

        assert.equal(prueba5.valido, true);
        assert.equal(prueba5.estado.contador, 10);
        assert.equal(prueba5.estado.ganador, usuarioId);
        assert.equal(prueba5.estado.jugadorActual, null);

        // PRUEBA 6
        console.log("\n--- Partida finalizada ---");

        const prueba6 = await enviarMovimiento(
            "contador", prueba5.estado, 1
        );

        assert.equal(prueba6.valido, false);
        assert.deepEqual(prueba6.estado, prueba5.estado);

        // PRUEBA 7
        console.log("\n--- Motor inexistente ---");

        const prueba7 = await enviarMovimiento(
            "ajedrez", estadoInicial, 1
        );

        assert.equal(prueba7.valido, false);
        assert.deepEqual(prueba7.estado, estadoInicial);

        // PRUEBA 8
        console.log("\n--- Usuario ajeno a la partida ---");

        const estadoAjeno = {
            ...estadoInicial,
            jugador1Id: "otro-jugador",
            jugadorActual: "otro-jugador"
        };

        const prueba8 = await enviarMovimiento(
            "contador", estadoAjeno, 1
        );

        assert.equal(prueba8.valido, false);
        assert.deepEqual(prueba8.estado, estadoAjeno);

        console.log("\n✅ Las 8 pruebas fueron exitosas");

    } catch (error) {
        console.error("❌ Falló una prueba:", error.message);
        process.exitCode = 1;
    }
}

testMotores();