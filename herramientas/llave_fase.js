// Llave de autoria TEMPORAL para que un asistente (IA) trabaje en un proyecto por la API /autoria
// (frontend: herramientas/autoria.mjs; guia: frontend/documento/guia_armar_escenas.md, seccion 4).
// La llave queda SOLO en /tmp/llave de este contenedor (permisos 600) y nunca se imprime.
// El usuario tambien puede crear llaves desde el editor (Proyecto -> pestana Asistente).
//
// Dentro del contenedor del backend (cd /home/app):
//   node herramientas/llave_fase.js "<proyecto>"                         llave para un proyecto que ya existe
//   node herramientas/llave_fase.js "<proyecto nuevo>" --como "<otro>"   crea el proyecto, del mismo usuario que <otro>
//        [--descripcion "<texto>"]
//   node herramientas/llave_fase.js revocar                              borra TODAS las llaves temporales
// Pasar la llave al contenedor del frontend (sin mostrarla) y borrarla de aqui:
//   docker exec backend_container cat /tmp/llave | docker exec -i frontend_container sh -c 'umask 077; cat > /tmp/llave'
//   docker exec backend_container rm /tmp/llave
// Al terminar: revocar aqui y `rm /tmp/llave` en el frontend.
const fs = require("node:fs");
const path = require("node:path");
const mongoose = require("mongoose");
const Proyecto = require(path.join(__dirname, "..", "modelo", "Proyecto"));
const {LlaveAutoria, hashLlave, generarLlave} = require(path.join(__dirname, "..", "modelo", "LlaveAutoria"));

const MONGO = process.env.MONGO_URI || "mongodb://daniel:12345@db_mongo_docker:27017/framework-videojuego?authSource=admin";  // la misma de app.js
const NOMBRE_LLAVE = "temporal fase";
const SALIDA = "/tmp/llave";

const args = process.argv.slice(2);
const opcion = (k) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : undefined; };

(async () => {
    await mongoose.connect(MONGO);
    if (args[0] === "revocar") {
        const r = await LlaveAutoria.deleteMany({nombre: NOMBRE_LLAVE});
        console.log("llaves borradas:", r.deletedCount);
        return mongoose.disconnect();
    }
    const nombre = args[0];
    if (!nombre || nombre.startsWith("--")) throw new Error('uso: llave_fase.js "<proyecto>" [--como "<otro proyecto>"] | revocar');
    const como = opcion("como");
    let p;
    if (como) {
        const otro = await Proyecto.findOne({nombre: como});
        if (!otro) throw new Error(`no existe el proyecto "${como}"`);
        p = await Proyecto.findOne({usuario_id: otro.usuario_id, nombre});
        if (!p) {
            // (al guardarse, el proyecto crea solo su dibujo y su documento de eventos por defecto)
            p = new Proyecto({nombre, usuario_id: otro.usuario_id, descripcion: opcion("descripcion") || ""});
            await p.save();
            console.log("proyecto creado");
        } else console.log("el proyecto ya existia");
    } else {
        const varios = await Proyecto.find({nombre});
        if (!varios.length) throw new Error(`no existe el proyecto "${nombre}" (para crearlo: --como "<otro proyecto del mismo usuario>")`);
        if (varios.length > 1) throw new Error(`hay ${varios.length} proyectos "${nombre}" (de distintos usuarios): usar --como "<otro proyecto del mismo usuario>"`);
        p = varios[0];
    }
    const k = generarLlave();
    await LlaveAutoria.create({id_proyecto: String(p._id), nombre: NOMBRE_LLAVE, prefijo: k.slice(0, 10), hash: hashLlave(k)});
    fs.writeFileSync(SALIDA, k, {mode: 0o600});
    console.log(`llave temporal en ${SALIDA} (no se muestra)`);
    await mongoose.disconnect();
})().catch((e) => { console.error(e.message || e); process.exit(1); });
