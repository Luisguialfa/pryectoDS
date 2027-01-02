const supabaseAdmin = require('./supabaseAdmin');
async function crearSesion(motor, configuracion, usuarioId) {
    const modo = configuracion.modo ?? "multijugador";
    const cantidadPartidas = configuracion.cantidadPartidas ?? 1;
    const dimension = configuracion.dimension;

    if (modo !== "multijugador" && modo !== "computadora") {
        throw new Error("Modo de juego inválido");
    }

    if (!Number.isInteger(cantidadPartidas) || cantidadPartidas < 1) {
        throw new Error("Cantidad de partidas inválida");
    }

    let estadoJuego = null;
    let estadoSesion = "esperando";

    if (modo === "computadora") {
        estadoJuego = motor.crearEstadoInicial({
            jugador1Id: usuarioId,
            jugador2Id: "CPU",
            dimension: dimension
        });

        estadoSesion = "activa";
    }

    const { data, error } = await supabaseAdmin
        .from("sesiones")
        .insert({
            juego: motor.tipo,
            modo: modo,
            jugador1_id: usuarioId,
            configuracion: { dimension },
            cantidad_partidas: cantidadPartidas,
            estado_sesion: estadoSesion,
            estado_juego: estadoJuego
        })
        .select("id, juego, modo, estado_sesion, version")
        .single();

    if (error) {
        throw error;
    }

    return {
        ...data,
        estado: estadoJuego
            ? motor.obtenerEstadoPublico(estadoJuego)
            : null
    };
}

async function unirseSesion(registro, sesionId, usuarioId) {
    const { data: sesion, error } = await supabaseAdmin
        .from("sesiones")
        .select("*")
        .eq("id", sesionId)
        .maybeSingle();

    if (error) {
        throw error;
    }

    if (!sesion) {
        throw new Error("Sesión no encontrada");
    }

    if (sesion.estado_sesion !== "esperando" ||
        sesion.modo !== "multijugador") {
        throw new Error("La sesión no está disponible");
    }

    if (sesion.jugador1_id === usuarioId) {
        throw new Error("Ya pertenecés a esta sesión");
    }

    const motor = registro.obtenerMotor(sesion.juego);

    if (!motor) {
        throw new Error("Motor no encontrado");
    }

    const estadoJuego = motor.crearEstadoInicial({
        jugador1Id: sesion.jugador1_id,
        jugador2Id: usuarioId,
        dimension: sesion.configuracion.dimension
    });

    const { data, error: errorActualizar } = await supabaseAdmin
        .from("sesiones")
        .update({
            jugador2_id: usuarioId,
            estado_sesion: "activa",
            estado_juego: estadoJuego,
            version: sesion.version + 1
        })
        .eq("id", sesionId)
        .eq("estado_sesion", "esperando")
        .eq("version", sesion.version)
        .is("jugador2_id", null)
        .select("id, juego, modo, estado_sesion, version")
        .maybeSingle();

    if (errorActualizar) {
        throw errorActualizar;
    }

    if (!data) {
        throw new Error("La sesión ya no está disponible");
    }

    return {
        ...data,
        estado: motor.obtenerEstadoPublico(estadoJuego)
    };
}

async function obtenerSesion(sesionId, usuarioId) {
    const { data: sesion, error } = await supabaseAdmin
        .from("sesiones")
        .select("*")
        .eq("id", sesionId)
        .maybeSingle();

    if (error) {
        throw error;
    }

    if (!sesion) {
        throw new Error("Sesión no encontrada");
    }

    if (!usuarioId ||
        (sesion.jugador1_id !== usuarioId &&
         sesion.jugador2_id !== usuarioId)) {
        throw new Error("No pertenecés a esta sesión");
    }

    return sesion;
}

async function guardarEstado(sesion, nuevoEstado) {

    const { data, error } = await supabaseAdmin
        .from("sesiones")
        .update({
            estado_juego: nuevoEstado,
            version: sesion.version + 1
        })
        .eq("id", sesion.id)
        .eq("version", sesion.version)
        .eq("estado_sesion", "activa")
        .select("id, version")
        .maybeSingle();

    if (error) {
        throw error;
    }

    if (!data) {
        throw new Error("La sesión cambió o ya no está activa");
    }

    return data;
}

module.exports = {
    crearSesion,
    unirseSesion,
    obtenerSesion,
    guardarEstado
};