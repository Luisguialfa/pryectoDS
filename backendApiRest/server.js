const express = require('express');
const supabase = require('./supabase');
const authMiddleware = require('./authMiddleware');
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

app.get('/api/pruebaBD', authMiddleware, async (req,res) => {
    const { data, error } = await req.supabase.from('perfiles').select('*');
        if(error){
            res.status(500).json({error: error.message});
        } else {
            res.status(200).json(data);
        }
});

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});