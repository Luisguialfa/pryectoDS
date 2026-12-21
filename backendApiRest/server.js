const express = require('express');
const supabase = require('./supabase');
const authMiddleware = require('./authMiddleware');
const obtenerOCrearPerfil = require('./servicioPerfiles');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(authMiddleware);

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
app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});