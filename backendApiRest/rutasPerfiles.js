const express = require('express');
const { obtenerOCrearPerfil, validarCambiosPerfil, actualizarPerfil } = require('./servicioPerfiles');

// Rutas del perfil del jugador. Se montan en /api/perfil y todas piden sesión (authMiddleware).
const rutasPerfiles = express.Router();

// GET /api/perfil → el perfil del jugador que inició sesión (nick, idioma, nivel...).
rutasPerfiles.get('/', async (req, res) => {
    try{
        const perfil = await obtenerOCrearPerfil(req.supabase, req.user);
        res.status(200).json(perfil);
    } catch (error) {
        console.error(error);
        res.status(500).json({error: "Error al consultar el perfil"});
    }
});

// PUT /api/perfil  { nick?, idioma? } → guarda los cambios y devuelve el perfil actualizado.
rutasPerfiles.put('/', async (req, res) => {
    const { cambios, error, campo } = validarCambiosPerfil(req.body);
    if(error){
        return res.status(400).json({ error, campo });
    }
    try{
        const perfil = await actualizarPerfil(req.supabase, req.user, cambios);
        res.status(200).json(perfil);
    } catch (errorGuardar) {
        console.error(errorGuardar);
        res.status(500).json({error: "Error al actualizar el perfil"});
    }
});

module.exports = rutasPerfiles;
