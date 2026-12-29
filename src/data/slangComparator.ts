import type { CountryId } from '../types'

export type ComparatorCategory =
  'Todas' | 'Flerte' | 'Gíria' | 'Cotidiano' | 'Transporte' | 'Comida' | 'Saudação'

export interface ComparatorEntry {
  id: string
  conceptPt: string
  category: Exclude<ComparatorCategory, 'Todas'>
  notePt: string
  terms: Record<
    CountryId,
    {
      term: string
      exampleEs: string
    }
  >
}

export const SLANG_COMPARATOR: ComparatorEntry[] = [
  {
    id: 'cmp-legal',
    conceptPt: 'Legal / Bacana / Demais',
    category: 'Gíria',
    notePt:
      'Uma das gírias que mais muda de um país para o outro — ótima para soar local logo na primeira conversa.',
    terms: {
      ar: { term: 'Copado / Bárbaro', exampleEs: '¡Qué copado el café que elegiste!' },
      mx: { term: 'Chido / Padre', exampleEs: '¡Qué chido quedó tu departamento!' },
      es: { term: 'Guay / Mola', exampleEs: '¡Qué guay este plan, mola mucho!' },
      co: { term: 'Bacano / Chévere', exampleEs: '¡Qué bacano conocer Bogotá contigo!' },
      cl: { term: 'Bacán', exampleEs: 'La vista de los Andes está súper bacán.' },
      pe: { term: 'Qué paja / Chévere', exampleEs: '¡Qué paja tu cámara, toma fotos lindas!' },
    },
  },
  {
    id: 'cmp-trabalho',
    conceptPt: 'Trabalhar',
    category: 'Cotidiano',
    notePt: "No dia a dia informal, cada região troca 'trabajar' por um verbo próprio.",
    terms: {
      ar: { term: 'Laburar', exampleEs: 'Mañana arranco a laburar a las ocho.' },
      mx: { term: 'Chambear', exampleEs: 'Hoy me toca chambear hasta tarde.' },
      es: { term: 'Currar', exampleEs: 'Estoy currando desde casa esta semana.' },
      co: { term: 'Camellar', exampleEs: 'Ando camellando fuerte en un proyecto.' },
      cl: { term: 'Hacer pega', exampleEs: 'Conseguí una pega nueva en Providencia.' },
      pe: { term: 'Chambear', exampleEs: 'Ya salgo de chambear y nos vemos.' },
    },
  },
  {
    id: 'cmp-onibus',
    conceptPt: 'Ônibus urbano',
    category: 'Transporte',
    notePt: 'Evita confusão na hora de pedir direção para o ponto de ônibus em cada capital.',
    terms: {
      ar: { term: 'Bondi / Colectivo', exampleEs: 'Tomate el bondi que va para Palermo.' },
      mx: { term: 'Camión', exampleEs: 'El camión pasa por Reforma cada diez minutos.' },
      es: { term: 'Autobús', exampleEs: 'Voy a coger el autobús en la esquina.' },
      co: { term: 'Bus', exampleEs: 'El bus se demoró un poco por el trancón.' },
      cl: { term: 'Micro', exampleEs: 'La micro te deja cerca del centro.' },
      pe: { term: 'Combi / Micro', exampleEs: 'Tomamos una combi hacia Miraflores.' },
    },
  },
  {
    id: 'cmp-cerveja',
    conceptPt: 'Cerveja / Chope',
    category: 'Comida',
    notePt: 'No bar, pedir pelo nome local rende sempre um sorriso do garçom.',
    terms: {
      ar: { term: 'Birra', exampleEs: '¿Nos tomamos una birra bien fría?' },
      mx: { term: 'Chela', exampleEs: 'Tráeme dos chelas con limón, porfa.' },
      es: { term: 'Caña', exampleEs: '¿Me pones una caña y una tapa?' },
      co: { term: 'Pola', exampleEs: '¿Nos tomamos una pola después del trabajo?' },
      cl: { term: 'Chela', exampleEs: 'Vamos por una chela a Lastarria.' },
      pe: { term: 'Chela', exampleEs: 'Dos chelas heladas para el ceviche.' },
    },
  },
  {
    id: 'cmp-amigo',
    conceptPt: 'Amigo / Cara / Parceiro',
    category: 'Saudação',
    notePt: 'Vocativos carinhosos que aparecem o tempo todo entre colegas e jovens.',
    terms: {
      ar: { term: 'Che / Pibe', exampleEs: '¡Che, cuánto tiempo sin verte!' },
      mx: { term: 'Compa / Güey', exampleEs: 'Gracias, compa, eres el mejor.' },
      es: { term: 'Tío / Tía', exampleEs: '¡Oye, tía, qué sorpresa verte aquí!' },
      co: { term: 'Parcero / Parce', exampleEs: 'Todo bien, parcero, ¿cómo va todo?' },
      cl: { term: 'Compadre / Gallo', exampleEs: 'Buena, compadre, nos vemos el sábado.' },
      pe: { term: 'Pata', exampleEs: 'Él es mi pata de toda la vida.' },
    },
  },
  {
    id: 'cmp-festa',
    conceptPt: 'Festa / Rolê',
    category: 'Gíria',
    notePt: 'A vida noturna ganha nomes cheios de personalidade em cada região.',
    terms: {
      ar: { term: 'Joda / Previa', exampleEs: 'Esta noche hay previa antes de salir.' },
      mx: { term: 'Peda / Fiesta', exampleEs: 'El viernes nos vamos de fiesta a Roma.' },
      es: { term: 'Fiesta / Marcha', exampleEs: 'Madrid tiene muchísima marcha el finde.' },
      co: { term: 'Rumba / Farra', exampleEs: '¡Qué rumba tan buena la de anoche!' },
      cl: { term: 'Carrete', exampleEs: '¿Hay carrete en tu casa el viernes?' },
      pe: { term: 'Tono / Juerga', exampleEs: 'Me invitaron a un tono en Barranco.' },
    },
  },
  {
    id: 'cmp-dinheiro',
    conceptPt: 'Dinheiro / Grana',
    category: 'Cotidiano',
    notePt: 'Muito usado no comércio de rua e ao dividir a conta.',
    terms: {
      ar: { term: 'Guita / Plata', exampleEs: 'No tengo mucha guita en efectivo.' },
      mx: { term: 'Lana / Feria', exampleEs: '¿Traes feria para el camión?' },
      es: { term: 'Pasta', exampleEs: 'Ese piso cuesta un montón de pasta.' },
      co: { term: 'Plata', exampleEs: '¿Tiene plata suelta para el taxi?' },
      cl: { term: 'Plata / Lucas', exampleEs: 'Me salió veinte lucas la cena.' },
      pe: { term: 'Plata / Lucas', exampleEs: 'No traje suficiente plata hoy.' },
    },
  },
  {
    id: 'cmp-transito',
    conceptPt: 'Engarrafamento',
    category: 'Transporte',
    notePt: "Atenção especial ao Chile: lá 'taco' significa trânsito travado, não comida!",
    terms: {
      ar: { term: 'Quilombo de tránsito', exampleEs: 'Por Corrientes hay un quilombo terrible.' },
      mx: { term: 'Tráfico pesado', exampleEs: 'Ahorita hay tráfico en Insurgentes.' },
      es: { term: 'Atasco', exampleEs: 'Llegamos tarde por un atasco en la M-30.' },
      co: { term: 'Trancón', exampleEs: 'Qué pena la demora, había un trancón.' },
      cl: { term: 'Taco', exampleEs: 'En hora punta se arma tremendo taco.' },
      pe: { term: 'Tráfico / Tranca', exampleEs: 'El tráfico de Lima está fuerte hoy.' },
    },
  },
  {
    id: 'cmp-abacate',
    conceptPt: 'Abacate',
    category: 'Comida',
    notePt: 'Um clássico da mesa hispânica: do Cone Sul até a América Central muda completamente.',
    terms: {
      ar: { term: 'Palta', exampleEs: 'Tostadas con palta y huevo para desayunar.' },
      mx: { term: 'Aguacate', exampleEs: 'El guacamole lleva aguacate bien maduro.' },
      es: { term: 'Aguacate', exampleEs: 'Pedí una ensalada con aguacate.' },
      co: { term: 'Aguacate', exampleEs: 'El sancocho siempre va con aguacate.' },
      cl: { term: 'Palta', exampleEs: 'Un completo con mucha palta, porfa.' },
      pe: { term: 'Palta', exampleEs: 'Me encanta el pan con palta al desayuno.' },
    },
  },
  {
    id: 'cmp-oi',
    conceptPt: 'E aí? / Como vai?',
    category: 'Saudação',
    notePt: 'Jeitos naturais de abrir uma conversa descontraída sem soar robótico.',
    terms: {
      ar: { term: '¿Cómo andás?', exampleEs: '¡Hola, che! ¿Cómo andás hoy?' },
      mx: { term: '¿Qué onda?', exampleEs: '¡Qué onda! ¿Todo bien por acá?' },
      es: { term: '¿Qué pasa / Qué tal?', exampleEs: '¡Qué tal vas esta semana, tío?' },
      co: { term: '¿Quiubo, pues?', exampleEs: '¡Quiubo, parcero! ¿Cómo ha estado?' },
      cl: { term: '¿Cómo estai?', exampleEs: '¡Hola po! ¿Cómo estai?' },
      pe: { term: '¿Qué tal, pata?', exampleEs: '¡Hola, pata! ¿Qué tal tu día?' },
    },
  },
  {
    id: 'cmp-ok',
    conceptPt: 'Combinado / Ok / Tudo bem',
    category: 'Cotidiano',
    notePt: 'Pequenas palavras que dão ritmo nativo para confirmar planos.',
    terms: {
      ar: { term: 'De diez / Dale', exampleEs: 'Nos vemos a las ocho. — ¡Dale, de diez!' },
      mx: { term: 'Órale / Va', exampleEs: '¿Pasamos por tacos? — ¡Órale, va!' },
      es: { term: 'Vale', exampleEs: 'Te llamo luego, ¿vale?' },
      co: { term: 'Listo / De una', exampleEs: 'Salimos ya. — ¡Listo, de una!' },
      cl: { term: 'Ya po', exampleEs: '¿Vamos a tomar once? — ¡Ya po!' },
      pe: { term: 'Ya, dale', exampleEs: 'Te espero afuera. — ¡Ya, dale!' },
    },
  },
  {
    id: 'cmp-bagunca',
    conceptPt: 'Bagunça / Confusão',
    category: 'Gíria',
    notePt: 'Use para descrever uma rua lotada, um quarto desarrumado ou uma situação caótica.',
    terms: {
      ar: { term: 'Quilombo', exampleEs: 'Mi escritorio está hecho un quilombo.' },
      mx: { term: 'Desmadre', exampleEs: 'La fila del concierto era un desmadre.' },
      es: { term: 'Lío / Follón', exampleEs: 'Se armó un follón increíble en la plaza.' },
      co: { term: 'Despelote', exampleEs: 'Con la lluvia se volvió un despelote.' },
      cl: { term: 'Despelote', exampleEs: 'La fiesta terminó en un despelote.' },
      pe: { term: 'Lío / Chongo', exampleEs: 'Qué chongo se armó con el cambio de hora.' },
    },
  },
  {
    id: 'cmp-flertar',
    conceptPt: 'Flertar / Xavecar',
    category: 'Flerte',
    notePt: 'Cada país tem um verbo clássico para a arte de puxar papo e jogar charme.',
    terms: {
      ar: { term: 'Chamuyar', exampleEs: 'No hace falta chamuyar, me caés muy bien.' },
      mx: { term: 'Ligar / Echar los perros', exampleEs: 'Fuimos a la fiesta y se puso a ligar.' },
      es: { term: 'Ligar / Tirar los tejos', exampleEs: 'Creo que te está tirando los tejos.' },
      co: {
        term: 'Coquetear / Echar el cuento',
        exampleEs: 'Qué bien echas el cuento, me hiciste reír.',
      },
      cl: {
        term: 'Jotear / Pinchar',
        exampleEs: 'Empezaron a jotear en el carrete y salieron juntos.',
      },
      pe: {
        term: 'Florear / Gilear',
        exampleEs: 'No es por florear, pero tienes una gran sonrisa.',
      },
    },
  },
  {
    id: 'cmp-atraente',
    conceptPt: 'Pessoa linda / Atraente',
    category: 'Flerte',
    notePt: 'Elogios espontâneos muito usados no dia a dia romântico de cada destino.',
    terms: {
      ar: { term: 'Bombón / Muy lindo(a)', exampleEs: 'Sos un bombón, me encanta tu estilo.' },
      mx: { term: 'Bien chulo(a) / Guapo(a)', exampleEs: 'Tienes una sonrisa bien chula.' },
      es: { term: 'Cañón / Muy mono(a)', exampleEs: 'Qué mono eres cuando te sonrojas.' },
      co: { term: 'Qué churro(a)', exampleEs: '¡Qué churro te ves hoy con esa camisa!' },
      cl: { term: 'Muy mino(a)', exampleEs: 'Me parece súper mino y simpático.' },
      pe: { term: 'Qué lindo(a) / Churro(a)', exampleEs: 'Estás bien churro esta noche.' },
    },
  },
  {
    id: 'cmp-quimica',
    conceptPt: 'Ter química / Gostar de alguém',
    category: 'Flerte',
    notePt: 'Frases leves para demonstrar interesse sem soar formal demais.',
    terms: {
      ar: { term: 'Tener onda / Me re cabés', exampleEs: 'Siento que tenemos una re buena onda.' },
      mx: { term: 'Me gustas un chorro', exampleEs: 'La neta me gustas un chorro desde el café.' },
      es: { term: 'Me molas mucho', exampleEs: 'Me molas mucho, no dejo de sonreír contigo.' },
      co: { term: 'Me trama / Qué química', exampleEs: 'Me trama mucho conversar contigo.' },
      cl: { term: 'Me tincas caleta', exampleEs: 'Desde que te vi me tincas caleta.' },
      pe: { term: 'Me gustas harto', exampleEs: 'Tienes una vibra paja, me gustas harto.' },
    },
  },
  {
    id: 'cmp-convite',
    conceptPt: 'Convidar para sair / Encontro',
    category: 'Flerte',
    notePt: 'O jeito mais natural de chamar alguém para tomar um drink ou café.',
    terms: {
      ar: { term: '¿Te pinta tomar algo?', exampleEs: '¿Te pinta tomar una birra este viernes?' },
      mx: { term: '¿Te late si salimos?', exampleEs: '¿Te late ir por tacos y un mezcal?' },
      es: { term: '¿Te apetece quedar?', exampleEs: '¿Te apetece quedar mañana en La Latina?' },
      co: {
        term: '¿Nos vemos para un tinto?',
        exampleEs: '¿Nos vemos ahorita para un tinto en Chapinero?',
      },
      cl: { term: '¿Salimos a tomar algo po?', exampleEs: '¿Salimos el sábado po? Te invito yo.' },
      pe: { term: '¿Vamos por una chela?', exampleEs: '¿Te animas a ir por una chela a Barranco?' },
    },
  },
  {
    id: 'cmp-elogio',
    conceptPt: 'Cantada / Elogio ousado',
    category: 'Flerte',
    notePt:
      'Entre lábia charmosa e elogios divertidos, cada país tem seu jeito próprio de quebrar o gelo.',
    terms: {
      ar: {
        term: 'Chamuyo / Piropeada',
        exampleEs: 'Me tiró un chamuyo tan lindo que me hizo reír.',
      },
      mx: { term: 'Piropo / Labia', exampleEs: 'Qué buena labia traes hoy, ya me convenciste.' },
      es: { term: 'Piropo / Tirar un cable', exampleEs: '¡Vaya piropo me acabas de soltar!' },
      co: {
        term: 'Piropo / Coqueteo fino',
        exampleEs: 'Ese piropo sí estuvo muy bonito, gracias.',
      },
      cl: { term: 'Piropo / Verso', exampleEs: 'No me vengas con tanto verso, dime la firme.' },
      pe: { term: 'Floreo / Piropo', exampleEs: 'Con ese floreo cualquiera se sonroja.' },
    },
  },
  {
    id: 'cmp-ficar',
    conceptPt: 'Ficar / Beijar alguém',
    category: 'Flerte',
    notePt:
      "Cuidado divertido com falsos amigos: 'chapar' significa beijar na Argentina e no Peru, e 'calugazo' é um beijão no Chile!",
    terms: {
      ar: { term: 'Chapar / Dar un pico', exampleEs: 'Anoche nos chapamos en la terraza del bar.' },
      mx: { term: 'Fajar / Besuquear', exampleEs: 'En la fiesta terminaron fajando un buen rato.' },
      es: { term: 'Liarse / Morrear', exampleEs: 'Al final se liaron después del concierto.' },
      co: {
        term: 'Cuadrarse / Darse besos',
        exampleEs: 'Se cuadraron el sábado y no se han soltado.',
      },
      cl: {
        term: 'Agarrar / Dar un calugazo',
        exampleEs: 'Se dieron tremendo calugazo en el carrete.',
      },
      pe: { term: 'Chapar / Agarre', exampleEs: 'Tuvieron un agarre bien bonito en Barranco.' },
    },
  },
  {
    id: 'cmp-namorar',
    conceptPt: 'Namorar / Relacionamento sério',
    category: 'Flerte',
    notePt:
      "O vocabulário de namoro muda muito: no Chile é 'pololear' e no Peru 'enamorados' significa namorados!",
    terms: {
      ar: {
        term: 'Estar de novios / Salir',
        exampleEs: 'Hace tres meses que estamos saliendo en serio.',
      },
      mx: { term: 'Andar / Ser novios', exampleEs: 'Ya llevamos un año andando y estoy feliz.' },
      es: {
        term: 'Salir juntos / Estar con alguien',
        exampleEs: 'Están saliendo juntos desde el verano pasado.',
      },
      co: {
        term: 'Ser novios / Ennoviarse',
        exampleEs: '¡Qué bueno que ya se ennoviaron oficialmente!',
      },
      cl: { term: 'Pololear', exampleEs: 'Estamos pololeando desde que empezó el año.' },
      pe: { term: 'Estar / Ser enamorados', exampleEs: 'Son enamorados y se llevan súper paja.' },
    },
  },
  {
    id: 'cmp-crush',
    conceptPt: 'Crush / Paquera / Ficar caidinho',
    category: 'Flerte',
    notePt:
      "Atenção ao falso amigo: 'pinche' é paquera no Chile, mas no México é um palavrão — use só no contexto certo!",
    terms: {
      ar: { term: 'Levante / Enganche', exampleEs: 'Tengo un levante nuevo que me encanta.' },
      mx: {
        term: 'Quedante / Traer ganas',
        exampleEs: 'Es mi quedante, ya vamos para el cuarto mes.',
      },
      es: { term: 'Ligue / Flechazo', exampleEs: 'Fue un flechazo total apenas nos miramos.' },
      co: {
        term: 'Traga / Arrocito en bajo',
        exampleEs: 'Lleva meses con una traga terrible por ti.',
      },
      cl: { term: 'Pinche / Andante', exampleEs: 'Vino mi pinche a cenar conmigo hoy.' },
      pe: { term: 'Saliente / Agarre', exampleEs: 'Estoy saliendo con un chico bien lindo.' },
    },
  },
  {
    id: 'cmp-fora',
    conceptPt: 'Tomar um fora / Ser ignorado',
    category: 'Flerte',
    notePt:
      'Mesmo quando o flerte não rola, cada país tem uma expressão bem-humorada para contar a história aos amigos.',
    terms: {
      ar: { term: 'Rebotar / Cortar el rostro', exampleEs: 'Le tiré onda pero me rebotó de una.' },
      mx: {
        term: 'Batear / Dar el avión',
        exampleEs: 'La invité a salir y me bateó con elegancia.',
      },
      es: {
        term: 'Dar calabazas / Pasar de mí',
        exampleEs: 'Le tiré los tejos y me dio calabazas.',
      },
      co: {
        term: 'No parar bolas / Dejar en visto',
        exampleEs: 'Le eché el cuento y no me paró bolas.',
      },
      cl: { term: 'No pescar / Cortar', exampleEs: 'Lo joteó toda la noche y no lo pescó.' },
      pe: { term: 'Chotear / Dejar en visto', exampleEs: 'Pucha, le declaré mi amor y me choteó.' },
    },
  },
]

export function filterComparatorEntries(
  entries: ComparatorEntry[],
  category: ComparatorCategory,
  searchQuery: string,
): ComparatorEntry[] {
  const q = searchQuery.trim().toLowerCase()
  return entries.filter((entry) => {
    if (category !== 'Todas' && entry.category !== category) return false
    if (!q) return true
    if (entry.conceptPt.toLowerCase().includes(q)) return true
    if (entry.notePt.toLowerCase().includes(q)) return true
    return Object.values(entry.terms).some(
      (t) => t.term.toLowerCase().includes(q) || t.exampleEs.toLowerCase().includes(q),
    )
  })
}
