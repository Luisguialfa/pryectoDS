const express = require('express');
const authMiddleware = require('./authMiddleware');
const obtenerOCrearPerfil = require('./servicioPerfiles');
const obtenerJuegos = require('./catalogoJuegos');
const RegistroMotores = require('./registroMotores');
const MotorDePrueba = require('./motorDePrueba');
const procesarMovimiento = require('./servicioJuegos');
const app = express();
const registro = new RegistroMotores();
registro.registrarMotor(new MotorDePrueba());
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

app.get('/api/juegos', authMiddleware, (req, res) => {
    const juegos = obtenerJuegos();
    return res.status(200).json(juegos);
});

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});