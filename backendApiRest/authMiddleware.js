const supabase = require('./supabase');
const { createClient } = require('@supabase/supabase-js');
async function authMiddleware(req, res, next){
    const authHeader = req.headers.authorization;
    if(!authHeader || !authHeader.startsWith('Bearer ')){
        return res.status(401).json({error: "No se proporcionó el token de autorización"});
    }
    const token = authHeader.split(' ')[1];
    if(!token){
        return res.status(401).json({error: "Token de autorización inválido"});
    }
    try{
        const { data, error } = await supabase.auth.getUser(token);
        if(error){
            return res.status(401).json({error: "Token inválido o expirado"});
        }
        req.user = data.user; 
        req.supabase = createClient(
            process.env.SUPABASE_URL,
            process.env.SUPABASE_PUBLISHABLE_KEY,
            {
                accessToken: async () => token
            }
        );
        next();
    } catch(err){
        return res.status(500).json({error: "Error al verificar el token"});
    }
}
module.exports = authMiddleware;