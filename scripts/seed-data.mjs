#!/usr/bin/env node
// Seed script: creates all destinations, routes, and logistics items
// Run: node scripts/seed-data.mjs
import { execFileSync } from 'child_process';

const APPSYNC_URL = 'https://gw6nml3nzfgqfo3ffyb3jqj3rm.appsync-api.us-east-2.amazonaws.com/graphql';
const CLIENT_ID = 'jj0bf418nnafdqkuqkqvg4bjo';
const USERNAME = process.env.SEED_USERNAME;
const PASSWORD = process.env.SEED_PASSWORD;
const REGION = 'us-east-2';
if (!USERNAME || !PASSWORD) throw new Error('Set SEED_USERNAME and SEED_PASSWORD env vars');

async function getToken() {
  // ponytail: admin-initiate-auth needs the user pool id but works without enabling USER_PASSWORD_AUTH on the client
  const result = execFileSync('aws', [
    'cognito-idp', 'initiate-auth',
    '--client-id', CLIENT_ID,
    '--auth-flow', 'USER_PASSWORD_AUTH',
    '--auth-parameters', JSON.stringify({ USERNAME, PASSWORD }),
    '--region', REGION,
    '--profile', 'rutabrasil',
  ], { encoding: 'utf8' });
  return JSON.parse(result).AuthenticationResult.IdToken;
}

async function gql(token, query, variables = {}) {
  const res = await fetch(APPSYNC_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: token },
    body: JSON.stringify({ query, variables }),
  });
  const data = await res.json();
  if (data.errors) throw new Error(JSON.stringify(data.errors, null, 2));
  return data.data;
}

// ─── GraphQL mutations ────────────────────────────────────────────────────────

const CREATE_DESTINATION = /* GraphQL */ `
  mutation CreateDestination($input: CreateDestinationInput!) {
    createDestination(input: $input) {
      id slug nombre
    }
  }
`;

const CREATE_RUTA = /* GraphQL */ `
  mutation CreateRuta($input: CreateRutaInput!) {
    createRuta(input: $input) {
      id titulo
    }
  }
`;

const CREATE_LOGISTICA = /* GraphQL */ `
  mutation CreateLogisticaItem($input: CreateLogisticaItemInput!) {
    createLogisticaItem(input: $input) {
      id titulo categoria
    }
  }
`;

// ─── Destinations ─────────────────────────────────────────────────────────────

const destinations = [
  // ── CENTRO_OESTE ────────────────────────────────────────────────────────────
  {
    slug: 'chapada-dos-veadeiros',
    nombre: 'Chapada dos Veadeiros',
    estado: 'Goiás',
    estadoSigla: 'GO',
    macroregion: 'CENTRO_OESTE',
    lat: -14.1419,
    lon: -47.6808,
    aeropuerto: 'BSB',
    diasIdeales: '3-4',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['NATURALEZA', 'AVENTURA', 'RELAX']),
    mejorEpoca: 'Mayo-Septiembre',
    resumen: 'El Cerrado en su máxima expresión: cascadas de agua cristalina con tons azul-esmeralda, trilhas entre velas de cristal de quartzo y el cielo más estrellado de Brasil Central. Alto Paraíso de Goiás es la puerta; el Parque Nacional es la razón de ir. Aunque parezca accesible (230 km de Brasília), el parque exige guía habilitado en sus circuitos principales, el calor del Cerrado pega fuerte de septiembre a noviembre, y las trilhas más icónicas se agotan en feriados.',
    comoLlegar: 'Vuelo a Brasília (BSB), luego 3-4h en bus o coche alquilado hasta Alto Paraíso de Goiás. No hay vuelos comerciales directos a la región. Ruta recomendada: BSB→BR-020→GO-118→Alto Paraíso (~230 km). Alquiler de coche es la opción más flexible para llegar a las diferentes cachoeiras.',
    loQueNadieTeCuenta: 'Las trilhas más famosas (Cariocas, Vale da Lua) requieren guía oficial contratado en Alto Paraíso — llegá con reserva, especialmente en feriados brasileños. El parque cierra por riesgo de incendio en la estación seca extrema (agosto-septiembre). Los hospedajes en Alto Paraíso mezclan "new age" con confort real: lee reseñas recientes. Las cachoeiras privadas (Crystal, dos Anjos) son fuera del parque y cuestan caro separado.',
  },
  {
    slug: 'bonito',
    nombre: 'Bonito',
    estado: 'Mato Grosso do Sul',
    estadoSigla: 'MS',
    macroregion: 'CENTRO_OESTE',
    lat: -21.1261,
    lon: -56.4836,
    aeropuerto: 'CGR',
    diasIdeales: '4-5',
    nivelPrecios: 'CARO',
    estilosJson: JSON.stringify(['NATURALEZA', 'AVENTURA']),
    mejorEpoca: 'Julio-Octubre',
    resumen: 'Bonito es el destino de ecoturismo más regulado y más caro de Brasil — y lo vale. El agua de sus ríos es filtrada por el calcário del suelo Serra da Bodoquena hasta volverse transparente como cristal: la visibilidad en el Río da Prata supera los 50 metros y nadás literalmente entre peces de colores en agua dulce. Todas las excursiones van con cupo limitado y se contratan en agencias locales, lo que preserva la calidad.',
    comoLlegar: 'Vuelo a Campo Grande (CGR), luego 5h en transfer compartido (~R$150) o van privada (~R$600) a Bonito. No hay vuelo comercial a Bonito. Desde Campo Grande la ruta es por la BR-060 y MS-178. Algunas agencias ofrecen traslado aeropuerto-pousada incluido en paquetes.',
    loQueNadieTeCuenta: 'Reservá las excursiones con semanas de anticipación en temporada alta (julio, feriados). El Abismo de Anhumas tiene cupo de apenas 10 personas por día — sin reserva no hay chance. Bonito es caro incluso para patrón brasileño: cuenta con R$600-900 por día sumando excursión + alojamiento + comida. Los precios están fijados por el sistema de agencias: no hay descuento por regatear.',
  },
  {
    slug: 'pantanal-sur',
    nombre: 'Pantanal Sur',
    estado: 'Mato Grosso do Sul',
    estadoSigla: 'MS',
    macroregion: 'CENTRO_OESTE',
    lat: -19.5553,
    lon: -57.0022,
    aeropuerto: 'CGR',
    diasIdeales: '3-4',
    nivelPrecios: 'CARO',
    estilosJson: JSON.stringify(['NATURALEZA', 'AVENTURA', 'RELAX']),
    mejorEpoca: 'Junio-Octubre',
    resumen: 'El Pantanal Sur es el mejor lugar de Brasil para ver fauna silvestre: jaguares, capibaras, caimanes, tuiuyús y más de 650 especies de aves. El humedal más grande del mundo en temporada seca concentra animales en los márgenes de los ríos con una densidad que supera a muchos safaris africanos. Base en pousadas pantaneiras entre Miranda y Corumbá.',
    comoLlegar: 'Vuelo a Campo Grande (CGR). Desde allí, transfer de 2-3h a las pousadas pantaneiras de la región de Miranda o Porto Murtinho. También hay buses a Corumbá (5-6h). Muchas pousadas ofrecen traslado desde Campo Grande incluido en el paquete.',
    loQueNadieTeCuenta: 'Las pousadas pantaneiras son la clave: sin ellas ves el Pantanal desde la ruta, con ellas lo vivís. Las más conocidas (Caiman, SouthWild) se reservan con meses de anticipación para temporada seca. La relación precio/fauna es mejor que el Pantanal Norte para quien no tiene semanas libres.',
  },
  {
    slug: 'pantanal-norte',
    nombre: 'Pantanal Norte',
    estado: 'Mato Grosso',
    estadoSigla: 'MT',
    macroregion: 'CENTRO_OESTE',
    lat: -16.7536,
    lon: -56.5214,
    aeropuerto: 'CGB',
    diasIdeales: '3-4',
    nivelPrecios: 'CARO',
    estilosJson: JSON.stringify(['NATURALEZA', 'AVENTURA']),
    mejorEpoca: 'Julio-Octubre',
    resumen: 'La Transpantaneira: 145 km de ruta de tierra con 122 puentes de madera sobre el Pantanal. Porto Jofre, al extremo sur, es el mejor lugar del mundo para avistar jaguares. El Pantanal Norte desde Cuiabá tiene menos infraestructura que el Sur pero más probabilidades de ver el felino más grande de América.',
    comoLlegar: 'Vuelo a Cuiabá (CGB). Desde allí, tour o coche propio por la MT-060 hasta Poconé (100 km) y luego la Transpantaneira hasta Porto Jofre (145 km más). Las últimas horas de camino son por tierra irregular — necesitás coche con buena guardia o unirse a un tour.',
    loQueNadieTeCuenta: 'Porto Jofre en temporada de jaguares (jul-oct) se llena de turistas con teleobjetivos enormes: las salidas en barco al amanecer son espectaculares pero competidas. Reservá pousada en Porto Jofre con meses de antelación. La ruta entera de la Transpantaneira es una experiencia en sí: cocodrilos durmiendo al sol en cada puente.',
  },

  // ── NORDESTE ─────────────────────────────────────────────────────────────────
  {
    slug: 'maceio',
    nombre: 'Maceió',
    estado: 'Alagoas',
    estadoSigla: 'AL',
    macroregion: 'NORDESTE',
    lat: -9.6658,
    lon: -35.7353,
    aeropuerto: 'MCZ',
    diasIdeales: '3-4',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['PLAYA', 'CIUDAD', 'RELAX']),
    mejorEpoca: 'Septiembre-Marzo',
    resumen: 'Maceió es la capital de Alagoas y una de las capitales con playas urbanas más bonitas de Brasil: Pajuçara, Ponta Verde y Jatiúca tienen agua verde-esmeralda, paseo marítimo cuidado y una oferta hotelera enorme con precios muy competitivos. Es la base lógica para explorar el litoral sur (Praia do Francês, Barra de São Miguel, Praia do Gunga) y hacer la excursión al Caminho de Moisés, el banco de arena que "abre el mar" en Barra de Santo Antônio.',
    comoLlegar: 'Aeropuerto Zumbi dos Palmares (MCZ), a ~25 km del eje hotelero. Uber/99 MCZ→Ponta Verde: R$50-80. Las piscinas naturales de Pajuçara salen en jangada desde la playa (R$60-80, solo con marea baja). Para el litoral sur: excursión organizada o coche de alquiler.',
    loQueNadieTeCuenta: 'Las piscinas de Pajuçara y el Caminho de Moisés dependen 100% de marea baja. Los días buenos coinciden con luna llena/nueva. La franja turística es razonablemente segura de día; fuera de ella, moverse en app. La ciudad arrastra la tragedia minera de Braskem: no afecta a la zona turística, pero explica áreas fantasma.',
  },
  {
    slug: 'maragogi',
    nombre: 'Maragogi',
    estado: 'Alagoas',
    estadoSigla: 'AL',
    macroregion: 'NORDESTE',
    lat: -9.0122,
    lon: -35.2225,
    aeropuerto: 'MCZ',
    diasIdeales: '2-3',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['PLAYA', 'RELAX', 'NATURALEZA']),
    mejorEpoca: 'Septiembre-Marzo',
    resumen: 'Maragogi es el destino más famoso de la "Costa dos Corais", a 125 km al norte de Maceió. Su producto estrella son las Galés: piscinas naturales sobre arrecife a unos 6 km de la costa, con agua turquesa y visibilidad de hasta 10 metros. SOLO funciona con marea baja. Es un pueblo playero sencillo que funciona muy bien como base de 2-3 noches o como parada entre Maceió y Recife.',
    comoLlegar: 'Aeropuerto más cercano: Maceió (MCZ), a ~110-125 km (2h-2h30). Transfer compartido desde MCZ: R$210-295 por persona. También desde Recife (REC): ~130 km (2h30-3h). Bus de línea existe pero lento. Coche de alquiler recomendado si se combina con São Miguel dos Milagres.',
    loQueNadieTeCuenta: 'La marea manda sobre todo tu viaje. Las Galés con marea alta no existen. Planifica el viaje entero alrededor de la tábua de marés. En temporada alta hay 20+ embarcaciones sobre el arrecife simultáneamente. Los cajeros son pocos y poco confiables: llevá efectivo desde Maceió/Recife.',
  },
  {
    slug: 'sao-miguel-dos-milagres',
    nombre: 'São Miguel dos Milagres',
    estado: 'Alagoas',
    estadoSigla: 'AL',
    macroregion: 'NORDESTE',
    lat: -9.274,
    lon: -35.377,
    aeropuerto: 'MCZ',
    diasIdeales: '3-4',
    nivelPrecios: 'CARO',
    estilosJson: JSON.stringify(['PLAYA', 'RELAX', 'NATURALEZA']),
    mejorEpoca: 'Septiembre-Marzo',
    resumen: 'São Miguel dos Milagres es el corazón de la Rota Ecológica dos Milagres, un tramo de ~25 km de litoral sin edificios entre Barra de Santo Antônio y Porto de Pedras. Playas de postal (Patacho, Toque, Lages), piscinas naturales a las que se llega en jangada de pescador, cocoteros infinitos y pousadas boutique de las mejores de Brasil. El destino romántico/deluxe de Alagoas: parejas, lunas de miel, viajeros que pagan por silencio.',
    comoLlegar: 'Aeropuerto Maceió (MCZ), a ~100 km (1h45-2h). Transfer privado R$450-650 hasta 4 pax. Coche de alquiler es la mejor opción: las playas están desperdigadas y no hay transporte público útil entre ellas. Bus de línea existe (R$30-40, 2h30+) pero luego dependés de mototaxi.',
    loQueNadieTeCuenta: 'Las mareas gobiernan todo. Patacho con marea baja es un paraíso; con marea alta la playa casi desaparece. Noche media en pousada decente: R$400-900. No hay cajeros automáticos confiables: Pix funciona en todas partes. Los borrachudos (jejenes) al atardecer: repelente desde las 16h sin negociación.',
  },
  {
    slug: 'chapada-diamantina',
    nombre: 'Chapada Diamantina',
    estado: 'Bahia',
    estadoSigla: 'BA',
    macroregion: 'NORDESTE',
    lat: -12.4612,
    lon: -41.4421,
    aeropuerto: 'FEC',
    diasIdeales: '4-5',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['AVENTURA', 'NATURALEZA']),
    mejorEpoca: 'Junio-Noviembre',
    resumen: 'La Chapada Diamantina es el destino de trekking más impresionante del Nordeste: mesetas de arenisca, cachoeiras que caen en paredes verticales de 450 metros (Cachoeira da Fumaça), cuevas con subterráneos color esmeralda (Poço Azul, Poço Encantado) y el Vale do Pati, una de las mejores trilhas de largo recorrido de Brasil. Base en Lençóis, el pueblo de historial diamantífero que hoy vive del ecoturismo.',
    comoLlegar: 'El aeropuerto más cercano es Feira de Santana (FEC) o Salvador (SSA, ~460 km). Desde Salvador hay buses diarios a Lençóis (~7h, R$80-120). Coche de alquiler desde Salvador es una opción si se combina con la costa baiana. No hay vuelo comercial a Lençóis.',
    loQueNadieTeCuenta: 'El Poço Azul y el Poço Encantado solo muestran el fenómeno de luz azul entre 10am y 12pm con sol directo (días nublados no funciona). Las trilhas largas como el Vale do Pati requieren guia habilitado y entre 3-4 días. La temporada de lluvias (dic-mar) inunda algunas trilhas. Lençóis es pequeño pero con buena oferta de agencias y pousadas.',
  },
  {
    slug: 'morro-de-sao-paulo',
    nombre: 'Morro de São Paulo',
    estado: 'Bahia',
    estadoSigla: 'BA',
    macroregion: 'NORDESTE',
    lat: -13.3806,
    lon: -38.9122,
    aeropuerto: 'SSA',
    diasIdeales: '3-4',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['PLAYA', 'FIESTA', 'NATURALEZA', 'RELAX']),
    mejorEpoca: 'Diciembre-Marzo',
    resumen: 'Morro de São Paulo es una isla sin autos en el Dendê Costa (Bahia) con 4 playas en fila numeradas. No hay calles asfaltadas: todo a pie o en carretilla. La Primera Praia es la festiva (boliches abiertos hasta el amanecer), la Segunda y Tercera las mejores para bañarse, la Cuarta para quien busca tranquilidad. Es el destino de fiestas y playas de Bahia por excelencia para el público joven.',
    comoLlegar: 'Vuelo a Salvador (SSA). Desde allí: catamarán rápido desde el Terminal Marítimo (2h30, R$80-100) o combinación de bus a Valença (3h) + lancha (1h). En temporada alta hay varios salidas diarias del ferry rápido.',
    loQueNadieTeCuenta: 'En Carnaval y feriados la isla se satura y los precios se triplican. La fila del ferry de vuelta puede ser una pesadilla de 2+ horas. Los boliches de la Primera Praia cobran entrada cara en temporada. El agua puede tener algo de turbidez: la Tercera Praia es la mejor para snorkel.',
  },
  {
    slug: 'porto-seguro',
    nombre: 'Porto Seguro',
    estado: 'Bahia',
    estadoSigla: 'BA',
    macroregion: 'NORDESTE',
    lat: -16.4502,
    lon: -39.0659,
    aeropuerto: 'BPS',
    diasIdeales: '4-5',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['PLAYA', 'FIESTA', 'RELAX', 'CULTURA']),
    mejorEpoca: 'Octubre-Marzo',
    resumen: 'Porto Seguro es donde Cabral plantó la primera cruz de Brasil en 1500 y hoy es uno de los destinos turísticos más completos de Bahia: ciudad histórica reconocida por la UNESCO, playas largas con axé music las 24 horas en las barracas, Arraial d\'Ajuda a 10 minutos en balsa y Trancoso a 30 km. Es masivo, festivo y bien estructurado.',
    comoLlegar: 'Aeropuerto de Porto Seguro (BPS), a 3 km del centro. Vuelos directos desde São Paulo, Rio, Salvador y Brasília. Uber/taxi al centro: R$25-40. Para Arraial d\'Ajuda: balsa desde o centro (R$8-10, 10 min).',
    loQueNadieTeCuenta: 'Porto Seguro es muy diferente de Trancoso y Arraial: es masivo y comercial. Las barracas de playa son ruidosas y con axé hasta la madrugada — maravilloso si eso buscás, una pesadilla si no. El casco histórico en el alto está bien preservado. Trancoso vale el día extra.',
  },
  {
    slug: 'salvador',
    nombre: 'Salvador',
    estado: 'Bahia',
    estadoSigla: 'BA',
    macroregion: 'NORDESTE',
    lat: -12.9714,
    lon: -38.5014,
    aeropuerto: 'SSA',
    diasIdeales: '3-4',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['CULTURA', 'PLAYA', 'FIESTA', 'CIUDAD']),
    mejorEpoca: 'Octubre-Enero',
    resumen: 'Salvador es la capital afrobrasileña por excelencia: la primera capital colonial de Brasil concentra el 80% de los afrodescendientes del país, el Pelourinho (Patrimonio UNESCO) es el mejor conjunto de arquitectura barroca de América, y tiene el Carnaval más grande del mundo por número de participantes. Candomblé, acarajé, orixás y samba-reggae en cada esquina.',
    comoLlegar: 'Aeropuerto Dep. Luís Eduardo Magalhães (SSA), a 25 km del centro. Uber/99 SSA→Pelourinho: R$55-80 (40-60 min). Bus ejecutivo hasta la orla. Terminal Marítimo para ferries a Morro de São Paulo e Ilha de Itaparica.',
    loQueNadieTeCuenta: 'Salvador exige calle y atención: el Pelourinho histórico es maravilloso de día pero la vigilancia baja de noche. Los circuitos do axé (Barra-Ondina) son inmensos en Carnaval pero caóticos y agotadores. La Cidade Alta y Baixa se conectan por elevadores históricos. La gastronomía baiana (acarajé, moqueca, vatapá) es uno de los mejores argumentos del viaje.',
  },
  {
    slug: 'trancoso',
    nombre: 'Trancoso',
    estado: 'Bahia',
    estadoSigla: 'BA',
    macroregion: 'NORDESTE',
    lat: -16.5922,
    lon: -39.0908,
    aeropuerto: 'BPS',
    diasIdeales: '3-4',
    nivelPrecios: 'CARO',
    estilosJson: JSON.stringify(['PLAYA', 'RELAX', 'NATURALEZA', 'FIESTA']),
    mejorEpoca: 'Diciembre-Marzo',
    resumen: 'Trancoso es el destino más chic de Bahia: casitas coloridas en torno al Quadrado histórico, playas largas con falésias de colores (Praia dos Nativos, Rio Verde), restaurantes de alto nivel y una vibra que mezcla lo bohemio con lo exclusivo. A 30 km de Porto Seguro, es un mundo aparte: sin semáforos, sin edificios, con boutiques de diseño y la clientela más selecta del Nordeste.',
    comoLlegar: 'Aeropuerto Porto Seguro (BPS). Desde allí: combo balsa→van vía Arraial d\'Ajuda (45 min total, R$30-50) o transfer directo desde BPS (~R$150-200, 50 min). También desde Arraial d\'Ajuda en van local.',
    loQueNadieTeCuenta: 'Trancoso en Semana Santa y fin de año es el destino más caro de Brasil: hoteles de R$2.000-5.000 la noche. El Quadrado está masificado en temporada alta con gente de fotos. La experiencia auténtica es llegando entre semana o en temporada baja. Los restaurantes top requieren reserva con días de anticipación.',
  },
  {
    slug: 'fortaleza',
    nombre: 'Fortaleza',
    estado: 'Ceará',
    estadoSigla: 'CE',
    macroregion: 'NORDESTE',
    lat: -3.7172,
    lon: -38.5433,
    aeropuerto: 'FOR',
    diasIdeales: '2-3',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['PLAYA', 'CIUDAD', 'FIESTA', 'AVENTURA']),
    mejorEpoca: 'Julio-Enero',
    resumen: 'Fortaleza es la mayor capital del Nordeste: playas urbanas largas (Meireles, Mucuripe), el Mercado dos Peixes al atardecer lleno de lagosta fresca, una vida nocturna que no para y el forró como banda sonora. Es principalmente la puerta de entrada y hub logístico para Jericoacoara, Lençóis Maranhenses y la Rota das Emoções. Dos o tres días la aprovechan bien.',
    comoLlegar: 'Aeropuerto Pinto Martins (FOR), a 10 km del centro. Uber/taxi: R$30-50 a Meireles. Hub de vuelos del Nordeste: conexiones directas a Lisboa, Miami, Buenos Aires y todas las capitales brasileñas.',
    loQueNadieTeCuenta: 'Fortaleza no es el Nordeste fotogénico de los reels: es una ciudad grande y real con problemáticas de seguridad en zonas fuera de la orla. La Praia de Iracema está deteriorada. La Praia de Meireles es bonita y segura de día. No le dediques más de 2 noches salvo que el forró y la gastronomía sean tu prioridad.',
  },
  {
    slug: 'jericoacoara',
    nombre: 'Jericoacoara',
    estado: 'Ceará',
    estadoSigla: 'CE',
    macroregion: 'NORDESTE',
    lat: -2.7975,
    lon: -40.5119,
    aeropuerto: 'FOR',
    diasIdeales: '4-5',
    nivelPrecios: 'CARO',
    estilosJson: JSON.stringify(['PLAYA', 'AVENTURA', 'NATURALEZA', 'FIESTA']),
    mejorEpoca: 'Julio-Enero',
    resumen: 'Jericoacoara es el pueblo de dunas más famoso de Brasil: calles de arena blanca entre las dunas, el atardecer en la Duna do Pôr do Sol, lagoas de água doce color turquesa (Lagoa do Paraíso) y el mejor spot de kitesurf de Sudamérica de julio a enero. Dentro de un Parque Nacional desde 2002, lo que frenó la construcción masiva. Es remotamente accesible y deliberadamente sin autos.',
    comoLlegar: 'Vuelo a Fortaleza (FOR), luego transfer 4x4 (R$240 pp, ~5h) que incluye el tramo final por la playa. También bus Fretcar a Jijoca de Jericoacoara (~6h, R$80-120) + jardineira (van local). No se llega en coche normal: el último tramo es por arena.',
    loQueNadieTeCuenta: 'Jericoacoara cobra una taxa de turismo (~R$10/día) pagable online. Los alojamientos dentro de Jeri son caros y sin piscina propia (es parque nacional). La temporada de kitesurf (jul-ene) tiene viento constante de E-NE que puede ser incómodo si no surf/kite. Las lagunas como Lagoa do Paraíso tienen redes colgadas para fotos: opción, no obligación.',
  },
  {
    slug: 'lencois-maranhenses',
    nombre: 'Lençóis Maranhenses',
    estado: 'Maranhão',
    estadoSigla: 'MA',
    macroregion: 'NORDESTE',
    lat: -2.4833,
    lon: -43.1,
    aeropuerto: 'SLZ',
    diasIdeales: '3-4',
    nivelPrecios: 'CARO',
    estilosJson: JSON.stringify(['NATURALEZA', 'AVENTURA', 'RELAX']),
    mejorEpoca: 'Junio-Octubre',
    resumen: 'Los Lençóis Maranhenses son la imagen más irreal de Brasil: dunas blancas de arena cuarzítica sin vegetación, interrumpidas por lagunas de agua dulce color turquesa que se forman con las lluvias (enero-mayo) y lucen llenas entre junio y septiembre. 155.000 hectáreas de Parque Nacional. Las bases son Barreirinhas (con más estructura) y Atins (rústica, junto al río Preguiças).',
    comoLlegar: 'Vuelo a São Luís (SLZ). Desde allí: van/transfer a Barreirinhas (4h por la MA-402, R$90-150 pp compartido). Atins se llega en lancha desde Barreirinhas por el río Preguiças (1h30). Los circuitos dentro del parque son en 4x4 con guía.',
    loQueNadieTeCuenta: 'Las lagunas SOLO existen llenas entre junio y octubre. Ir en noviembre-diciembre = dunas secas sin agua. Los circuitos de 4x4 (Lagoa Azul, Lagoa Bonita) requieren reserva en temporada. No hay señal de celular ni cajeros en Atins. El mejor atardecer es desde la duna del Circuito Lagoa Bonita.',
  },
  {
    slug: 'joao-pessoa',
    nombre: 'João Pessoa',
    estado: 'Paraíba',
    estadoSigla: 'PB',
    macroregion: 'NORDESTE',
    lat: -7.1195,
    lon: -34.845,
    aeropuerto: 'JPA',
    diasIdeales: '2-3',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['PLAYA', 'RELAX', 'NATURALEZA', 'CIUDAD']),
    mejorEpoca: 'Octubre-Marzo',
    resumen: 'João Pessoa es el punto más oriental de las Américas y una de las capitales más verdes de Brasil (segunda ciudad más arborizada del mundo, tras Paris). Tambaú y Cabo Branco son playas urbanas con infraestructura completa, el litoral sur tiene playas naturales espectaculares (Coqueirinho, Tambaba) y las piscinas del Picãozinho son una de las mejores experiencias de piscinas naturales del Nordeste. Ciudad universitaria tranquila con buen nivel gastronómico.',
    comoLlegar: 'Aeropuerto Pres. Castro Pinto (JPA), a 11 km del centro. Uber/taxi: R$25-40. Conexiones directas desde São Paulo, Rio y Recife. Para las playas del litoral sur: transfer o coche de alquiler desde JPA.',
    loQueNadieTeCuenta: 'Ponta do Seixas (punto más oriental) es una visita rápida, fotogénica y gratuita. Las piscinas del Picãozinho solo con marea baja: consulta antes de reservar. El litoral sul (Coqueirinho, Tambaba) está a 30-40 km del centro por buena ruta.',
  },
  {
    slug: 'fernando-de-noronha',
    nombre: 'Fernando de Noronha',
    estado: 'Pernambuco',
    estadoSigla: 'PE',
    macroregion: 'NORDESTE',
    lat: -3.8554,
    lon: -32.4297,
    aeropuerto: 'FEN',
    diasIdeales: '5-7',
    nivelPrecios: 'CARO',
    estilosJson: JSON.stringify(['PLAYA', 'NATURALEZA', 'AVENTURA']),
    mejorEpoca: 'Agosto-Noviembre',
    resumen: 'Fernando de Noronha es el arquipélago más exclusivo de Brasil: 21 islas a 540 km de Recife, Patrimonio UNESCO, con el mejor snorkel y buceo de agua del Atlántico Sur. Golfinhos rotadores en la Baía dos Golfinhos, tartarugas nidificando en Praia do Sueste y agua azul marino sin contaminar. Se paga una Taxa de Preservação Ambiental (TPA) por día de estancia que crece progresivamente.',
    comoLlegar: 'Vuelo directo desde Recife (REC, 1h30) o Natal (NAT, 1h15) con LATAM o Azul. Los vuelos tienen precios altos y se agotan: reservar con 2-3 meses de anticipación. No hay ferry público comercial.',
    loQueNadieTeCuenta: 'La TPA de Noronha en 2026 cuesta R$105 el primer día y sube progresivamente (caro para más de 7 días). Se debe registrar en la prefeitura. El número de visitantes está controlado y los hoteles y pousadas son escasos y caros (R$600-2.500/noche). Sin reserva anticipada de alojamiento y vuelo juntos, no hay viaje posible en temporada.',
  },
  {
    slug: 'porto-de-galinhas',
    nombre: 'Porto de Galinhas',
    estado: 'Pernambuco',
    estadoSigla: 'PE',
    macroregion: 'NORDESTE',
    lat: -8.7001,
    lon: -35.0053,
    aeropuerto: 'REC',
    diasIdeales: '3-4',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['PLAYA', 'RELAX', 'NATURALEZA']),
    mejorEpoca: 'Septiembre-Marzo',
    resumen: 'Porto de Galinhas fue elegida varias veces la mejor playa de Brasil y se entiende: piscinas naturales con arrecifes de coral a los que se llega en jangada (R$70-100) con marea baja, donde los peces te comen de la mano, combinadas con un pueblo playero con infraestructura completa. A 60 km de Recife, es el destino costero más fácil del estado.',
    comoLlegar: 'Aeropuerto Recife (REC). Transfer o Uber privado R$150-200 (1h). Bus línea 195 desde el aeropuerto o Cais de Santa Rita: R$13-21 (2h, más lento). En temporada hay buses expresos desde el centro de Recife.',
    loQueNadieTeCuenta: 'Las jangadas a las piscinas naturales solo salen con marea baja: mirá la tábua de marés antes de planear. En temporada alta la vila está masificada y cara. Una cuadra hacia adentro los precios de comida bajan 40%. Muro Alto y Maracaípe tienen playas igualmente bonitas con menos gente.',
  },
  {
    slug: 'recife-olinda',
    nombre: 'Recife y Olinda',
    estado: 'Pernambuco',
    estadoSigla: 'PE',
    macroregion: 'NORDESTE',
    lat: -8.0631,
    lon: -34.8711,
    aeropuerto: 'REC',
    diasIdeales: '2-3',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['CULTURA', 'CIUDAD', 'FIESTA']),
    mejorEpoca: 'Octubre-Enero',
    resumen: 'Recife Antigo y Olinda (Patrimonio UNESCO) forman el dúo cultural más interesante del Nordeste: el Marco Zero con el Paço do Frevo, la Rua do Bom Jesus colonial, los Bonecos Gigantes de los artistas olindenses y el Carnaval de frevo que llena las calles 24 horas. No es un destino de playa (el Atlántico tiene tiburones en Boa Viagem) sino de cultura, arte e historia nordestina.',
    comoLlegar: 'El aeropuerto Guararapes (REC) está dentro de la ciudad: Uber a Boa Viagem R$15-30 (15 min). Hub nordestiñ con conexiones internacionales y domésticas frecuentes.',
    loQueNadieTeCuenta: 'No nadar en Boa Viagem con marea alta: el aviso de tiburones es real y permanente (hay señalética oficial en toda la playa). El mejor Carnaval de Recife/Olinda es el de rua: sin cordas, sin abadás, solo frevo y maracatu en las calles de Olinda.',
  },
  {
    slug: 'delta-do-parnaiba',
    nombre: 'Delta do Parnaíba',
    estado: 'Piauí',
    estadoSigla: 'PI',
    macroregion: 'NORDESTE',
    lat: -2.9029,
    lon: -41.7753,
    aeropuerto: 'PHB',
    diasIdeales: '2-3',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['NATURALEZA', 'RELAX', 'AVENTURA']),
    mejorEpoca: 'Junio-Noviembre',
    resumen: 'El Delta do Parnaíba es el único delta en mar abierto de las Américas: 70 canales, igarapés, dunas y manguezales donde el río Parnaíba se abre en 5 bocas hacia el Atlántico. Las lanchas recorren los canales al atardecer cuando los guarás (ibis rojos) vuelven a dormir en miles. Es el corazón de la Rota das Emoções entre Jericoacoara y Lençóis Maranhenses.',
    comoLlegar: 'Vuelo a Parnaíba (PHB) desde São Paulo o Teresina, o combinación con la Rota das Emoções en transfer 4x4 desde Jericoacoara. Los paseos en lancha salen del Porto dos Tatus, a 15 km de Parnaíba.',
    loQueNadieTeCuenta: 'El espectáculo de los guarás solo ocurre al atardecer (última hora de luz): planificá la lancha para ese horario. El Porto das Barcas en Parnaíba tiene restaurantes y pequeña vida nocturna. Combinado con Jericoacoara y Lençóis es la Rota das Emoções completa.',
  },
  {
    slug: 'natal',
    nombre: 'Natal',
    estado: 'Rio Grande do Norte',
    estadoSigla: 'RN',
    macroregion: 'NORDESTE',
    lat: -5.7945,
    lon: -35.211,
    aeropuerto: 'NAT',
    diasIdeales: '3-4',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['PLAYA', 'AVENTURA', 'NATURALEZA', 'CIUDAD']),
    mejorEpoca: 'Octubre-Marzo',
    resumen: 'Natal es la capital más próxima al continente africano y el hub del litoral potiguar: las dunas de Genipabu (buggy con emoção), la Praia de Ponta Negra (la postal de la ciudad), el litoral norte con lagunas verdes y el más bello litoral sul con Pipa a 85 km. Tiene un aeropuerto moderno (Governador Aluísio Alves) a 35 km del centro y es punto de salida de la ruta Nordeste completo.',
    comoLlegar: 'Aeropuerto Gov. Aluísio Alves (NAT), a 35 km del centro de Natal (40-50 min). Uber/transfer: R$80-120 al centro/Ponta Negra. Vuelos directos desde Lisboa (TAP), Buenos Aires y principales capitales brasileñas.',
    loQueNadieTeCuenta: 'Las dunas de Genipabu (norte) requieren buggy y se pagan aparte (~R$350-450 el buggy hasta 4 pax). La Praia de Ponta Negra tiene el Morro do Careca (prohibido subir, es área de preservación). La conexión con Pipa (85 km sur) se hace mejor con coche alquilado que con bus.',
  },
  {
    slug: 'pipa',
    nombre: 'Pipa',
    estado: 'Rio Grande do Norte',
    estadoSigla: 'RN',
    macroregion: 'NORDESTE',
    lat: -6.2286,
    lon: -35.0569,
    aeropuerto: 'NAT',
    diasIdeales: '4-5',
    nivelPrecios: 'CARO',
    estilosJson: JSON.stringify(['PLAYA', 'NATURALEZA', 'AVENTURA', 'FIESTA']),
    mejorEpoca: 'Octubre-Marzo',
    resumen: 'Pipa es el pueblo costero más completo del RN: acantilados de falésias rojizas sobre el Atlántico, la Baía dos Golfinhos donde los delfines rotatórios se ven desde el mirador casi garantizado al amanecer, playas largas y la Praia do Amor fotogénica. Tiene calle comercial densa con bares y restaurantes pero mantiene escala humana. El equilibrio ideal entre ambiente y naturaleza del litoral del RN.',
    comoLlegar: 'Aeropuerto Natal (NAT), a 85 km (1h15). Transfer directo R$180-250, o bus Riograndense hasta Goianinha (R$35-45) + van a Pipa (R$6-10). Coche de alquiler recomendado si se combina con el litoral sur.',
    loQueNadieTeCuenta: 'La Baía dos Golfinhos solo permite acceso con marea baja caminando desde el Centro. Los delfines rotatórios aparecen en la mañana con más frecuencia. En temporada alta (Carnaval, Reveillon) Pipa se satura y los precios se duplican. El chapadão (acantilado norte) ofrece las vistas más fotogénicas al atardecer.',
  },

  // ── NORTE ────────────────────────────────────────────────────────────────────
  {
    slug: 'manaus-amazonia',
    nombre: 'Manaos y Amazonía',
    estado: 'Amazonas',
    estadoSigla: 'AM',
    macroregion: 'NORTE',
    lat: -3.1019,
    lon: -60.025,
    aeropuerto: 'MAO',
    diasIdeales: '4-5',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['NATURALEZA', 'AVENTURA', 'CULTURA']),
    mejorEpoca: 'Julio-Noviembre',
    resumen: 'Manaos es la metrópoli amazónica: 2 millones de personas en el medio de la selva, el Teatro Amazonas como símbolo de la era del caucho, y la puerta al mayor bosque tropical del planeta. El Encontro das Águas (rio Negro negro + rio Solimões marrón corriendo paralelos kilómetros sin mezclar) es uno de los fenómenos naturales más fotogénicos de Sudamérica. Los lodges de selva a 3-4h de Manaos son la experiencia completa.',
    comoLlegar: 'Aeropuerto Eduardo Gomes (MAO), a 15 km del centro. Uber/taxi: R$35-60. Vuelos directos desde São Paulo, Rio, Brasília, Bogotá y Miami. Para los lodges de selva: lancha desde el porto fluvial de Manaos (2-4h dependiendo del lodge).',
    loQueNadieTeCuenta: 'Manaos en sí no es el "Amazon experience": es una ciudad grande y calurosa con sus propias problemáticas. La selva está a horas del centro. El Encontro das Águas se visita en excursión de lancha (R$80-150). Los lodges buenos se reservan con semanas de anticipación. El calor y la humedad son constantes: 30-35°C con 80-90% de humedad todo el año.',
  },
  {
    slug: 'alter-do-chao',
    nombre: 'Alter do Chão',
    estado: 'Pará',
    estadoSigla: 'PA',
    macroregion: 'NORTE',
    lat: -2.5222,
    lon: -54.9494,
    aeropuerto: 'STM',
    diasIdeales: '3-4',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['PLAYA', 'NATURALEZA', 'RELAX', 'AVENTURA']),
    mejorEpoca: 'Agosto-Diciembre',
    resumen: 'Alter do Chão es el "Caribe amazónico": playas de arena blanca que emergen de las aguas del río Tapajós en la estación seca (julio-diciembre) creando piscinas naturales de agua dulce color turquesa. A 32 km de Santarém, el pueblo tiene pousadas y bares a orilla del río con una vista que parece sacada de un ordenador. El Festival do Çairé en septiembre es una de las mejores festas folclóricas de Brasil.',
    comoLlegar: 'Vuelo a Santarém (STM) desde Belém o Manaus. Desde Santarém: Uber o taxi a Alter do Chão (32 km, 30-40 min, R$80-120). También hay barco fluvial desde Belém (2 días de río) para los que quieran la experiencia completa.',
    loQueNadieTeCuenta: 'Las playas SOLO existen de agosto a diciembre aproximadamente: en diciembre-mayo las aguas suben y cubren todo. La Ilha do Amor (la playa principal) es de acceso gratuito en canoa desde la orla. La Floresta Nacional do Tapajós está a minutos: trilhas guiadas disponibles.',
  },

  // ── SUDESTE ──────────────────────────────────────────────────────────────────
  {
    slug: 'ouro-preto',
    nombre: 'Ouro Preto',
    estado: 'Minas Gerais',
    estadoSigla: 'MG',
    macroregion: 'SUDESTE',
    lat: -20.3856,
    lon: -43.5035,
    aeropuerto: 'CNF',
    diasIdeales: '2-3',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['CULTURA', 'NATURALEZA']),
    mejorEpoca: 'Abril-Septiembre',
    resumen: 'Ouro Preto es la joya colonial de Brasil: Patrimonio de la Humanidad desde 1980, con las iglesias barrocas más ricas del continente (Igreja de São Francisco de Assis, Basílica do Pilar), el talento de Aleijadinho esculpido en cada fachada y las calles de piedra irregular que suben y bajan los morros. La ciudad fue capital de Minas Gerais durante el ciclo del oro y conserva ese patrimonio casi intacto.',
    comoLlegar: 'Aeropuerto Confins (CNF, Belo Horizonte), a 100 km. Bus de BH a Ouro Preto: 2h, R$35-55. Uber desde BH: R$200-280 (90 min). También bus directo desde Ouro Preto a São Paulo (8h) y Rio (7h).',
    loQueNadieTeCuenta: 'Las iglesias tienen horarios reducidos y la mayoría cobra R$20-50 de entrada. El Carnaval de Ouro Preto (blocos) es uno de los más auténticos de Minas. El inverno cultural (julio) llena la ciudad de festivales. El centro es muy peatonal: calcado cómodo es obligatorio en los callejones empedrados.',
  },
  {
    slug: 'arraial-do-cabo',
    nombre: 'Arraial do Cabo',
    estado: 'Rio de Janeiro',
    estadoSigla: 'RJ',
    macroregion: 'SUDESTE',
    lat: -22.9661,
    lon: -42.0279,
    aeropuerto: 'GIG',
    diasIdeales: '2-3',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['PLAYA', 'NATURALEZA', 'AVENTURA']),
    mejorEpoca: 'Noviembre-Abril',
    resumen: 'Arraial do Cabo tiene el agua más azul de Río de Janeiro: una ressurgência de água fria trae nutrientes a la superficie, creando un Atlántico turquesa con visibilidad de 20+ metros ideal para buceo y snorkel. Las Prainhas do Pontal do Atalaia son la imagen más compartida del estado. Es el destino más barato de la Região dos Lagos.',
    comoLlegar: 'Bus Viação 1001 desde la Rodoviária de Río (3h, R$80-120). También desde Cabo Frio en 20 min. Con coche propio desde Río: BR-101 → RJ-102. Los barcos de paseo salen del Porto dos Escunas (taxa de embarque municipal: R$10-15 en efectivo).',
    loQueNadieTeCuenta: 'El agua en Arraial es FRÍA: 18-21°C incluso en verano por la ressurgência. Nadie en los reels te lo avisa. El paseo de barco es el core del destino: Praia do Farol, Prainhas e Gruta Azul. Los fines de semana de verano los barcos se agotan: ir entre semana es muy superior.',
  },
  {
    slug: 'buzios',
    nombre: 'Búzios',
    estado: 'Rio de Janeiro',
    estadoSigla: 'RJ',
    macroregion: 'SUDESTE',
    lat: -22.7472,
    lon: -41.8822,
    aeropuerto: 'GIG',
    diasIdeales: '3-4',
    nivelPrecios: 'CARO',
    estilosJson: JSON.stringify(['PLAYA', 'FIESTA', 'RELAX']),
    mejorEpoca: 'Noviembre-Marzo',
    resumen: 'Búzios fue descubierta para el turismo internacional por Brigitte Bardot en los años 60 y mantiene esa mezcla de glamour con ambiente playero. La península tiene 23 playas para todos los gustos: Geribá para surf y ambiente joven, Ferradura para familia y mar calmo, João Fernandinho para el snorkel, Praia da Orla Bardot para ver y ser visto. La Rua das Pedras es la mejor calle para comer y salir de la Região dos Lagos.',
    comoLlegar: 'Bus Viação 1001 desde Rodoviária de Río (3h30, R$92-155). También transfer privado R$300-500 desde GIG. Los fines de semana se agotan los buses: comprar con anticipación.',
    loQueNadieTeCuenta: 'Búzios en Reveillon y Carnaval es el más caro del estado (R$2.000+ la noche en buenos hoteles). El tour de escuna (R$100-180) es la mejor forma de ver las playas. La Rua das Pedras es cara pero el ambiente lo justifica una noche. En temporada baja (abril-octubre) los precios caen a la mitad y la experiencia gana tranquilidad.',
  },
  {
    slug: 'cabo-frio',
    nombre: 'Cabo Frio',
    estado: 'Rio de Janeiro',
    estadoSigla: 'RJ',
    macroregion: 'SUDESTE',
    lat: -22.8794,
    lon: -42.0186,
    aeropuerto: 'GIG',
    diasIdeales: '2-3',
    nivelPrecios: 'BARATO',
    estilosJson: JSON.stringify(['PLAYA', 'RELAX']),
    mejorEpoca: 'Noviembre-Abril',
    resumen: 'Cabo Frio es la ciudad más grande y accesible de la Região dos Lagos: Praia do Forte con 7 km de arena blanca casi caribeña, buen centro comercial, conexiones fáciles a Arraial do Cabo y Búzios, y precios más bajos que sus vecinos. Es la base logística de la región para quien quiere explorar todo sin pagar los precios de Búzios.',
    comoLlegar: 'Bus Viação 1001 desde Rodoviária de Río (3h, R$80-120) o desde GIG. También hay vans desde el centro de Río. Desde Cabo Frio hay frecuentes conexiones a Arraial do Cabo (20 min) y Búzios (45 min).',
    loQueNadieTeCuenta: 'En temporada alta (janeiro-carnaval) Cabo Frio se llena de cariocas y los precios suben. La Praia do Forte es el core: arena muy blanca y viento del norte que refresca. El canal central de Cabo Frio (con la Ilha do Japonês) es fotogénico para un paseo a pie.',
  },
  {
    slug: 'ilha-grande',
    nombre: 'Ilha Grande',
    estado: 'Rio de Janeiro',
    estadoSigla: 'RJ',
    macroregion: 'SUDESTE',
    lat: -23.1572,
    lon: -44.1986,
    aeropuerto: 'GIG',
    diasIdeales: '3-4',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['PLAYA', 'NATURALEZA', 'AVENTURA', 'RELAX']),
    mejorEpoca: 'Octubre-Enero',
    resumen: 'Ilha Grande es una isla sin autos en la Costa Verde: 193 km2 de Mata Atlântica preservada, 102 playas y la Praia de Lopes Mendes, que para muchos es la más linda de Brasil. Sin ruido de motores (todo a pie o en barco-taxi), con vilazinha de Abraão como único núcleo habitado. Es la isla más accesible y mejor equipada de la costa de Río.',
    comoLlegar: 'Desde Río: van o bus hasta Conceição de Jacareí o Angra dos Reis (2-3h) + flexboat a Abraão (20-40 min). Paquetes transfer+barco desde R$150-210. No hay cajero confiable en la isla: llevá efectivo y Pix cargado.',
    loQueNadieTeCuenta: 'Lopes Mendes se llega en barco-taxi desde Abraão (R$60-80 ida y vuelta) + 25 min de trilha. No hay quioscos permanentes: llevá agua y comida. Las trilhas largas (Travessia, Abraão-Dois Rios) requieren guia. El hotel dentro del parque más conocido (Pousada Sankay) se llena rápido. En enero los precios se disparan.',
  },
  {
    slug: 'paraty',
    nombre: 'Paraty',
    estado: 'Rio de Janeiro',
    estadoSigla: 'RJ',
    macroregion: 'SUDESTE',
    lat: -23.2177,
    lon: -44.7131,
    aeropuerto: 'GIG',
    diasIdeales: '3-4',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['CULTURA', 'PLAYA', 'NATURALEZA']),
    mejorEpoca: 'Abril-Septiembre',
    resumen: 'Paraty es el mejor conjunto de arquitectura colonial preservada de Río de Janeiro: calles de pedra irregular, igrejas coloniales del siglo XVIII, bares de cachaça artesanal y bahía con islas verdes rodeando el centro. Con marea alta el mar inunda las calles coloniales — diseño intencional del siglo XVIII. Es el punto final de la clásica ruta Río → Ilha Grande → Paraty.',
    comoLlegar: 'Bus Costa Verde desde Rodoviária de Río (4h30, R$100-130). También desde São Paulo Rodoviária Tietê (5h30, R$120-160). La Costa Verde puede cortarse por lluvias en verano: ojo con los plazos de vuelo.',
    loQueNadieTeCuenta: 'Paraty es lluviosa incluso en temporada buena (Mata Atlântica). El centro histórico se inunda con las mareas y las lluvias: normal y pintoresco, no un problema. Los cachaçeiros artesanales de la región son únicos. La FLIP (festival literario) en julio es uno de los mejores eventos culturales de Brasil.',
  },
  {
    slug: 'rio-de-janeiro',
    nombre: 'Río de Janeiro',
    estado: 'Rio de Janeiro',
    estadoSigla: 'RJ',
    macroregion: 'SUDESTE',
    lat: -22.9068,
    lon: -43.1729,
    aeropuerto: 'GIG',
    diasIdeales: '4-5',
    nivelPrecios: 'CARO',
    estilosJson: JSON.stringify(['CIUDAD', 'PLAYA', 'CULTURA', 'FIESTA']),
    mejorEpoca: 'Abril-Junio y Septiembre-Noviembre',
    resumen: 'Río no es una ciudad bonita: es una ciudad brutal, en el buen y en el mal sentido. Montañas de granito que caen directo al mar, favelas pegadas a barrios de lujo, playas infinitas y un caos urbano que te abraza y te estruja al mismo tiempo. El cliché del Cristo, Copacabana y el Carnaval es real, pero Río es mucho más: es el chorinho de madrugada en Lapa, el atardecer en el Arpoador con aplausos colectivos, la vida de barrio en Ipanema. Reserva mínimo 4 días.',
    comoLlegar: 'Aeropuerto Internacional Galeão (GIG), a 20 km del centro. Uber/99 a Zona Sur: R$90-140. Aeropuerto Santos Dumont (SDU) para vuelos domésticos, pegado al centro. Metro desde Copacabana al Centro: 7,10 BRL. Nunca aceptar taxistas que abordan dentro del terminal.',
    loQueNadieTeCuenta: 'Río tiene criminalidad real: arrastões existen en Copacabana. No llevar el celular en la mano en la playa ni caminando distraído. Las corrientes de resaca en Copacabana/Ipanema son fuertes. Comprar SIEMPRE las entradas al Cristo y Pão de Açúcar online oficial: evitar vendedores en la calle que ofrecen entradas "baratas".',
  },
  {
    slug: 'sao-paulo',
    nombre: 'São Paulo',
    estado: 'São Paulo',
    estadoSigla: 'SP',
    macroregion: 'SUDESTE',
    lat: -23.5505,
    lon: -46.6333,
    aeropuerto: 'GRU',
    diasIdeales: '3-4',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['CIUDAD', 'CULTURA', 'FIESTA']),
    mejorEpoca: 'Marzo-Mayo y Agosto-Noviembre',
    resumen: 'São Paulo es el monstruo de más de 12 millones de habitantes que mucha gente usa solo de escala y se pierde la que probablemente sea la ciudad más interesante de Sudamérica para comer, salir de noche y consumir cultura. La mayor colonia japonesa fuera de Japón, italianos, libaneses, bolivianos y nordestinos confluyen en una oferta gastronómica que compite con cualquier capital del mundo. La clave: no intentar "verla toda"; elegir 3-4 barrios.',
    comoLlegar: 'Aeropuerto Guarulhos (GRU), a 25-30 km del centro. Tren Linha 13-Jade a Luz: R$5,50-15 (con conexión). Airport Bus Service: R$75-90. Uber/99 a Paulista: R$90-150 según tráfico. Aeropuerto Congonhas (CGH) para vuelos domésticos, dentro de la ciudad.',
    loQueNadieTeCuenta: 'El robo/arrebato de celulares es LA industria criminal de São Paulo: motochorros arrancan el celular de la mano parada en la vereda. No usar el teléfono parado en la calle. Cracolândia cerca de la Pinacoteca y Sala São Paulo: no entrar, solo moverse en Uber. El tráfico 17-20h colapsa la ciudad.',
  },
  {
    slug: 'ubatuba-ilhabela',
    nombre: 'Ubatuba e Ilhabela',
    estado: 'São Paulo',
    estadoSigla: 'SP',
    macroregion: 'SUDESTE',
    lat: -23.4336,
    lon: -45.0838,
    aeropuerto: 'GRU',
    diasIdeales: '5-7',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['PLAYA', 'NATURALEZA', 'AVENTURA', 'FIESTA']),
    mejorEpoca: 'Abril-Junio y Agosto-Noviembre',
    resumen: 'El Litoral Norte Paulista: unos 160 km de costa donde la Serra do Mar cae al Atlántico con más de 100 playas en Ubatuba, Ilhabela (isla montañosa con cachoeiras y veleros) y Maresias (surf y noche de clase mundial con la Sirena). Como combo funciona perfecto: Ubatuba para playas salvajes y mar turquesa, Ilhabela para paisaje y estructura. Fuera de temporada es un mundo diferente.',
    comoLlegar: 'Aeropuerto Guarulhos (GRU). Bus desde Terminal Tietê (SP): SP→Ubatuba 4,5-5h (R$75-115), SP→São Sebastião 3,5-4,5h (R$108-135). Para Ilhabela: balsa de São Sebastião (15-20 min, peatones gratis, autos R$19-28,50). Coche de alquiler desde SP es la opción que más rinde.',
    loQueNadieTeCuenta: 'Los borrachudos (jejenes) en Ilhabela son un problema serio: repelente con icaridina 25%, pantalón/manga al caer la tarde y antihistamínico en la mochila. La Rio-Santos en feriados puede tomar 5-8h para volver a SP el domingo. La Ilha das Couves tiene cupos limitados: reservar online con al menos un día de anticipación.',
  },

  // ── SUL ──────────────────────────────────────────────────────────────────────
  {
    slug: 'foz-do-iguacu',
    nombre: 'Foz do Iguaçu',
    estado: 'Paraná',
    estadoSigla: 'PR',
    macroregion: 'SUL',
    lat: -25.5469,
    lon: -54.5882,
    aeropuerto: 'IGU',
    diasIdeales: '3-4',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['NATURALEZA', 'AVENTURA', 'CULTURA']),
    mejorEpoca: 'Abril-Junio y Agosto-Octubre',
    resumen: 'Foz do Iguaçu es la base brasileña para una de las maravillas naturales del mundo: las Cataratas del Iguazú, 275 saltos entre Brasil y Argentina en plena selva atlántica. La ciudad es funcional, no bonita: venís por las cataratas (lado brasileño: panorámica; lado argentino: inmersión), la represa de Itaipú y el excelente Parque das Aves. Es uno de los destinos con mejor relación precio/espectáculo de Brasil.',
    comoLlegar: 'Aeropuerto Foz do Iguaçu (IGU), a 12 km del centro. Uber/99: R$30-50. Bus urbano 120 "Aeroporto/Parque Nacional": R$6-7. También se llega desde Ciudad del Este (Paraguay) y Puerto Iguazú (Argentina). Vuelos frecuentes desde São Paulo, Rio, Curitiba.',
    loQueNadieTeCuenta: 'El caudal de las cataratas cambia TODO: con sequía pierden fuerza, con crecidas cierran pasarelas. Chequear días antes. Los coatíes en el parque brasileño roban comida y muerden: no alimentar. Con pasaporte Mercosur el ticket brasileño baja de R$134 a R$121. El error clásico: pensar que cataratas = 1 día; lo mínimo digno son 2 días.',
  },
  {
    slug: 'gramado-canela',
    nombre: 'Gramado y Canela',
    estado: 'Rio Grande do Sul',
    estadoSigla: 'RS',
    macroregion: 'SUL',
    lat: -29.3788,
    lon: -50.874,
    aeropuerto: 'POA',
    diasIdeales: '3-4',
    nivelPrecios: 'CARO',
    estilosJson: JSON.stringify(['CULTURA', 'NATURALEZA', 'RELAX']),
    mejorEpoca: 'Mayo-Agosto y Natal Luz (Octubre-Enero)',
    resumen: 'Gramado y Canela son dos ciudades vecinas (7 km) en la sierra gaúcha a 830 m de altitud: arquitectura alpina de inspiración alemana, chocolaterías, fondue, hortensias y el Natal Luz, el evento navideño más grande de América Latina (22 oct 2026 – 17 ene 2027). La "Suiza brasileña": encantadora, impecable y con precios suizos. Prácticamente cada atracción es paga. A 90 min de Bento Gonçalves y el Vale dos Vinhedos.',
    comoLlegar: 'Aeropuerto Porto Alegre (POA), a 115 km / 1,5-2h. Transfer compartido (van): R$90-140 por persona. Auto de alquiler: la mejor opción si se combina con Canela, Bento Gonçalves y los Cânions. Bus desde rodoviária POA: R$50-75 (2,5h). No hay vuelos comerciales a la sierra.',
    loQueNadieTeCuenta: 'No nieva (casi) nunca en Gramado: Snowland es nieve artificial indoor. Las atracciones son todas pagas y el presupuesto se dispara: una familia de 4 puede gastar R$1.500+ solo en entradas. El Natal Luz en diciembre duplica o triplica precios de alojamiento y la ciudad es intransitable los fines de semana.',
  },
  {
    slug: 'balneario-camboriu',
    nombre: 'Balneário Camboriú',
    estado: 'Santa Catarina',
    estadoSigla: 'SC',
    macroregion: 'SUL',
    lat: -26.9906,
    lon: -48.6352,
    aeropuerto: 'NVT',
    diasIdeales: '2-3',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['CIUDAD', 'FIESTA', 'PLAYA']),
    mejorEpoca: 'Noviembre-Marzo',
    resumen: 'Balneário Camboriú es la "Dubai brasileña": una franja de 7 km de playa flanqueada por los rascacielos residenciales más altos de América Latina. Skyline, gastronomía, vida nocturna con el Green Valley (votado varias veces mejor club del mundo), roda gigante, teleférico y playas "agrestes" detrás del morro sur. Para quien disfruta la playa con ciudad encima (literalmente: los edificios dan sombra a la arena).',
    comoLlegar: 'Aeropuerto Navegantes (NVT), a ~30 km / 40-50 min. Uber/99 desde NVT: R$90-150. Transfer compartido: R$50-80. También desde Florianópolis (FLN, 90 km): transfer R$300-450 o bus Catarinense R$35-55. Buenos Aires → BC en bus directo (temporada alta): 26-28h.',
    loQueNadieTeCuenta: 'En enero la población pasa de 140 mil a más de 1 millón: tráfico brutal, precios inflados 50-100%. Noviembre-diciembre temprano y marzo son infinitamente mejores. El agua de la Praia Central es verde-marrón y la balneabilidad es irregular: las fotos turquesas son de Laranjeiras y Taquarinhas. Los edificios dan sombra a la playa a partir de las 15-16h.',
  },
  {
    slug: 'bombinhas',
    nombre: 'Bombinhas',
    estado: 'Santa Catarina',
    estadoSigla: 'SC',
    macroregion: 'SUL',
    lat: -27.15,
    lon: -48.4817,
    aeropuerto: 'NVT',
    diasIdeales: '3-4',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['PLAYA', 'NATURALEZA', 'RELAX', 'AVENTURA']),
    mejorEpoca: 'Noviembre-Abril',
    resumen: 'Bombinhas es una península pequeña (el municipio más pequeño de SC) con más de 30 playas y el mar más transparente del sur de Brasil, conocida como "capital del buceo ecológico" por estar frente a la Reserva Biológica Marinha do Arvoredo. Para quien quiere agua verde-turquesa, snorkel desde la orilla y pueblos de escala humana sin edificios altos. La contracara: una sola ruta de entrada que colapsa en enero.',
    comoLlegar: 'Aeropuerto Navegantes (NVT), a ~60 km. Transfer compartido: R$70-110. También desde Florianópolis (FLN, 85 km). En auto: salida 143 de la BR-101 y 15 km por la SC-412. Peatones pasan directo a pie en la temporada con TPA vehicular.',
    loQueNadieTeCuenta: 'La TPA (tasa ambiental): R$40/auto/día en temporada (15 nov – 15 abr). No ignorarla: la deuda queda asociada a la patente. Una sola ruta de entrada y salida: en enero los 15 km desde la BR-101 pueden tomar 1-2 horas. Enero el alojamiento mínimo decente no baja de R$400/noche. No hay vida nocturna: para fiesta, ir a Floripa o Camboriú.',
  },
  {
    slug: 'florianopolis',
    nombre: 'Florianópolis',
    estado: 'Santa Catarina',
    estadoSigla: 'SC',
    macroregion: 'SUL',
    lat: -27.5949,
    lon: -48.5482,
    aeropuerto: 'FLN',
    diasIdeales: '5-7',
    nivelPrecios: 'MEDIO',
    estilosJson: JSON.stringify(['PLAYA', 'FIESTA', 'NATURALEZA', 'AVENTURA']),
    mejorEpoca: 'Noviembre-Marzo',
    resumen: 'Florianópolis es una isla de 54 km de largo con 42+ playas, capital de Santa Catarina y en verano prácticamente una provincia argentina más. Playas familiares de agua calma al norte (Canasvieiras, Jurerê), surf y fiesta al este (Praia Mole, Joaquina), naturaleza semi-virgen al sur (Lagoinha do Leste), y la Lagoa da Conceição como centro gastronómico y nocturno. El destino más completo del sur, pero saturado en enero.',
    comoLlegar: 'Aeropuerto Hercílio Luz (FLN). Vuelos directos desde Buenos Aires, Córdoba, Rosario y Santiago. Uber al centro: R$35-50. Bus desde Argentina: Flecha Bus/JBL, 27-30h (USD 75-170). Sin auto en enero es lento; con Uber o coche alquilado cunde mucho más.',
    loQueNadieTeCuenta: 'El agua es FRÍA: el Atlántico sur ronda 21-24°C en pleno verano. En enero la isla duplica su población y los precios se inflan 2-3x. La Lagoinha do Leste es la playa más linda de la isla pero solo a pie (1,5-2,5h de trilha). Jurerê Internacional: los paradores con consumo mínimo (R$300-500) no son obligatorios, la arena es pública.',
  },
];

// ─── Rutas ────────────────────────────────────────────────────────────────────

const rutas = [
  {
    slug: 'clasica-10d-centro-oeste-bonito',
    titulo: 'Clásica 10 días — Centro-Oeste: Bonito + Pantanal',
    duracionDias: 10,
    perfil: 'CLASICA',
    nivelPrecios: 'CARO',
    macroregionesJson: JSON.stringify(['CENTRO_OESTE']),
    destinoSlugsJson: JSON.stringify(['bonito', 'pantanal-sur', 'pantanal-norte']),
    aeropuertoEntrada: 'CGR',
    aeropuertoSalida: 'CGB',
    resumen: 'La ruta más impactante de Brasil para amantes de la naturaleza. Bonito tiene el agua más transparente del planeta gracias al suelo calcáreo; el Pantanal es el humedal más grande del mundo y el mejor lugar de América para ver fauna silvestre: jaguares, capibaras, tuiuyús, caimanes. No es una ruta de playas ni de fiestas: es Brasil en estado puro. Base logística: Campo Grande (MS) como hub de entrada, Cuiabá (MT) como salida.',
    diaADiaJson: JSON.stringify([
      { dia: '1-2', titulo: 'Campo Grande y llegada a Bonito', descripcion: 'Vuelo a Campo Grande (CGR). Transfer a Bonito (5h, ~R$150 compartido). Check-in y cena con comida pantaneira.' },
      { dia: '3', titulo: 'Río da Prata', descripcion: 'Snorkel en aguas cristalinas con visibilidad de 50m+. R$350-400. Duración 4-5h. Excursión obligatoria nro 1.' },
      { dia: '4', titulo: 'Abismo de Anhumas', descripcion: 'Rapel de 72m dentro de una caverna y buceo/snorkel en lago subterráneo. R$450. Cupos limitadísimos — reservar semanas antes.' },
      { dia: '5', titulo: 'Gruta do Lago Azul + Balneário Municipal', descripcion: 'Mañana: gruta con lago azul imposible (luz natural solo hasta 10am). Tarde libre en el río Formoso (kayak R$30-50).' },
      { dia: '6-8', titulo: 'Pantanal Sur (MS)', descripcion: 'Transfer a pousada pantaneira en Miranda/Corumbá. Safari en 4x4, barco por los ríos, observación de jaguares, capibaras, caimanes y tuiuyús.' },
      { dia: '9-10', titulo: 'Pantanal Norte (MT)', descripcion: 'Transpantaneira: 145km con 122 puentes de madera. Porto Jofre, mejor zona del mundo para jaguar spotting. Vuelo desde Cuiabá (CGB).' },
    ]),
    presupuestoBaseUsd: 1200,
  },
  {
    slug: 'clasica-10d-nordeste-alagoas',
    titulo: 'Clásica 10 días — Alagoas: Maceió + Maragogi + São Miguel dos Milagres',
    duracionDias: 10,
    perfil: 'CLASICA',
    nivelPrecios: 'MEDIO',
    macroregionesJson: JSON.stringify(['NORDESTE']),
    destinoSlugsJson: JSON.stringify(['maceio', 'sao-miguel-dos-milagres', 'maragogi']),
    aeropuertoEntrada: 'MCZ',
    aeropuertoSalida: 'MCZ',
    resumen: 'Alagoas completo: la capital playera (Maceió), el sur de acantilados y lagunas (Francês, Gunga), la Rota Ecológica de los pueblos sin postes de luz en la playa (São Miguel dos Milagres, Patacho, Porto de Pedras) y el gran final en Maragogi. La regla de oro: la marea baja define toda la agenda.',
    diaADiaJson: JSON.stringify([
      { dia: '1', titulo: 'Llegada a Maceió', descripcion: 'Vuelo a MCZ. Base en Ponta Verde. Orla y feirinha de artesanías de Pajuçara.' },
      { dia: '2', titulo: 'Piscinas naturales de Pajuçara', descripcion: 'Con marea baja: jangada a las piscinas (R$50-80). Tarde en Praia do Francês o Ponta Verde.' },
      { dia: '3', titulo: 'Praia do Gunga', descripcion: 'Day tour a Gunga: acantilados de colores, lancha, buggy opcional (R$80-130 + extras). Noche en Maceió.' },
      { dia: '4-6', titulo: 'São Miguel dos Milagres — Rota Ecológica', descripcion: 'Transfer 100 km al norte. Jangada a piscinas naturales del Toque. Praia do Patacho. Manatíes en el río Tatuamunha (R$120-180). Porto de Pedras.' },
      { dia: '7-9', titulo: 'Maragogi', descripcion: 'Traslado 60 km. Praia de Antunes. Galés de Maragogi con marea baja (R$90-160). Buggy a playas del norte.' },
      { dia: '10', titulo: 'Salida', descripcion: 'Transfer Maragogi → MCZ (130 km, 2h). Vuelo de regreso.' },
    ]),
    presupuestoBaseUsd: 850,
  },
  {
    slug: 'clasica-12d-rio-costa-verde',
    titulo: 'Clásica 12 días — Río de Janeiro + Ilha Grande + Paraty',
    duracionDias: 12,
    perfil: 'CLASICA',
    nivelPrecios: 'CARO',
    macroregionesJson: JSON.stringify(['SUDESTE']),
    destinoSlugsJson: JSON.stringify(['rio-de-janeiro', 'ilha-grande', 'paraty']),
    aeropuertoEntrada: 'GIG',
    aeropuertoSalida: 'GIG',
    resumen: 'La ruta más redonda del Sudeste: Río a fondo (5 días), Ilha Grande sin autos con Lopes Mendes (3 noches) y Paraty colonial entre mar y selva (3 noches). Todo por tierra y mar por la BR-101 Costa Verde. Circuito lineal: se puede terminar volviendo a Río o continuar a São Paulo.',
    diaADiaJson: JSON.stringify([
      { dia: '1', titulo: 'Llegada a Río', descripcion: 'GIG → Zona Sur (Uber R$70-110). Base en Copacabana/Ipanema. Atardecer en Arpoador.' },
      { dia: '2', titulo: 'Cristo + Santa Teresa + Lapa', descripcion: 'Cristo Redentor (tren R$97-120, online). Santa Teresa (bondinho R$20). Noche de samba en Lapa.' },
      { dia: '3', titulo: 'Pão de Açúcar + playa', descripcion: 'Pão de Açúcar (R$160-195) temprano. Playa en Ipanema Posto 9.' },
      { dia: '4', titulo: 'Niterói o Pedra do Telégrafo', descripcion: 'Opción A: Niterói (MAC + Itacoatiara). Opción B: Pedra do Telégrafo (salir 6am). Opción C: Jardim Botânico + Parque Lage.' },
      { dia: '5', titulo: 'Centro + preparación salida', descripcion: 'Tour favela opcional (R$120-180) o Museu do Amanhã + Boulevard Olímpico. Preparar salida temprana.' },
      { dia: '6-8', titulo: 'Ilha Grande', descripcion: 'Transfer+barco desde Río (R$150-210). Día libre en Abraão. Lopes Mendes (barco-taxi R$60-80 + trilha 25 min). Vuelta completa en lancha (Lagoa Azul, Aventureiro R$120-250).' },
      { dia: '9-11', titulo: 'Paraty', descripcion: 'Flexboat a Conceição + van a Paraty. Centro histórico colonial. Escuna por la bahía (R$110-150). Trindade y piscina natural del Cachadaço.' },
      { dia: '12', titulo: 'Salida', descripcion: 'Bus Paraty→Río (4h30, R$100-130) o Paraty→São Paulo (5h30, R$120-160).' },
    ]),
    presupuestoBaseUsd: 1000,
  },
  {
    slug: 'clasica-15d-nordeste-completo',
    titulo: 'Clásica 15 días — Nordeste Completo (Recife→Maragogi→Maceió→Pipa)',
    duracionDias: 15,
    perfil: 'CLASICA',
    nivelPrecios: 'MEDIO',
    macroregionesJson: JSON.stringify(['NORDESTE']),
    destinoSlugsJson: JSON.stringify(['recife-olinda', 'porto-de-galinhas', 'maragogi', 'maceio', 'joao-pessoa', 'pipa']),
    aeropuertoEntrada: 'REC',
    aeropuertoSalida: 'NAT',
    resumen: 'La gran ruta del litoral nordestino: eje sur Recife → Porto de Galinhas → Maragogi → Maceió (8 días por tierra) + João Pessoa + Pipa (acantilados, delfines y el mejor ambiente del RN). Dos aeropuertos: entrada por Recife (REC), salida por Natal (NAT). La marea baja define toda la agenda de piscinas naturales.',
    diaADiaJson: JSON.stringify([
      { dia: '1-2', titulo: 'Recife + Olinda', descripcion: 'REC → Boa Viagem. Marco Zero, Rua do Bom Jesus, Paço do Frevo. Tarde en Olinda (Alto da Sé, ateliers).' },
      { dia: '3-4', titulo: 'Porto de Galinhas', descripcion: 'Transfer R$150-200. Jangada a piscinas naturales (R$70-100, marea baja). Muro Alto y buggy.' },
      { dia: '5', titulo: 'Praia dos Carneiros + viaje a Maragogi', descripcion: 'Parada en Carneiros (day use R$80-150) de camino a Maragogi.' },
      { dia: '6', titulo: 'Galés de Maragogi', descripcion: 'Catamarán/lancha (R$90-160, marea baja). Tarde en Praia de Antunes.' },
      { dia: '7-8', titulo: 'Maceió', descripcion: 'Transfer 130 km. Piscinas de Pajuçara o day tour Gunga. Sururu y feirinha.' },
      { dia: '9-10', titulo: 'João Pessoa', descripcion: 'Bus o vuelo desde Maceió. Ponta do Seixas (punto más oriental). Piscinas del Picãozinho (marea baja). Litoral sur (Coqueirinho, Tambaba).' },
      { dia: '11-13', titulo: 'Pipa', descripcion: 'Bus+van desde João Pessoa. Baía dos Golfinhos (marea baja, amanecer). Surf en Praia do Madeiro. Mirante Chapadão.' },
      { dia: '14-15', titulo: 'Natal y salida', descripcion: 'Transfer Pipa→Natal. Dunas de Genipabu en buggy (R$350-450). Vuelo desde NAT.' },
    ]),
    presupuestoBaseUsd: 1400,
  },
  {
    slug: 'clasica-15d-rota-das-emocoes',
    titulo: 'Clásica 15 días — Rota das Emoções (Jericoacoara + Delta + Lençóis Maranhenses)',
    duracionDias: 15,
    perfil: 'CLASICA',
    nivelPrecios: 'CARO',
    macroregionesJson: JSON.stringify(['NORDESTE']),
    destinoSlugsJson: JSON.stringify(['fortaleza', 'jericoacoara', 'delta-do-parnaiba', 'lencois-maranhenses']),
    aeropuertoEntrada: 'FOR',
    aeropuertoSalida: 'SLZ',
    resumen: 'La ruta de aventura más espectacular de Brasil: 600+ km por tres estados (Ceará → Piauí → Maranhão) encadenando Jericoacoara, el Delta do Parnaíba y los Lençóis Maranhenses. Vuelo multidestino obligatorio: entrada por Fortaleza (FOR), salida por São Luís (SLZ). Las lagunas de los Lençóis están llenas de mayo/junio a septiembre/octubre.',
    diaADiaJson: JSON.stringify([
      { dia: '1', titulo: 'Llegada a Fortaleza', descripcion: 'FOR → Praia de Iracema/Meireles. Atardecer con crevettes en el Mercado dos Peixes del Mucuripe.' },
      { dia: '2-4', titulo: 'Jericoacoara', descripcion: 'Transfer 4x4 (R$240 pp, ~5h). Atardecer en Duna do Pôr do Sol. Pedra Furada. Lagoa do Paraíso + Lagoa Azul en buggy.' },
      { dia: '5-6', titulo: 'Barra Grande + Delta do Parnaíba', descripcion: 'Transfer 4x4 Jeri→Parnaíba. Noche en Barra Grande (kitesurf). Lancha por el Delta (R$150-250, 4-5h): guarás rojos al atardecer.' },
      { dia: '7', titulo: 'Parnaíba → Atins', descripcion: 'Tramo más duro: 4x4 por dunas y pueblos (R$250-400 pp, 5-6h) hasta Atins, boca de los Lençóis.' },
      { dia: '8-9', titulo: 'Lençóis desde Atins', descripcion: 'Caminata al Canto do Atins: lagunas vírgenes. Almuerzo legendario de camarones. Trekking guiado por el campo de dunas.' },
      { dia: '10', titulo: 'Atins → Barreirinhas', descripcion: 'Lancha voadeira por el río Preguiças (R$100-150, 1h30) con paradas en Caburé y Vassouras.' },
      { dia: '11-12', titulo: 'Barreirinhas — Circuitos Lençóis', descripcion: 'Circuito Lagoa Azul en 4x4 (R$120-150). Circuito Lagoa Bonita: subida a la duna gigante y atardecer sobre el mar de arena (R$130-180).' },
      { dia: '13-14', titulo: 'São Luís', descripcion: 'Van/transfer a São Luís (4h). Centro histórico: azulejos portugueses UNESCO. Casa do Maranhão, arroz de cuxá.' },
      { dia: '15', titulo: 'Salida desde São Luís (SLZ)', descripcion: 'Uber al aeropuerto (R$30-45). Fin de la ruta.' },
    ]),
    presupuestoBaseUsd: 1500,
  },
  {
    slug: 'express-7d-floripa',
    titulo: 'Express 7 días — Florianópolis + Bombinhas',
    duracionDias: 7,
    perfil: 'EXPRESS',
    nivelPrecios: 'MEDIO',
    macroregionesJson: JSON.stringify(['SUL']),
    destinoSlugsJson: JSON.stringify(['florianopolis', 'bombinhas']),
    aeropuertoEntrada: 'FLN',
    aeropuertoSalida: 'FLN',
    resumen: 'La "Isla de la Magia" en 6 días cubriendo los 4 cuadrantes de la isla + 1 día para Bombinhas, la península de aguas más transparentes de Santa Catarina. Base ideal: Lagoa da Conceição — centro geográfico, vida nocturna, restaurantes. Floripa sin auto es lenta; con coche o Uber cunde mucho más.',
    diaADiaJson: JSON.stringify([
      { dia: '1', titulo: 'Llegada + Lagoa da Conceição', descripcion: 'Aeropuerto FLN → Lagoa (R$35-55, 25 min). SUP/kayak en la laguna. Bares del centrinho.' },
      { dia: '2', titulo: 'Este: Praia Mole + Joaquina + Galheta', descripcion: 'Praia Mole (surf, cool). Galheta (naturista, 20 min de trilha). Dunas de Joaquina: sandboard R$30-50.' },
      { dia: '3', titulo: 'Sur salvaje: Campeche o Lagoinha do Leste', descripcion: 'Opción A: Ilha do Campeche (R$150-250, cupos limitados). Opción B: Lagoinha do Leste (trilha 1,5-2,5h, gratis). Ostras en Ribeirão da Ilha (docena R$40-70).' },
      { dia: '4', titulo: 'Norte: Jurerê + Santo Antônio de Lisboa', descripcion: 'Jurerê Internacional (beach clubs). Praia do Forte y Fortaleza de São José (R$20). Atardecer en Santo Antônio de Lisboa.' },
      { dia: '5', titulo: 'Bombinhas', descripcion: 'Auto 1h45 (90 km). Praia da Sepultura (snorkel). Lagoinha. Quatro Ilhas (surf). Mirador Eco 360 (R$30-40). Recomendado dormir 1 noche.' },
      { dia: '6', titulo: 'Barra da Lagoa + Santinho', descripcion: 'Piscinas naturales del canal de Barra da Lagoa. TAMAR tortugas (R$30). Praia do Santinho (inscripciones rupestres).' },
      { dia: '7', titulo: 'Centro + salida', descripcion: 'Mercado Público (pastel de camarão). Ponte Hercílio Luz. Uber al aeropuerto FLN.' },
    ]),
    presupuestoBaseUsd: 580,
  },
  {
    slug: 'express-7d-recife-maragogi',
    titulo: 'Express 7 días — Recife + Porto de Galinhas + Maragogi',
    duracionDias: 7,
    perfil: 'EXPRESS',
    nivelPrecios: 'MEDIO',
    macroregionesJson: JSON.stringify(['NORDESTE']),
    destinoSlugsJson: JSON.stringify(['recife-olinda', 'porto-de-galinhas', 'maragogi']),
    aeropuertoEntrada: 'REC',
    aeropuertoSalida: 'MCZ',
    resumen: 'El combo clásico del litoral sur de Pernambuco bajando al Caribe brasileño de Alagoas: Recife/Olinda histórico, Porto de Galinhas (la playa-pueblo más famosa del Nordeste) y Maragogi. Todo en línea recta hacia el sur, cero vuelos internos. La marea baja define el paseo a las Galés: mirá la tábua de marés antes de fijar fechas.',
    diaADiaJson: JSON.stringify([
      { dia: '1', titulo: 'Llegada a Recife + Boa Viagem', descripcion: 'REC → Boa Viagem (Uber R$15-30). No nadar con marea alta (tiburones reales). Aclimatación.' },
      { dia: '2', titulo: 'Recife Antigo + Olinda', descripcion: 'Marco Zero, Rua do Bom Jesus, Paço do Frevo. Tarde en Olinda: Alto da Sé, ateliers.' },
      { dia: '3-4', titulo: 'Porto de Galinhas', descripcion: 'Transfer R$150-200. Jangada a piscinas naturales (R$70-100, marea baja). Muro Alto. Praia dos Carneiros (day tour R$120-180).' },
      { dia: '5-6', titulo: 'Maragogi', descripcion: 'Transfer PG→Maragogi (R$80-120 compartido). Galés en catamarán con marea baja (R$90-160). Praia de Antunes.' },
      { dia: '7', titulo: 'Salida', descripcion: 'Mañana libre en Antunes. Transfer Maragogi → MCZ (130 km, 2h) o REC (130 km, 2h30).' },
    ]),
    presupuestoBaseUsd: 620,
  },
  {
    slug: 'express-7d-rio-regiao-dos-lagos',
    titulo: 'Express 7 días — Río de Janeiro + Região dos Lagos (Búzios + Arraial do Cabo)',
    duracionDias: 7,
    perfil: 'EXPRESS',
    nivelPrecios: 'CARO',
    macroregionesJson: JSON.stringify(['SUDESTE']),
    destinoSlugsJson: JSON.stringify(['rio-de-janeiro', 'buzios', 'arraial-do-cabo', 'cabo-frio']),
    aeropuertoEntrada: 'GIG',
    aeropuertoSalida: 'GIG',
    resumen: 'La combinación más eficiente para un primer viaje a Brasil con una semana: 4 días en Río (lo imprescindible sin correr) + 3 días en la Região dos Lagos, el Caribe brasileño a 3 horas de bus. Sin vuelos internos: todo por tierra con la Viação 1001. Para quien quiere postal de Río + mar turquesa.',
    diaADiaJson: JSON.stringify([
      { dia: '1', titulo: 'Llegada a Río + Copacabana/Ipanema', descripcion: 'GIG → Zona Sur (Uber R$70-110). Atardecer en Arpoador. Cena en restaurante por kilo (R$40-70).' },
      { dia: '2', titulo: 'Cristo Redentor + Centro + Lapa', descripcion: 'Cristo temprano (tren R$97-120 online). Centro: Escadaria Selarón, Arcos da Lapa. Noche de samba (Lapa).' },
      { dia: '3', titulo: 'Pão de Açúcar + playa', descripcion: 'Pão de Açúcar (R$160-195). Tarde en playa Ipanema Posto 9 o Praia Vermelha.' },
      { dia: '4', titulo: 'Río → Búzios', descripcion: 'Bus Viação 1001 (3h30, R$92-155). Tarde en Geribá (surf) o Ferradura (familia). Rua das Pedras de noche.' },
      { dia: '5', titulo: 'Búzios completo', descripcion: 'Tour en escuna (R$100-180) por Ilha Feia, Tartaruga, João Fernandes. Alternativa: buggy R$250-350/día.' },
      { dia: '6', titulo: 'Búzios → Arraial do Cabo', descripcion: 'Van a Arraial (1h). Paseo de barco (R$100-180 + taxa R$10-15 efectivo): Praia do Farol, Prainhas, Gruta Azul. Subida al Pontal do Atalaia.' },
      { dia: '7', titulo: 'Cabo Frio + regreso a Río', descripcion: 'Praia do Forte (7 km). Bus 1001 Cabo Frio→Río (3h, R$80-120) + vuelo internacional.' },
    ]),
    presupuestoBaseUsd: 650,
  },
];

// ─── Logistica Items ──────────────────────────────────────────────────────────

const logisticaItems = [
  {
    slug: 'clima-cuando-viajar',
    titulo: 'Clima en Brasil — Cuándo viajar por región',
    categoria: 'CLIMA',
    orden: 1,
    contenido: `Brasil no tiene "una" mejor época. Es un país de dimensión continental con cinco macroregiones y climas que se comportan al revés entre sí. El error clásico: ir en julio porque "es verano" sin mirar qué región se visita.

**NORDESTE (Salvador, Recife, Fortaleza, Natal, Maceió, Jericoacoara, Pipa):** Temperatura estable 27-31°C. El tema NO es la temperatura, es la lluvia. Temporada de lluvias: abril-julio (pico mayo-julio). Mejor ventana: agosto-enero. Excepción: Lençóis Maranhenses — las lagunas están llenas de junio a septiembre (se llenan CON la lluvia de ene-may). Veredicto: septiembre-octubre es el punto dulce.

**SUDESTE (Río, São Paulo, Paraty, Ilha Grande):** Verano (dic-mar): 35-40°C de sensación en Río, humedad brutal, tormentas. Invierno (jun-ago): 22-26°C en Río, cielos despejados, casi no llueve. Mejor ventana: abril-mayo y agosto-octubre.

**SUR (Florianópolis, Gramado, Cataratas de Iguazú):** Cuatro estaciones reales. Floripa en julio NO es destino de playa (8-15°C). Temporada de playa: diciembre-marzo. Gramado tiene temporada alta en invierno (jun-ago) y Natal Luz (oct-ene).

**NORTE / AMAZONÍA (Manaos, Alter do Chão):** Alter do Chão solo existe de agosto a diciembre (playas fluviales emergen en aguas bajas). Lluvias intensas dic-may.

**CENTRO-OESTE (Pantanal, Bonito):** Mejor fauna mayo-septiembre (seco). Pantanal inundado oct-abril.`,
  },
  {
    slug: 'dinero-pix',
    titulo: 'Dinero en Brasil 2026 — Pix para extranjeros',
    categoria: 'DINERO',
    orden: 2,
    contenido: `Brasil es el país más cashless de América Latina. Pix se usa para todo: agua de coco en la playa hasta alquiler. Con tarjeta extranjera clásica se pierde 3-8% por operación entre spread y comisiones.

**¿Puede un extranjero usar Pix? SÍ, con las apps correctas:**

Para argentinos: Belo (0-1% + spread, promos frecuentes de 0%), Prex (tarjeta prepaga + Pix, spread ~2-3%), Mercado Pago (habilitó QR Pix para Argentina).

Para todos (España, México, Chile, etc.): Wise (conversión al tipo medio + fee 0,4-0,7%, la más barata y transparente), Revolut (tipo interbancario, +1% fines de semana).

**Recomendación sin filtro:** dos opciones de Pix instaladas y fondeadas ANTES de viajar (ej. Wise + Belo). Registrarse con KYC desde el país de origen (puede tardar 24-72h).

**Tarjetas:** siempre pagar en reales (BRL) en el datáfono, nunca en tu moneda — la conversión dinámica (DCC) lleva 5-10% escondido.

**Efectivo:** R$200-400 (USD 40-80) encima por semana, en billetes chicos (10, 20, 50). Para propinas, baños, quioscos sin señal, emergencias.

**Cajeros (ATM):** Bradesco y Banco24Horas aceptan tarjetas internacionales. Tarifa de retiro: R$15-30 por operación del banco local + comisión del banco emisor.`,
  },
  {
    slug: 'documentacion-entrada',
    titulo: 'Documentación y requisitos de entrada a Brasil 2026',
    categoria: 'DOCUMENTACION',
    orden: 3,
    contenido: `Para hispanohablantes, Brasil es de los países más fáciles del mundo para entrar. Los problemas evitables: DNI deteriorado/vencido, pasaporte con menos de 6 meses de validez, no poder demostrar pasaje de salida.

**Por nacionalidad:**
- Argentina, Chile, Uruguay, Paraguay, Bolivia: DNI vigente (o pasaporte). No visa. 90 días + prórroga 90.
- Colombia, México, España, Ecuador, Venezuela, Perú: Pasaporte obligatorio. No visa. 90 días.
- Regla simple: Mercosur pleno + asociados fronterizos = DNI. Todos los demás = pasaporte. Nadie necesita visa de turista.

**DNI Argentina:** El DNI tarjeta sirve. La libreta celeste vieja y el DNI "en trámite" NO sirven. Las aerolíneas exigen el físico, no el digital.

**Pasaporte:** Brasil formalmente exige validez durante la estadía, pero las aerolíneas suelen exigir 6 meses. Si vence en menos de 6 meses, renovar antes de comprar el vuelo.

**Estadía:** 90 días, prorrogables 90 más ante la Policía Federal (tasa ~R$110). Máximo 180 días por año. Multa por sobreestadía: R$100/día, tope R$10.000.

**Qué puede pedir Migraciones:** pasaje de salida (la aerolínea casi seguro lo exige), medios económicos, reserva de alojamiento de las primeras noches.

**Vacuna de fiebre amarilla:** Obligatoria para viajar a Mato Grosso do Sul, Mato Grosso, Amazonas, Pará, Rondônia, Acre, Amapá, Roraima y partes de Goiás. Recomendada para el Pantanal y la Amazonía. No obligatoria para Nordeste, Río, São Paulo y la mayoría del Sur.`,
  },
  {
    slug: 'conectividad-seguridad',
    titulo: 'Conectividad y seguridad real en Brasil 2026',
    categoria: 'CONECTIVIDAD',
    orden: 4,
    contenido: `En Brasil el celular es tu billetera (Pix), transporte (Uber/99) y mapa. Por eso mismo es EL objeto más robado a turistas.

**CONECTIVIDAD — Chip local vs eSIM:**

Chip físico local (más barato por GB): TIM (~R$25-35, 1,5-3 GB/7 días), Claro (~R$45, 12 GB + WhatsApp ilimitado/30 días), Vivo (~R$55, 25 GB/30 días). Comprar en tiendas oficiales de operadoras en shoppings (no puestos del aeropuerto: mismo chip al doble). Vivo tiene mejor cobertura en zonas remotas.

eSIM: Airalo 5 GB/30 días ~USD 12-16. Estrategia ganadora para 2+ semanas: eSIM barata para aterrizar + chip físico de Claro/Vivo al día 1-2 en un shopping. Total ~USD 15 el mes.

**SEGURIDAD — Sin paranoia y sin ingenuidad:**

El robo dominante es el arrebato de celular, a pie o en moto. No caminar por la vereda mirando el teléfono. En la playa: celular dentro de bolsa estanca, no sobre la toalla.

Reglas de playa: no dejar nada solo. Las corrientes de resaca (valas) en Copacabana/Ipanema son fuertes; bañarse solo donde hay bandera y salvavidas.

Reglas nocturnas: Uber puerta a puerta en la noche, nunca caminando con teléfono a la vista. No entrar a favelas por tu cuenta.

Configurar antes del viaje: bloqueo biométrico, Find my phone, PIN del chip. Activar biometría en todas las apps de pago.

Zonas a evitar de noche: centro vacío de Río (Lapa es excepción), calles desiertas de Santa Teresa, São Paulo centro tras el cierre comercial.`,
  },
];

// ─── Seed ─────────────────────────────────────────────────────────────────────

async function seedDestinations(token) {
  console.log(`\nCreating ${destinations.length} destinations...`);
  let ok = 0, fail = 0;
  for (const d of destinations) {
    try {
      const res = await gql(token, CREATE_DESTINATION, {
        input: {
          slug: d.slug,
          nombre: d.nombre,
          estado: d.estado,
          estadoSigla: d.estadoSigla,
          macroregion: d.macroregion,
          corredor: d.corredor,
          lat: d.lat,
          lon: d.lon,
          aeropuerto: d.aeropuerto,
          diasIdeales: typeof d.diasIdeales === 'string' ? parseInt(d.diasIdeales) : d.diasIdeales,
          nivelPrecios: d.nivelPrecios,
          estilosJson: d.estilosJson,
          mejorEpoca: d.mejorEpoca,
          resumen: d.resumen,
          comoLlegar: d.comoLlegar,
          loQueNadieTeCuenta: d.loQueNadieTeCuenta,
        },
      });
      console.log(`  ✓ ${res.createDestination.slug}`);
      ok++;
    } catch (err) {
      console.error(`  ✗ ${d.slug}: ${err.message.slice(0, 120)}`);
      fail++;
    }
  }
  console.log(`  Destinations: ${ok} ok, ${fail} failed`);
}

async function seedRutas(token) {
  console.log(`\nCreating ${rutas.length} rutas...`);
  let ok = 0, fail = 0;
  for (const r of rutas) {
    try {
      const res = await gql(token, CREATE_RUTA, {
        input: {
          titulo: r.titulo,
          dias: r.duracionDias,
          perfil: r.perfil,
          macroregionesJson: r.macroregionesJson,
          destinoSlugsJson: r.destinoSlugsJson,
          descripcion: r.resumen,
          diaADiaJson: r.diaADiaJson,
          presupuestoBaseUSD: r.presupuestoBaseUsd,
          tips: r.tips,
        },
      });
      console.log(`  ✓ ${res.createRuta.titulo}`);
      ok++;
    } catch (err) {
      console.error(`  ✗ ${r.slug}: ${err.message.slice(0, 120)}`);
      fail++;
    }
  }
  console.log(`  Rutas: ${ok} ok, ${fail} failed`);
}

async function seedLogistica(token) {
  console.log(`\nCreating ${logisticaItems.length} logistica items...`);
  let ok = 0, fail = 0;
  for (const l of logisticaItems) {
    try {
      const res = await gql(token, CREATE_LOGISTICA, {
        input: {
          titulo: l.titulo,
          categoria: l.categoria,
          orden: l.orden,
          contenido: l.contenido,
        },
      });
      console.log(`  ✓ ${res.createLogisticaItem.titulo}`);
      ok++;
    } catch (err) {
      console.error(`  ✗ ${l.slug}: ${err.message.slice(0, 120)}`);
      fail++;
    }
  }
  console.log(`  Logistica: ${ok} ok, ${fail} failed`);
}

async function main() {
  console.log('Authenticating with Cognito...');
  const token = await getToken();
  console.log('Token obtained.');

  await seedDestinations(token);
  await seedRutas(token);
  await seedLogistica(token);

  console.log('\nSeed complete.');
}

main().catch((err) => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
