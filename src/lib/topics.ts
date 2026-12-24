/**
 * Catálogo de temas de aprendizaje con micro-lecciones interactivas,
 * hotspots 3D y retos locales de respaldo. Contenido original redactado a
 * partir de fuentes públicas consultadas; cada tema cita su fuente sin copiar
 * el texto.
 */

export type TopicArea = 'tecnologia' | 'ciencias' | 'humanidades';

export interface TopicHotspot {
  id: string;
  label: string;
  summary: string;
  position: string;
  normal: string;
}

export interface TopicChallenge {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface Topic {
  id: string;
  label: string;
  area: TopicArea;
  /** Nombre de un ícono existente en IconName. */
  icon: string;
  what: string;
  how: string;
  example: string;
  /** Modelo 3D interactivo servido desde /public/models. */
  model: string;
  /** Vista previa estática por si WebGL no está disponible. */
  preview: string;
  source: { label: string; url: string };
  hotspots: TopicHotspot[];
  fallbackChallenges: TopicChallenge[];
  suggestedPrompt: string;
}

export const AREAS: Array<{ id: TopicArea; label: string; description: string }> = [
  {
    id: 'tecnologia',
    label: 'Tecnología',
    description: 'Cómo funcionan las máquinas y la inteligencia artificial.',
  },
  {
    id: 'ciencias',
    label: 'Ciencias',
    description: 'Las leyes de la naturaleza y los métodos para estudiarla.',
  },
  {
    id: 'humanidades',
    label: 'Humanidades',
    description: 'Cultura, sociedad y la forma en que entendemos el pasado.',
  },
];

export const TOPICS: Topic[] = [
  {
    id: 'motores-reaccion',
    model: '/models/motor-reaccion.glb',
    preview: '/models/preview/motor-reaccion.webp',
    label: 'Motores de reacción',
    area: 'tecnologia',
    icon: 'settings',
    what: 'Un motor de reacción genera empuje expulsando un chorro de fluido a alta velocidad. Su principio es la tercera ley de Newton: al acelerar el gas hacia atrás, el motor recibe un empuje hacia delante. Incluye turborreactores, turbofanes, estatorreactores y motores cohete.',
    how: 'En un turborreactor el aire entra por la toma, se comprime, se mezcla con combustible y arde en la cámara de combustión. Los gases calientes mueven la turbina —que acciona el compresor— y salen por la tobera a gran velocidad. La turbina extrae solo parte de la energía: el resto se convierte en empuje.',
    example: 'El turbofán de un avión de línea mueve un gran flujo de aire a menor velocidad: es más silencioso y eficiente en vuelo subsónico que un reactor puro.',
    source: {
      label: 'Wikipedia: Motor de reacción',
      url: 'https://es.wikipedia.org/wiki/Motor_de_reacci%C3%B3n',
    },
    hotspots: [
      {
        id: 'toma-compresor',
        label: 'Compresor',
        summary: 'Aumenta la presión del aire entrante para que la combustión sea más eficiente.',
        position: '-0.35m 0.08m 0.25m',
        normal: '0 1 0',
      },
      {
        id: 'camara',
        label: 'Cámara de combustión',
        summary: 'Mezcla aire comprimido con combustible y genera gases calientes a alta energía.',
        position: '0m 0.12m 0.25m',
        normal: '0 1 0',
      },
      {
        id: 'tobera',
        label: 'Tobera',
        summary: 'Acelera los gases hacia atrás para producir el empuje hacia delante.',
        position: '0.35m 0.05m 0.25m',
        normal: '0 1 0',
      },
    ],
    fallbackChallenges: [
      {
        id: 'mr-1',
        prompt: '¿Qué ley física explica principalmente el empuje de un motor de reacción?',
        options: [
          'Tercera ley de Newton (acción y reacción)',
          'Ley de conservación de la carga eléctrica',
          'Primera ley de la óptica geométrica',
          'Principio de Arquímedes',
        ],
        correctIndex: 0,
        hint: 'Pensá en qué ocurre cuando el motor acelera gases hacia atrás.',
        explanation: 'Al expulsar gases hacia atrás, el motor recibe una fuerza igual y opuesta hacia delante.',
      },
      {
        id: 'mr-2',
        prompt: '¿Para qué sirve la turbina dentro de un turborreactor?',
        options: [
          'Para enfriar las alas del avión',
          'Para extraer parte de la energía de los gases y accionar el compresor',
          'Para frenar completamente el aire antes de salir',
          'Para almacenar el combustible líquido',
        ],
        correctIndex: 1,
        hint: 'Recordá que el compresor necesita energía mecánica para girar.',
        explanation: 'La turbina aprovecha una fracción de la energía de los gases calientes para mover el compresor; el resto se convierte en empuje.',
      },
    ],
    suggestedPrompt: 'Explícame paso a paso la diferencia entre un turborreactor y un turbofán con un ejemplo cotidiano.',
  },
  {
    id: 'computacion',
    model: '/models/computacion.glb',
    preview: '/models/preview/computacion.webp',
    label: 'Computación',
    area: 'tecnologia',
    icon: 'monitor',
    what: 'Las ciencias de la computación estudian los fundamentos teóricos de la información y el cómputo, y sus aplicaciones prácticas. Su pregunta central, según Peter Denning, es: ¿qué puede ser automatizado eficientemente?',
    how: 'Se organizan alrededor de los procesos algorítmicos: análisis de algoritmos y estructuras de datos, teoría de la computación, lenguajes de programación y áreas aplicadas como inteligencia artificial, redes y bases de datos. Un algoritmo es una secuencia finita de pasos que transforma una entrada en una salida.',
    example: 'Ordenar una lista de nombres parece trivial, pero elegir el algoritmo adecuado —como ordenación rápida en vez de burbuja— cambia radicalmente el tiempo cuando la lista tiene millones de entradas.',
    source: {
      label: 'Wikipedia: Ciencias de la computación',
      url: 'https://es.wikipedia.org/wiki/Ciencias_de_la_computaci%C3%B3n',
    },
    hotspots: [
      {
        id: 'entrada',
        label: 'Entrada (Input)',
        summary: 'Datos iniciales que recibe un algoritmo antes de procesarlos.',
        position: '-0.3m 0.12m 0.25m',
        normal: '0 1 0',
      },
      {
        id: 'algoritmo',
        label: 'Proceso algorítmico',
        summary: 'Secuencia finita y clara de pasos que transforma los datos.',
        position: '0m 0.18m 0.25m',
        normal: '0 1 0',
      },
      {
        id: 'salida',
        label: 'Salida (Output)',
        summary: 'Resultado obtenido al completar las instrucciones del algoritmo.',
        position: '0.3m 0.12m 0.25m',
        normal: '0 1 0',
      },
    ],
    fallbackChallenges: [
      {
        id: 'comp-1',
        prompt: '¿Qué define mejor a un algoritmo?',
        options: [
          'Un componente físico de la computadora',
          'Una secuencia finita de pasos que transforma una entrada en una salida',
          'Cualquier archivo guardado en la nube',
          'Un tipo de memoria temporal',
        ],
        correctIndex: 1,
        hint: 'Pensalo como una receta precisa que siempre termina.',
        explanation: 'Un algoritmo es una lista finita de instrucciones definidas para resolver un problema a partir de datos de entrada.',
      },
      {
        id: 'comp-2',
        prompt: '¿Por qué importa elegir un algoritmo eficiente al ordenar millones de datos?',
        options: [
          'Porque ocupa siempre el mismo tiempo sin importar el método',
          'Porque cambia drásticamente el tiempo y los recursos necesarios',
          'Porque elimina la necesidad de datos de entrada',
          'Porque solo funciona en pantallas grandes',
        ],
        correctIndex: 1,
        hint: 'Compará burbuja frente a ordenación rápida en listas muy grandes.',
        explanation: 'Con pocos datos la diferencia casi no se nota, pero con millones de elementos la complejidad del algoritmo define si tarda milisegundos u horas.',
      },
    ],
    suggestedPrompt: 'Ayúdame a entender con un ejemplo visual la diferencia entre ordenación burbuja y quicksort.',
  },
  {
    id: 'inteligencia-artificial',
    model: '/models/inteligencia-artificial.glb',
    preview: '/models/preview/inteligencia-artificial.webp',
    label: 'Inteligencia artificial',
    area: 'tecnologia',
    icon: 'sparkles',
    what: 'La inteligencia artificial es una disciplina de la computación que crea sistemas capaces de imitar funciones cognitivas humanas: percibir, razonar, aprender y resolver problemas.',
    how: 'La IA moderna se apoya en aprendizaje automático: en lugar de programar reglas a mano, el sistema ajusta sus parámetros a partir de datos. Las redes neuronales artificiales, el procesamiento de lenguaje natural y la visión por computadora son algunas de sus herramientas. Se distingue la IA débil —tareas específicas— de la IA general, aún hipotética.',
    example: 'Un asistente virtual que transcribe tu voz, interpreta la intención y responde combina reconocimiento de habla, comprensión del lenguaje y generación de texto.',
    source: {
      label: 'Wikipedia: Inteligencia artificial',
      url: 'https://es.wikipedia.org/wiki/Inteligencia_artificial',
    },
    hotspots: [
      {
        id: 'datos',
        label: 'Datos de entrenamiento',
        summary: 'Ejemplos a partir de los cuales el modelo encuentra patrones.',
        position: '-0.28m 0.14m 0.25m',
        normal: '0 1 0',
      },
      {
        id: 'red',
        label: 'Red / Modelo',
        summary: 'Ajusta parámetros matemáticos para mejorar sus predicciones.',
        position: '0m 0.2m 0.25m',
        normal: '0 1 0',
      },
      {
        id: 'inferencia',
        label: 'Predicción',
        summary: 'Aplica lo aprendido a una pregunta, imagen o audio nuevo.',
        position: '0.28m 0.14m 0.25m',
        normal: '0 1 0',
      },
    ],
    fallbackChallenges: [
      {
        id: 'ia-1',
        prompt: '¿Qué diferencia al aprendizaje automático de la programación tradicional?',
        options: [
          'No usa computadoras ni datos',
          'Ajusta sus parámetros a partir de datos en lugar de seguir solo reglas escritas a mano',
          'Solo puede resolver sumas simples',
          'Equivale siempre a inteligencia artificial general',
        ],
        correctIndex: 1,
        hint: 'Pensá en cómo aprende a reconocer un gato en fotos.',
        explanation: 'En aprendizaje automático el sistema extrae patrones de los datos y ajusta parámetros para generalizar a casos nuevos.',
      },
      {
        id: 'ia-2',
        prompt: '¿Qué es la llamada “IA débil”?',
        options: [
          'Un sistema diseñado para tareas específicas',
          'Una computadora sin conexión a internet',
          'Un programa con errores de sintaxis',
          'Un sistema capaz de resolver cualquier tarea humana sin entrenamiento',
        ],
        correctIndex: 0,
        hint: 'Es el tipo de IA que ya usamos todos los días.',
        explanation: 'La IA débil (o estrecha) se especializa en tareas concretas como traducir texto o reconocer voz.',
      },
    ],
    suggestedPrompt: 'Explícame cómo aprende una red neuronal sencilla usando una analogía de examen escolar.',
  },
  {
    id: 'fisica',
    model: '/models/fisica.glb',
    preview: '/models/preview/fisica.webp',
    label: 'Física',
    area: 'ciencias',
    icon: 'atom',
    what: 'La física es la ciencia natural que estudia la materia, la energía, la fuerza, el movimiento y el espacio-tiempo, desde las partículas subatómicas hasta el origen del universo.',
    how: 'Formula leyes matemáticas que describen cómo se comporta la naturaleza y las contrasta con experimentos. Newton unificó la caída de los cuerpos y el movimiento planetario con la gravedad; Faraday unió electricidad y magnetismo; Einstein reformuló el espacio y el tiempo con la relatividad.',
    example: 'Al frenar un auto, la segunda ley de Newton (F = m·a) permite calcular la fuerza de frenado necesaria según la masa y la desaceleración.',
    source: {
      label: 'Wikipedia: Física',
      url: 'https://es.wikipedia.org/wiki/F%C3%ADsica',
    },
    hotspots: [
      {
        id: 'nucleo',
        label: 'Materia y núcleo',
        summary: 'Concentra casi toda la masa del átomo y define su identidad química.',
        position: '0m 0.08m 0.25m',
        normal: '0 1 0',
      },
      {
        id: 'orbitas',
        label: 'Energía e interacción',
        summary: 'Las fuerzas determinan cómo cambian la energía y el movimiento de los cuerpos.',
        position: '0.25m 0.18m 0.25m',
        normal: '0 1 0',
      },
      {
        id: 'leyes',
        label: 'Leyes verificables',
        summary: 'Toda hipótesis física se expresa en ecuaciones y se contrasta con experimentos.',
        position: '-0.25m 0.18m 0.25m',
        normal: '0 1 0',
      },
    ],
    fallbackChallenges: [
      {
        id: 'fis-1',
        prompt: 'Según F = m·a, si la masa no cambia y duplicas la fuerza neta, ¿qué pasa con la aceleración?',
        options: [
          'Se reduce a la mitad',
          'Permanece igual',
          'Se duplica',
          'Se vuelve cero',
        ],
        correctIndex: 2,
        hint: 'F y a son directamente proporcionales cuando m es constante.',
        explanation: 'Al mantener la masa constante, duplicar la fuerza neta duplica la aceleración.',
      },
      {
        id: 'fis-2',
        prompt: '¿Qué científico unificó electricidad y magnetismo en el electromagnetismo clásico?',
        options: [
          'Michael Faraday (junto con el desarrollo matemático posterior)',
          'Pitágoras',
          'Heródoto',
          'Adam Smith',
        ],
        correctIndex: 0,
        hint: 'Fue clave en el descubrimiento de la inducción electromagnética.',
        explanation: 'Faraday demostró la relación entre electricidad y magnetismo mediante experimentos de inducción.',
      },
    ],
    suggestedPrompt: 'Ponme 2 problemas cortos de F = m·a paso a paso para practicar para mi examen.',
  },
  {
    id: 'ciencias-naturales',
    model: '/models/ciencias-naturales.glb',
    preview: '/models/preview/ciencias-naturales.webp',
    label: 'Ciencias naturales',
    area: 'ciencias',
    icon: 'flask',
    what: 'Las ciencias naturales estudian la naturaleza mediante el método científico empírico-analítico. Se dividen clásicamente en cinco ramas: física, química, astronomía, geología y biología.',
    how: 'Observan, formulan hipótesis, experimentan y contrastan resultados. Sus fronteras son difusas: de la física nacen la astrofísica y la biofísica; de la química, la bioquímica y la geoquímica. La ciencia ambiental integra componentes físicos, químicos y biológicos.',
    example: 'El cambio climático se estudia combinando física de la atmósfera, química del carbono y biología de los ecosistemas: un problema típicamente interdisciplinar.',
    source: {
      label: 'Wikipedia: Ciencias naturales',
      url: 'https://es.wikipedia.org/wiki/Ciencias_naturales',
    },
    hotspots: [
      {
        id: 'hipotesis',
        label: 'Hipótesis',
        summary: 'Explicación provisional que puede ponerse a prueba con experimentos.',
        position: '-0.25m 0.14m 0.25m',
        normal: '0 1 0',
      },
      {
        id: 'experimento',
        label: 'Experimentación',
        summary: 'Controla variables para comprobar si los datos apoyan o refutan la hipótesis.',
        position: '0m 0.18m 0.25m',
        normal: '0 1 0',
      },
      {
        id: 'interdisciplina',
        label: 'Interdisciplina',
        summary: 'Las fronteras entre biología, química y física se cruzan en problemas reales.',
        position: '0.25m 0.14m 0.25m',
        normal: '0 1 0',
      },
    ],
    fallbackChallenges: [
      {
        id: 'cn-1',
        prompt: '¿Qué caracteriza principalmente al método científico en las ciencias naturales?',
        options: [
          'Aceptar afirmaciones sin contrastarlas',
          'Observar, formular hipótesis, experimentar y contrastar resultados',
          'Usar solo opiniones personales',
          'Separar por completo las ramas científicas entre sí',
        ],
        correctIndex: 1,
        hint: 'Pensá en el paso que diferencia una idea de una evidencia.',
        explanation: 'Las ciencias naturales contrastan hipótesis con observaciones y experimentos reproducibles.',
      },
      {
        id: 'cn-2',
        prompt: '¿Por qué el cambio climático se considera un problema interdisciplinar?',
        options: [
          'Porque solo involucra astronomía',
          'Porque combina física, química y biología, entre otras disciplinas',
          'Porque no puede medirse con datos',
          'Porque pertenece únicamente a la literatura',
        ],
        correctIndex: 1,
        hint: 'Pensá en atmósfera, carbono y ecosistemas al mismo tiempo.',
        explanation: 'Entender el clima exige integrar procesos físicos, reacciones químicas y respuestas biológicas.',
      },
    ],
    suggestedPrompt: 'Dame un ejemplo concreto de experimento escolar siguiendo todos los pasos del método científico.',
  },
  {
    id: 'artes',
    model: '/models/artes.glb',
    preview: '/models/preview/artes.webp',
    label: 'Artes',
    area: 'humanidades',
    icon: 'image',
    what: 'El arte es una actividad o producto humano con finalidad estética y comunicativa: expresa ideas, emociones y una visión del mundo mediante recursos plásticos, sonoros, lingüísticos o corporales.',
    how: 'Su definición es abierta y ha cambiado con cada época: de la destreza artesanal griega a las bellas artes del Renacimiento, y del arte moderno —que explora el mundo interior— a formas contemporáneas como el cine, el cómic o los videojuegos.',
    example: "Mirar 'Las Meninas' de Velázquez no es solo ver una escena: es estudiar cómo el pintor se incluye a sí mismo y juega con la mirada del espectador.",
    source: {
      label: 'Wikipedia: Arte',
      url: 'https://es.wikipedia.org/wiki/Arte',
    },
    hotspots: [
      {
        id: 'composicion',
        label: 'Composición',
        summary: 'Cómo se organizan formas, luces y colores para guiar la mirada.',
        position: '-0.25m 0.14m 0.25m',
        normal: '0 1 0',
      },
      {
        id: 'contexto',
        label: 'Contexto histórico',
        summary: 'Cada época redefine qué se considera arte y qué busca comunicar.',
        position: '0m 0.2m 0.25m',
        normal: '0 1 0',
      },
      {
        id: 'expresion',
        label: 'Intención comunicativa',
        summary: 'El arte transmite emociones, preguntas o críticas al espectador.',
        position: '0.25m 0.14m 0.25m',
        normal: '0 1 0',
      },
    ],
    fallbackChallenges: [
      {
        id: 'art-1',
        prompt: '¿Qué demuestra que la definición de arte es abierta?',
        options: [
          'Que solo la pintura al óleo es arte',
          'Que ha cambiado con cada época e incluye hoy medios como cine, cómic o videojuegos',
          'Que nunca tiene finalidad comunicativa',
          'Que todas las obras deben ser idénticas',
        ],
        correctIndex: 1,
        hint: 'Compará la visión griega antigua con la contemporánea.',
        explanation: 'A lo largo de la historia se han incorporado nuevos lenguajes expresivos a lo que consideramos arte.',
      },
      {
        id: 'art-2',
        prompt: '¿Qué hace especialmente interesante a “Las Meninas” de Velázquez?',
        options: [
          'Que el pintor se incluye a sí mismo y juega con la mirada del espectador',
          'Que fue pintada con gráficos digitales',
          'Que no contiene figuras humanas',
          'Que carece de perspectiva',
        ],
        correctIndex: 0,
        hint: 'Fijate quién aparece pintando dentro del propio cuadro.',
        explanation: 'Velázquez rompe la frontera entre obra y espectador al aparecer en la escena y mirar hacia afuera.',
      },
    ],
    suggestedPrompt: 'Guíame para analizar una obra de arte en 4 preguntas clave para clase de humanidades.',
  },
  {
    id: 'historia',
    model: '/models/historia.glb',
    preview: '/models/preview/historia.webp',
    label: 'Historia',
    area: 'humanidades',
    icon: 'calendar',
    what: 'La historia es la narración y el estudio del pasado humano. Como disciplina, investiga los hechos y procesos ocurridos e intenta interpretarlos con la mayor objetividad posible.',
    how: 'El historiador trabaja con fuentes: documentos escritos, restos arqueológicos, testimonios orales e imágenes. Las contrasta críticamente y las sitúa en contexto. Se organiza por periodos —prehistoria, antigua, media, moderna y contemporánea— y por áreas como la política, la economía o la cultura.',
    example: 'La caída del Imperio romano no se explica con un solo hecho: se cruzan datos militares, fiscales, climáticos y sociales de distintas fuentes.',
    source: {
      label: 'Wikipedia: Historia',
      url: 'https://es.wikipedia.org/wiki/Historia',
    },
    hotspots: [
      {
        id: 'fuentes',
        label: 'Fuentes históricas',
        summary: 'Documentos, objetos y testimonios que permiten reconstruir el pasado.',
        position: '-0.25m 0.14m 0.25m',
        normal: '0 1 0',
      },
      {
        id: 'contraste',
        label: 'Crítica y contexto',
        summary: 'Se cruzan varias fuentes para detectar sesgos y entender la época.',
        position: '0m 0.2m 0.25m',
        normal: '0 1 0',
      },
      {
        id: 'periodos',
        label: 'Periodización',
        summary: 'Divide el tiempo en edades para estudiar cambios y continuidades.',
        position: '0.25m 0.14m 0.25m',
        normal: '0 1 0',
      },
    ],
    fallbackChallenges: [
      {
        id: 'his-1',
        prompt: '¿Cómo trabaja un historiador para interpretar un hecho del pasado?',
        options: [
          'Se basa siempre en una sola versión',
          'Contrasta críticamente distintas fuentes y las sitúa en contexto',
          'Ignora restos arqueológicos y documentos escritos',
          'Estudia solo eventos ocurridos este año',
        ],
        correctIndex: 1,
        hint: 'Pensá en qué ocurre si una fuente tiene sesgo.',
        explanation: 'Contrastar fuentes primarias y secundarias reduce errores y permite comprender procesos complejos.',
      },
      {
        id: 'his-2',
        prompt: '¿Por qué la caída del Imperio romano es un proceso multicausal?',
        options: [
          'Porque ocurrió en un único día sin antecedentes',
          'Porque intervienen factores militares, fiscales, climáticos y sociales',
          'Porque no existen registros de esa época',
          'Porque solo dependió del clima',
        ],
        correctIndex: 1,
        hint: 'En historia rara vez un gran cambio tiene una sola causa.',
        explanation: 'Los grandes procesos históricos combinan múltiples factores interrelacionados a lo largo del tiempo.',
      },
    ],
    suggestedPrompt: 'Explícame la diferencia entre fuente primaria y secundaria con un ejemplo fácil de recordar.',
  },
  {
    id: 'economia',
    model: '/models/economia.glb',
    preview: '/models/preview/economia.webp',
    label: 'Economía',
    area: 'humanidades',
    icon: 'chart',
    what: 'La economía estudia cómo se producen, distribuyen, comercian y consumen bienes y servicios. En sentido estricto, es la asignación de recursos escasos para satisfacer necesidades.',
    how: 'Adam Smith formuló la idea de que los precios surgen de la interacción entre oferta y demanda y que la división del trabajo aumenta la productividad. La microeconomía analiza a consumidores y empresas; la macroeconomía estudia el conjunto de la economía: inflación, desempleo y crecimiento.',
    example: 'Si sube el precio del café, la demanda suele bajar y los productores tienden a ofrecer más: esa interacción mueve el precio hacia un equilibrio.',
    source: {
      label: 'Wikipedia: Economía',
      url: 'https://es.wikipedia.org/wiki/Econom%C3%ADa',
    },
    hotspots: [
      {
        id: 'oferta',
        label: 'Oferta',
        summary: 'Cantidad de bienes o servicios que los productores desean vender a cada precio.',
        position: '-0.25m 0.14m 0.25m',
        normal: '0 1 0',
      },
      {
        id: 'equilibrio',
        label: 'Equilibrio',
        summary: 'Punto donde la cantidad ofrecida coincide con la cantidad demandada.',
        position: '0m 0.2m 0.25m',
        normal: '0 1 0',
      },
      {
        id: 'demanda',
        label: 'Demanda',
        summary: 'Cantidad que los consumidores están dispuestos a comprar según el precio.',
        position: '0.25m 0.14m 0.25m',
        normal: '0 1 0',
      },
    ],
    fallbackChallenges: [
      {
        id: 'eco-1',
        prompt: 'Si sube el precio de un bien como el café, ¿qué suele ocurrir con la demanda y la oferta?',
        options: [
          'La demanda sube y la oferta baja',
          'La demanda baja y la oferta tiende a subir',
          'Ambas desaparecen de inmediato',
          'Nunca cambian con el precio',
        ],
        correctIndex: 1,
        hint: 'Pensalo tanto desde el lado del comprador como del productor.',
        explanation: 'Un precio más alto desalienta parte del consumo pero incentiva a los productores a ofrecer más.',
      },
      {
        id: 'eco-2',
        prompt: '¿Qué estudia la macroeconomía?',
        options: [
          'Solo el presupuesto de una tienda pequeña',
          'El conjunto de la economía: inflación, desempleo y crecimiento',
          'Únicamente cómo diseñar publicidad',
          'Solo las decisiones individuales de un comprador',
        ],
        correctIndex: 1,
        hint: 'Diferencia “micro” (individual) de “macro” (conjunto).',
        explanation: 'La macroeconomía analiza variables agregadas de un país o región, mientras la microeconomía estudia consumidores y empresas.',
      },
    ],
    suggestedPrompt: 'Explícame oferta, demanda y equilibrio de mercado con un ejemplo simple de entradas de concierto.',
  },
];

export function topicsByArea(area: TopicArea): Topic[] {
  return TOPICS.filter((topic) => topic.area === area);
}
