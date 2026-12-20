export interface SeedPhoto {
  file: string;
  caption: string;
  alt: string;
}

export interface SeedTrip {
  slug: string;
  title: string;
  country: string;
  region: string;
  continent: string;
  lat: number;
  lng: number;
  startDate: string;
  endDate: string;
  excerpt: string;
  story: string;
  highlights: string[];
  tips: string;
  budgetEur: number | null;
  travelStyle: string;
  tags: string[];
  status: "published" | "draft";
  featured: number;
  coverFile: string;
  photos: SeedPhoto[];
}

export const SEED_TRIPS: SeedTrip[] = [
  {
    slug: "japon-en-primavera",
    title: "Japón en primavera: templos, sakura y neones",
    country: "Japón",
    region: "Kioto y Tokio",
    continent: "Asia",
    lat: 35.01,
    lng: 135.77,
    startDate: "2025-04-02",
    endDate: "2025-04-14",
    excerpt:
      "Trece días entre Kioto y Tokio persiguiendo la floración del cerezo: amaneceres en Fushimi Inari, cricket de neones en Shibuya y el Fuji asomando entre pétalos.",
    story: `Había soñado con Japón desde que, de niño, cambiaba cromos en el recreo. Treinta años después, por fin aterrizaba en Osaka con la mochila cargada de ilusión y una libreta vacía dispuesta a llenarse.

## Kioto, la ciudad del silencio

Mi primera parada fue Kioto, y nada más cruzar el torii del Fushimi Inari entendí que este viaje iba a ser distinto. Miles de puertas vermellón serpenteando por la montaña, el sol filtrándose entre ellas y ni una sola prisa. Subí hasta la cima sin encontrarme casi a nadie: a las seis de la mañana la ciudad aún bosteza.

Por la tarde me perdí —sin mapa, a propósito— por las calles de Gion. Allí, entre casas de madera oscura y faroles encendidos, vi pasar a dos mujeres con kimono camino de la casa de té. No hice foto. Algunas escenas hay que guardarlas sin pantalla de por medio.

## El Fuji entre pétalos

Reservé la excursión al monte Fuji para el último día confiando en la primavera. Y apareció. La pagoda de Chureito recortada contra la nieve del volcán, los cerezos en plena floración tiñendo el canal de rosa... Me quedé casi una hora sin moverme, solo mirando y anotando en la libreta: *"Hay vistas que no se fotografían, se agradecen"*.

## Tokio nunca duerme

El contraste llegó al bajar del shinkansen en Tokio. Shibuya a las nueve de la noche es un hormiguero de luces: el cruce más famoso del mundo, pantallas gigantes, la lluvia fina brillando sobre el asfalto. Me compré un paraguas transparente en un konbini y caminé sin rumbo por los callejones de Shinjuku, entre restaurantes de seis mesas y faroles de papel.

> Japón me enseñó que viajar despacio no es llegar más tarde: es llegar de verdad.`,
    highlights: [
      "Amanecer entre los miles de torii de Fushimi Inari, sin multitudes",
      "La pagoda Chureito con el Fuji nevado y los cerezos en flor",
      "Paseo sin mapa por Gion, el barrio de las geishas",
      "Noche de neones en Shibuya y Shinjuku bajo la lluvia",
      "Canal de Meguro bañado en pétalos de sakura al atardecer",
    ],
    tips: "La Japan Rail Pass sigue mereciendo la pena si te mueves entre ciudades. Reserva los alojamientos con dos meses de antelación en temporada de sakura (finales de marzo y principios de abril) y madruga: los templos más famosos, vacíos a las 6:00, son otra experiencia a las 11:00.",
    budgetEur: 2450,
    travelStyle: "Mochilero clásico",
    tags: ["Sakura", "Ciudades", "Templos", "Fotografía"],
    status: "published",
    featured: 1,
    coverFile: "cover.jpg",
    photos: [
      { file: "kioto-pagoda.jpg", caption: "La pagoda de Yasaka al caer la tarde, sobre los tejados de Kioto", alt: "Pagoda japonesa al atardecer sobre una ciudad" },
      { file: "calle-kimono.jpg", caption: "Dos mujeres con kimono pasean por una calle empedrada de Gion", alt: "Calle tradicional de Kioto con dos mujeres con kimono" },
      { file: "torii-agua.jpg", caption: "El gran torii de Miyajima se refleja en la marea baja", alt: "Puerta torii dentro del agua al atardecer" },
      { file: "fushimi-inari.jpg", caption: "El túnel infinito de torii vermellón de Fushimi Inari", alt: "Pasillo de puertas torii rojas en Japón" },
      { file: "cover.jpg", caption: "El monte Fuji asoma tras la pagoda de Chureito, entre cerezos", alt: "Monte Fuji nevado visto desde una pagoda con cerezos en flor" },
      { file: "shibuya.jpg", caption: "Shibuya de noche: el hormiguero de neones de Tokio", alt: "Cruce urbano de Tokio con carteles luminosos de noche" },
      { file: "callejon-faroles.jpg", caption: "Callejón de faroles y restaurantes diminutos en Shinjuku", alt: "Callejón japonés con faroles de papel encendidos" },
      { file: "canal-sakura.jpg", caption: "El canal del río Meguro convertido en un túnel rosa de sakura", alt: "Canal flanqueado por cerezos en flor reflejados en el agua" },
    ],
  },
  {
    slug: "noruega-bajo-las-auroras",
    title: "Noruega bajo las auroras: fiordos y silencio blanco",
    country: "Noruega",
    region: "Lofoten y Tromsø",
    continent: "Europa",
    lat: 68.15,
    lng: 13.61,
    startDate: "2026-01-18",
    endDate: "2026-01-26",
    excerpt:
      "Nueve días entre fiordos helados y cabañas de pescadores, persiguiendo la aurora boreal. El cielo verde bailando sobre el mar fue la mejor recompensa al frío.",
    story: `Noruega en enero es una apuesta: dieciocho horas de noche, carreteras de hielo y la posibilidad de que el cielo decida regalarte —o no— su espectáculo. Aposté todo a una carta: dormir junto al mar, lejos de cualquier pueblo.

## Cuatro horas de luz

En las Lofoten el sol apenas se levanta sobre el horizonte; el día entero es un crepúsculo azul y rosa. Las cabañas rojas de los pescadores —los *rorbu*— se aferran a las rocas mientras el mar Ártico rompe contra los muelles. Paseé por Reine con los dedos entumecidos dentro de los guantes, sin querer volver al coche.

## La noche que el cielo bailó

La tercera noche, en Tromsø, el termómetro marcaba -14 °C. Mi guía, una finlandesa llamada Aino, me hizo tumbarme sobre la nieve con una manta y una taza de cacao. "No mires el móvil", me dijo. "Primero mira con los ojos".

Y entonces empezó: una cortina verde que se ondulaba, se rompía en jirones rosados y volvía a tejerse sobre nuestras cabezas. Estuve dos horas tumbado en la nieve sin sentir el frío. Cuando por fin se apagó, Aino sonrió: "Eso no lo ve todo el mundo. Hoy era vuestro día".

> Hay lugares que se visitan; Noruega, en invierno, se escucha. El crujir de la nieve, el viento entre los fiordos, el propio silencio.`,
    highlights: [
      "Aurora boreal sobre un lago helado en Tromsø (-14 °C y feliz)",
      "Las cabañas rojas de pescadores de las islas Lofoten",
      "Paseo entre fiordos en la única luz crepuscular del día",
      "Mar de nubes a vista de dron sobre los Alpes noruegos",
      "Cascada helada entre prados verdes junto al fiordo",
    ],
    tips: "La aurora se ve entre septiembre y abril, pero necesitas cielo despejado y lejos de la contaminación lumínica. Lleva merino de pies a cabeza, reserva las cabañas (rorbu) con meses y consulta la previsión de actividad Kp cada noche: si marca 4 o más, abrígate y sal.",
    budgetEur: 1980,
    travelStyle: "Roadtrip invernal",
    tags: ["Auroras", "Fiordos", "Naturaleza", "Invierno"],
    status: "published",
    featured: 1,
    coverFile: "cover.jpg",
    photos: [
      { file: "cover.jpg", caption: "Un fiordo noruego desde el aire: el agua dibuja caminos de luz", alt: "Fiordo verde entre montañas visto desde arriba" },
      { file: "bandera.jpg", caption: "La bandera noruega al atardecer, en lo alto de la montaña", alt: "Bandera de Noruega ondeando al atardecer con montañas al fondo" },
      { file: "lofoten.jpg", caption: "Cabañas rojas de pescadores aferradas a las rocas de Lofoten", alt: "Pueblo costero con cabañas rojas junto al mar y montañas nevadas" },
      { file: "aurora-hielo.jpg", caption: "La aurora se refleja sobre el hielo junto a la orilla del mar", alt: "Aurora boreal verde sobre bloques de hielo y el mar" },
      { file: "aurora-bosque.jpg", caption: "Cortinas verdes sobre el bosque: la noche de Tromsø", alt: "Aurora boreal sobre árboles en una noche estrellada" },
      { file: "mar-nubes.jpg", caption: "Un mar de nubes entre cumbres alpinas al amanecer", alt: "Montañas nevadas sobre un mar de nubes rosadas" },
      { file: "cascada.jpg", caption: "Una cascada cae entre prados verdes junto al fiordo", alt: "Cascada junto a un río verde entre colinas" },
      { file: "noche-estrellada.jpg", caption: "La Vía Láctea sobre las cumbres nevadas, sin rastro de pueblo", alt: "Cielo estrellado sobre montañas nevadas" },
    ],
  },
  {
    slug: "mexico-color-y-sabor",
    title: "México, DF: color, historia y la mejor comida callejera",
    country: "México",
    region: "Ciudad de México y Yucatán",
    continent: "América",
    lat: 19.43,
    lng: -99.13,
    startDate: "2024-11-02",
    endDate: "2024-11-14",
    excerpt:
      "Del Zócalo a Chichén Itzá pasando por mercados imposibles y taquerías de madrugada. México me recibió con papel picado, mariachis y los mejores tacos de mi vida.",
    story: `Llegué a Ciudad de México el Día de Muertos: la ciudad entera olía a cempasúchil y sonaba a mariachis. En el Zócalo, la catedral vigilaba la plaza mientras las familias montaban ofrendas con fotografías, pan de muerto y veladoras.

## Una ciudad que se come

Lo primero que aprendí en México es que se come en la calle, de pie, con servilleta en una mano y limón en la otra. En un mercado de Coyoacán me zampé tres tacos al pastor de un puesto sin nombre —los mejores de mi vida, y lo digo sin haber terminado el viaje— por menos de lo que cuesta un café en Madrid.

El Palacio de Bellas Artes me dejó sin palabras visto desde arriba: su cúpula de azulejos naranjas sobre la Alameda. Y el papel picado flotando sobre la calle, recortado a mano, teñía el cielo de colores imposibles.

## La pirámide y la serpiente

En Yucatán madrugué para llegar a Chichén Itzá antes de que abrieran las taquillas. La pirámide de Kukulkán se alza sobre la explanada con una solemnidad que impone respeto: 365 escalones, uno por cada día del año. Al pie de la escalinata, la cabeza de piedra de la serpiente emplumada espera su equinoccio.

Me senté un rato a la sombra de una ceiba, comiendo esquites, y entendí por qué los mayas eligieron este lugar. No es una ruina: es un calendario de piedra que sigue funcionando mil años después.

> México no se visita: se saborea. Y se vuelve con la libreta llena de nombres de platos que hay que aprender a pronunciar.`,
    highlights: [
      "Día de Muertos en el Zócalo, entre ofrendas y papel picado",
      "La cúpula de azulejos del Palacio de Bellas Artes desde las alturas",
      "Chichén Itzá al amanecer, casi sin gente",
      "Ruta de tacos callejeros: al pastor, cochinita y de canasta",
      "Mercados imposibles de Coyoacán y el centro histórico",
    ],
    tips: "En CDMX muévete en metro (barato y rápido) y reserva el tour a Chichén Itzá con salida muy temprano: a las 8:00 la explanada está vacía y a las 11:00 es una feria. Para comer, busca siempre el puesto con más cola de vecinos, nunca el más bonito.",
    budgetEur: 1320,
    travelStyle: "Viaje gastronómico",
    tags: ["Gastronomía", "Historia", "Ciudades", "Cultura"],
    status: "published",
    featured: 0,
    coverFile: "cover.jpg",
    photos: [
      { file: "cover.jpg", caption: "La Catedral Metropolitana preside el Zócalo de Ciudad de México", alt: "Catedral de Ciudad de México vista desde la plaza del Zócalo" },
      { file: "bellas-artes.jpg", caption: "La cúpula de azulejos del Palacio de Bellas Artes desde el aire", alt: "Vista aérea del Palacio de Bellas Artes de Ciudad de México" },
      { file: "papel-picado.jpg", caption: "Papel picado de colores sobre una calle del centro histórico", alt: "Banderines de papel picado colgando sobre una calle" },
      { file: "chichen-itza.jpg", caption: "La pirámide de Kukulkán en Chichén Itzá, Yucatán", alt: "Pirámide maya de Chichén Itzá entre la vegetación" },
      { file: "chichen-serpiente.jpg", caption: "La cabeza de la serpiente emplumada al pie de la pirámide", alt: "Escultura de serpiente de piedra con la pirámide al fondo" },
      { file: "tacos.jpg", caption: "Tacos callejeros con su punto de limón, recién hechos", alt: "Primer plano de tacos mexicanos con verduras frescas" },
      { file: "plato-tacos.jpg", caption: "Tres tacos y un agua fresca: mi comida favorita del viaje", alt: "Plato de tacos mexicanos sobre una mesa" },
    ],
  },
  {
    slug: "marruecos-medina-y-atlas",
    title: "Marruecos: medinas, zocos y el Atlas al fondo",
    country: "Marruecos",
    region: "Marrakech y Chefchaouen",
    continent: "África",
    lat: 31.63,
    lng: -7.99,
    startDate: "2025-03-08",
    endDate: "2025-03-16",
    excerpt:
      "Marrakech con la Koutoubia vigilando la medina, zocos de faroles y especias, un riad con palmeras en el patio y escapada a la ciudad azul de Chefchaouen.",
    story: `Marrakech te recibe de golpe: el olor a comino y a cuero, el griterío de la plaza Jemaa el-Fna al caer el sol, los taxis amarillos peleando por cada palmo de calzada. Y sobre todo, vigilando la ciudad, la Koutoubia con el Atlas nevado a su espalda.

## Perderse (bien) en la medina

Me alojé en un riad escondido en la medina: una puerta sin cartel que daba a un patio de palmeras y azulejos, con una taza de té de menta siempre esperando. Desde la terraza, cada mañana, veía cómo la ciudad se desperezaba entre el canto de los pájaros.

Perderse en el zoco es la actividad principal. Hay calles enteras de faroles de latón calado que al encenderse dibujan encaje de luz, tiendas de alfombras donde te invitan a té «solo para mirar» —mentira piadosa— y puestos de especias de colores imposibles. Aprendí a regatear con una sonrisa: el precio es el principio de una conversación.

## Hacia la ciudad azul

De Marrakech puse rumbo al norte, confiado tras varios tés de menta, hasta Chefchaouen: un pueblo entero pintado de azul en las faldas del Rif. Allí las calles suben y bajan entre muros añil, macetas de colores y gatos que mandan en cada esquina. Dormí dos noches sin prisa, conociendo a Hassan, el panadero, que me enseñó a decir «baraka» —bendición— en el momento justo.

> En Marruecos cada puerta esconde un patio, cada patio una fuente, y cada fuente un rato de sombra y té. Viajar aquí es aprender a no tener prisa.`,
    highlights: [
      "La Koutoubia de Marrakech con el Alto Atlas nevado al fondo",
      "Zocos de faroles: calles enteras de latón calado al anochecer",
      "Un riad con patio de palmeras escondido en la medina",
      "La ciudad azul de Chefchaouen, calle a calle",
      "Kasbah de adobe entre palmerales al pie de las montañas",
    ],
    tips: "Regatea siempre con humor y sin prisas; acepta el té, pero no te sientas obligado a comprar. Vístete con respeto en las zonas rurales, lleva efectivo en dirhams para los zocos y bebe solo agua embotellada. Para moverte entre ciudades, los trenes y autobuses son cómodos y baratos.",
    budgetEur: 940,
    travelStyle: "Escapada cultural",
    tags: ["Medinas", "Zocos", "Fotografía", "Riads"],
    status: "published",
    featured: 0,
    coverFile: "cover.jpg",
    photos: [
      { file: "cover.jpg", caption: "La mezquita Koutoubia de Marrakech con el Atlas nevado detrás", alt: "Minarete de la Koutoubia con montañas nevadas al fondo" },
      { file: "kasbah.jpg", caption: "Una kasbah de adobe junto al palmeral, al pie de las montañas", alt: "Construcciones de adobe entre palmeras y montañas" },
      { file: "fuente-mosaico.jpg", caption: "Mosaicos de zellige en una fuente de la medina", alt: "Fuente decorada con azulejos marroquíes de colores" },
      { file: "zoco-noche.jpg", caption: "El zoco de faroles al anochecer: encaje de latón y luz", alt: "Puesto de faroles marroquíes iluminados en el zoco" },
      { file: "tienda-alfombras.jpg", caption: "Alfombras bereberes colgando en una tienda de la medina", alt: "Interior de una tienda de alfombras marroquíes" },
      { file: "riad.jpg", caption: "El patio interior del riad: palmeras, azulejos y silencio", alt: "Patio de un riad marroquí con palmeras y una pila de agua" },
      { file: "chefchaouen.jpg", caption: "Chefchaouen, la perla azul del Rif, desde lo alto del pueblo", alt: "Casas azules de Chefchaouen sobre una colina" },
    ],
  },
  {
    slug: "patagonia-fin-del-mundo",
    title: "Patagonia: donde el viento pone las reglas",
    country: "Argentina",
    region: "Torres del Paine y El Calafate",
    continent: "América",
    lat: -51.25,
    lng: -72.95,
    startDate: "2025-12-01",
    endDate: "2025-12-12",
    excerpt:
      "Doce días en el fin del mundo: glaciares que se desprenden con estruendo, lagos turquesa y la sensación de caminar por el planeta tal y como era antes de nosotros.",
    story: `La Patagonia no se deja visitar: se deja querer con paciencia. El viento decide si hoy se camina o se espera, y a cambio te regala los lagos más turquesa del planeta.

## El lago de las tres torres

El primer día amanecí junto al lago Pehoé con las Torres del Paine reflejadas en el agua como una postal imposible. El mirador está a una hora de caminata cuesta arriba; yo tardé dos porque cada diez minutos me detenía a mirar atrás. Un guanaco me acompañó un tramo del sendero, sin prisa, como quien conoce el camino mejor que tú.

## Hielo que truena

En El Calafate cogí el barco hasta el glaciar Perito Moreno. Ver desprenderse una pared de hielo de sesenta metros de altura, con un estruendo que te sacude el pecho, es de esas cosas que no caben en una foto. El hielo cae, el lago hierve un instante y el silencio vuelve, más grande que antes.

> La Patagonia me enseñó que la naturaleza no está en venta: se alquila por horas, a cambio de respeto, y el depósito siempre se lo queda el viento.`,
    highlights: [
      "Amanecer turquesa frente a las Torres del Paine",
      "El estruendo de un desprendimiento en el glaciar Perito Moreno",
      "Senderos de estepa con guanacos y cóndores",
      "La cordillera nevada cambiando de color cada diez minutos",
      "Valles verdes y mochila al hombro, sin cobertura ni prisa",
    ],
    tips: "El viento patagónico es serio: lleva cortaviento de verdad y calzado ya domado. La mejor época es noviembre-marzo; reserva refugios y barco al glaciar con antelación. En Torres del Paine, el circuito O demanda 4-5 días: no intentes hacerlo en dos.",
    budgetEur: 1760,
    travelStyle: "Trekking y naturaleza",
    tags: ["Trekking", "Glaciares", "Lagos", "Aventura"],
    status: "published",
    featured: 0,
    coverFile: "cover.jpg",
    photos: [
      { file: "cumbre.jpg", caption: "Un senderista contempla la cordillera desde una cumbre con mojón de piedras", alt: "Persona con mochila en una cima mirando montañas" },
      { file: "cover.jpg", caption: "El lago Pehoé y las Torres del Paine bajo las nubes", alt: "Lago turquesa con montañas nevadas y nubes en la Patagonia" },
      { file: "estepa-picos.jpg", caption: "Picos nevados sobre la estepa dorada patagónica", alt: "Montañas nevadas vistas desde una llanura dorada" },
      { file: "niebla.jpg", caption: "La niebla recorre las cumbres al amanecer, en silencio", alt: "Montañas verdes con niebla y una figura pequeña en una roca" },
      { file: "cordillera.jpg", caption: "La cordillera principal, nevada y lejana, sobre el valle", alt: "Cordillera nevada bajo un cielo con nubes" },
      { file: "valle-mochila.jpg", caption: "Mochila al hombro y un valle entero por delante", alt: "Persona con mochila amarilla caminando por un valle verde" },
    ],
  },
  {
    slug: "vietnam-norte-a-sur",
    title: "Vietnam de norte a sur: del tren de Hanói a la bahía de Ha Long",
    country: "Vietnam",
    region: "Hanói, Da Nang y Ho Chi Minh",
    continent: "Asia",
    lat: 20.91,
    lng: 107.08,
    startDate: "2026-10-05",
    endDate: "2026-10-19",
    excerpt:
      "Camino del sur en moto y tren entre mercados flotantes, puentes sostenidos por manos gigantes y la bahía de Ha Long al amanecer. Historia en curso…",
    story: `Este viaje está en borrador: lo estoy escribiendo en la libreta mientras subo y bajo por Vietnam. De momento, tres escenas que ya no se me borran.

## La calle del tren

En Hanói hay una callejuela tan estrecha que el tren pasa rozando las casas. Las vecinas recogen las sillas, los tenderetes se apartan y el convoy cruje entre balcones con macetas. Dos minutos después, la calle vuelve a ser una cafetería. El café con hielo, por cierto, es religión.

## Un puente entre manos

En Da Nang, el Puente Dorado lo sostienen dos manos de piedra gigantescas emergiendo de la niebla. Es turbia la foto, sí, pero estar allí entre nubes, con el mar lejano abajo, tiene algo de sueño.

## La bahía al amanecer

Y la bahía de Ha Long a las seis de la mañana, con la bruma levantándose entre los karsts y un sampán deslizándose en silencio. Todavía tengo dos semanas de viaje por delante; esta historia crecerá.`,
    highlights: [
      "La calle del tren de Hanói, a un palmo del convoy",
      "El Puente Dorado de Da Nang entre la niebla",
      "Amanecer en sampán por la bahía de Ha Long",
      "El skyline de Saigón reflejado en el río al atardecer",
    ],
    tips: "Borrador en curso: esta guía se completará al terminar el viaje (presupuesto final, visados y rutas en moto incluidas).",
    budgetEur: null,
    travelStyle: "Mochilero",
    tags: ["Bahías", "Ciudades", "En curso"],
    status: "draft",
    featured: 0,
    coverFile: "cover.jpg",
    photos: [
      { file: "cover.jpg", caption: "La bahía de Ha Long al amanecer, entre karsts y bruma", alt: "Bahía con islas kársticas y barcos al amanecer en Vietnam" },
      { file: "puente-manos.jpg", caption: "El Puente Dorado de Da Nang sostenido por manos de piedra", alt: "Puente peatonal sostenido por una mano gigante de piedra" },
      { file: "calle-tren.jpg", caption: "La estrecha calle del tren en Hanói, convertida en cafetería", alt: "Vías de tren entre casas y banderas en una calle estrecha" },
      { file: "saigon.jpg", caption: "El skyline de Ho Chi Minh al caer la tarde", alt: "Ciudad moderna al atardecer junto a un río" },
      { file: "hanoi-atardecer.jpg", caption: "Hanói al anochecer, con la ciudad encendiendo sus luces", alt: "Skyline urbano de Hanói al atardecer" },
    ],
  },
];
