const mongoose = require("mongoose")
const animacion_default = {
    "meta_figuras": [
        {
            "nombre": "PUNTO",
            "atributos": [
                {
                    "nombre": "cx",
                    "tipo": "TIPO_INT",
                    "valor_defecto": 0
                },
                {
                    "nombre": "cy",
                    "tipo": "TIPO_INT",
                    "valor_defecto": 0
                }
            ]
        },
        {
            "nombre": "RECTA",
            "atributos": [
                {
                    "nombre": "x1",
                    "tipo": "TIPO_INT",
                    "valor_defecto": -20
                },
                {
                    "nombre": "y1",
                    "tipo": "TIPO_INT",
                    "valor_defecto": 0
                },
                {
                    "nombre": "x2",
                    "tipo": "TIPO_INT",
                    "valor_defecto": 20
                },
                {
                    "nombre": "y2",
                    "tipo": "TIPO_INT",
                    "valor_defecto": 0
                },
                {
                    "nombre": "cx",
                    "tipo": "TIPO_INT",
                    "valor_defecto": 200
                },
                {
                    "nombre": "cy",
                    "tipo": "TIPO_INT",
                    "valor_defecto": 200
                }
            ]
        },
        {
            "nombre": "CIRCULO",
            "atributos": [
                {
                    "nombre": "radiox",
                    "tipo": "TIPO_INT",
                    "valor_defecto": 10
                },
                {
                    "nombre": "radioy",
                    "tipo": "TIPO_INT",
                    "valor_defecto": 10
                },
                {
                    "nombre": "cx",
                    "tipo": "TIPO_INT",
                    "valor_defecto": 0
                },
                {
                    "nombre": "cy",
                    "tipo": "TIPO_INT",
                    "valor_defecto": 0
                }
            ]
        }
    ],
    "meta_movimientos": [
        {
            "nombre": "MRU",
            "atributos":[
                {"nombre":"velocidad","tipo": "TIPO_FLOAT", "valor_defecto": 20},
                {"nombre":"sentido","tipo": "TIPO_BOOL", "valor_defecto": 1},
                {"nombre":"direccion","tipo": "TIPO_BOOL", "valor_defecto": 1}
            ]
        }
    ],
    "grupos_figuras": [
        {
            "nombre": "default",
            "nodo_padre": "root",
            //"tiempo_inicial": 500,
            //"tiempo_final": 2000,
            //"ciclo": 1,
            "visible": true,
            "color": "#000000",
            "cx": 0,
            "cy": 0,
            "capa": 0,
            //"grupo_movimientos": [
            //    "default"
            //],
            "clases":["root"],
            "lista_figuras": [],
            "lista_pintado":[
                {
                    color: "#0d67c8",
                    visible: true,
                    elementos: [
                        []//al menos un grupo
                    ]

                }
            ]

        }
    ],
    lista_imagenes:[]
    //"grupo_movimientos": []
}

const crear_animacion=(id_proyecto, id_usuario, nombre_animacion, raiz, descripcion='')=>{
    return {
        ...animacion_default,
        id_proyecto: id_proyecto,
        nombre_animacion: nombre_animacion,
        descripcion: descripcion,
        nombre_verificacion: id_proyecto+"."+nombre_animacion,
        raiz: raiz
    }
}

const imageneSchema = new mongoose.Schema({
    path: {
        type: String,
        required: true,
    },

    url: {
        type: String,
        required: true,
    },
    nombre: {
        type: String,
        required: true,
    },
    x: {
        type: Number,
        required: true,
    },
    y: {
        type: Number,
        required: true,
    },
    ancho: {
        type: Number,
        required: true,
    },
    alto: {
        type: Number,
        required: true,
    },

    ancho_original: {
        type: Number,
        required: true,
    },
    alto_original: {
        type: Number,
        required: true,
    },

    visible: {
        type: Boolean,
        default: true
    },
    opacidad: {
        type: Number,
        default: 1,
    }
});

// Define el esquema para los grupos de figuras
const grupoFigurasSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
    },
    nodo_padre: {
        type: String,
        required: true
    },
    /*tiempo_inicial: {
        type: Number,
        required: true
    },
    tiempo_final: {
        type: Number,
        required: true
    },*/
    visible: {
        type: Boolean,
        required: true
    },
    color: {
        type: String,
        required: true
    },
    cx: {
        type: Number,
        required: true
    },
    cy: {
        type: Number,
        required: true
    },
    capa: {
        type: Number,
        required: true
    },
    clases:{
        type:[String]
    },
    // Transformacion de instancia (frontend: Clases/EditorAnimacion/TransformacionInstancia.js):
    // { rotacion, escala_x, escala_y, ancla_x, ancla_y }. Opcional; se aplica al
    // dibujar, sin modificar las figuras. Sin declararlo aca Mongoose lo descartaba
    // al guardar (schema estricto).
    transformacion: {
        rotacion: {type: Number},
        escala_x: {type: Number},
        escala_y: {type: Number},
        sesgo_x: {type: Number},
        sesgo_y: {type: Number},
        ancla_x: {type: Number},
        ancla_y: {type: Number},
    },
    // Instancia por referencia (Fase 6): el grupo es el contenedor de un asset (el
    // documento de eventos de otro proyecto, con su dibujo y sus eventos). Sus partes
    // NO se guardan: el editor las carga del asset y las anima con `evento`
    // (desplazado `desfase` ms, repitiendose si `bucle`).
    // Fase 7: fotogramas clave por propiedad {x:[{t,v,interp}], y, rotacion, escala_x,
    // escala_y, opacidad} y opacidad base (0..1). Ver frontend Clases/EditorEvento/Claves.js
    claves: {type: mongoose.Schema.Types.Mixed},
    // Fase 7B: que hace el objeto despues de su ultima clave: repetir, ida_vuelta,
    // continuar (vacio = quedarse en la ultima)
    claves_bucle: {type: String},
    // Fase 8: camara (solo el grupo camara), orden por profundidad de sus hijos y plano
    // Fase 3: camara.sigue ({objeto, suavizado?, desplazar?, limites?}) y grupo.recortar (mascara de recorte)
    camara: {ancho: {type: Number}, alto: {type: Number}, zoom: {type: Number}, sigue: {type: mongoose.Schema.Types.Mixed}},
    recortar: {type: Boolean},
    orden_profundidad: {type: Boolean},
    plano: {type: Number},
    // Fase 9: efecto (grupo con clase "efecto": {tipo, ...parametros}) y reaccion
    // fisica del objeto ({modo: fijo|rigido|desarmar, nivel, masa, rebote, friccion})
    efecto: {type: mongoose.Schema.Types.Mixed},
    fisica: {type: mongoose.Schema.Types.Mixed},
    opacidad: {type: Number},
    // Calidad de dibujo (frontend ImprimirAnimacion.js): desenfoque en px y modo de
    // mezcla (suma, pantalla, multiplicar...); los hereda todo el sub-arbol
    desenfoque: {type: Number},
    mezcla: {type: String},
    // morphing de color: las claves "forma" interpolan tambien pintado, borde y degradado
    forma_color: {type: Boolean},
    // cinematica inversa de 2 huesos (frontend Clases/EditorEvento/Ik.js):
    // {hasta, punta: [x, y], objetivo, doblez, orientar}
    ik: {type: mongoose.Schema.Types.Mixed},
    // movimiento secundario (frontend Clases/EditorEvento/Inercia.js):
    // {rigidez, amortiguacion, fuerza, limite, punta}
    inercia: {type: mongoose.Schema.Types.Mixed},
    // agarre: la mano que sostiene el objeto cambia con el tiempo (frontend Clases/EditorEvento/Agarre.js):
    // [{t, de: "<grupo>" | null, en?: [dx, dy]}], mas agarre_gira y agarre_mezcla (ms)
    agarre: {type: mongoose.Schema.Types.Mixed},
    agarre_gira: {type: Boolean},
    agarre_mezcla: {type: Number},
    // pivote propio de un objeto de escena (frontend, fase B de mejoras v2): sus pies [x, y] cuando
    // transformacion.ancla es el pivote y no los pies
    pies: {type: [Number], default: undefined},
    // fase C de mejoras v2 (frontend Clases/EditorEvento/Organico.js): movimiento procedural de una parte
    // (oscilar, ruido, parpadeo), lo que hace en cada expresion, cinta (banda entre articulaciones) y,
    // en un objeto, su linea de expresiones y su mirada
    oscilar: {type: mongoose.Schema.Types.Mixed},
    ruido: {type: mongoose.Schema.Types.Mixed},
    parpadeo: {type: mongoose.Schema.Types.Mixed},
    expresiones: {type: mongoose.Schema.Types.Mixed},
    cinta: {type: mongoose.Schema.Types.Mixed},
    expresion: {type: mongoose.Schema.Types.Mixed},
    mirar_a: {type: mongoose.Schema.Types.Mixed},
    mirar_ojos: {type: mongoose.Schema.Types.Mixed},
    mirar_mezcla: {type: Number},
    // fase E1 de mejoras v2 (frontend Clases/EditorEvento/Ambiente.js): destellos de relampago (opacidad),
    // clima (lluvia, nieve, polvo: figuras que el motor rehace) y distancia al plano de foco (camara.foco)
    relampago: {type: mongoose.Schema.Types.Mixed},
    clima: {type: mongoose.Schema.Types.Mixed},
    distancia: {type: Number},
    // fase E2 de mejoras v2: gestos (principios de animacion, Organico.js) y estela (copias atrasadas, Autoria/Estela.js)
    gestos: {type: mongoose.Schema.Types.Mixed},
    estela: {type: mongoose.Schema.Types.Mixed},
    estela_de: {type: String},
    // objeto colgado que sigue la posicion de su padre pero no su giro (frontend: escena girar: false)
    sin_giro: {type: Boolean},
    // sombras proyectadas de un objeto (frontend ImprimirAnimacion.dibujarSombras):
    // [{luz, angulo, piso, largo, aplastar, opacidad, desenfoque, color}]
    sombra: {type: mongoose.Schema.Types.Mixed},
    // 3D proyectado (frontend documento/planeacion_3d.md, Clases/Tres/): objeto {z}; camara
    // {z, giro_x, giro_y, giro_z, fov, mira}. Solo se usa si la escena tiene escena.tres_d
    tres_d: {type: mongoose.Schema.Types.Mixed},
    // paralaje (profundidad; frontend GestionEvento._aplicarParalaje): {factor: 0..1, centro?: [x, y]}
    paralaje: {type: mongoose.Schema.Types.Mixed},
    // Sonido (planeacion_sonido.md del frontend): {clips: [...], reacciones: {al_impactar,
    // al_soltarse, ...}} del objeto o efecto, y su marca "lleva" | "no_lleva"
    sonidos: {type: mongoose.Schema.Types.Mixed},
    sonido_marca: {type: String},
    instancia: {
        id_eventos: {type: String},
        nombre: {type: String},     // nombre del asset en la Biblioteca
        version: {type: String},    // Fase 6C: _id de la version congelada; vacio = la ultima
        evento: {type: String},
        bucle: {type: Boolean},
        desfase: {type: Number},
        audio: {volumen: {type: Number}, silencio: {type: Boolean}},   // ajuste del sonido heredado
        // acciones en el tiempo (planeacion_zorro_cuervo.md, fase 3): desde t (ms de la escena) reproduce
        // ese evento del asset desde su comienzo, en bucle salvo bucle: false
        acciones: {type: [{t: Number, evento: String, bucle: Boolean, _id: false}], default: undefined},
        // claves propias de partes del asset en esta instancia (planeacion_voces.md, fase 3):
        // {"<parte>": {prop: [{t, v, interp}], peso?: [...]}}; t en ms de la escena. `peso` (0..1)
        // mezcla el valor de la clave con la animacion del asset (sin peso: reemplaza siempre)
        claves_partes: {type: mongoose.Schema.Types.Mixed},
    },
    //grupo_movimientos: [{
    //    type: mongoose.Schema.Types.ObjectId,
    //    ref: 'GrupoMovimientos'
    //}],
    lista_figuras: [{
        nombre: {
            type: String,
            required: true
        },
        tipo_figura: {
            type: String,
            required: true
        },
        atributos: Object
    }],

    lista_pintado:[
        {
            color: {
                type: String,
                required: true
            },
            visible: {
                type: Boolean,
                required: true
            },
            elementos: [],
            // relleno degradado opcional {tipo: lineal|radial, de, a | centro, radio, colores}
            degradado: {type: mongoose.Schema.Types.Mixed},
            // fase B de mejoras v2 (frontend ImprimirAnimacion.pintarGrupoAnimacion):
            // huecos: los contornos van en un solo trazo con relleno par-impar (los de adentro son huecos)
            huecos: {type: Boolean},
            // suave: el contorno se dibuja curvo por los puntos medios de sus lados
            suave: {type: Boolean}
        }
    ]
});

// Define el esquema para los grupos de movimientos
const grupoMovimientosSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    lista_movimientos: [{
        nombre: {
            type: String,
            required: true
        },
        tipo: {
            type: String,
            required: true
        },
        atributos: Object
    }]
});

const metaFiguraSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    atributos: [{
        nombre: {
            type: String,
            required: true
        },
        tipo: {
            type: String,
            required: true
        },
        valor_defecto: Number
    }]
});

// Crea el modelo para los grupos de figuras utilizando el esquema definido
const GrupoFiguras = mongoose.model('GrupoFiguras', grupoFigurasSchema);

// Crea el modelo para los grupos de movimientos utilizando el esquema definido
const GrupoMovimientos = mongoose.model('GrupoMovimientos', grupoMovimientosSchema);

// Define el esquema para la animación
const AnimacionSchema = new mongoose.Schema({
    id_proyecto: {
        type: String,
        required: true,
        immutable: true
    },
    nombre_animacion: {
        type: String,
        required: true
    },
    descripcion: {
        type: String,
        //required: false
    },
    nombre_verificacion: {
        type: String,
        unique: true
    },
    raiz: {
        type: Boolean,
        required: true
    },
    id_copia_consolidado: {
        type: String,
        default: null
    },
    // Fase A6: llave de autoria que creo el dibujo (solo esa llave puede borrarlo)
    creado_por_llave: {
        type: String,
        default: null
    },
    consolidado: {
        type: Boolean,
        default: false
    },
    fecha_actualizacion: {
        type: Date,
        default: Date.now
    },
    fecha_creacion: {
        type: Date,
        default: Date.now
    },
    meta_figuras: {
        type:[metaFiguraSchema]
    },
    meta_movimientos: [{
        nombre: {
            type: String,
            required: true
        },
        atributos: [{
            nombre: {
                type: String,
                required: true
            },
            tipo: {
                type: String,
                required: true
            },
            valor_defecto: Number
        }]
    }],
    grupos_figuras: {
        type: [grupoFigurasSchema],
    },

    lista_imagenes:{
        type: [imageneSchema],
    },
    /*grupo_movimientos: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'GrupoMovimientos'
    }]*/

    /*
    Estos atributos son un respaldo del trabajo de una animacion 
    * */
    version: {
        type: String,
    },
    id_backup: {
        type: String,
        immutable: true
    },
    is_buckup: {
        type: String,
    },
});


AnimacionSchema.pre('findOneAndUpdate', async function (next){
    this.set({ fecha_actualizacion: Date.now() });

    if("nombre_animacion" in this._update){
        const id_ =this._conditions._id;
        const doc_act =  await Animacion.findOne({ '_id': id_ }).exec()

        const verf =doc_act.id_proyecto+"."+this._update.nombre_animacion;
        this.set({ nombre_verificacion:  verf});
    }

    next();
})


AnimacionSchema.pre('save', async function (next) {
    const animacion = this;

    // Obtener los nombres de los grupos_figuras asociados a la animación
    const nombres = animacion.grupos_figuras.map((grupo) => grupo.nombre);
    const g_ = animacion.grupos_figuras

    // Validar que no haya nombres duplicados
    if (new Set(nombres).size !== nombres.length) {
        const err = new Error('No se permiten objetos con el mismo valor en el atributo nombre');
        return next(err);
    }

    next();
});


/*AnimacionSchema.pre('findOneAndUpdate', async function (next) {
    const animacion = this;

    // Obtener los nombres de los grupos_figuras asociados a la animación
    const nombres = animacion.grupos_figuras.map((grupo) => grupo.nombre);
    const g_ = animacion.grupos_figuras

    // Validar que no haya nombres duplicados
    if (new Set(nombres).size !== nombres.length) {
        const err = new Error('No se permiten objetos con el mismo valor en el atributo nombre');
        return next(err);
    }

    next();
});*/

const Animacion = mongoose.model('Animacion', AnimacionSchema)

module.exports = {Animacion, crear_animacion,grupoFigurasSchema,  metaFiguraSchema}