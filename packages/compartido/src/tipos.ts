// Respuesta del endpoint de prueba: GET /api/salud
export type RespuestaSalud = {
  estado: string;
  servicio: string;
  fecha: string;
};

// Perfil del jugador en la plataforma: POST /api/perfil/inicializar
export type Perfil = {
  id: string;
  nick: string;
};
