// Datos de los niveles.
//
// Continuidad: cada nivel es un tramo del camino de Eme y empieza donde acabó el anterior
// (la altura de salida de un nivel es la de la meta del anterior).
//
// Unidades: el tablero mide 9 x 9 cuadritos (3 x 3 casillas de 3 x 3 cuadritos).
// 1 cuadrito de altura = 1 julito de energía potencial.
//
// La pista de los primeros niveles es una «U»: plataforma de salida y bajada
// (casillas 1, 4 y 7), suelo (casilla 8) y rampa en S hasta la repisa de la meta
// (casillas 9, 6 y 3). Cada nivel elige la altura de salida, la de la meta y qué casillas
// están vacías. Formas de hueco: «bajada» (casilla 4), «suelo» (casilla 8) y «rampa» (casilla 6).
// Nombres: las piezas que bajan son «bajadas» y las que suben, «rampas».

export const MATERIALES = {
  fijo: { nombre: 'pista', pierde: 0 },
  hielo: { nombre: 'hielo', pierde: 0 },
  madera: { nombre: 'madera', pierde: 1 },
  asfalto: { nombre: 'asfalto', pierde: 2 },
  arena: { nombre: 'arena', pierde: 3 },
  // Las escaleras mecánicas no rozan: tienen motor y DAN julitos (cada pieza dice cuántos,
  // en `gana`). La energía sale de la red eléctrica: el motor hace trabajo sobre Eme.
  escalera: { nombre: 'escalera mecánica', pierde: 0 },
  // Los muelles (libro) no rozan: dan la energía que guardan, ½ · k · x² (cada pieza dice su k y su x).
  muelle: { nombre: 'muelle', pierde: 0 },
};

export const NIVELES = {
  // Tutorial: colocar piezas, sin rozamiento. Lo que baja, sube hasta la misma altura.
  1: {
    numero: 1,
    titulo: 'Lo que baja, sube',
    frase: '¿Sin rozamiento? ¡Qué lujo!',
    tutorial: true,
    // Bienvenida (solo la primera vez): Eme, en primer plano, se presenta
    bienvenida: [
      { texto: '¡Hola! Soy Eme.', expr: 'win' },
      { texto: 'Sí, el bloque de masa\u00a0m de los problemas de física. El que siempre se desliza «sin rozamiento».' },
      { texto: 'Hoy me escapo del libro… ¡y tú vas a ayudarme!', expr: 'win' },
      { texto: 'Tú construyes la pista con las piezas y yo me deslizo por ella.' },
      { texto: 'Ven, que te enseño cómo se hace.', py: 0.9 },
    ],
    // Después, Eme habla desde su sitio en el tablero (solo la primera vez).
    // zonas: lo que se ilumina mientras lo dice (regla, salida, bandera, meta, huecos, bandeja,
    // pegatinas, lanzar, vaciar)
    charla: [
      { texto: '¡Aquí estoy! Arriba del todo, en la salida.', expr: 'win' },
      { texto: 'Mira la regla: estoy a 7 cuadritos de altura.', zonas: ['regla'], px: -0.95, py: 0.2 },
      { texto: 'Cada cuadrito de altura es 1 julito de energía potencial. Así que salgo con 7 julitos.', zonas: ['salida'], px: -0.95, py: 0.2 },
      // el objetivo
      { texto: 'Mi objetivo: llegar a esa bandera y pararme justo ahí, a altura 7.', zonas: ['bandera', 'meta'], px: 0.95, py: 0 },
      { texto: 'Tengo que llegar sin nada de energía cinética. Si llego con velocidad, me paso de largo… ¡y me caigo!', expr: 'gulp' },
      // las piezas
      { texto: 'Pero a la pista le faltan trozos: estos huecos.', zonas: ['huecos'], px: 0.5, py: 0.95 },
      { texto: 'Tú los rellenas con las piezas de abajo. Cada una encaja en el hueco que tiene su misma forma.', zonas: ['bandeja'], px: 0.2, py: 0.95 },
      // los botones
      { texto: 'Cuando la pista esté completa, pulsa LANZAR y allá que voy.', zonas: ['lanzar'], px: 0.4, py: 0.95 },
      { texto: 'Y si quieres empezar de cero, este botón quita todas las piezas de la pista.', zonas: ['vaciar'], px: -0.3, py: 0.95 },
    ],
    // Al colocar la pieza de la guía, Eme vuelve en primer plano a felicitar al jugador
    felicitacion: [
      { texto: '¡Eso es! ¡Lo has hecho genial!', expr: 'win' },
      { texto: 'Ahora sigue tú: coloca las otras dos piezas y pulsa LANZAR.' },
      { texto: 'Yo te espero en la salida. ¡Tú puedes!', expr: 'win' },
    ],
    // Guía del primer movimiento: a los 2 s se oscurece todo salvo Eme, este hueco y esta pieza
    guia: { pieza: 'bajada-hielo', texto: '¡Empecemos! Arrastra la bajada de hielo hasta su hueco.' },
    energia: 7,            // sale desde altura 7 y en reposo: 7 julitos
    salidaX: 1.0,
    meta: { altura: 7, bandera: 8.55 },
    huecos: { 4: 'bajada', 8: 'suelo', 6: 'rampa' },
    piezas: [
      { id: 'bajada-hielo', forma: 'bajada', material: 'hielo', nombre: ['Bajada', 'de hielo'] },
      { id: 'suelo-hielo', forma: 'suelo', perfil: 'plano', material: 'hielo', nombre: ['Suelo', 'de hielo'] },
      { id: 'rampa-hielo', forma: 'rampa', material: 'hielo', nombre: ['Rampa', 'de hielo'] },
    ],
  },

  // Sin rozamiento, la forma del camino da igual: lo que sube una montaña lo devuelve al
  // bajarla, y Eme llega siempre hasta la altura de salida. Hay más piezas que huecos y todas
  // son de hielo, así que hay más de una solución.
  2: {
    numero: 2,
    titulo: 'Todos los caminos',
    frase: 'Subir una montaña me cuesta julitos… pero bajarla me los devuelve.',
    soluciones: 3,         // el validador comprueba que haya justo estas
    energia: 7,            // empieza donde acabó el nivel 1: a altura 7
    salidaX: 1.0,
    meta: { altura: 7, bandera: 8.55 },
    huecos: { 4: 'bajada', 8: 'suelo', 6: 'rampa' },
    piezas: [
      { id: 'bajada-hielo', forma: 'bajada', material: 'hielo', nombre: ['Bajada', 'de hielo'] },
      { id: 'hondonada-hielo', forma: 'suelo', perfil: 'hondonada', material: 'hielo', nombre: ['Hondonada', 'de hielo'] },
      { id: 'montanita-hielo', forma: 'suelo', perfil: 'montana1', material: 'hielo', nombre: ['Montañita', 'de hielo'] },
      { id: 'montana-hielo', forma: 'suelo', perfil: 'montana2', material: 'hielo', nombre: ['Montaña', 'de hielo'] },
      { id: 'rampa-hielo', forma: 'rampa', material: 'hielo', nombre: ['Rampa', 'de hielo'] },
    ],
  },

  3: {
    numero: 3,
    titulo: 'Ni más, ni menos',
    frase: '«Desprecie el rozamiento», dicen. Ojalá.',
    // Primer nivel con rozamiento: Eme lo explica desde la salida (solo la primera vez)
    charla: [
      { texto: 'Uy… Aquí ya no todo es hielo.', expr: 'gulp', zonas: ['bandeja'] },
      { texto: 'Cada material roza, y al rozar me quita julitos. El número de cada pieza es lo que me quita.', zonas: ['pegatinas'], px: 0.2, py: 0.95 },
      { texto: 'El hielo, nada. La madera, 1. El asfalto, 2. Y la arena… ¡3!', zonas: ['pegatinas'], px: 0.2, py: 0.95 },
      { texto: 'Esos julitos no desaparecen: se convierten en calor. ¡Por eso la arena quema!', expr: 'effort' },
      { texto: 'Salgo con 7 julitos y tengo que pararme a altura 4.', zonas: ['salida', 'meta'], px: 0.95, py: 0.3 },
      { texto: '¿Cuántos julitos tengo que perder por el camino? ¡Ni más, ni menos!', expr: 'win' },
    ],
    energia: 7,            // empieza donde acabó el nivel 2: a altura 7
    salidaX: 1.0,
    meta: { altura: 4, bandera: 8.55 },   // hay que perder 3 y llegar con 0 julitos de Ec
    huecos: { 4: 'bajada', 8: 'suelo' },
    piezas: [
      { id: 'bajada-hielo', forma: 'bajada', material: 'hielo', nombre: ['Bajada', 'de hielo'] },
      { id: 'bajada-arena', forma: 'bajada', material: 'arena', nombre: ['Bajada', 'de arena'] },
      { id: 'suelo-madera', forma: 'suelo', perfil: 'plano', material: 'madera', nombre: ['Suelo', 'de madera'] },
      { id: 'suelo-asfalto', forma: 'suelo', perfil: 'plano', material: 'asfalto', nombre: ['Suelo', 'de asfalto'] },
      { id: 'hondonada-hielo', forma: 'suelo', perfil: 'hondonada', material: 'hielo', nombre: ['Hondonada', 'de hielo'] },
    ],
  },

  // Primer tablero de 4 columnas: valle y colina. Hay que perder 3 julitos, pero no da igual
  // dónde: si Eme pierde demasiado antes de llegar a la cima, no la sube. El orden importa.
  4: {
    numero: 4,
    titulo: 'La colina',
    frase: 'Una colina en medio del camino… ¿llegaré arriba?',
    columnas: 4,
    trazado: 'colina',
    suelo: 0.5,            // altura del suelo del valle
    cima: 2,               // altura de la cima de la colina
    energia: 4,            // empieza donde acabó el nivel 3: a altura 4
    salidaX: 1.0,
    meta: { altura: 1, bandera: 11.55 },
    huecos: { 9: 'bajada', 10: 'suelo', 11: 'colina' },
    piezas: [
      { id: 'bajada-hielo', forma: 'bajada', material: 'hielo', nombre: ['Bajada', 'de hielo'] },
      { id: 'bajada-asfalto', forma: 'bajada', material: 'asfalto', nombre: ['Bajada', 'de asfalto'] },
      { id: 'suelo-hielo', forma: 'suelo', material: 'hielo', nombre: ['Suelo', 'de hielo'] },
      { id: 'suelo-madera', forma: 'suelo', material: 'madera', nombre: ['Suelo', 'de madera'] },
      { id: 'suelo-asfalto', forma: 'suelo', material: 'asfalto', nombre: ['Suelo', 'de asfalto'] },
      { id: 'colina-madera', forma: 'colina', material: 'madera', nombre: ['Colina', 'de madera'] },
      { id: 'colina-arena', forma: 'colina', material: 'arena', nombre: ['Colina', 'de arena'] },
    ],
  },

  // Eme se ha quedado abajo (a altura 1) y la meta está a altura 8: solo puede subir con las
  // escaleras mecánicas, piezas que dan julitos. Entre las dos tienen que dar justo 7.
  5: {
    numero: 5,
    titulo: 'Sube, sube',
    frase: 'Ocho cuadritos de subida… y yo con 1 julito.',
    columnas: 4,
    trazado: 'escaleras',
    // una solución: las escaleras de +3 y +4 (en un orden o en el otro, da igual)
    energia: 1,            // empieza donde acabó el nivel 4: a altura 1
    salidaX: 1.0,
    meta: { altura: 8, bandera: 11.55 },
    huecos: { 10: 'escalera', 7: 'escalera' },
    // Primer nivel con piezas que dan julitos: Eme lo explica (solo la primera vez)
    charla: [
      { texto: 'Uf… Estoy a altura 1 y la meta está a altura 8.', expr: 'gulp', zonas: ['salida', 'meta'], px: 0.95, py: -0.7 },
      { texto: 'Con 1 julito no subo ni un escalón. ¡Necesito más energía!' },
      { texto: 'Por suerte, hay escaleras mecánicas: tienen motor y, al subirme, me dan julitos.', zonas: ['bandeja'], px: 0.2, py: 0.95 },
      { texto: 'Esos julitos salen de la electricidad del motor. El número verde es lo que me da cada una.', zonas: ['pegatinas'], px: 0.2, py: 0.95 },
      { texto: 'Y ojo con la averiada: sin motor, no me da nada.', expr: 'gulp', zonas: ['pegatinas'] },
      { texto: '¿Cuántos julitos me tienen que dar entre las dos para pararme justo en la bandera?', expr: 'win', zonas: ['bandera'] },
    ],
    piezas: [
      { id: 'escalera-3', forma: 'escalera', material: 'escalera', gana: 3, nombre: ['Escalera', 'mecánica'] },
      { id: 'escalera-4', forma: 'escalera', material: 'escalera', gana: 4, nombre: ['Escalera', 'mecánica'] },
      { id: 'escalera-5', forma: 'escalera', material: 'escalera', gana: 5, nombre: ['Escalera', 'mecánica'] },
      { id: 'escalera-averiada', forma: 'escalera', material: 'escalera', gana: 0, nombre: ['Escalera', 'averiada'] },
    ],
  },

  // Pico de dificultad: rozamiento, una colina alta y una escalera mecánica. Hay que llegar a
  // la cima de la colina con energía (no se puede perder mucho antes), bajar al fondo y que la
  // escalera devuelva lo justo para pararse en la meta, a altura 6.
  6: {
    numero: 6,
    titulo: 'Sube y baja',
    frase: 'Colina, bajada y escalera… Esto ya no es un paseo.',
    columnas: 5,
    trazado: 'travesia',
    valle: 3.5,            // altura del valle entre la primera bajada y la colina
    cima: 5.5,             // cima de la colina
    suelo: 0.5,            // fondo, al pie de la escalera
    escalera: 2.9,         // altura a la que deja la escalera
    energia: 8,            // empieza donde acabó el nivel 5: a altura 8
    salidaX: 1.0,
    meta: { altura: 6, bandera: 14.55 },
    huecos: { 6: 'bajada', 7: 'colina', 13: 'bajada', 14: 'escalera' },
    // Las dos bajadas (antes y después de la colina) aceptan las mismas piezas
    piezas: [
      { id: 'bajada-hielo', forma: 'bajada', material: 'hielo', nombre: ['Bajada', 'de hielo'] },
      { id: 'bajada-asfalto', forma: 'bajada', material: 'asfalto', nombre: ['Bajada', 'de asfalto'] },
      { id: 'bajada-arena', forma: 'bajada', material: 'arena', nombre: ['Bajada', 'de arena'] },
      { id: 'colina-asfalto', forma: 'colina', material: 'asfalto', nombre: ['Colina', 'de asfalto'] },
      { id: 'colina-arena', forma: 'colina', material: 'arena', nombre: ['Colina', 'de arena'] },
      { id: 'escalera-1', forma: 'escalera', material: 'escalera', gana: 1, nombre: ['Escalera', 'mecánica'] },
      { id: 'escalera-4', forma: 'escalera', material: 'escalera', gana: 4, nombre: ['Escalera', 'mecánica'] },
      { id: 'escalera-5', forma: 'escalera', material: 'escalera', gana: 5, nombre: ['Escalera', 'mecánica'] },
    ],
  },

  // Piezas dobles: ocupan dos huecos contiguos (`doble: 'v'` hacia abajo, `doble: 'h'` a la
  // derecha). Cada zona de dos huecos se rellena con una doble o con dos simples. El rozamiento
  // va por casilla: una pieza doble de madera quita 2 julitos.
  7: {
    numero: 7,
    titulo: 'Piezas dobles',
    frase: 'Una pieza que ocupa dos casillas… ¿rozará el doble?',
    columnas: 4,
    trazado: 'larga',
    suelo: 0.5,
    energia: 6,            // empieza donde acabó el nivel 6: a altura 6
    salidaX: 1.0,
    meta: { altura: 4, bandera: 11.55 },
    huecos: { 5: 'bajada', 9: 'bajada', 10: 'suelo', 11: 'suelo' },
    miniatura: { bajada: 9 },   // las bajadas simples se dibujan con la forma de la casilla 9
    piezas: [
      { id: 'bajada-hielo', forma: 'bajada', material: 'hielo', nombre: ['Bajada', 'de hielo'] },
      { id: 'bajada-asfalto', forma: 'bajada', material: 'asfalto', nombre: ['Bajada', 'de asfalto'] },
      { id: 'suelo-hielo', forma: 'suelo', material: 'hielo', nombre: ['Suelo', 'de hielo'] },
      { id: 'suelo-madera', forma: 'suelo', material: 'madera', nombre: ['Suelo', 'de madera'] },
      { id: 'suelo-arena', forma: 'suelo', material: 'arena', nombre: ['Suelo', 'de arena'] },
      { id: 'bajada-doble-hielo', forma: 'bajada', doble: 'v', material: 'hielo', nombre: ['Bajada doble', 'de hielo'] },
      { id: 'bajada-doble-madera', forma: 'bajada', doble: 'v', material: 'madera', nombre: ['Bajada doble', 'de madera'] },
      { id: 'suelo-doble-madera', forma: 'suelo', doble: 'h', material: 'madera', nombre: ['Suelo doble', 'de madera'] },
      { id: 'suelo-doble-asfalto', forma: 'suelo', doble: 'h', material: 'asfalto', nombre: ['Suelo doble', 'de asfalto'] },
    ],
  },

  // Tablero de 5 columnas con dos huecos de suelo seguidos, donde caben suelos dobles. Pero la
  // solución va con simples: las bajadas y las dobles quitan un número par de julitos y las
  // colinas, impar, así que con una doble el total siempre es impar y nunca da los 2 que hacen falta.
  8: {
    numero: 8,
    titulo: 'Par o impar',
    frase: 'Un suelo doble de madera quita justo 2… ¿tan fácil?',
    columnas: 5,
    trazado: 'colina',
    suelo: 0.5,
    cima: 2,
    energia: 4,            // empieza donde acabó el nivel 7: a altura 4
    salidaX: 1.0,
    meta: { altura: 2, bandera: 14.55 },
    huecos: { 11: 'bajada', 12: 'suelo', 13: 'suelo', 14: 'colina' },
    miniatura: { bajada: 11 },
    piezas: [
      { id: 'bajada-hielo', forma: 'bajada', material: 'hielo', nombre: ['Bajada', 'de hielo'] },
      { id: 'bajada-asfalto', forma: 'bajada', material: 'asfalto', nombre: ['Bajada', 'de asfalto'] },
      { id: 'suelo-hielo', forma: 'suelo', material: 'hielo', nombre: ['Suelo', 'de hielo'] },
      { id: 'suelo-madera', forma: 'suelo', material: 'madera', nombre: ['Suelo', 'de madera'] },
      { id: 'suelo-asfalto', forma: 'suelo', material: 'asfalto', nombre: ['Suelo', 'de asfalto'] },
      { id: 'suelo-doble-hielo', forma: 'suelo', doble: 'h', material: 'hielo', nombre: ['Suelo doble', 'de hielo'] },
      { id: 'suelo-doble-madera', forma: 'suelo', doble: 'h', material: 'madera', nombre: ['Suelo doble', 'de madera'] },
      { id: 'colina-madera', forma: 'colina', material: 'madera', nombre: ['Colina', 'de madera'] },
      { id: 'colina-arena', forma: 'colina', material: 'arena', nombre: ['Colina', 'de arena'] },
    ],
  },

  // Nivel difícil: todo a la vez. Eme sale abajo y tiene que subir por una escalera de dos
  // filas (doble o dos simples, una de ellas puede ser la averiada), bajar otras dos filas,
  // pasar una colina y llegar a la meta. La solución usa la escalera averiada: arriba, donde
  // Eme llega con impulso de sobra para subirla solo; abajo no podría.
  9: {
    numero: 9,
    titulo: 'Cuesta arriba',
    frase: 'Escaleras, bajadas, una colina… Esto hay que pensarlo bien.',
    columnas: 5,
    trazado: 'ascenso',
    suelo: 0.5,            // el fondo
    alto: 5.5,             // altura a la que llega la escalera
    cima: 2,               // cima de la colina
    energia: 2,            // empieza donde acabó el nivel 8: a altura 2
    salidaX: 1.0,
    meta: { altura: 3, bandera: 14.55 },
    huecos: { 7: 'escalera', 12: 'escalera', 8: 'bajada', 13: 'bajada', 14: 'colina' },
    miniatura: { bajada: 13 },
    piezas: [
      { id: 'escalera-3', forma: 'escalera', material: 'escalera', gana: 3, nombre: ['Escalera', 'mecánica'] },
      { id: 'escalera-5', forma: 'escalera', material: 'escalera', gana: 5, nombre: ['Escalera', 'mecánica'] },
      { id: 'escalera-averiada', forma: 'escalera', material: 'escalera', gana: 0, nombre: ['Escalera', 'averiada'] },
      { id: 'escalera-doble-6', forma: 'escalera', doble: 'v', material: 'escalera', gana: 6, nombre: ['Escalera doble', 'mecánica'] },
      { id: 'bajada-hielo', forma: 'bajada', material: 'hielo', nombre: ['Bajada', 'de hielo'] },
      { id: 'bajada-madera', forma: 'bajada', material: 'madera', nombre: ['Bajada', 'de madera'] },
      { id: 'bajada-asfalto', forma: 'bajada', material: 'asfalto', nombre: ['Bajada', 'de asfalto'] },
      { id: 'bajada-doble-madera', forma: 'bajada', doble: 'v', material: 'madera', nombre: ['Bajada doble', 'de madera'] },
      { id: 'colina-hielo', forma: 'colina', material: 'hielo', nombre: ['Colina', 'de hielo'] },
      { id: 'colina-madera', forma: 'colina', material: 'madera', nombre: ['Colina', 'de madera'] },
    ],
  },

  // Examen final del cuaderno (5 columnas y 4 filas): todo lo aprendido junto. Eme sale de 3 y
  // tiene que llegar arriba del todo, al borde de la hoja, a altura 10: cae, pasa una colina baja
  // (con muy poco margen), sube una escalera de tres filas, baja otras dos y sube la rampa final.
  10: {
    numero: 10,
    titulo: 'La última página',
    finMundo: true,        // al superarlo, «¡A escapar!» lanza el final del cuaderno
    frase: '¡El borde de la hoja!',
    columnas: 5,
    filas: 4,              // el tablero mide 12 de alto
    trazado: 'cumbre',
    suelo: 0.5,            // el fondo
    alto: 8.5,             // altura a la que llega la escalera
    valle: 3.5,            // hasta donde baja la bajada larga
    cima: 1.5,             // cima de la colina (baja, pero con 3 julitos hay muy poco margen)
    energia: 3,            // empieza donde acabó el nivel 9: a altura 3
    salidaX: 1.0,
    meta: { altura: 10, bandera: 13.6 },
    // el borde de la hoja: la pista acaba 1 antes (acantilado, trepado y borde rasgado) y la
    // repisa mide 0,9
    bordeHoja: { margen: 1.0, repisa: 0.9 },
    huecos: { 16: 'bajada', 17: 'colina', 8: 'escalera', 13: 'escalera', 18: 'escalera', 9: 'bajada', 14: 'bajada' },
    miniatura: { bajada: 14, escalera: 13 },
    // Charla corta (solo la primera vez): sin explicaciones, es el examen
    charla: [
      { texto: '¡Mira! ¡El borde de la hoja! Es la última página del cuaderno.', expr: 'win', zonas: ['meta'], px: 0.95, py: -0.8 },
      { texto: 'Si llego a esa bandera, ¡me escapo! Pero esta vez no hay pistas: todo lo que has aprendido, junto.' },
    ],
    piezas: [
      { id: 'escalera-3', forma: 'escalera', material: 'escalera', gana: 3, nombre: ['Escalera', 'mecánica'] },
      { id: 'escalera-4', forma: 'escalera', material: 'escalera', gana: 4, nombre: ['Escalera', 'mecánica'] },
      { id: 'escalera-5', forma: 'escalera', material: 'escalera', gana: 5, nombre: ['Escalera', 'mecánica'] },
      { id: 'escalera-doble-8', forma: 'escalera', doble: 'v', material: 'escalera', gana: 8, nombre: ['Escalera doble', 'mecánica'] },
      { id: 'bajada-madera', forma: 'bajada', material: 'madera', nombre: ['Bajada', 'de madera'] },
      { id: 'bajada-asfalto', forma: 'bajada', material: 'asfalto', nombre: ['Bajada', 'de asfalto'] },
      { id: 'bajada-arena', forma: 'bajada', material: 'arena', nombre: ['Bajada', 'de arena'] },
      { id: 'bajada-doble-madera', forma: 'bajada', doble: 'v', material: 'madera', nombre: ['Bajada doble', 'de madera'] },
      { id: 'colina-hielo', forma: 'colina', material: 'hielo', nombre: ['Colina', 'de hielo'] },
      { id: 'colina-madera', forma: 'colina', material: 'madera', nombre: ['Colina', 'de madera'] },
    ],
  },

  // ---------- Mundo II · El libro de texto ----------
  // Aquí todo va en unidades de verdad: alturas en metros y energías en julios, con decimales.
  // Por dentro sigue en julitos: cada cuadrito mide 0,5 m y, con m = 1,0 kg y g = 9,8 m/s²,
  // un julito vale m · g · 0,5 m = 4,9 J. El 11 es la traducción directa del cuaderno: las
  // piezas dicen cuántos julios quitan (la μ llega en el 12).
  11: {
    numero: 11,
    titulo: 'El cambio de moneda',
    frase: 'Metros, julios, decimales… Esto ya no es el cuaderno.',
    inicioMundo: true,     // empieza un mundo: no sigue donde acabó el nivel anterior
    unidades: { m: 1.0, g: 9.8, cuadrito: 0.5 },
    enunciado: {
      problema: '7.11',
      texto: 'Un bloque de masa <i>m</i> = 1,0 kg parte del reposo a 3,0 m de altura y desliza por la pista. '
        + '¿Qué piezas hay que poner para que se pare justo en la bandera, a 1,0 m de altura? Dato: <i>g</i> = 9,8 m/s².',
    },
    columnas: 4,
    trazado: 'colina',
    suelo: 0.5,            // 0,25 m
    cima: 3,               // 1,5 m
    energia: 6,            // sale de 3,0 m: 29,4 J
    salidaX: 1.0,
    meta: { altura: 2, bandera: 11.55 },   // 1,0 m: 9,8 J. Hay que perder 19,6 J.
    // Una solución: bajada de hielo, suelo de madera y colina de arena (0 + 4,9 + 14,7 = 19,6 J).
    // Las otras cuentas que dan 19,6 J se quedan en la colina: llegan a ella con poco.
    huecos: { 9: 'bajada', 10: 'suelo', 11: 'colina' },
    // La primera vez, Eme cuenta las unidades del libro mientras la regla y las pegatinas cambian
    charla: [
      { texto: '¡Un problema de verdad! Con su enunciado, sus datos… y sus decimales.', expr: 'gulp', anim: 'enunciado', zonas: ['enunciado'], px: 0.6, py: 0.9 },
      { texto: 'Aquí las alturas no se cuentan en cuadritos: van en metros. Cada cuadrito mide 0,5 m.', anim: 'regla', zonas: ['regla'], px: -0.95, py: 0.2 },
      { texto: '¿Y mis julitos? Cada cuadrito de altura vale m\u00a0·\u00a0g\u00a0·\u00a00,5\u00a0m: 1,0\u00a0·\u00a09,8\u00a0·\u00a00,5\u00a0=\u00a04,9\u00a0J.', anim: 'julitos', zonas: ['columna'], px: -0.4, py: 0.95 },
      { texto: 'Salgo de 3,0 m de altura: Eₚ\u00a0=\u00a0m\u00a0·\u00a0g\u00a0·\u00a0h = 1,0\u00a0·\u00a09,8\u00a0·\u00a03,0\u00a0=\u00a029,4\u00a0J.', anim: 'total', zonas: ['columna', 'salida'], px: -0.4, py: 0.95 },
      { texto: 'Un truco: toca la regla y cambia de metros a julios. Así te dice la Eₚ de cada altura, ¡sin multiplicar!', expr: 'win', anim: 'reglaJ', zonas: ['regla'], px: -0.95, py: 0.2 },
      { texto: 'Las piezas tampoco quitan julitos: quitan julios. La madera, 4,9 J; el asfalto, 9,8 J; la arena, 14,7 J.', anim: 'pegatinas', zonas: ['pegatinas'], px: 0.2, py: 0.95 },
      { texto: 'La bandera está a 1,0 m de altura. ¿Cuántos julios tengo que perder por el camino?', zonas: ['meta'], px: 0.95, py: 0.3 },
      { habla: 'EME', texto: 'Compruebe sus unidades.', expr: 'gulp', anim: 'eme', zonas: ['esquina'], px: 0.95, py: -0.5 },
      { texto: '¿¡EME!? Me está vigilando… Mejor hacemos bien las cuentas.', expr: 'gulp', anim: 'eme', zonas: ['esquina'], px: 0.95, py: -0.5 },
    ],
    piezas: [
      { id: 'bajada-hielo', forma: 'bajada', material: 'hielo', nombre: ['Bajada', 'de hielo'] },
      { id: 'bajada-madera', forma: 'bajada', material: 'madera', nombre: ['Bajada', 'de madera'] },
      { id: 'bajada-asfalto', forma: 'bajada', material: 'asfalto', nombre: ['Bajada', 'de asfalto'] },
      { id: 'suelo-madera', forma: 'suelo', material: 'madera', nombre: ['Suelo', 'de madera'] },
      { id: 'suelo-arena', forma: 'suelo', material: 'arena', nombre: ['Suelo', 'de arena'] },
      { id: 'colina-madera', forma: 'colina', material: 'madera', nombre: ['Colina', 'de madera'] },
      { id: 'colina-arena', forma: 'colina', material: 'arena', nombre: ['Colina', 'de arena'] },
    ],
  },

  // El rozamiento ya no viene hecho: cada superficie tiene su coeficiente μ y quita
  // W = μ · m · g · d, así que importa lo que mide la pieza. Solo rozan los suelos (las rampas
  // son lisas; el hielo, también: μ = 0). Hay que perder 7,35 J: lo hace el suelo doble de madera
  // (μ = 0,25, d = 3,0 m). El asfalto tiene μ = 0,4 para que «hielo + asfalto» no dé lo mismo.
  12: {
    numero: 12,
    titulo: 'Datos del problema',
    frase: 'μ, m, g, d… ¿Esto es un problema o una sopa de letras?',
    unidades: { m: 1.0, g: 9.8, cuadrito: 0.5 },
    enunciado: {
      problema: '7.12',
      texto: 'Un bloque de masa <i>m</i> = 1,0 kg parte del reposo a 1,0 m de altura, baja por una rampa lisa, '
        + 'recorre un tramo horizontal de 3,0 m con rozamiento y sube por otra rampa lisa. ¿Qué superficie hay que '
        + 'poner en el tramo horizontal para que se pare justo en la bandera, a 0,25 m de altura? Dato: <i>g</i> = 9,8 m/s².',
    },
    columnas: 4,
    filas: 2,              // un nivel bajito: con dos filas sobra menos tablero vacío
    trazado: 'larga',
    suelo: 0.25,           // el tramo horizontal, a 0,125 m (no entra en las cuentas)
    energia: 2,            // empieza donde acabó el nivel 11: a 1,0 m (9,8 J)
    salidaX: 1.0,
    meta: { altura: 0.5, bandera: 11.55 },   // 0,25 m: 2,45 J. Hay que perder 7,35 J.
    huecos: { 6: 'suelo', 7: 'suelo' },
    // La primera vez, Eme cuenta qué es μ y por qué importa lo que mide la pieza
    charla: [
      { texto: '¿Y estas pegatinas? Ya no dicen julios: dicen μ, el coeficiente de rozamiento de cada superficie.', expr: 'gulp', zonas: ['pegatinas'], px: 0.2, py: 0.95 },
      { texto: 'El rozamiento me quita W\u00a0=\u00a0μ\u00a0·\u00a0m\u00a0·\u00a0g\u00a0·\u00a0d. Y d es lo que recorro rozando.', expr: 'effort' },
      { texto: 'Cada casilla de suelo mide 1,5 m: tres cuadritos de 0,5 m.', anim: 'medida', zonas: ['huecos'], px: 0.9, py: 0.6 },
      { texto: 'Y una pieza doble mide 3,0 m. Con la misma μ… ¡roza el doble!', anim: 'medidaDoble', zonas: ['huecos'], px: 0.9, py: 0.6 },
      { texto: 'Salgo de 1,0 m y me tengo que parar a 0,25 m. Para las cuentas, ahí tienes una calculadora.', zonas: ['salida', 'meta', 'calculadora'], px: 0.95, py: 0.3 },
    ],
    piezas: [
      { id: 'suelo-hielo', forma: 'suelo', material: 'hielo', mu: 0, nombre: ['Suelo', 'de hielo'] },
      { id: 'suelo-madera', forma: 'suelo', material: 'madera', mu: 0.25, nombre: ['Suelo', 'de madera'] },
      { id: 'suelo-asfalto', forma: 'suelo', material: 'asfalto', mu: 0.4, nombre: ['Suelo', 'de asfalto'] },
      { id: 'suelo-doble-hielo', forma: 'suelo', doble: 'h', material: 'hielo', mu: 0, nombre: ['Suelo doble', 'de hielo'] },
      { id: 'suelo-doble-madera', forma: 'suelo', doble: 'h', material: 'madera', mu: 0.25, nombre: ['Suelo doble', 'de madera'] },
    ],
  },

  // Rozamiento en cuestas. En una rampa, W = μ · m · g · cos θ · L, y cos θ · L es lo que se
  // avanza en horizontal: W = μ · m · g · d, como en el llano. La bajada doble cae 2,75 m pero
  // solo avanza 1,5 m: roza lo mismo que 1,5 m de suelo. Eme sale casi del suelo (donde acabó el
  // 12) y una escalera mecánica lo sube; luego baja por la cuesta, pasa la colina y sube a la meta.
  13: {
    numero: 13,
    titulo: 'Da igual la cuesta',
    frase: '¿Rozará más una bajada larga que una corta?',
    unidades: { m: 1.0, g: 9.8, cuadrito: 0.5 },
    enunciado: {
      problema: '7.13',
      texto: 'Un bloque de masa <i>m</i> = 1,0 kg parte del reposo a 0,25 m de altura. Una escalera mecánica lo sube '
        + 'hasta 2,75 m; luego baja por una rampa con rozamiento, pasa una colina y vuelve a subir hasta la bandera, a 2,75 m. '
        + 'Cada pieza ocupa 1,5 m en horizontal. ¿Qué piezas hay que poner? Dato: <i>g</i> = 9,8 m/s².',
    },
    columnas: 5,
    trazado: 'ascenso',
    suelo: 0.25,           // el fondo (0,125 m)
    alto: 5.5,             // la escalera sube hasta 2,75 m
    cima: 2.5,             // la cima de la colina, a 1,25 m
    energia: 0.5,          // empieza donde acabó el nivel 12: a 0,25 m (2,45 J)
    salidaX: 1.0,
    meta: { altura: 5.5, bandera: 14.55 },   // 2,75 m: 26,95 J
    // Solución única: escalera de +39,2 J (sale con 41,65 J), bajada doble de asfalto
    // (μ = 0,4: 5,88 J) y colina de arena (μ = 0,6: 8,82 J): 41,65 − 5,88 − 8,82 = 26,95 J.
    // De las otras, unas no llegan (con la escalera de +29,4 J) y otras se pasan.
    huecos: { 7: 'escalera', 12: 'escalera', 8: 'bajada', 13: 'bajada', 14: 'colina' },
    charla: [
      { texto: '¡Una escalera mecánica! Me sube y me da los julios que dice su pegatina.', expr: 'win', zonas: ['pegatinas'], px: 0.2, py: 0.95 },
      { texto: 'Lo difícil viene después: cuestas que rozan. En una rampa, W\u00a0=\u00a0μ\u00a0·\u00a0m\u00a0·\u00a0g\u00a0·\u00a0cos\u00a0θ\u00a0·\u00a0L, con L lo que mide la rampa…', expr: 'effort' },
      { texto: '…pero cos θ · L es justo lo que avanzo en horizontal: d. ¡Así que W\u00a0=\u00a0μ\u00a0·\u00a0m\u00a0·\u00a0g\u00a0·\u00a0d, como en el llano!', anim: 'medida', medir: ['bajada', 'colina'], altoCota: 7.6, zonas: ['huecos'], expr: 'gulp', px: 0.9, py: -0.6 },
      { texto: 'Da igual lo empinada que sea: la bajada doble cae 2,75 m, pero roza lo mismo que 1,5 m de suelo.', anim: 'medida', medir: ['bajada', 'colina'], altoCota: 7.6, zonas: ['huecos'], px: 0.9, py: -0.6 },
      { texto: 'Salgo de 0,25 m y me tengo que parar a 2,75 m. ¡A calcular!', zonas: ['salida', 'meta', 'calculadora'], px: 0.95, py: 0.3 },
    ],
    piezas: [
      { id: 'escalera-doble-6', forma: 'escalera', doble: 'v', material: 'escalera', gana: 6, nombre: ['Escalera doble', 'mecánica'] },
      { id: 'escalera-doble-8', forma: 'escalera', doble: 'v', material: 'escalera', gana: 8, nombre: ['Escalera doble', 'mecánica'] },
      { id: 'bajada-doble-hielo', forma: 'bajada', doble: 'v', material: 'hielo', mu: 0, nombre: ['Bajada doble', 'de hielo'] },
      { id: 'bajada-doble-madera', forma: 'bajada', doble: 'v', material: 'madera', mu: 0.25, nombre: ['Bajada doble', 'de madera'] },
      { id: 'bajada-doble-asfalto', forma: 'bajada', doble: 'v', material: 'asfalto', mu: 0.4, nombre: ['Bajada doble', 'de asfalto'] },
      { id: 'colina-madera', forma: 'colina', material: 'madera', mu: 0.25, nombre: ['Colina', 'de madera'] },
      { id: 'colina-arena', forma: 'colina', material: 'arena', mu: 0.6, nombre: ['Colina', 'de arena'] },
    ],
  },

  // Muelles: un muelle comprimido una distancia x guarda ½ · k · x². EME deja en la bandeja sus
  // «muelles homologados», con k enormes… y casi sin comprimir (x = 0,1 m): como la x va al
  // cuadrado, dan poco. La solución usa el muelle más flojo de todos (k = 245 N/m, x = 0,4 m).
  14: {
    numero: 14,
    titulo: 'Muelle homologado',
    frase: '¿Un muelle? ¡Por fin algo que me da energía!',
    unidades: { m: 1.0, g: 9.8, cuadrito: 0.5 },
    enunciado: {
      problema: '7.14',
      texto: 'Un bloque de masa <i>m</i> = 1,0 kg parte del reposo a 2,75 m de altura. Abajo, un muelle comprimido lo '
        + 'empuja al soltarse. Luego recorre 1,5 m de suelo y una colina, con rozamiento, y sube hasta la bandera, '
        + 'a 3,25 m. ¿Qué muelle y qué superficies hay que poner? Dato: <i>g</i> = 9,8 m/s².',
    },
    columnas: 5,
    trazado: 'colina',
    suelo: 1,              // el suelo, a 0,5 m (debajo cabe el muelle)
    cima: 2.5,             // la cima de la colina, a 1,25 m
    energia: 5.5,          // empieza donde acabó el nivel 13: a 2,75 m (26,95 J)
    salidaX: 1.0,
    meta: { altura: 6.5, bandera: 14.55 },   // 3,25 m: 31,85 J
    // Solución única: muelle de k = 245 N/m y x = 0,4 m (19,6 J), suelo de arena (μ = 0,6: 8,82 J)
    // y colina de asfalto (μ = 0,4: 5,88 J): 26,95 + 19,6 = 31,85 + 8,82 + 5,88.
    huecos: { 12: 'muelle', 13: 'suelo', 14: 'colina' },
    // EME asoma por la esquina con sus notas; Eme cae en la trampa… y se da cuenta
    charla: [
      { habla: 'EME', texto: '¿Muelles? Traigo los míos. Homologados.', expr: 'gulp', anim: 'eme', zonas: ['esquina', 'pegatinas'], px: 0.95, py: -0.5 },
      { texto: '¿¡EME!? ¿Otra vez tú? ¿Qué haces aquí?', expr: 'gulp', anim: 'eme', zonas: ['esquina'], px: 0.95, py: -0.5 },
      { habla: 'EME', texto: 'k = 2450 N/m. Lo mejor de lo mejor.', anim: 'eme', zonas: ['esquina', 'pegatinas'], px: 0.95, py: -0.5 },
      { texto: '¡Qué constantes tan grandes! Con un muelle así saldré disparado…', expr: 'win', anim: 'eme', zonas: ['esquina', 'pegatinas'], px: 0.2, py: 0.95 },
      { texto: 'Un muelle comprimido una distancia x guarda E\u00a0=\u00a0½\u00a0·\u00a0k\u00a0·\u00a0x². Al soltarse, me la da.', zonas: ['pegatinas', 'huecos'], px: 0.2, py: 0.95 },
      { texto: 'Un momento… La x va al cuadrado. Y los de EME casi no están comprimidos: x\u00a0=\u00a00,1\u00a0m.', expr: 'gulp', zonas: ['pegatinas'], px: 0.2, py: 0.95 },
      { texto: 'Salgo de 2,75 m y la bandera está a 3,25 m. Esta vez, cuentas en mano.', expr: 'effort', anim: 'eme', zonas: ['esquina', 'salida', 'meta', 'calculadora'], px: 0.95, py: 0.3 },
      { habla: 'EME', texto: 'Compruebe sus cuentas.', expr: 'gulp', anim: 'eme', caraEme: 'enfado', zonas: ['esquina'], px: 0.95, py: -0.5 },
    ],
    piezas: [
      { id: 'muelle-eme-1960', forma: 'muelle', material: 'muelle', muelle: { k: 1960, x: 0.1 }, homologado: true, nombre: ['Muelle', 'homologado'] },
      { id: 'muelle-eme-2450', forma: 'muelle', material: 'muelle', muelle: { k: 2450, x: 0.1 }, homologado: true, nombre: ['Muelle', 'homologado'] },
      { id: 'muelle-490', forma: 'muelle', material: 'muelle', muelle: { k: 490, x: 0.3 }, nombre: ['Muelle', 'corriente'] },
      { id: 'muelle-245', forma: 'muelle', material: 'muelle', muelle: { k: 245, x: 0.4 }, nombre: ['Muelle', 'corriente'] },
      { id: 'suelo-asfalto', forma: 'suelo', material: 'asfalto', mu: 0.4, nombre: ['Suelo', 'de asfalto'] },
      { id: 'suelo-arena', forma: 'suelo', material: 'arena', mu: 0.6, nombre: ['Suelo', 'de arena'] },
      { id: 'colina-madera', forma: 'colina', material: 'madera', mu: 0.25, nombre: ['Colina', 'de madera'] },
      { id: 'colina-asfalto', forma: 'colina', material: 'asfalto', mu: 0.4, nombre: ['Colina', 'de asfalto'] },
    ],
  },

  // Un problema de repaso, sin nada nuevo: colina y bajada con μ y una escalera mecánica (o la
  // averiada). El valle está a 1,5 m para que la colina y la bajada ocupen cada una su casilla
  // entera (d = 1,5 m). Sin madera: con μ = 0,25 en una casilla saldría 3,675 J, con tres decimales.
  15: {
    numero: 15,
    titulo: 'Problema de repaso',
    frase: 'Colina, bajada, escalera… Nada nuevo. ¿Nada nuevo?',
    unidades: { m: 1.0, g: 9.8, cuadrito: 0.5 },
    enunciado: {
      problema: '7.15',
      texto: 'Un bloque de masa <i>m</i> = 1,0 kg parte del reposo a 3,25 m de altura. Baja hasta 1,5 m, pasa una '
        + 'colina y una bajada con rozamiento, y una escalera mecánica lo sube hacia la rampa final. ¿Qué piezas hay que '
        + 'poner para que se pare en la bandera, a 3,75 m? Dato: <i>g</i> = 9,8 m/s².',
    },
    columnas: 5,
    trazado: 'travesia',
    valle: 3,              // 1,5 m
    cima: 5,               // la cima de la colina, a 2,5 m
    suelo: 0.5,            // el fondo, al pie de la escalera (0,25 m)
    escalera: 2.75,        // la escalera deja a Eme a 1,375 m
    energia: 6.5,          // empieza donde acabó el nivel 14: a 3,25 m (31,85 J)
    salidaX: 1.0,
    meta: { altura: 7.5, bandera: 14.55 },   // 3,75 m: 36,75 J
    // Solución única: colina de arena (μ = 0,6: 8,82 J), bajada de asfalto (μ = 0,4: 5,88 J) y
    // escalera de +19,6 J: 31,85 − 8,82 − 5,88 + 19,6 = 36,75 J.
    huecos: { 7: 'colina', 13: 'bajada', 14: 'escalera' },
    piezas: [
      { id: 'colina-hielo', forma: 'colina', material: 'hielo', mu: 0, nombre: ['Colina', 'de hielo'] },
      { id: 'colina-asfalto', forma: 'colina', material: 'asfalto', mu: 0.4, nombre: ['Colina', 'de asfalto'] },
      { id: 'colina-arena', forma: 'colina', material: 'arena', mu: 0.6, nombre: ['Colina', 'de arena'] },
      { id: 'bajada-hielo', forma: 'bajada', material: 'hielo', mu: 0, nombre: ['Bajada', 'de hielo'] },
      { id: 'bajada-asfalto', forma: 'bajada', material: 'asfalto', mu: 0.4, nombre: ['Bajada', 'de asfalto'] },
      { id: 'escalera-averiada', forma: 'escalera', material: 'escalera', gana: 0, nombre: ['Escalera', 'averiada'] },
      { id: 'escalera-3', forma: 'escalera', material: 'escalera', gana: 3, nombre: ['Escalera', 'mecánica'] },
      { id: 'escalera-4', forma: 'escalera', material: 'escalera', gana: 4, nombre: ['Escalera', 'mecánica'] },
    ],
  },

  // «Permanece en reposo»: en una cuesta, si el rozamiento quita más de lo que da la bajada
  // (μ · m · g · d > m · g · h, o sea, μ > la pendiente), el bloque va frenando… y si no trae
  // bastante velocidad, se queda quieto. La cuesta es muy suave (pendiente 0,125): el asfalto
  // (μ = 0,4) deja a Eme en reposo; la madera (0,25) también lo frena, pero pasa con lo que trae.
  // Primera grieta de EME: su problema es de estática; nunca se ha movido.
  16: {
    numero: 16,
    titulo: 'En reposo',
    frase: 'Una cuesta tan suave que casi no es cuesta…',
    unidades: { m: 1.0, g: 9.8, cuadrito: 0.5 },
    enunciado: {
      problema: '7.16',
      texto: 'Un bloque de masa <i>m</i> = 1,0 kg parte del reposo a 3,75 m de altura, cae hasta 3,5 m y baja por una '
        + 'cuesta muy suave (baja 0,375 m en 3,0 m) hecha de dos piezas con rozamiento. Al final, un muelle lo lanza hacia '
        + 'la bandera, a 4,5 m. ¿Qué piezas hay que poner? Dato: <i>g</i> = 9,8 m/s².',
    },
    columnas: 5,
    filas: 4,              // la meta está alta: el tablero mide 6 m
    trazado: 'ladera',
    ladera: [7, 6.25],     // la cuesta suave: de 3,5 m a 3,125 m en 3,0 m
    energia: 7.5,          // empieza donde acabó el nivel 15: a 3,75 m (36,75 J)
    salidaX: 1.0,
    meta: { altura: 9, bandera: 14.55 },     // 4,5 m: 44,1 J
    // Solución única: cuesta de hielo y de madera (en cualquier orden: 3,675 J) y el muelle de
    // k = 245 N/m y x = 0,3 m (11,025 J): 36,75 − 3,675 + 11,025 = 44,1 J. Con asfalto, en
    // reposo a mitad de cuesta; con el de 140 N/m no llega; con el homologado (24,5 J), se pasa.
    huecos: { 7: 'bajada', 8: 'bajada', 9: 'muelle' },
    charla: [
      { texto: '«Un bloque de masa M permanece en reposo…». ¿Este es tu problema, EME?', expr: 'gulp', anim: 'enunciado',
        ficha: { problema: '7.3', texto: 'Un bloque de masa <i>M</i> <strong>permanece en reposo</strong> sobre un plano '
          + 'inclinado. Calcule la fuerza de rozamiento.' },
        zonas: ['enunciado'], px: 0.6, py: 0.9 },
      { texto: '¿Nunca te has movido? ¿Ni un poquito?', anim: 'eme', zonas: ['esquina'], px: 0.95, py: -0.5 },
      { habla: 'EME', texto: 'Eso no es asunto suyo.', anim: 'eme', zonas: ['esquina'], px: 0.95, py: -0.5 },
      { texto: 'Permanece en reposo… Claro: si la rampa roza mucho, μ\u00a0·\u00a0m\u00a0·\u00a0g\u00a0·\u00a0d gana a m\u00a0·\u00a0g\u00a0·\u00a0h y el bloque no baja.', expr: 'effort' },
      { texto: 'Y esta cuesta es muy suave: baja 0,375 m en 3,0 m. Si roza demasiado, me quedo quieto a mitad… Como él.', expr: 'gulp', zonas: ['huecos'], debajo: 6, px: 0.4, py: 0.95 },
      { texto: 'Luego, un muelle para subir hasta 4,5 m. ¡A calcular!', zonas: ['salida', 'meta', 'calculadora'], px: 0.95, py: 0.3 },
    ],
    piezas: [
      { id: 'bajada-hielo', forma: 'bajada', material: 'hielo', mu: 0, nombre: ['Cuesta', 'de hielo'] },
      { id: 'bajada-madera', forma: 'bajada', material: 'madera', mu: 0.25, nombre: ['Cuesta', 'de madera'] },
      { id: 'bajada-asfalto', forma: 'bajada', material: 'asfalto', mu: 0.4, nombre: ['Cuesta', 'de asfalto'] },
      { id: 'muelle-140', forma: 'muelle', material: 'muelle', muelle: { k: 140, x: 0.35 }, nombre: ['Muelle', 'corriente'] },
      { id: 'muelle-245', forma: 'muelle', material: 'muelle', muelle: { k: 245, x: 0.3 }, nombre: ['Muelle', 'corriente'] },
      { id: 'muelle-eme-4900', forma: 'muelle', material: 'muelle', muelle: { k: 4900, x: 0.1 }, homologado: true, nombre: ['Muelle', 'homologado'] },
    ],
  },

  // «M contra m»: EME (M = 5,0 kg) echa una carrera a Eme (m = 1,0 kg) por la misma pista. Solo
  // hay gravedad y rozamiento (sin muelles ni escaleras, que dan julios fijos y ahí la masa sí
  // contaría): m · g · h y μ · m · g · d llevan la misma m, así que EME hace exactamente el mismo
  // recorrido y se para en el mismo sitio. Segunda grieta: le ha gustado deslizar (aunque no lo
  // admite: va serio, solo se le abren un poco los ojos).
  17: {
    numero: 17,
    titulo: 'M contra m',
    frase: '¿Una carrera contra EME? Él pesa cinco veces más…',
    unidades: { m: 1.0, g: 9.8, cuadrito: 0.5 },
    enunciado: {
      problema: '7.17',
      texto: 'Dos bloques, uno de masa <i>m</i> = 1,0 kg y otro de masa <i>M</i> = 5,0 kg, parten del reposo a 4,5 m '
        + 'de altura por la misma pista: dos tramos de suelo y una colina con rozamiento. ¿Qué superficies hay que poner '
        + 'para que el de 1,0 kg se pare en la bandera, a 3,0 m? ¿Dónde se parará el de 5,0 kg? Dato: <i>g</i> = 9,8 m/s².',
    },
    rival: { masa: 5.0 },  // EME corre con Eme
    columnas: 5,
    filas: 4,              // sale de arriba: el tablero mide 6 m
    trazado: 'colina',
    suelo: 0.5,            // el suelo, a 0,25 m
    cima: 2.5,             // la cima de la colina, a 1,25 m
    energia: 9,            // empieza donde acabó el nivel 16: a 4,5 m (44,1 J)
    salidaX: 1.0,
    meta: { altura: 6, bandera: 14.55 },     // 3,0 m: 29,4 J. Hay que perder 14,7 J.
    // Solución única: suelo de arena (μ = 0,6: 8,82 J), suelo de hielo (0 J) y colina de asfalto
    // (μ = 0,4: 5,88 J). Para EME, todo por 5: sale con 220,5 J y pierde 73,5 J… y llega igual.
    huecos: { 17: 'suelo', 18: 'suelo', 19: 'colina' },
    charla: [
      { habla: 'EME', texto: 'Le reto a una carrera.', expr: 'gulp', rival: { expr: 'serio' }, px: -0.9, py: 0.2 },
      { texto: '¿EME? ¿Una carrera? ¿Tú y yo?', expr: 'gulp', rival: { expr: 'serio' }, px: -0.9, py: 0.2 },
      { habla: 'EME', texto: 'Peso 5,0 kg; usted, 1,0. Llegaré más lejos.', expr: 'gulp', rival: { expr: 'enfado' }, px: -0.9, py: 0.2 },
    ],
    // La primera vez que lo supera: EME no se lo cree… y Eme le pilla disfrutando
    despues: [
      { texto: '¡Hemos llegado justo al mismo sitio!', expr: 'win', rival: { expr: 'gulp' }, px: -0.9, py: 0.1 },
      { habla: 'EME', texto: '¡Imposible! ¡Peso cinco veces más!', expr: 'gulp', rival: { expr: 'enfado' }, px: -0.9, py: 0.1 },
      { texto: 'La masa se va en las cuentas, primo: en m\u00a0·\u00a0g\u00a0·\u00a0h y en μ\u00a0·\u00a0m\u00a0·\u00a0g\u00a0·\u00a0d va la misma m.', rival: { expr: 'gulp' }, px: -0.9, py: 0.1 },
      { texto: 'Oye… Te ha gustado bajar, ¿eh?', expr: 'win', rival: { expr: 'serio' }, px: -0.9, py: 0.1 },
      { habla: 'EME', texto: 'En absoluto.', expr: 'idle', rival: { expr: 'serio' }, px: -0.9, py: 0.1 },
    ],
    piezas: [
      { id: 'suelo-hielo', forma: 'suelo', material: 'hielo', mu: 0, nombre: ['Suelo', 'de hielo'] },
      { id: 'suelo-madera', forma: 'suelo', material: 'madera', mu: 0.25, nombre: ['Suelo', 'de madera'] },
      { id: 'suelo-arena', forma: 'suelo', material: 'arena', mu: 0.6, nombre: ['Suelo', 'de arena'] },
      { id: 'suelo-doble-hielo', forma: 'suelo', doble: 'h', material: 'hielo', mu: 0, nombre: ['Suelo doble', 'de hielo'] },
      { id: 'suelo-doble-asfalto', forma: 'suelo', doble: 'h', material: 'asfalto', mu: 0.4, nombre: ['Suelo doble', 'de asfalto'] },
      { id: 'colina-madera', forma: 'colina', material: 'madera', mu: 0.25, nombre: ['Colina', 'de madera'] },
      { id: 'colina-asfalto', forma: 'colina', material: 'asfalto', mu: 0.4, nombre: ['Colina', 'de asfalto'] },
      { id: 'colina-arena', forma: 'colina', material: 'arena', mu: 0.6, nombre: ['Colina', 'de arena'] },
    ],
  },

  // El choque: EME (M = 5,0 kg) bloquea la salida, quieto en el suelo. Eme (m = 1,0 kg) cae,
  // un muelle lo lanza y choca con él: se quedan pegados (choque inelástico). Van a 1/6 de la
  // velocidad y, de la energía cinética de Eme, solo les queda 1/6: cinco sextos se pierden en el
  // choque. Después, juntos, recorren un suelo con rozamiento y tienen que pararse en la salida.
  // Al revés se calcula bien: lo que quita el suelo → lo que traen tras el choque → seis veces
  // más tenía Eme antes → el muelle. Aquí la masa sí cuenta (en el 17, no).
  18: {
    numero: 18,
    titulo: 'El choque',
    finMundo: true,        // al superarlo, «¡A escapar!» lanza el final del libro
    frase: 'EME en la salida… Habrá que apartarlo.',
    unidades: { m: 1.0, g: 9.8, cuadrito: 0.5 },
    enunciado: {
      problema: '7.18',
      texto: 'Un bloque de masa <i>m</i> = 1,0 kg parte del reposo a 3,0 m de altura, baja hasta 0,25 m y un muelle lo '
        + 'lanza contra otro de masa <i>M</i> = 5,0 kg en reposo. Chocan y quedan unidos. ¿Qué muelle y qué superficie '
        + 'hay que poner para que los dos se paren justo en la salida? Dato: <i>g</i> = 9,8 m/s².',
    },
    choque: { x: 7, M: 5.0 },  // EME espera aquí (en el llano, a 3,5 m)
    columnas: 5,
    trazado: 'choque',
    suelo: 0.5,            // el llano, a 0,25 m
    repisa: 3,             // la salida: el final del llano (la última casilla)
    energia: 6,            // empieza donde acabó el nivel 17: a 3,0 m (29,4 J)
    salidaX: 1.0,
    meta: { altura: 0.5, bandera: 14.55 },   // la salida, a ras de suelo
    // Solución única: muelle de k = 430 N/m y x = 0,7 m (105,35 J) y suelo de madera. Eme llega
    // con 26,95 + 105,35 = 132,3 J; tras el choque les quedan 22,05 J (en 6,0 kg: 3,675 J por kilo),
    // justo lo que quita la madera: 0,25 · 6,0 · 9,8 · 1,5 = 22,05 J. En el choque se pierden 110,25 J.
    huecos: { 12: 'muelle', 14: 'suelo' },
    charla: [
      { habla: 'EME', texto: 'De aquí no pasa. Vuelva a su problema.', expr: 'gulp', rival: { expr: 'enfado' }, px: 0.9, py: 0.6 },
      { texto: '¿Y si te empujo? Si choco contigo… ¡salimos los dos!', expr: 'win', rival: { expr: 'serio' }, px: 0.9, py: 0.6 },
      { habla: 'EME', texto: 'Peso 5,0 kg. No me moverá.', expr: 'gulp', rival: { expr: 'serio' }, px: 0.9, py: 0.6 },
      { texto: 'En un choque así nos quedamos pegados: m · v = (m + M) · v′. Iremos a 1/6 de mi velocidad…', expr: 'effort', rival: { expr: 'serio' }, px: 0.9, py: 0.6 },
      { texto: '…y de mi energía cinética solo nos quedará 1/6. Necesito un muelle muy fuerte.', expr: 'gulp', rival: { expr: 'serio' }, zonas: ['pegatinas'], px: 0.2, py: 0.95 },
      { texto: 'Juntos tenemos que pararnos justo en la salida. ¡A calcular… al revés!', expr: 'effort', rival: { expr: 'serio' }, zonas: ['meta', 'calculadora'], px: 0.95, py: 0.3 },
    ],
    piezas: [
      { id: 'muelle-392', forma: 'muelle', material: 'muelle', muelle: { k: 392, x: 0.5 }, nombre: ['Muelle', 'corriente'] },
      { id: 'muelle-430', forma: 'muelle', material: 'muelle', muelle: { k: 430, x: 0.7 }, nombre: ['Muelle', 'corriente'] },
      { id: 'muelle-600', forma: 'muelle', material: 'muelle', muelle: { k: 600, x: 0.7 }, nombre: ['Muelle', 'corriente'] },
      { id: 'muelle-eme-4900', forma: 'muelle', material: 'muelle', muelle: { k: 4900, x: 0.1 }, homologado: true, nombre: ['Muelle', 'homologado'] },
      { id: 'suelo-madera', forma: 'suelo', material: 'madera', mu: 0.25, nombre: ['Suelo', 'de madera'] },
      { id: 'suelo-asfalto', forma: 'suelo', material: 'asfalto', mu: 0.4, nombre: ['Suelo', 'de asfalto'] },
      { id: 'suelo-arena', forma: 'suelo', material: 'arena', mu: 0.6, nombre: ['Suelo', 'de arena'] },
    ],
  },
};

/**
 * Nivel en juego. Es un enlace vivo: los módulos que lo importan ven siempre el actual.
 * Se cambia con usarNivel(n).
 */
export let NIVEL = NIVELES[1];

export function usarNivel(n) {
  NIVEL = NIVELES[n];
  return NIVEL;
}

// Mundos del juego: capas del libro de las que Eme escapa.
export const MUNDOS = [
  { id: 'cuaderno', numero: 'I', nombre: 'El cuaderno', niveles: 10 },
  { id: 'libro', numero: 'II', nombre: 'El libro de texto', niveles: 8, escena: 'La llegada al libro' },
  { id: 'pizarra', numero: 'III', nombre: 'La pizarra', niveles: 6 },
  { id: 'fuera', numero: '★', nombre: 'Fuera del libro', niveles: 1 },
];
export const NIVELES_JUGABLES = new Set(Object.keys(NIVELES).map(Number));

/** Id del mundo al que pertenece el nivel n (los niveles van numerados seguidos, mundo a mundo). */
export function mundoDe(n) {
  let hasta = 0;
  for (const m of MUNDOS) {
    hasta += m.niveles;
    if (n <= hasta) return m.id;
  }
  return null;
}
