import { FSI_DIR } from './library.ts'

/**
 * Real transcripts for the FSI "Spanish Headstart for Puerto Rico" audio
 * course (1982, public domain — see `library.ts`'s `fsi-headstart-pr`
 * entry). Hand-transcribed from the course's own student-text PDF (OCR'd,
 * so the original scan's occasional noise — "C6mo" for "Cómo", missing
 * accents — was corrected by hand against the real printed dialogue, not
 * guessed) — never generated or invented. This is the one Library item
 * that gets a real listen-along UI (`src/ui/library.ts`) instead of a bare
 * file-open button, since it's public domain and genuinely PR-specific —
 * see LOG.md 2026-12-09 "FSI audio course" for how this was scoped.
 *
 * Each unit's audio is split by the original course into 2-3 sub-tracks
 * (A/B/C — conversation+notes, then drill exercises). The written
 * conversation below is the unit's core dialogue from the student text;
 * it most likely matches the start of the "A" track, following the
 * course's own stated lesson order (conversation, then notes, then
 * exercises) — but which exact seconds of which track is not
 * independently confirmed, so all of a unit's real sub-tracks are listed
 * and playable, not just "A".
 */
export interface AudioCourseLine {
  /** Omitted for a stage direction (e.g. "at the gas station"), shown in italics instead of as dialogue. */
  speaker?: string
  es: string
  en: string
}

export interface AudioCourseUnit {
  id: string
  moduleNumber: 1 | 2 | 3 | 4
  unitNumber: number
  titleEn: string
  titleEs: string
  /** This unit's real audio sub-tracks, in course order. */
  audioFiles: { label: string; storagePath: string }[]
  conversation: AudioCourseLine[]
}

function fsiAudio(label: string): { label: string; storagePath: string } {
  return { label, storagePath: `${FSI_DIR}/DLI - Spanish Headstart for Puerto Rico - ${label}.mp3` }
}

export const AUDIO_COURSE_UNITS: AudioCourseUnit[] = [
  {
    id: 'module1-unit1',
    moduleNumber: 1,
    unitNumber: 1,
    titleEn: 'Greetings and Introductions',
    titleEs: 'Saludos y presentación',
    audioFiles: [fsiAudio('Module 1 Unit 1A'), fsiAudio('Module 1 Unit 1B')],
    conversation: [
      { speaker: 'Contramaestre Scott', es: 'Buenos días, señor Aponte. Yo soy el contramaestre Scott.', en: "Good morning, Mr. Aponte. I'm Petty Officer Scott." },
      { speaker: 'Señor Aponte', es: '¿Cómo está usted?', en: 'Good morning, Petty Officer. How are you?' },
      { speaker: 'Contramaestre Scott', es: 'Muy bien, gracias. ¿Y usted?', en: 'Fine, thank you. And you?' },
      { speaker: 'Señor Aponte', es: 'Muy bien.', en: 'Fine.' },
      { speaker: 'Contramaestre Scott', es: 'Señor Aponte, le presento a mi esposa Lisa.', en: 'Mr. Aponte, may I introduce my wife Lisa to you?' },
      { speaker: 'Señor Aponte', es: 'Mucho gusto, señora Scott.', en: 'Glad to meet you, Mrs. Scott.' },
      { speaker: 'Señora Scott', es: 'Encantada, señor.', en: "I'm delighted, sir." },
    ],
  },
  {
    id: 'module1-unit2',
    moduleNumber: 1,
    unitNumber: 2,
    titleEn: 'In Puerto Rico',
    titleEs: 'En Puerto Rico',
    audioFiles: [fsiAudio('Module 1 Unit 2A'), fsiAudio('Module 1 Unit 2B')],
    conversation: [
      { speaker: 'Señor Aponte', es: '¿Cuánto tiempo hace que vive usted en Puerto Rico?', en: 'How long have you been living in Puerto Rico?' },
      { speaker: 'Contramaestre Scott', es: 'Hace dos meses que vivo aquí, señor.', en: 'I have been living here for two months, sir.' },
      { speaker: 'Señor Aponte', es: '¿Le gusta Puerto Rico?', en: 'Do you like Puerto Rico?' },
      { speaker: 'Contramaestre Scott', es: 'Sí, me gusta, pero hace mucho calor.', en: 'Yes, I like it, but it is very hot.' },
      { speaker: 'Señor Aponte', es: '¿De dónde es usted?', en: 'Where are you from?' },
      { speaker: 'Contramaestre Scott', es: 'Soy de Michigan.', en: 'I am from Michigan.' },
    ],
  },
  {
    id: 'module1-unit3',
    moduleNumber: 1,
    unitNumber: 3,
    titleEn: 'Where Do You Live?',
    titleEs: '¿Dónde viven ustedes?',
    audioFiles: [fsiAudio('Module 1 Unit 3A'), fsiAudio('Module 1 Unit 3B')],
    conversation: [
      { speaker: 'Señor Aponte', es: '¿Tienen ustedes hijos?', en: 'Do you have any children?' },
      { speaker: 'Señora Scott', es: 'Sí, tenemos dos hijos, un niño y una niña.', en: 'Yes, we have two children, a boy and a girl.' },
      { speaker: 'Señor Aponte', es: '¿Trabaja usted en Fort Buchanan, contramaestre?', en: 'Do you work at Fort Buchanan, Petty Officer?' },
      { speaker: 'Contramaestre Scott', es: 'No, trabajo en Roosevelt Roads.', en: 'No, I work at Roosevelt Roads.' },
      { speaker: 'Señor Aponte', es: '¿Dónde viven ustedes?', en: 'Where do you live?' },
      { speaker: 'Contramaestre Scott', es: 'En Luquillo.', en: 'In Luquillo.' },
      { speaker: 'Señor Aponte', es: 'Lo siento, amigos, pero tengo que irme. Hasta la vista.', en: "I'm sorry, friends, but I have to leave. See you later." },
      { speaker: 'Contramaestre Scott', es: 'Hasta luego, señor Aponte.', en: 'See you later, Mr. Aponte.' },
      { speaker: 'Señora Scott', es: 'Adiós, señor.', en: 'Good-bye, sir.' },
    ],
  },
  {
    id: 'module2-unit1',
    moduleNumber: 2,
    unitNumber: 1,
    titleEn: 'Taking a Public Car',
    titleEs: 'Cogiendo un carro público',
    audioFiles: [fsiAudio('Module 2 Unit 1A'), fsiAudio('Module 2 Unit 1B'), fsiAudio('Module 2 Unit 1C')],
    conversation: [
      { speaker: 'Contramaestre Scott', es: '¿Perdone, señora. ¿Dónde están los carros públicos?', en: "Excuse me, ma'am. Where are the public cars?" },
      { speaker: 'Señora', es: 'En la plaza, señor.', en: 'At the plaza, sir.' },
      { speaker: 'Contramaestre Scott', es: '¿Está muy lejos la plaza?', en: 'Is the plaza very far?' },
      { speaker: 'Señora', es: 'No, no. Mire, en la próxima esquina doble a la izquierda, y siga directo por esa calle hasta el final.', en: 'Oh, no. Look, at the next corner, turn left, and continue straight ahead down that street to the end.' },
      { speaker: 'Contramaestre Scott', es: 'Muy amable, señora.', en: "Very kind of you, ma'am." },
      { es: 'en la plaza', en: 'at the plaza' },
      { speaker: 'Chofer', es: 'Buenas tardes, señor.', en: 'Good afternoon, sir.' },
      { speaker: 'Contramaestre Scott', es: '¿Cuándo sale usted para Fajardo?', en: 'Good afternoon. When do you leave for Fajardo?' },
      { speaker: 'Chofer', es: 'Salgo pronto. Como en diez minutos.', en: 'I leave soon. In about ten minutes.' },
      { speaker: 'Contramaestre Scott', es: '¿Y cuánto cuesta?', en: 'And how much does it cost?' },
      { speaker: 'Chofer', es: 'Setenta y cinco centavos, señor.', en: 'Seventy-five cents, sir.' },
      { speaker: 'Contramaestre Scott', es: 'Muchas gracias.', en: 'Thank you very much.' },
      { speaker: 'Chofer', es: 'De nada.', en: "You're welcome." },
    ],
  },
  {
    id: 'module2-unit2',
    moduleNumber: 2,
    unitNumber: 2,
    titleEn: 'The Gas Station',
    titleEs: 'La estación de gasolina',
    audioFiles: [fsiAudio('Module 2 Unit 2A'), fsiAudio('Module 2 Unit 2B')],
    conversation: [
      { speaker: 'Contramaestre Scott', es: 'Señor policía, ¿hay una estación de gasolina cerca de aquí?', en: 'Officer, is there a gas station near here?' },
      { speaker: 'Policía', es: 'Sí, hay una en la Avenida Barbosa.', en: "Yes, there's one on Barbosa Avenue." },
      { speaker: 'Contramaestre Scott', es: '¿Cómo hago para llegar allí?', en: 'How do I get there?' },
      { speaker: 'Policía', es: 'Vire a la derecha en esa esquina y usted verá la estación de gasolina.', en: 'Turn right at that corner, and you will see the gas station.' },
      { speaker: 'Contramaestre Scott', es: 'Muchas gracias, señor policía.', en: 'Thank you very much, officer.' },
      { es: 'en la estación de gasolina', en: 'at the gas station' },
      { speaker: 'Contramaestre Scott', es: '¡Llene el tanque, por favor!', en: 'Fill the tank, please!' },
      { speaker: 'Empleado', es: '¿Quiere con plomo o sin plomo?', en: 'Do you want leaded or unleaded?' },
      { speaker: 'Contramaestre Scott', es: 'Sin plomo, y chequée también el agua del radiador y el aceite, por favor.', en: 'Unleaded, and also check the water in the radiator, and the oil, please.' },
      { speaker: 'Empleado', es: '¡Sí, cómo no!', en: 'Sure!' },
      { es: 'poco después', en: 'shortly afterward' },
      { speaker: 'Empleado', es: 'Todo está bien, pero necesita aceite.', en: "Everything's OK, but it needs oil." },
      { speaker: 'Contramaestre Scott', es: 'Póngale un cuarto, por favor.', en: 'Put in a quart, please.' },
      { speaker: 'Empleado', es: 'Bien.', en: 'OK.' },
      { es: 'un poco más tarde', en: 'a little later' },
      { speaker: 'Empleado', es: 'Ya está.', en: 'All done.' },
      { speaker: 'Contramaestre Scott', es: '¿Cuánto es por todo?', en: 'How much for everything?' },
      { speaker: 'Empleado', es: 'Catorce cincuenta, señor.', en: 'Fourteen fifty, sir.' },
      { speaker: 'Contramaestre Scott', es: 'Aquí tiene. Muchas gracias.', en: 'Here you are. Thank you very much.' },
    ],
  },
  {
    id: 'module2-unit3',
    moduleNumber: 2,
    unitNumber: 3,
    titleEn: 'At the Auto Shop',
    titleEs: 'En el garage',
    audioFiles: [fsiAudio('Module 2 Unit 3A'), fsiAudio('Module 2 Unit 3B'), fsiAudio('Module 2 Unit 3C')],
    conversation: [
      { speaker: 'Contramaestre Scott', es: 'Perdone, señor. ¿Hay un garage cerca de aquí?', en: 'Excuse me, sir. Is there an auto shop near here?' },
      { speaker: 'Señor', es: 'Sí, el Garage Medina.', en: 'Yes, the Medina Auto Shop.' },
      { speaker: 'Contramaestre Scott', es: '¿A qué distancia de aquí está ese garage?', en: 'How far from here is that shop located?' },
      { speaker: 'Señor', es: 'Está a dos kilómetros de aquí, más o menos.', en: 'It is located two kilometers from here, more or less.' },
      { speaker: 'Contramaestre Scott', es: 'Muy amable, señor.', en: 'Very kind of you, sir.' },
      { es: 'con el mecánico', en: 'with the mechanic' },
      { speaker: 'Contramaestre Scott', es: '¿Puede arreglar mi carro?', en: 'Can you fix my car?' },
      { speaker: 'Mecánico', es: '¿Qué tiene?', en: "What's wrong with it?" },
      { speaker: 'Contramaestre Scott', es: 'Se ahoga, y a veces no prende.', en: "It chokes and sometimes it doesn't start." },
      { speaker: 'Mecánico', es: 'Déjeme chequear el motor.', en: 'Let me check the engine.' },
      { es: 'poco después', en: 'shortly afterwards' },
      { speaker: 'Mecánico', es: 'Señor, hay que darle un tune-up, pero hoy no tengo tiempo. Tráigalo mañana.', en: "Sir, it needs to be tuned up, but I don't have time today. Bring it in tomorrow." },
      { speaker: 'Contramaestre Scott', es: 'Bueno, hasta mañana, entonces.', en: 'Well, till tomorrow, then.' },
    ],
  },
  {
    id: 'module3-unit1',
    moduleNumber: 3,
    unitNumber: 1,
    titleEn: 'Buying Seafood and Groceries',
    titleEs: 'Comprando mariscos y comestibles',
    audioFiles: [fsiAudio('Module 3 Unit 1A'), fsiAudio('Module 3 Unit 1B'), fsiAudio('Module 3 Unit 1C')],
    conversation: [
      { speaker: 'Lisa', es: '¿A cómo está la libra de bacalao?', en: 'How much is a pound of codfish?' },
      { speaker: 'Vendedor', es: 'A sesenta centavos, señora.', en: 'Sixty cents, ma\'am.' },
      { speaker: 'Lisa', es: 'Deme libra y media.', en: 'Give me a pound and a half.' },
      { speaker: 'Vendedor', es: 'Aquí tiene. ¿Quiere algo más?', en: 'Here you are. Do you want anything else?' },
      { speaker: 'Lisa', es: 'Sí, camarones. ¿A cómo están?', en: 'Yes, shrimp. How much are they?' },
      { speaker: 'Vendedor', es: 'A dos pesos la libra.', en: 'Two dollars a pound.' },
      { speaker: 'Lisa', es: 'OK. Deme dos libras, por favor.', en: 'OK. Give me two pounds, please.' },
      { es: 'comprando frutas y verduras', en: 'buying fruits and vegetables' },
      { speaker: 'Vendedor', es: '¿Qué desea, señora?', en: 'What would you like, ma\'am?' },
      { speaker: 'Lisa', es: 'Deme dos lechugas, una libra de tomates y cuatro libras de yuca.', en: 'Give me two heads of lettuce, a pound of tomatoes and four pounds of yucca.' },
      { speaker: 'Vendedor', es: 'Sí, cómo no. Y fruta, ¿no va a comprar hoy?', en: "Sure. And fruit, aren't you going to buy some today?" },
      { speaker: 'Lisa', es: 'Sí, deme ocho mangós y esa piña grande, por favor.', en: 'Yes, give me eight mangos and that big pineapple, please.' },
      { speaker: 'Vendedor', es: 'Aquí tiene, señora.', en: 'Here you are, ma\'am.' },
      { speaker: 'Lisa', es: '¿Cuánto le debo?', en: 'How much do I owe you?' },
      { speaker: 'Vendedor', es: 'Cuatro sesenta.', en: 'Four sixty.' },
      { speaker: 'Lisa', es: 'Muchas gracias.', en: 'Thank you very much.' },
      { speaker: 'Vendedor', es: 'A la orden.', en: "You're welcome." },
    ],
  },
  {
    id: 'module3-unit2',
    moduleNumber: 3,
    unitNumber: 2,
    titleEn: 'Buying Souvenirs',
    titleEs: 'Comprando souvenirs',
    audioFiles: [fsiAudio('Module 3 Unit 2A'), fsiAudio('Module 3 Unit 2B')],
    conversation: [
      { speaker: 'Dave', es: '¿Cuánto cuesta esa hamaca?', en: 'How much does that hammock cost?' },
      { speaker: 'Vendedor', es: 'Ochenta dólares, señor.', en: 'Eighty dollars, sir.' },
      { speaker: 'Dave', es: '¿Por qué tan cara?', en: 'Why so expensive?' },
      { speaker: 'Vendedor', es: 'Porque es hecha a mano y es muy fina.', en: "Because it's handmade and of very good quality." },
      { speaker: 'Dave', es: 'Bueno, está bien. Y ese cenicero, ¿de qué está hecho?', en: 'Well, OK. And that ashtray, what is it made of?' },
      { speaker: 'Vendedor', es: 'De plata, señor.', en: 'Of silver, sir.' },
      { speaker: 'Dave', es: '¿Cuánto cuesta?', en: 'How much does it cost?' },
      { speaker: 'Vendedor', es: 'Doce cincuenta solamente.', en: 'Only twelve-fifty.' },
      { speaker: 'Dave', es: 'Entonces deme estos dos ceniceros y la hamaca, por favor.', en: 'Then give me these two ashtrays and the hammock, please.' },
    ],
  },
  {
    id: 'module3-unit3',
    moduleNumber: 3,
    unitNumber: 3,
    titleEn: 'At a Clothing Store',
    titleEs: 'En una tienda de ropa',
    audioFiles: [fsiAudio('Module 3 Unit 3A'), fsiAudio('Module 3 Unit 3B')],
    conversation: [
      { speaker: 'Dependiente', es: '¿Qué desea, caballero?', en: 'What would you like, sir?' },
      { speaker: 'Dave', es: 'Busco una guayabera.', en: "I'm looking for a guayabera." },
      { speaker: 'Dependiente', es: '¿Para usted?', en: 'For yourself?' },
      { speaker: 'Dave', es: 'Sí, para mí.', en: 'Yes, for myself.' },
      { speaker: 'Dependiente', es: '¿Qué tamaño usa?', en: 'What size do you wear?' },
      { speaker: 'Dave', es: 'Medium, por favor. Me gusta ésta de color verde. ¿Puedo probármela?', en: 'Medium, please. I like this green one. Can I try it on?' },
      { speaker: 'Dependiente', es: 'Por supuesto, señor.', en: 'Of course, sir.' },
      { es: 'después de probársela', en: 'after trying it on' },
      { speaker: 'Dave', es: 'No me queda bien. Es muy pequeña.', en: "It doesn't fit me. It's too small." },
      { speaker: 'Dependiente', es: 'Pruébese ésta large.', en: 'Try this large one on.' },
      { es: 'poco después', en: 'shortly afterwards' },
      { speaker: 'Dave', es: 'Esta large me queda bien. ¿Cuánto vale?', en: 'This large one fits me. How much does it cost?' },
      { speaker: 'Dependiente', es: 'Treinta y cinco pesos, señor.', en: 'Thirty-five dollars, sir.' },
      { speaker: 'Dave', es: '¿Puedo pagar con VISA?', en: 'Can I pay with VISA?' },
      { speaker: 'Dependiente', es: 'Sí, señor. Pague en la caja, por favor.', en: 'Yes, sir. Pay at the register, please.' },
    ],
  },
  {
    id: 'module4-unit1',
    moduleNumber: 4,
    unitNumber: 1,
    titleEn: 'Ordering Drinks',
    titleEs: 'Pidiendo las bebidas',
    audioFiles: [fsiAudio('Module 4 Unit 1A'), fsiAudio('Module 4 Unit 1B')],
    conversation: [
      { speaker: 'Mesero', es: 'Buenas noches.', en: 'Good evening.' },
      { speaker: 'Dave', es: 'Buenas noches. Una mesa para dos personas.', en: 'Good evening. A table for two, please.' },
      { speaker: 'Mesero', es: 'Por aquí, señores.', en: 'This way.' },
      { speaker: 'Dave', es: 'El menú, por favor.', en: 'The menu, please.' },
      { speaker: 'Mesero', es: 'Sí, cómo no. En un momentito.', en: 'Sure. Just a second.' },
      { es: 'poco después', en: 'shortly afterwards' },
      { speaker: 'Mesero', es: 'Aquí tienen el menú. ¿Van a tomar algo, señores?', en: "Here's the menu. Are you going to have anything to drink?" },
      { speaker: 'Dave', es: 'Tráigame un cuba libre.', en: 'Bring me a cuba libre.' },
      { speaker: 'Mesero', es: '¿Y usted, señora?', en: "And you, ma'am?" },
      { speaker: 'Lisa', es: 'Yo no voy a tomar nada, gracias.', en: "I'm not going to drink anything, thank you." },
      { speaker: 'Mesero', es: '¿Desean un aperitivo?', en: 'Would you like an appetizer?' },
      { speaker: 'Lisa', es: 'Yo quiero un coctel de camarones.', en: "I'd like a shrimp cocktail." },
      { speaker: 'Dave', es: 'Y yo, un coctel de langostas.', en: 'And I, a lobster cocktail.' },
    ],
  },
  {
    id: 'module4-unit2',
    moduleNumber: 4,
    unitNumber: 2,
    titleEn: 'Ordering the Meal',
    titleEs: 'Pidiendo la comida',
    audioFiles: [fsiAudio('Module 4 Unit 2A'), fsiAudio('Module 4 Unit 2B')],
    conversation: [
      { speaker: 'Mesero', es: '¿Qué van a pedir, señores?', en: 'What are you going to order?' },
      { speaker: 'Lisa', es: 'Para mí, ensalada de espárragos y arroz con pollo, por favor.', en: 'For me, asparagus salad and chicken and rice, please.' },
      { speaker: 'Mesero', es: '¿Y usted, señor?', en: 'And you, sir?' },
      { speaker: 'Dave', es: '¿Cuál es la sopa del día?', en: "What's the soup of the day?" },
      { speaker: 'Mesero', es: 'Hoy tenemos caldo gallego.', en: 'Today we have caldo gallego.' },
      { speaker: 'Dave', es: '¿Qué es eso?', en: "What's that?" },
      { speaker: 'Mesero', es: 'Es una sopa de vegetales con muchas especias. Es deliciosa.', en: "It is a vegetable soup with a lot of spices. It's delicious." },
      { speaker: 'Dave', es: 'Está bien. Deme caldo gallego y langosta a la parrilla.', en: 'OK. Give me caldo gallego and broiled lobster.' },
      { speaker: 'Mesero', es: '¿Y de tomar, señores?', en: 'And to drink?' },
      { speaker: 'Dave', es: 'Tráiganos una botella de vino blanco — Lancers, por favor.', en: 'Bring us a bottle of white wine — Lancers, please.' },
      { es: 'un poco después', en: 'a little later' },
      { speaker: 'Mesero', es: '¿Van a querer postre?', en: 'Are you going to want dessert?' },
      { speaker: 'Lisa', es: 'Sí, deme flan de caramelo.', en: 'Yes, give me caramel custard.' },
      { speaker: 'Dave', es: 'Yo no quiero postre. Solamente tráigame una taza de café y la cuenta, por favor.', en: "I don't want dessert. Just bring me a cup of coffee and the check, please." },
    ],
  },
]
