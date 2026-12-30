const juegos = [
    {
        id: "memoria",
        icono: "🃏",
        color: "#db2777",
        nombre: "memoria",
        descripcion: "descripcionMemoria"
    },
    {
        id: "damas",
        icono: "♟️",
        color: "#2563eb",
        nombre: "damas",
        descripcion: "descripcionDamas"
    }
];

function obtenerJuegos() {
    return juegos;
}

module.exports = obtenerJuegos;