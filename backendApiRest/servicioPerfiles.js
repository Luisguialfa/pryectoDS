const IDIOMAS = ['es', 'en'];
const NICK_MAXIMO = 20;

async function obtenerOCrearPerfil(supabase,usuario){
    const {data,error} = await supabase.from('perfiles').select('*').eq('id',usuario.id).maybeSingle();
    if(error){
        throw new Error("Error al consultar el perfil: " + error.message);
    }
    if(data){
        return data;
    }
    const nick = usuario.user_metadata?.full_name
    || `Jugador_${usuario.id.slice(0, 8)}`;
    const { data: newData, error: newError } = await supabase.from('perfiles').insert({id: usuario.id, nick: nick}).select().single();
    if(newError){
        throw new Error("Error al crear el perfil: " + newError.message);
    }
    return newData;
}

// Revisa lo que el jugador quiere cambiar de su perfil. Solo se aceptan el nick y el idioma.
// Devuelve { cambios } si todo está bien, o { error, campo } si algo no se puede guardar.
function validarCambiosPerfil(cuerpo){
    const cambios = {};
    if(!cuerpo || typeof cuerpo !== 'object'){
        return { error: "No se enviaron cambios", campo: null };
    }
    if(cuerpo.nick !== undefined){
        if(typeof cuerpo.nick !== 'string'){
            return { error: "El nick debe ser texto", campo: 'nick' };
        }
        const nick = cuerpo.nick.trim();
        if(nick.length === 0){
            return { error: "El nick no puede estar vacío", campo: 'nick' };
        }
        if(nick.length > NICK_MAXIMO){
            return { error: `El nick puede tener como máximo ${NICK_MAXIMO} caracteres`, campo: 'nick' };
        }
        cambios.nick = nick;
    }
    if(cuerpo.idioma !== undefined){
        if(!IDIOMAS.includes(cuerpo.idioma)){
            return { error: "Idioma no soportado", campo: 'idioma' };
        }
        cambios.idioma = cuerpo.idioma;
    }
    if(Object.keys(cambios).length === 0){
        return { error: "No se enviaron cambios", campo: null };
    }
    return { cambios };
}

// Guarda los cambios ya validados. Usa el cliente con el token del jugador,
// así Supabase (RLS) solo le deja modificar su propio perfil.
async function actualizarPerfil(supabase, usuario, cambios){
    // El perfil se crea si todavía no existe (por ejemplo, si nunca llamó a /inicializar).
    await obtenerOCrearPerfil(supabase, usuario);
    const { data, error } = await supabase.from('perfiles').update(cambios).eq('id', usuario.id).select().maybeSingle();
    if(error){
        throw new Error("Error al actualizar el perfil: " + error.message);
    }
    if(!data){
        throw new Error("No se actualizó el perfil: revisar la política de actualización (RLS) de la tabla perfiles");
    }
    return data;
}

module.exports = obtenerOCrearPerfil;
module.exports.obtenerOCrearPerfil = obtenerOCrearPerfil;
module.exports.validarCambiosPerfil = validarCambiosPerfil;
module.exports.actualizarPerfil = actualizarPerfil;
module.exports.IDIOMAS = IDIOMAS;
module.exports.NICK_MAXIMO = NICK_MAXIMO;
