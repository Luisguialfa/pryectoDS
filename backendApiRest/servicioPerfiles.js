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
module.exports = obtenerOCrearPerfil; 