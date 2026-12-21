const express = require('express');

const app = express();
const PORT = 3000;

app.use(express.json());

app.get('/api/salud', (req, res) => {
    res.status(200).json({
        estado: "OK",
        servicio: "API Salón de Juegos",
        fecha: new Date().toISOString()
    });
});

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});