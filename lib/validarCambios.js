// Guardar rapido sin dejar de validar.
// `findOneAndUpdate(..., {runValidators: true})` valida pieza por pieza y, con miles de figuras, es muy lento:
// una escena de 526 grupos y 7.500 figuras tardaba 55 s (y las de 2.000 grupos, mas de 15 min), con el servidor
// congelado mientras tanto. Validar los mismos campos con un documento suelto tarda unos 3 s.
// Uso: `if (await validarCambios(Modelo, cambios)) opciones.runValidators = false;`
// Lanza el ValidationError de mongoose si algo no es valido. Devuelve el documento validado (con los
// valores ya convertidos, para guardarlos sin volver a procesarlos), o false si el cambio trae
// operadores ($set, $push...): en ese caso conviene seguir con runValidators.
async function validarCambios(Modelo, cambios) {
    const claves = Object.keys(cambios || {});
    if (claves.some((k) => k.startsWith("$"))) return false;
    const rutas = claves.filter((k) => k !== "_id" && (Modelo.schema.path(k) || Modelo.schema.pathType(k) === "nested"));
    if (!rutas.length) return new Modelo({});
    const doc = new Modelo(Object.fromEntries(rutas.map((k) => [k, cambios[k]])));
    // un campo anidado (p. ej. organizacion) se valida por sus rutas internas
    const todas = Object.keys(Modelo.schema.paths), validar = rutas.flatMap((k) => Modelo.schema.pathType(k) === "nested" ? todas.filter((p) => p.startsWith(k + ".")) : [k]);
    await doc.validate(validar);
    return doc;
}
// {$set} con los valores ya validados y convertidos de los campos del cambio
const conjunto = (doc, cambios) => { const o = doc.toObject({depopulate: true}); return {$set: Object.fromEntries(Object.keys(cambios).filter((k) => k !== "_id" && o[k] !== undefined).map((k) => [k, o[k]]))}; };
module.exports = {validarCambios, conjunto};
