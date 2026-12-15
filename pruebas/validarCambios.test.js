// Pruebas de lib/validarCambios.js (sin base de datos):  node --test pruebas/
const {test} = require("node:test");
const assert = require("node:assert/strict");
const {Eventos} = require("../modelo/Eventos");
const {validarCambios} = require("../lib/validarCambios");

const grupo = (n) => ({nombre: n, nodo_padre: "root", visible: true, capa: 0, cx: 0, cy: 0, color: "#000000", lista_figuras: [], lista_pintado: []});

test("cambios validos: devuelve true (se puede guardar sin runValidators)", async () => {
    assert.ok(await validarCambios(Eventos, {grupos_figuras: [grupo("a"), grupo("b")], escena: {x: 1}}));
    assert.ok(await validarCambios(Eventos, {}));
});
test("rechaza lo mismo que antes: un grupo sin nombre", async () => {
    await assert.rejects(validarCambios(Eventos, {grupos_figuras: [{nodo_padre: "root"}]}), /nombre/);
});
test("rechaza tipos equivocados", async () => {
    await assert.rejects(validarCambios(Eventos, {organizacion: {tipo: "pelicula"}}), /pelicula|enum|tipo/);
});
test("con operadores ($set...) no valida y pide seguir con runValidators", async () => {
    assert.equal(await validarCambios(Eventos, {$set: {nombre: "x"}}), false);
});
test("no exige los campos que el cambio no trae (id_proyecto, nombre)", async () => {
    assert.ok(await validarCambios(Eventos, {escena: {}}));
});

test("conjunto: solo los campos del cambio, ya convertidos", async () => {
    const {conjunto} = require("../lib/validarCambios");
    const c = {grupos_figuras: [grupo("a")], escena: {x: 1}, _id: "no"};
    const s = conjunto(await validarCambios(Eventos, c), c).$set;
    assert.deepEqual(Object.keys(s).sort(), ["escena", "grupos_figuras"]);
    assert.equal(s.grupos_figuras[0].nombre, "a");
    assert.ok(s.grupos_figuras[0]._id, "como al guardar con mongoose, cada grupo recibe su _id");
});
