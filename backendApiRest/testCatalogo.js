const supabase = require('./supabase');
const assert = require('node:assert/strict');

async function testCatalogo() {
    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email: process.env.TEST_EMAIL,
            password: process.env.TEST_PASSWORD
        });

        if (error) throw error;

        const respuesta = await fetch(
            'http://localhost:3000/api/juegos',
            {
                headers: {
                    Authorization: `Bearer ${data.session.access_token}`
                }
            }
        );

        const juegos = await respuesta.json();

        console.log("HTTP:", respuesta.status);
        console.table(juegos);

        assert.equal(respuesta.status, 200);
        assert.ok(Array.isArray(juegos));
        assert.ok(juegos.some(j => j.id === "damas"));
        assert.ok(juegos.some(j => j.id === "memoria"));
        assert.ok(!juegos.some(j => j.id === "contador"));

        console.log("✅ Catálogo validado correctamente");

    } catch (error) {
        console.error("Error:", error.message);
        process.exitCode = 1;
    }
}

testCatalogo();