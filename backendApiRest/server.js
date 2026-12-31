const express = require('express');
const authMiddleware = require('./authMiddleware');
const obtenerOCrearPerfil = require('./servicioPerfiles');
const rutasPerfiles = require('./rutasPerfiles');
const obtenerJuegos = require('./catalogoJuegos');
const RegistroMotores = require('./registroMotores');
const MotorDePrueba = require('./motorDePrueba');
const procesarMovimiento = require('./servicioJuegos');
const { obtenerMovimientosDisponibles } = require('./servicioJuegos');
const MotorDeDamas = require('./motorDeDamas');
const app = express();
const registro = new RegistroMotores();
registro.registrarMotor(new MotorDePrueba());
registro.registrarMotor(new MotorDeDamas());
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

// Consultar y actualizar el perfil (SCRUM-19): GET y PUT /api/perfil
app.use('/api/perfil', authMiddleware, rutasPerfiles);

app.post('/api/juegos/movimiento', authMiddleware, (req, res) => {
    try {
        const { juego, estado, movimiento } = req.body ?? {};

        if (typeof juego !== 'string' || !estado || !movimiento) {
            return res.status(400).json({
                error: "Datos incompletos"
            });
        }

        const resultado = procesarMovimiento(
            registro,
            juego,
            estado,
            movimiento,
            req.user.id
        );

        return res.status(200).json(resultado);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: "Error al procesar el movimiento"
        });
    }
});

// Jugadas disponibles para el jugador en este estado (la app las marca en el tablero).
app.post('/api/juegos/movimientos-disponibles', authMiddleware, (req, res) => {
    try {
        const { juego, estado } = req.body ?? {};
        if (typeof juego !== 'string' || !estado) {
            return res.status(400).json({ error: "Datos incompletos" });
        }
        const movimientos = obtenerMovimientosDisponibles(registro, juego, estado, req.user.id);
        return res.status(200).json({ movimientos });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Error al consultar los movimientos" });
    }
});

app.get('/api/juegos', authMiddleware, (req, res) => {
    const juegos = obtenerJuegos();
    return res.status(200).json(juegos);
});

app.post('/api/juegos/inicializar', authMiddleware, (req, res) => {
    try {
        const { juego, configuracion } = req.body ?? {};

        if (typeof juego !== 'string' || !configuracion) {
            return res.status(400).json({ error: "Datos incompletos" });
        }

        const motor = registro.obtenerMotor(juego);

        if (!motor) {
            return res.status(404).json({ error: "Juego no encontrado" });
        }

        const modo = configuracion.modo ?? "multijugador";

        if (modo === "computadora") {
            if (motor.tipo !== "damas") {
                return res.status(400).json({ error: "Modo no disponible" });
            }

            configuracion.jugador2Id = "CPU";

        } else if (modo === "multijugador") {
            if (!configuracion.jugador2Id ||
                configuracion.jugador2Id === "CPU") {
                return res.status(400).json({ error: "Jugador inválido" });
            }

        } else {
            return res.status(400).json({ error: "Modo inválido" });
        }

        configuracion.jugador1Id = req.user.id;

        const estado = motor.crearEstadoInicial(configuracion);

        res.status(200).json({ juego, estado });

    } catch (error) {
        if (error instanceof RangeError) {
            return res.status(400).json({ error: error.message });
        }

        res.status(500).json({ error: "Error al iniciar la partida" });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});