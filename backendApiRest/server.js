const express = require('express');
const {crearSesion,unirseSesion,obtenerSesion,guardarEstado} = require('./servicioSesiones');
const authMiddleware = require('./authMiddleware');
const obtenerOCrearPerfil = require('./servicioPerfiles');
const obtenerJuegos = require('./catalogoJuegos');
const RegistroMotores = require('./registroMotores');
const MotorDePrueba = require('./motorDePrueba');
const procesarMovimiento = require('./servicioJuegos');
const MotorDeDamas = require('./motorDeDamas');
const MotorDeMemoria = require('./motorDeMemoria');
const app = express();
const registro = new RegistroMotores();
registro.registrarMotor(new MotorDePrueba());
registro.registrarMotor(new MotorDeDamas());
registro.registrarMotor(new MotorDeMemoria());
const PORT = 3000;

app.use(express.json());


app.get('/api/salud', (req, res) => {
    res.status(200).json({
        estado: "OK",
        servicio: "API Salón de Juegos",
        fecha: new Date().toISOString()
    });
});

//ignorar este endpoint, es solo para probar la conexión con la base de datos
app.get('/api/pruebaBD', authMiddleware, async (req,res) => {
    const { data, error } = await req.supabase.from('perfiles').select('*');
        if(error){
            res.status(500).json({error: error.message});
        } else {
            res.status(200).json(data);
        }
});
app.post('/api/perfil/inicializar', authMiddleware, async(req, res)=>{
    try{
        const perfil = await obtenerOCrearPerfil(req.supabase, req.user);
        res.status(200).json(perfil);
    } catch (error) {
        console.error(error);
        res.status(500).json({error: "Error al inicializar el perfil"});
    }
})

app.post('/api/juegos/movimiento', authMiddleware, async (req, res) => {
    try {
        const { sesionId, movimiento, version } = req.body ?? {};

        if (!sesionId || !movimiento || !Number.isInteger(version)) {
            return res.status(400).json({ error: "Datos incompletos" });
        }

        const sesion = await obtenerSesion(sesionId, req.user.id);

        if (sesion.estado_sesion !== "activa") {
            return res.status(400).json({ error: "Sesión no activa" });
        }

        if (sesion.version !== version) {
            return res.status(409).json({ error: "Tablero desactualizado" });
        }

        const motor = registro.obtenerMotor(sesion.juego);

        if (!motor) {
            return res.status(404).json({ error: "Motor no encontrado" });
        }

        const resultado = procesarMovimiento(
            registro,
            sesion.juego,
            sesion.estado_juego,
            movimiento,
            req.user.id
        );

        if (!resultado.valido) {
            return res.status(200).json({
                valido: false,
                motivo: resultado.motivo
            });
        }

        const actualizado = await guardarEstado(sesion, resultado.estado);

        res.status(200).json({
            valido: true,
            motivo: null,
            version: actualizado.version,
            estado: motor.obtenerEstadoPublico(resultado.estado),
            eventos: resultado.eventos
        });

    } catch (error) {
        if (error.message === "La sesión cambió o ya no está activa") {
            return res.status(409).json({ error: error.message });
        }

        if (error.message === "No pertenecés a esta sesión") {
            return res.status(403).json({ error: error.message });
        }

        if (error.message === "Sesión no encontrada") {
            return res.status(404).json({ error: error.message });
        }

        console.error(error);
        res.status(500).json({ error: "Error al procesar movimiento" });
    }
});

app.get('/api/juegos', authMiddleware, (req, res) => {
    const juegos = obtenerJuegos();
    return res.status(200).json(juegos);
});

app.post('/api/juegos/inicializar', authMiddleware, async (req, res) => {
    try {
        const { juego, configuracion } = req.body ?? {};

        if (typeof juego !== "string" || !configuracion) {
            return res.status(400).json({ error: "Datos incompletos" });
        }

        const motor = registro.obtenerMotor(juego);

        if (!motor) {
            return res.status(404).json({ error: "Juego no encontrado" });
        }

        const sesion = await crearSesion(
            motor,
            configuracion,
            req.user.id
        );

        res.status(201).json(sesion);

    } catch (error) {
        if (error instanceof RangeError) {
            return res.status(400).json({ error: error.message });
        }

        console.error(error);
        res.status(500).json({ error: "Error al crear la sesión" });
    }
});

app.post('/api/sesiones/unirse', authMiddleware, async (req, res) => {
    try {
        const { sesionId } = req.body ?? {};

        if (!sesionId) {
            return res.status(400).json({ error: "Falta el ID de la sesión" });
        }

        const sesion = await unirseSesion(
            registro,
            sesionId,
            req.user.id
        );

        res.status(200).json(sesion);

    } catch (error) {
        console.error(error);
        res.status(400).json({ error: "No se pudo unir a la sesión" });
    }
});

app.get('/api/sesiones/:sesionId', authMiddleware, async (req, res) => {
    try {
        const sesionId = req.params.sesionId;

        const sesion = await obtenerSesion(sesionId, req.user.id);

        const motor = registro.obtenerMotor(sesion.juego);

        if (!motor) {
            return res.status(404).json({ error: "Motor no encontrado" });
        }

        let estado = null;

        if (sesion.estado_juego) {
            estado = motor.obtenerEstadoPublico(sesion.estado_juego);
        }

        res.status(200).json({
            id: sesion.id,
            juego: sesion.juego,
            modo: sesion.modo,
            estadoSesion: sesion.estado_sesion,
            cantidadPartidas: sesion.cantidad_partidas,
            partidaActual: sesion.partida_actual,
            victoriasJugador1: sesion.victorias_jugador1,
            victoriasJugador2: sesion.victorias_jugador2,
            version: sesion.version,
            estado: estado
        });

    } catch (error) {
        if (error.message === "Sesión no encontrada") {
            return res.status(404).json({ error: error.message });
        }

        if (error.message === "No pertenecés a esta sesión") {
            return res.status(403).json({ error: error.message });
        }

        console.error(error);
        res.status(500).json({ error: "Error al consultar la sesión" });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});