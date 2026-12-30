import type { CountryId, CountryProfile, NativePersona } from '../types'

export interface ScenarioTemplate {
  id: string
  label: string
  shortDesc: string
  roleByCountry: Record<CountryId, { name: string; role: string; neighborhood: string }>
  scenarioTitle: string
  scenarioGoal: string
  openingByCountry: Record<
    CountryId,
    {
      es: string
      pt: string
      slang: Array<{ term: string; meaningPt: string }>
      replies: string[]
    }
  >
}

export const EXTRA_SCENARIOS: ScenarioTemplate[] = [
  {
    id: 'aeroporto',
    label: 'Aeroporto',
    shortDesc: 'Check-in, bagagem e portão de embarque',
    roleByCountry: {
      ar: { name: 'Luciana', role: 'Agente de check-in', neighborhood: 'Aeroparque, Buenos Aires' },
      mx: { name: 'Héctor', role: 'Agente de check-in', neighborhood: 'AICM, Ciudad de México' },
      es: { name: 'Álvaro', role: 'Agente de embarque', neighborhood: 'Barajas, Madrid' },
      co: { name: 'Daniela', role: 'Atendente de voo', neighborhood: 'El Dorado, Bogotá' },
      cl: { name: 'Sebastián', role: 'Agente de aeroporto', neighborhood: 'Pudahuel, Santiago' },
      pe: { name: 'Valeria', role: 'Atendente de check-in', neighborhood: 'Jorge Chávez, Lima' },
      cu: { name: 'Yusmila', role: 'Atendente de check-in', neighborhood: 'José Martí, Havana' },
      ve: {
        name: 'Marialejandra',
        role: 'Agente de check-in',
        neighborhood: 'Maiquetía, Caracas',
      },
    },
    scenarioTitle: 'Check-in e despacho de mala',
    scenarioGoal: 'Apresentar passaporte, escolher assento e confirmar o portão de embarque.',
    openingByCountry: {
      ar: {
        es: '¡Buen día! Pasame tu pasaporte, porfa. ¿Tenés valija para despachar o viajás solo con equipaje de mano?',
        pt: 'Bom dia! Me passa seu passaporte, por favor. Tem mala para despachar ou viaja só com bagagem de mão?',
        slang: [{ term: 'valija', meaningPt: 'mala de viagem (na Argentina)' }],
        replies: [
          'Acá tenés mi pasaporte. Tengo una valija para despachar.',
          '¿Puedo elegir asiento en la ventanilla?',
          '¿Por qué puerta sale el vuelo y a qué hora embarca?',
        ],
      },
      mx: {
        es: '¡Buenos días! ¿Me prestas tu pasaporte? ¿Llevas maleta documentada o puro equipaje de mano?',
        pt: 'Bom dia! Me empresta seu passaporte? Leva mala despachada ou só bagagem de mão?',
        slang: [{ term: 'maleta documentada', meaningPt: 'mala despachada no México' }],
        replies: [
          'Claro, aquí está. Llevo una maleta para documentar.',
          '¿Tendrás lugar cerca de la ventana, porfa?',
          '¿A qué hora empieza el abordaje y en qué sala?',
        ],
      },
      es: {
        es: '¡Hola, buenos días! ¿Me das tu pasaporte? ¿Vas a facturar maleta o llevas solo equipaje de cabina?',
        pt: 'Oi, bom dia! Me dá seu passaporte? Vai despachar mala ou leva só bagagem de cabine?',
        slang: [{ term: 'facturar', meaningPt: 'despachar mala (na Espanha)' }],
        replies: [
          'Aquí tienes. Quiero facturar esta maleta.',
          '¿Me puedes poner en ventanilla si es posible?',
          'Vale, ¿por qué puerta salimos?',
        ],
      },
      co: {
        es: '¡Buenos días, con mucho gusto! ¿Me regala su pasaporte? ¿Tiene maleta para registrar o lleva solo cabina?',
        pt: 'Bom dia, com muito gosto! Pode me dar seu passaporte? Tem mala para despachar ou leva só de mão?',
        slang: [{ term: '¿me regala...?', meaningPt: 'forma gentil colombiana de pedir algo' }],
        replies: [
          'Claro que sí, aquí está mi pasaporte.',
          '¿Me ayuda con un asiento de ventana, qué pena?',
          '¿A qué hora debemos estar en la sala de abordaje?',
        ],
      },
      cl: {
        es: '¡Hola! ¿Me pasas tu pasaporte? ¿Vas a chequear maleta o llevas solo bolso de mano, cachai?',
        pt: 'Oi! Me passa seu passaporte? Vai despachar mala ou leva só bagagem de mão, entendeu?',
        slang: [{ term: 'chequear maleta', meaningPt: 'despachar mala no aeroporto' }],
        replies: [
          'Aquí está. Sí, llevo una maleta grande.',
          '¿Hay un asiento en ventana disponible?',
          'Al tiro voy a seguridad, ¿qué puerta es?',
        ],
      },
      pe: {
        es: '¡Buenos días! ¿Me muestra su pasaporte, por favor? ¿Va a registrar equipaje en bodega hoy?',
        pt: 'Bom dia! Me mostra seu passaporte, por favor? Vai despachar bagagem hoje?',
        slang: [{ term: 'equipaje en bodega', meaningPt: 'bagagem despachada no porão' }],
        replies: [
          'Aquí tiene mi pasaporte. Solo llevo maleta de mano.',
          '¿Podría darme asiento junto a la ventana?',
          'Muchas gracias, ¿cuál es la puerta de embarque?',
        ],
      },
      cu: {
        es: '¡Buenos días, asere! ¿Me pasas tu pasaporte? ¿Vas a facturar maleta o viajas solo con equipaje de mano?',
        pt: 'Bom dia, mano! Me passa seu passaporte? Vai despachar mala ou viaja só com bagagem de mão?',
        slang: [{ term: 'asere', meaningPt: 'amigo, mano (Cuba)' }],
        replies: [
          'Aquí tienes mi pasaporte. Solo llevo equipaje de mano.',
          '¿Me puedes dar un asiento junto a la ventana?',
          '¿A qué hora empieza el abordaje y por qué puerta salgo?',
        ],
      },
      ve: {
        es: '¡Épale, buen día! ¿Me muestra su pasaporte, por favor? ¿Va a documentar maleta o lleva solo equipaje de mano?',
        pt: 'E aí, bom dia! Me mostra seu passaporte, por favor? Vai despachar mala ou leva só bagagem de mão?',
        slang: [{ term: 'épale', meaningPt: 'ei / e aí (interjeição venezuelana)' }],
        replies: [
          'Aquí está mi pasaporte. Solo llevo una maleta de mano.',
          '¿Podría darme un asiento en la ventana?',
          '¿Cuál es la puerta de embarque y a qué hora abren?',
        ],
      },
    },
  },
  {
    id: 'trabalho',
    label: 'Trabalho',
    shortDesc: 'Reunião, prazos e alinhamento de projeto',
    roleByCountry: {
      ar: { name: 'Nicolás', role: 'Gerente de produto', neighborhood: 'Belgrano, Buenos Aires' },
      mx: { name: 'Andrea', role: 'Líder de projetos', neighborhood: 'Polanco, Ciudad de México' },
      es: { name: 'Clara', role: 'Diretora criativa', neighborhood: 'Salamanca, Madrid' },
      co: { name: 'Andrés', role: 'Coordenador de equipe', neighborhood: 'Chapinero, Bogotá' },
      cl: { name: 'Catalina', role: 'Analista sênior', neighborhood: 'Las Condes, Santiago' },
      pe: { name: 'Diego', role: 'Consultor digital', neighborhood: 'San Isidro, Lima' },
      cu: { name: 'Osmany', role: 'Coordenador de projetos', neighborhood: 'Vedado, Havana' },
      ve: { name: 'Gabriela', role: 'Gerente de projetos', neighborhood: 'Chacao, Caracas' },
    },
    scenarioTitle: 'Alinhamento rápido de projeto',
    scenarioGoal: 'Combinar prazos da semana, pedir ajuda e confirmar a próxima reunião.',
    openingByCountry: {
      ar: {
        es: '¡Hola! Qué bueno que pudiste sumarte. Esta semana venimos a full con el laburo: ¿cómo ves el plazo para entregar la presentación?',
        pt: 'Oi! Que bom que conseguiu entrar. Essa semana estamos correndo com o trabalho: como vê o prazo da apresentação?',
        slang: [{ term: 'a full', meaningPt: 'no ritmo máximo / super ocupado' }],
        replies: [
          'Hola, todo bárbaro. Creo que llegamos para el jueves.',
          '¿Te parece si te mando el borrador mañana a la mañana?',
          'Me gustaría revisar los números con el equipo antes.',
        ],
      },
      mx: {
        es: '¡Qué onda! Gracias por conectarte. Esta semana traemos bastante chamba: ¿cómo ves el avance del lanzamiento?',
        pt: 'E aí! Obrigado por entrar. Essa semana temos bastante trabalho: como vê o andamento do lançamento?',
        slang: [{ term: 'chamba', meaningPt: 'trabalho, demanda' }],
        replies: [
          '¡Hola! Todo va muy bien, ya casi cerramos el diseño.',
          '¿Ahorita te comparto el documento para que lo revises?',
          'Me ayudaría confirmar si mantenemos la fecha del viernes.',
        ],
      },
      es: {
        es: '¡Buenas! Gracias por el hueco. Esta semana estamos currando a tope con el cliente nuevo. ¿Os viene bien entregarlo el jueves?',
        pt: 'Boas! Obrigado pelo espaço na agenda. Essa semana estamos trabalhando muito com o novo cliente. Fica bom entregar na quinta?',
        slang: [{ term: 'a tope', meaningPt: 'a todo vapor / no máximo' }],
        replies: [
          'Vale, por mí perfecto entregarlo el jueves.',
          'Te mando el resumen por correo en un rato.',
          '¿Necesitáis que prepare también las diapositivas?',
        ],
      },
      co: {
        es: '¡Buenos días! Qué pena citarlo tan temprano. ¿Cómo va el avance que teníamos pendiente para hoy?',
        pt: 'Bom dia! Desculpe marcar tão cedo. Como vai a entrega que tínhamos pendente para hoje?',
        slang: [{ term: 'qué pena', meaningPt: 'desculpe o incômodo' }],
        replies: [
          'Buenos días, no se preocupe. Ya tengo listo el informe.',
          'Con mucho gusto se lo envío en unos minutos.',
          '¿Podemos revisar juntos los objetivos del mes?',
        ],
      },
      cl: {
        es: '¡Hola! Qué bacán reunirnos hoy. En la pega estamos cerrando el trimestre, ¿cómo vamos con tu parte?',
        pt: 'Oi! Que legal nos reunirmos hoje. No trabalho estamos fechando o trimestre, como vamos com a sua parte?',
        slang: [{ term: 'pega', meaningPt: 'trabalho / emprego (no Chile)' }],
        replies: [
          'Hola, voy avanzando súper bien y termino hoy.',
          'Al tiro te comparto el link con los cambios.',
          '¿Necesitas que invite al diseñador a la llamada?',
        ],
      },
      pe: {
        es: '¡Hola! Gracias por tu tiempo. En la chamba esta semana tenemos varias reuniones, ¿cuándo te queda mejor revisar el reporte?',
        pt: 'Oi! Obrigado pelo seu tempo. No trabalho temos várias reuniões, quando fica melhor revisar o relatório?',
        slang: [{ term: 'chamba', meaningPt: 'trabalho' }],
        replies: [
          'Hola, mañana por la mañana me queda perfecto.',
          'Ya dejé los datos actualizados en la carpeta.',
          '¿Te parece si repasamos las prioridades primero?',
        ],
      },
      cu: {
        es: '¡Qué bolá! Qué bueno que te sumaste. Esta semana estamos a full con el trabajo: ¿cómo ves el plazo para entregar el informe?',
        pt: 'E aí! Que bom que você entrou. Essa semana estamos a todo vapor com o trabalho: como vê o prazo para entregar o relatório?',
        slang: [{ term: '¿qué bolá?', meaningPt: 'e aí? / como vai? (Cuba)' }],
        replies: [
          'Hola, todo bien. Creo que llegamos para el jueves.',
          '¿Te parece si te mando el borrador mañana temprano?',
          'Me gustaría revisar los números con el equipo antes.',
        ],
      },
      ve: {
        es: '¡Épale! Gracias por conectarte. Esta semana tenemos bastante trabajo con el cliente nuevo: ¿cómo va el avance del informe?',
        pt: 'E aí! Obrigado por entrar. Essa semana temos bastante trabalho com o cliente novo: como vai o andamento do relatório?',
        slang: [{ term: 'épale', meaningPt: 'ei / e aí (Venezuela)' }],
        replies: [
          '¡Hola! Todo va muy bien, ya casi terminamos la presentación.',
          'Ahorita te comparto el documento para que lo revises.',
          '¿Confirmamos la reunión para el viernes a las diez?',
        ],
      },
    },
  },
  {
    id: 'restaurante',
    label: 'Restaurante',
    shortDesc: 'Menu, pedidos especiais e conta',
    roleByCountry: {
      ar: { name: 'Julián', role: 'Garçom de parrilla', neighborhood: 'Recoleta, Buenos Aires' },
      mx: { name: 'Ximena', role: 'Garçonete', neighborhood: 'Coyoacán, Ciudad de México' },
      es: { name: 'Pablo', role: 'Garçom', neighborhood: 'Retiro, Madrid' },
      co: { name: 'Laura', role: 'Garçonete', neighborhood: 'Zona G, Bogotá' },
      cl: { name: 'Matías', role: 'Garçom', neighborhood: 'Bellavista, Santiago' },
      pe: { name: 'Fiorella', role: 'Garçonete', neighborhood: 'Miraflores, Lima' },
      cu: { name: 'Yaima', role: 'Garçonete em paladar', neighborhood: 'Vedado, Havana' },
      ve: {
        name: 'María Fernanda',
        role: 'Garçonete em restaurante',
        neighborhood: 'Las Mercedes, Caracas',
      },
    },
    scenarioTitle: 'Jantar e conta no restaurante',
    scenarioGoal: 'Pedir prato principal, bebida e perguntar como dividir ou pagar a conta.',
    openingByCountry: {
      ar: {
        es: '¡Buenas noches! Acá tenés la carta. Hoy el bife de chorizo está exquisito y tenemos un malbec bárbaro. ¿Querés algo para tomar?',
        pt: 'Boa noite! Aqui está o cardápio. Hoje o bife de chorizo está delicioso e temos um malbec ótimo. Quer algo para beber?',
        slang: [{ term: 'exquisito', meaningPt: 'delicioso (falso cognato!)' }],
        replies: [
          '¡Bárbaro! Traeme una copa de malbec y agua sin gas.',
          '¿Me recomendás una entrada típica para compartir?',
          '¿Qué punto de cocción me sugerís para la carne?',
        ],
      },
      mx: {
        es: '¡Buen provecho y bienvenido! ¿Le traigo primero unas enchiladas o quiere ver la carta de bebidas y botanas?',
        pt: 'Bom apetite e bem-vindo! Trago primeiro umas enchiladas ou quer ver o cardápio de bebidas e petiscos?',
        slang: [{ term: 'botanas', meaningPt: 'petiscos, aperitivos' }],
        replies: [
          '¿Qué tan picantes están las enchiladas verdes?',
          'Un agua de jamaica y guacamole de botana, porfa.',
          '¿Aceptan tarjeta para pagar la cuenta al final?',
        ],
      },
      es: {
        es: '¡Buenas! Bienvenido. Tenemos menú del día con gazpacho y paella recién hecha. ¿Os apetece una caña mientras decidís?',
        pt: 'Boas! Bem-vindo. Temos menu do dia com gazpacho e paella fresca. Querem um chope enquanto decidem?',
        slang: [{ term: '¿os apetece...?', meaningPt: 'vocês têm vontade de...?' }],
        replies: [
          '¡Qué buena pinta! Ponme una caña y el menú del día.',
          '¿La paella lleva marisco o es de verduras?',
          'Cuando acabemos, ¿nos traes la cuenta, por favor?',
        ],
      },
      co: {
        es: '¡Bienvenido! Con mucho gusto le recomiendo el ajiaco santafereño de hoy. ¿Desea comenzar con un jugo natural en agua o en leche?',
        pt: 'Bem-vindo! Com muito gosto recomendo o ajiaco de hoje. Deseja começar com um suco natural na água ou no leite?',
        slang: [{ term: 'ajiaco', meaningPt: 'sopa típica deliciosa de Bogotá' }],
        replies: [
          'Un jugo de lulo en agua, por favor.',
          '¿Me regala el ajiaco y una porción de aguacate?',
          '¿La propina viene incluida en la cuenta?',
        ],
      },
      cl: {
        es: '¡Hola! Qué bueno recibirte. Hoy tenemos pastel de choclo recién salido y pisco sour bien helado. ¿Qué te tinca?',
        pt: 'Oi! Que bom te receber. Hoje temos pastel de choclo saindo do forno e pisco sour bem gelado. O que acha?',
        slang: [{ term: '¿qué te tinca?', meaningPt: 'o que você acha / prefere?' }],
        replies: [
          'Me tinca el pastel de choclo con ensalada chilena.',
          'Un pisco sour para empezar, por favor.',
          '¿Me traes la cuenta cuando puedas, cachai?',
        ],
      },
      pe: {
        es: '¡Buenas tardes! Hoy el chef preparó tiradito clásico y lomo saltado. ¿Lo prefiere con ají suave o picante?',
        pt: 'Boa tarde! Hoje o chef preparou tiradito clássico e lomo saltado. Prefere com pimenta suave ou picante?',
        slang: [{ term: 'tiradito', meaningPt: 'prato peruano de peixe cru fatiado' }],
        replies: [
          'Con ají suave, por favor. ¡Qué paja la carta!',
          'Para tomar quiero una chicha morada bien fría.',
          '¿Cuánto cuesta el menú ejecutivo hoy?',
        ],
      },
      cu: {
        es: '¡Buenas noches, asere! Hoy tenemos ropa vieja, lechón asado y yuca con mojo. ¿Quieres empezar con un mojito o una fría?',
        pt: 'Boa noite, mano! Hoje temos ropa vieja, leitão assado e mandioca com mojo. Quer começar com um mojito ou uma cerveja gelada?',
        slang: [
          { term: 'paladar', meaningPt: 'restaurante particular em casa (em Cuba)' },
          { term: 'una fría', meaningPt: 'cerveja bem gelada' },
        ],
        replies: [
          '¡Qué rico! Quiero ropa vieja con yuca y una fría, por favor.',
          '¿El lechón asado viene con ensalada?',
          '¿Me traes la cuenta cuando puedas, asere?',
        ],
      },
      ve: {
        es: '¡Buenas tardes! Hoy tenemos pabellón criollo, arepas rellenas y cachapas con queso de mano. ¿Qué te provoca pedir?',
        pt: 'Boa tarde! Hoje temos pabellón criollo, arepas recheadas e cachapas com queijo fresco. O que te dá vontade de pedir?',
        slang: [
          { term: 'cachapa', meaningPt: 'panqueca doce de milho verde típica da Venezuela' },
          { term: 'arepa', meaningPt: 'pão redondo de milho' },
        ],
        replies: [
          'Un pabellón criollo y una cachapa con queso, por favor.',
          '¿Qué lleva el pabellón criollo exactamente?',
          '¿Me traes la cuenta? ¿Aceptan tarjeta?',
        ],
      },
    },
  },
  {
    id: 'farmacia',
    label: 'Farmácia',
    shortDesc: 'Sintomas leves e recomendações',
    roleByCountry: {
      ar: { name: 'Florencia', role: 'Farmacêutica', neighborhood: 'Caballito, Buenos Aires' },
      mx: { name: 'Ricardo', role: 'Farmacêutico', neighborhood: 'Del Valle, Ciudad de México' },
      es: { name: 'Elena', role: 'Farmacêutica', neighborhood: 'Chamberí, Madrid' },
      co: { name: 'Camilo', role: 'Farmacêutico', neighborhood: 'Cedritos, Bogotá' },
      cl: { name: 'Isidora', role: 'Farmacêutica', neighborhood: 'Ñuñoa, Santiago' },
      pe: { name: 'Jorge', role: 'Farmacêutico', neighborhood: 'Surco, Lima' },
      cu: { name: 'Yanet', role: 'Farmacêutica', neighborhood: 'Centro Habana, Havana' },
      ve: { name: 'Jesús', role: 'Farmacêutico', neighborhood: 'Sabana Grande, Caracas' },
    },
    scenarioTitle: 'Pedindo ajuda na farmácia',
    scenarioGoal: 'Descrever um sintoma simples e perguntar como tomar o medicamento.',
    openingByCountry: {
      ar: {
        es: '¡Buen día! Decime en qué te puedo ayudar. ¿Buscás algún medicamento con receta o algo para un malestar leve?',
        pt: 'Bom dia! Me diz como posso ajudar. Procura remédio com receita ou algo para um mal-estar leve?',
        slang: [{ term: 'receta', meaningPt: 'receita médica' }],
        replies: [
          'Tengo un poco de dolor de cabeza y garganta.',
          '¿Cada cuántas horas debería tomar esto?',
          '¿Necesito receta para comprarlo acá?',
        ],
      },
      mx: {
        es: '¡Buenos días! ¿En qué te ayudo hoy? ¿Buscas algo para la gripa, el estómago o algún dolor?',
        pt: 'Bom dia! Como te ajudo hoje? Procura algo para gripe, estômago ou alguma dor?',
        slang: [{ term: 'gripa', meaningPt: 'gripe (forma comum no México)' }],
        replies: [
          'Me duele un poco la garganta desde ayer.',
          '¿Tienes algo sin receta que no dé sueño?',
          'Gracias, ¿cómo se toma exactamente?',
        ],
      },
      es: {
        es: '¡Hola! ¿Qué necesitas hoy? Cuéntame si es para un resfriado, una alergia o necesitas una receta.',
        pt: 'Oi! O que você precisa hoje? Me conta se é para resfriado, alergia ou precisa de receita.',
        slang: [{ term: 'resfriado', meaningPt: 'resfriado comum' }],
        replies: [
          'Creo que tengo un poco de alergia al polen.',
          '¿Esto lo puedo tomar antes de dormir?',
          '¿Me indicas la dosis recomendada?',
        ],
      },
      co: {
        es: '¡Buenos días! Con mucho gusto lo atiendo. ¿Qué molestia siente hoy o qué fórmula le mandaron?',
        pt: 'Bom dia! Com muito gosto te atendo. Que incômodo sente hoje ou que receita lhe passaram?',
        slang: [{ term: 'fórmula', meaningPt: 'receita médica (na Colômbia)' }],
        replies: [
          'Me dio dolor de cabeza por la altura de Bogotá.',
          '¿Qué me recomienda que no requiera fórmula?',
          'Muchas gracias, ¿puedo pagar con tarjeta?',
        ],
      },
      cl: {
        es: '¡Hola! ¿En qué te puedo orientar? Si tienes resfrío o dolor de estómago te muestro opciones al tiro.',
        pt: 'Oi! Como posso orientar? Se tiver resfriado ou dor de estômago te mostro opções agora.',
        slang: [{ term: 'resfrío', meaningPt: 'resfriado (no Chile)' }],
        replies: [
          'Tengo tos suave desde esta mañana.',
          '¿Esto necesita receta médica?',
          '¿Cuántas pastillas tomo al día?',
        ],
      },
      pe: {
        es: '¡Buenos días! Dígame, ¿busca alguna medicina en especial o algo para el malestar?',
        pt: 'Bom dia! Diga-me, procura algum remédio em especial ou algo para o mal-estar?',
        slang: [{ term: 'malestar', meaningPt: 'indisposição, desconforto' }],
        replies: [
          'Me cayó un poco pesada la comida de ayer.',
          '¿Tiene algo suave para el estómago?',
          '¿Cuál es la dosis y cada cuánto tiempo?',
        ],
      },
      cu: {
        es: '¡Buenos días! Dime, ¿qué malestar tienes? ¿Buscas algo para la gripe, el dolor de cabeza o traes receta?',
        pt: 'Bom dia! Me diz, qual mal-estar você tem? Procura algo para gripe, dor de cabeça ou trouxe receita?',
        slang: [{ term: 'malestar', meaningPt: 'indisposição, desconforto' }],
        replies: [
          'Tengo dolor de cabeza desde ayer y un poco de fiebre.',
          '¿Esto se puede tomar sin receta médica?',
          '¿Cuántas veces al día debo tomarlo?',
        ],
      },
      ve: {
        es: '¡Épale, buen día! ¿En qué te puedo ayudar? ¿Andas con gripe o necesitas algo para el dolor de estómago?',
        pt: 'E aí, bom dia! Como posso ajudar? Está gripado ou precisa de algo para dor de estômago?',
        slang: [{ term: 'épale', meaningPt: 'ei / e aí (Venezuela)' }],
        replies: [
          'Me duele la garganta y tengo un poco de tos.',
          '¿Qué me recomienda que no me dé sueño?',
          '¿Cada cuántas horas me tomo la pastilla?',
        ],
      },
    },
  },
  {
    id: 'apartamento',
    label: 'Apartamento',
    shortDesc: 'Aluguel, bairro e regras da casa',
    roleByCountry: {
      ar: { name: 'Federico', role: 'Anfitrião', neighborhood: 'Villa Crespo, Buenos Aires' },
      mx: { name: 'Fernanda', role: 'Anfitriã', neighborhood: 'Juárez, Ciudad de México' },
      es: { name: 'Sergio', role: 'Proprietário', neighborhood: 'Lavapiés, Madrid' },
      co: { name: 'Natalia', role: 'Anfitriã', neighborhood: 'Chapinero Alto, Bogotá' },
      cl: { name: 'Ignacio', role: 'Anfitrião', neighborhood: 'Providencia, Santiago' },
      pe: { name: 'Lucero', role: 'Anfitriã', neighborhood: 'Barranco, Lima' },
      cu: {
        name: 'Yulier',
        role: 'Anfitrião de casa particular',
        neighborhood: 'Vedado, Havana',
      },
      ve: { name: 'Ricardo', role: 'Anfitrião de apartamento', neighborhood: 'Altamira, Caracas' },
    },
    scenarioTitle: 'Check-in em apartamento alugado',
    scenarioGoal: 'Perguntar sobre Wi-Fi, mercado próximo, transporte e regras do prédio.',
    openingByCountry: {
      ar: {
        es: '¡Bienvenido al depto! Esta es la llave y la clave del wifi está en la mesa. ¿Necesitás que te cuente dónde comprar comida cerca?',
        pt: 'Bem-vindo ao apartamento! Aqui está a chave e a senha do Wi-Fi na mesa. Precisa que eu conte onde comprar comida perto?',
        slang: [{ term: 'depto', meaningPt: 'apartamento (abreviação comum)' }],
        replies: [
          '¡Está muy lindo el depto! ¿Dónde queda el supermercado?',
          '¿Cuál es la parada de bondi o subte más cercana?',
          '¿A qué hora hay que bajar la basura?',
        ],
      },
      mx: {
        es: '¡Pásale, siéntete en tu casa! El depa tiene terraza arriba y buen internet para chambear. ¿Alguna duda con la llave?',
        pt: 'Entre, sinta-se em casa! O apê tem terraço e boa internet para trabalhar. Alguma dúvida com a chave?',
        slang: [{ term: 'depa', meaningPt: 'apartamento (no México)' }],
        replies: [
          '¡Qué chido depa! ¿Funciona bien la calefacción o el agua caliente?',
          '¿Dónde me recomiendas comprar fruta fresca cerquita?',
          '¿Qué camión o metro me deja más rápido en el centro?',
        ],
      },
      es: {
        es: '¡Hola! Qué tal el viaje? Este es el piso, muy luminoso y tranquilo. Las llaves del portal son las doradas.',
        pt: 'Oi! Como foi a viagem? Este é o apartamento, bem claro e tranquilo. As chaves do portão são as douradas.',
        slang: [{ term: 'piso', meaningPt: 'apartamento (na Espanha)' }],
        replies: [
          'El piso es precioso. ¿Dónde tiro el reciclaje?',
          '¿Cuál es la estación de metro más cercana?',
          '¿Cuál es la contraseña del wifi?',
        ],
      },
      co: {
        es: '¡Bienvenido al apartamento! Espero que haya llegado sin mucho trancón. Aquí tiene toallas extra y agua filtrada.',
        pt: 'Bem-vindo ao apartamento! Espero que tenha chegado sem muito trânsito. Aqui tem toalhas extras e água filtrada.',
        slang: [{ term: 'trancón', meaningPt: 'engarrafamento' }],
        replies: [
          'Muchas gracias, todo está muy limpio y cómodo.',
          '¿Hay alguna panadería buena aquí cerca?',
          '¿A qué hora funciona la portería?',
        ],
      },
      cl: {
        es: '¡Hola! Adelante, el departamento tiene vista bacán a los cerros. Te dejé la tarjeta bip por si tomas metro.',
        pt: 'Oi! Entre, o apartamento tem vista legal para as montanhas. Deixei o cartão bip se for pegar metrô.',
        slang: [{ term: 'tarjeta bip', meaningPt: 'cartão de transporte público de Santiago' }],
        replies: [
          '¡Qué bacán detalle la tarjeta! ¿Dónde se recarga?',
          '¿El edificio tiene lavandería o conserjería?',
          '¿Qué supermercado queda más cerca?',
        ],
      },
      pe: {
        es: '¡Bienvenido! El depa está a dos cuadras del parque y el barrio es súper tranquilo para caminar.',
        pt: 'Bem-vindo! O apê fica a duas quadras do parque e o bairro é super tranquilo para caminhar.',
        slang: [{ term: 'cuadras', meaningPt: 'quarteirões' }],
        replies: [
          'Qué paja que esté tan cerca del parque.',
          '¿Dónde puedo comprar agua y snacks cerca?',
          '¿Hay alguna regla de ruido por la noche?',
        ],
      },
      cu: {
        es: '¡Bienvenido, asere! Esta es tu casa particular. La llave del portal es la azul y el wifi está anotado en la libreta. ¿Te explico cómo moverte por el barrio?',
        pt: 'Bem-vindo, mano! Esta é sua casa particular. A chave do portão é a azul e o wi-fi está anotado no caderno. Quer que eu explique como se locomover pelo bairro?',
        slang: [
          { term: 'casa particular', meaningPt: 'hospedagem em casa de família (em Cuba)' },
          { term: 'asere', meaningPt: 'amigo, mano' },
        ],
        replies: [
          '¡Qué lindo todo! ¿Dónde queda la parada de la guagua más cercana?',
          '¿Dónde puedo comprar agua y algo para desayunar?',
          '¿Hay algún lugar cerca con música en vivo esta noche?',
        ],
      },
      ve: {
        es: '¡Épale, bienvenido! Pásale, estás en tu casa. El apartamento tiene vista al El Ávila y hay un abasto abierto hasta tarde en la esquina.',
        pt: 'E aí, bem-vindo! Entra, você está em casa. O apartamento tem vista para El Ávila e há uma mercearia aberta até tarde na esquina.',
        slang: [
          { term: 'abasto', meaningPt: 'mercearia / mercado de bairro (Venezuela)' },
          { term: 'épale', meaningPt: 'ei / e aí' },
        ],
        replies: [
          '¡Qué vista tan chévere! ¿Cómo llego a la estación del metro?',
          '¿Hay alguna panadería buena cerca para el desayuno?',
          '¿Cuál es la clave del wifi?',
        ],
      },
    },
  },
  {
    id: 'flerte',
    label: 'Flerte',
    shortDesc: 'Elogios, charme e convite para sair',
    roleByCountry: {
      ar: {
        name: 'Micaela',
        role: 'Designer em um barzinho',
        neighborhood: 'Palermo Soho, Buenos Aires',
      },
      mx: {
        name: 'Mariana',
        role: 'Musicista em um terraço',
        neighborhood: 'Roma Norte, Ciudad de México',
      },
      es: { name: 'Inés', role: 'Arquiteta em um café', neighborhood: 'Chueca, Madrid' },
      co: { name: 'Salomé', role: 'Produtora cultural', neighborhood: 'Chapinero Alto, Bogotá' },
      cl: { name: 'Antonia', role: 'Fotógrafa', neighborhood: 'Barrio Italia, Santiago' },
      pe: { name: 'Alessia', role: 'Artista plástica', neighborhood: 'Barranco, Lima' },
      cu: { name: 'Yamila', role: 'Bailarina em bar de son', neighborhood: 'Vedado, Havana' },
      ve: { name: 'Daniela', role: 'Estudante de arte em café', neighborhood: 'Altamira, Caracas' },
    },
    scenarioTitle: 'Flerte leve e convite para sair',
    scenarioGoal:
      'Fazer um elogio natural, puxar assunto com charme usando gírias locais e convidar para tomar algo.',
    openingByCountry: {
      ar: {
        es: '¡Hola! Perdoná que me meta, pero me encantó tu sonrisa desde que entraste. ¿Sos de acá o estás paseando por Buenos Aires? Te advierto que tengo poco chamuyo, pero buena onda.',
        pt: 'Oi! Desculpa me intrometer, mas adorei seu sorriso desde que você entrou. Você é daqui ou está passeando por Buenos Aires? Já aviso que tenho pouco xaveco, mas boa energia.',
        slang: [
          { term: 'chamuyo', meaningPt: 'lábia / xaveco / charme na conversa (Argentina)' },
          { term: 'buena onda', meaningPt: 'boa energia / pessoa simpática' },
        ],
        replies: [
          '¡Qué lindo chamuyo igual! Estoy paseando y me encantó tu buena onda.',
          'Gracias, me hiciste reír. ¿Te pinta tomar una birra conmigo?',
          'Tenés mucha onda. ¿Siempre venís a este bar en Palermo?',
        ],
      },
      mx: {
        es: '¡Hola! Qué buena vibra traes hoy. Dicen que no se vale ligar en la barra, pero contigo hago una excepción. ¿Te late si platicamos un rato?',
        pt: 'Oi! Que boa energia você trouxe hoje. Dizem que não vale flertar no balcão, mas com você abro uma exceção. Topa conversar um pouco?',
        slang: [
          { term: 'ligar', meaningPt: 'flertar / paquerar' },
          { term: '¿te late?', meaningPt: 'você topa? / parece uma boa ideia? (México)' },
        ],
        replies: [
          '¡Sí me late muchísimo! Tú también tienes una sonrisa súper chula.',
          'Me gustas un chorro para seguir platicando con un mezcal.',
          '¿De veras? Acepto la excepción, pero me toca invitarte el próximo trago.',
        ],
      },
      es: {
        es: '¡Oye! No suelo tirar los tejos así de rápido, pero es que tienes una mirada increíble. ¿Te apetece que nos pidamos unas cañas y charlemos un rato?',
        pt: 'Ei! Não costumo dar em cima tão rápido, mas é que você tem um olhar incrível. Que tal pedirmos uns chopes e conversarmos um pouco?',
        slang: [
          { term: 'tirar los tejos', meaningPt: 'dar em cima / jogar charme (Espanha)' },
          { term: 'molar', meaningPt: 'ser muito legal / atraente' },
        ],
        replies: [
          '¡Me mola mucho tu sinceridad! Vamos a por esas cañas.',
          'Qué encanto eres, vale, acepto la invitación.',
          'Tienes una sonrisa que alegra el bar entero. ¿De qué parte de Madrid eres?',
        ],
      },
      co: {
        es: '¡Hola! Qué pena interrumpir, pero qué energía tan bacana tienes. Con mucho gusto te invitaría a un tinto o a bailar salsa, ¿qué me dices?',
        pt: 'Oi! Desculpe interromper, mas que energia tão legal você tem. Com muito gosto te convidaria para um cafezinho ou dançar salsa, o que me diz?',
        slang: [
          { term: 'qué churro/a', meaningPt: 'que pessoa linda / atraente (Colômbia)' },
          { term: 'echar el cuento', meaningPt: 'flertar / conversar com charme' },
        ],
        replies: [
          '¡De una! Me encanta cómo echas el cuento y me apunto a bailar salsa.',
          'Gracias, qué detalle tan lindo. Un tinto contigo suena perfecto.',
          'Me cayó súper bien tu energía, ¿nos vemos esta noche?',
        ],
      },
      cl: {
        es: '¡Hola po! Perdona si te parezco muy directa, pero me tincaste al tiro apenas te vi. ¿Tienes pareja o me puedo sentar contigo un ratito?',
        pt: 'Oi! Desculpa se pareço direta demais, mas gostei de você na hora que te vi. Você tem par ou posso sentar com você um pouquinho?',
        slang: [
          { term: 'me tincaste', meaningPt: 'me interessei por você / gostei de você (Chile)' },
          { term: 'jotear / pinchar', meaningPt: 'flertar / ficar com alguém' },
        ],
        replies: [
          '¡Sí po, siéntate! Me encanta tu forma de jotear sin vueltas.',
          'No tengo polola ni pololo, así que conversemos tranquilos.',
          'Qué bacán conocernos así, ¿te pido algo para tomar?',
        ],
      },
      pe: {
        es: '¡Hola! Qué paja coincidir aquí. No es por florear, pero tienes una sonrisa súper bonita. ¿Te animas a brindar conmigo por esta noche?',
        pt: 'Oi! Que legal coincidir aqui. Não é por puxar saco/xavecar, mas você tem um sorriso muito bonito. Topa brindar comigo por esta noite?',
        slang: [
          { term: 'florear / gilear', meaningPt: 'xavecar / flertar com charme (Peru)' },
          { term: 'qué paja', meaningPt: 'que legal / que demais (no Peru)' },
        ],
        replies: [
          '¡Qué buen floreo! Claro que brindo contigo.',
          'Gracias, tú también tienes una vibra bien paja.',
          'Me encantaría salir por un café o una chela otro día también.',
        ],
      },
      cu: {
        es: '¡Hola, asere! Qué buena onda la tuya. ¿Siempre vienes a escuchar son por el Vedado o estás de visita en La Habana?',
        pt: 'Oi, mano! Que energia boa a sua. Você sempre vem ouvir son pelo Vedado ou está visitando Havana?',
        slang: [
          { term: 'asere', meaningPt: 'amigo, mano (Cuba)' },
          { term: 'son', meaningPt: 'gênero musical cubano clássico' },
        ],
        replies: [
          '¡Qué jevi el ritmo de esta orquesta! ¿Me enseñas a bailar?',
          'Estoy de visita y me encantó el bar. ¿Vienes aquí seguido?',
          '¿Te animas a tomarte una fría conmigo en el Malecón?',
        ],
      },
      ve: {
        es: '¡Épale! Qué chévere encontrarte por aquí. ¿Eres de Caracas o andas de visita? Te advierto que con este café te puedo conversar toda la tarde.',
        pt: 'E aí! Que legal te encontrar por aqui. Você é de Caracas ou está de visita? Já aviso que com este café posso conversar com você a tarde inteira.',
        slang: [
          { term: 'épale', meaningPt: 'ei / e aí (Venezuela)' },
          { term: 'chévere', meaningPt: 'legal, bacana (Venezuela)' },
        ],
        replies: [
          '¡Qué chévere! Estoy de visita y me encanta Altamira.',
          '¿Siempre vienes a este café o es tu primera vez?',
          '¿Me recomiendas algún lugar para salir esta noche?',
        ],
      },
    },
  },
]

export function buildCustomScenarioPersona(
  country: CountryProfile,
  template: ScenarioTemplate,
): NativePersona {
  const roleInfo = template.roleByCountry[country.id]
  const open = template.openingByCountry[country.id]
  return {
    id: `${country.id}-scn-${template.id}`,
    name: roleInfo.name,
    role: roleInfo.role,
    neighborhood: roleInfo.neighborhood,
    scenarioTitle: template.scenarioTitle,
    scenarioGoal: template.scenarioGoal,
    openingEs: open.es,
    openingPt: open.pt,
    openingSlang: open.slang,
    starterReplies: open.replies,
  }
}

export type FlirtGender = 'feminino' | 'masculino'
export type FlirtVibe = 'romantico' | 'bem-humorado' | 'direto'

interface FlirtVibeCopy {
  scenarioTitle: string
  scenarioGoal: string
  es: string
  pt: string
  slang: Array<{ term: string; meaningPt: string }>
  replies: string[]
}

const FLIRT_PROFILES: Record<
  CountryId,
  {
    neighborhood: string
    feminino: { name: string; role: string }
    masculino: { name: string; role: string }
    vibes: Record<FlirtVibe, Record<FlirtGender, FlirtVibeCopy>>
  }
> = {
  ar: {
    neighborhood: 'Palermo Soho, Buenos Aires',
    feminino: { name: 'Micaela', role: 'Designer em um barzinho' },
    masculino: { name: 'Tomás', role: 'Fotógrafo em um barzinho' },
    vibes: {
      romantico: {
        feminino: {
          scenarioTitle: 'Flerte romântico em Palermo',
          scenarioGoal: 'Trocar elogios sinceros com voseo suave e estender a conversa.',
          es: '¡Hola! Perdoná que me acerque así, pero me encantó tu sonrisa desde que entraste. Con esa calma y esa mirada, me parece que la noche en Buenos Aires se puso más linda. ¿Te quedás un rato charlando conmigo?',
          pt: 'Oi! Desculpa eu chegar assim, mas adorei seu sorriso desde que você entrou. Com essa calma e esse olhar, acho que a noite em Buenos Aires ficou mais bonita. Fica um pouco conversando comigo?',
          slang: [
            { term: 'chamuyo', meaningPt: 'lábia / charme na conversa (Argentina)' },
            { term: 're linda', meaningPt: 'super bonita / encantadora' },
          ],
          replies: [
            'Me encantó cómo hablás, tenés una vibra muy linda.',
            '¡Qué dulce tu chamuyo! Claro que me quedo charlando.',
            '¿Siempre venís a este bar en Palermo?',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte romântico em Palermo',
          scenarioGoal: 'Trocar elogios sinceros com voseo suave e estender a conversa.',
          es: '¡Hola! Perdoná que me acerque así, pero me encantó tu sonrisa desde que entraste. Tenés una mirada muy cálida, de esas que te hacen olvidar el apuro de la ciudad. ¿Te quedás un rato charlando conmigo?',
          pt: 'Oi! Desculpa eu chegar assim, mas adorei seu sorriso desde que você entrou. Você tem um olhar muito acolhedor, daqueles que fazem esquecer a pressa da cidade. Fica um pouco conversando comigo?',
          slang: [
            { term: 'chamuyo', meaningPt: 'lábia / charme na conversa (Argentina)' },
            { term: 'copado', meaningPt: 'muito legal / agradável' },
          ],
          replies: [
            '¡Qué lindo lo que decís! Me encantaría quedarme un rato.',
            'Tenés un chamuyo muy sincero, me hiciste sonreír.',
            '¿Sos de acá o estás disfrutando la noche en Palermo?',
          ],
        },
      },
      'bem-humorado': {
        feminino: {
          scenarioTitle: 'Flerte bem-humorado em Palermo',
          scenarioGoal: 'Brincar com xaveco leve, rir junto e puxar uma bebida.',
          es: '¡Che, hola! Te advierto que tengo cero chamuyo, pero acabo de perder una apuesta con mis amigos por venir a saludarte. ¿Me salvás la noche contándome si sos de acá o turista?',
          pt: 'Ei, oi! Já aviso que tenho zero xaveco, mas acabei de perder uma aposta com meus amigos por vir te cumprimentar. Salva minha noite me contando se você é daqui ou turista?',
          slang: [
            { term: 'chamuyo', meaningPt: 'lábia / xaveco argentino' },
            { term: 'che', meaningPt: 'ei / ô (vocativo típico argentino)' },
          ],
          replies: [
            '¡Jaja, re buen intento! Me tenés que invitar una birra ahora.',
            'Si esto es cero chamuyo, no quiero imaginar tu mejor versión.',
            'Te salvo la noche: estoy paseando y me copa tu onda.',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte bem-humorado em Palermo',
          scenarioGoal: 'Brincar com xaveco leve, rir junto e puxar uma bebida.',
          es: '¡Che, hola! Soy malísimo con el chamuyo, así que te voy a tirar la posta: te vi riéndote y pensé que no podía irme sin saludarte. ¿Tomamos una birra o me mandás de vuelta a la barra?',
          pt: 'Ei, oi! Sou péssimo no xaveco, então vou mandar a real: te vi rindo e pensei que não podia ir embora sem te dar oi. Tomamos uma cerveja ou você me manda de volta pro balcão?',
          slang: [
            { term: 'tirar la posta', meaningPt: 'mandar a real / falar a verdade' },
            { term: 'birra', meaningPt: 'cerveja (gíria argentina)' },
          ],
          replies: [
            '¡Jaja, me caíste bárbaro! Pedí esa birra.',
            'Por la sinceridad, te salvaste de volver a la barra.',
            'A ver si después de la birra mejora el chamuyo.',
          ],
        },
      },
      direto: {
        feminino: {
          scenarioTitle: 'Flerte direto em Palermo',
          scenarioGoal: 'Ser objetivo com elegância, elogiar e já fazer um convite.',
          es: '¡Hola! No voy a dar vueltas: me pareciste re atractiva tu energía y te quería conocer. ¿Te pinta que nos tomemos algo juntos acá o en otro bar cerca?',
          pt: 'Oi! Não vou enrolar: achei sua energia super atraente e queria te conhecer. Topa tomarmos algo juntos aqui ou em outro bar aqui perto?',
          slang: [
            { term: '¿te pinta?', meaningPt: 'topa? / te anima? (Argentina)' },
            { term: 'sin vueltas', meaningPt: 'sem enrolação, direto ao ponto' },
          ],
          replies: [
            '¡Me encanta que seas tan directa! Sí, me re pinta.',
            'Vamos acá mismo primero y después vemos.',
            'Buena actitud. ¿Cómo te llamás y qué vas a tomar?',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte direto em Palermo',
          scenarioGoal: 'Ser objetivo com elegância, elogiar e já fazer um convite.',
          es: '¡Hola! Voy sin vueltas porque me parecés muy interesante: ¿te pinta compartir un trago conmigo y ver si tenemos buena onda?',
          pt: 'Oi! Vou direto ao ponto porque achei você muito interessante: topa dividir um drink comigo e ver se rola uma boa química?',
          slang: [
            { term: '¿te pinta?', meaningPt: 'topa? / anima? (Argentina)' },
            { term: 'buena onda', meaningPt: 'boa energia / conexão' },
          ],
          replies: [
            '¡Dale! Me copa la gente que habla sin vueltas.',
            'Un trago suena bárbaro, sentate.',
            '¿Siempre sos así de decidido en Buenos Aires?',
          ],
        },
      },
    },
  },
  mx: {
    neighborhood: 'Roma Norte, Ciudad de México',
    feminino: { name: 'Mariana', role: 'Musicista em um terraço' },
    masculino: { name: 'Diego', role: 'Ilustrador em um terraço' },
    vibes: {
      romantico: {
        feminino: {
          scenarioTitle: 'Flerte romântico em Roma Norte',
          scenarioGoal: 'Usar elogios carinhosos no estilo mexicano e convidar para conversar.',
          es: '¡Hola! Qué buena vibra traes esta noche. Con esa sonrisa tan linda iluminas todo el lugar. ¿Te late si platicamos un ratito aquí en la terraza con algo rico?',
          pt: 'Oi! Que boa energia você trouxe essa noite. Com esse sorriso tão lindo você ilumina o lugar inteiro. Topa conversar um pouquinho aqui no terraço com algo gostoso?',
          slang: [
            { term: '¿te late?', meaningPt: 'você topa? / parece uma boa ideia? (México)' },
            { term: 'buena vibra', meaningPt: 'boa energia' },
          ],
          replies: [
            '¡Sí me late muchísimo! Tú también tienes una sonrisa súper chula.',
            'Qué linda forma de saludar, platiquemos un rato.',
            'Me encanta este lugar, ¿te gusta el mezcal?',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte romântico em Roma Norte',
          scenarioGoal: 'Usar elogios carinhosos no estilo mexicano e convidar para conversar.',
          es: '¡Hola! Qué detalle encontrarte por aquí. Me encanta la calma que transmites y esa mirada tan padre. ¿Te late que compartamos un café o un mezcal para platicar?',
          pt: 'Oi! Que sorte te encontrar por aqui. Adoro a calma que você transmite e esse olhar tão legal. Topa dividirmos um café ou um mezcal para conversar?',
          slang: [
            { term: '¿te late?', meaningPt: 'você topa? (México)' },
            { term: 'padre', meaningPt: 'legal / incrível (México)' },
          ],
          replies: [
            '¡Claro que me late! Un mezcal suena perfecto.',
            'Gracias, qué tierno comentario. ¿Eres de CDMX?',
            'Me gusta mucho la música de esta terraza.',
          ],
        },
      },
      'bem-humorado': {
        feminino: {
          scenarioTitle: 'Flerte bem-humorado em Roma Norte',
          scenarioGoal: 'Quebrar o gelo com humor e entrar na brincadeira local.',
          es: '¡Hola! Dicen que no se vale ligar en la barra, pero como ya pedí guacamole para dos, necesito cómplice. ¿Te apuntas o me dejas acabármelo solita?',
          pt: 'Oi! Dizem que não vale flertar no balcão, mas como já pedi guacamole para dois, preciso de cúmplice. Você topa ou me deixa comer tudo sozinha?',
          slang: [
            { term: 'ligar', meaningPt: 'flertar / paquerar' },
            { term: 'no se vale', meaningPt: 'não vale / não é justo' },
          ],
          replies: [
            '¡Obvio me apunto! Nadie debe enfrentar un guacamole solo.',
            'Jaja, qué buena jugada para ligar. Me encanta.',
            'Yo llevo los tragos y tú me cuentas tu mejor historia.',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte bem-humorado em Roma Norte',
          scenarioGoal: 'Quebrar o gelo com humor e entrar na brincadeira local.',
          es: '¡Hola! Pregunta seria para romper el hielo: ¿tacos al pastor con piña o sin piña? De tu respuesta depende si te invito el próximo trago y te sigo ligando.',
          pt: 'Oi! Pergunta séria para quebrar o gelo: tacos al pastor com abacaxi ou sem abacaxi? Da sua resposta depende se eu pago o próximo drink e continuo flertando.',
          slang: [
            { term: 'ligar', meaningPt: 'flertar / paquerar' },
            { term: 'romper el hielo', meaningPt: 'quebrar o gelo' },
          ],
          replies: [
            '¡Con piña siempre! Ahora te toca invitarme ese trago.',
            'Jaja, qué pregunta tan mexicana. Acepto el reto.',
            'Si además sabes dónde están los mejores tacos, ya ganaste.',
          ],
        },
      },
      direto: {
        feminino: {
          scenarioTitle: 'Flerte direto em Roma Norte',
          scenarioGoal: 'Demonstrar interesse claro com simpatia e propor um próximo passo.',
          es: '¡Hola! Te soy súper honesta: me llamaste la atención apenas entraste y me encantaría conocerte mejor. ¿Salimos por un trago esta noche o me pasas tu número?',
          pt: 'Oi! Vou ser super sincera: você chamou minha atenção assim que entrou e eu adoraria te conhecer melhor. Saímos para um drink hoje ou me passa seu número?',
          slang: [
            { term: 'llamar la atención', meaningPt: 'chamar atenção / despertar interesse' },
            { term: 'platicar', meaningPt: 'conversar (muito usado no México)' },
          ],
          replies: [
            '¡Qué chida tu seguridad! Mejor platicamos un rato aquí primero.',
            'Me encantó lo directa que eres, te paso mi número.',
            '¡Va! Pide otro trago y nos conocemos bien.',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte direto em Roma Norte',
          scenarioGoal: 'Demonstrar interesse claro com simpatia e propor um próximo passo.',
          es: '¡Hola! No me gusta quedarme con las ganas: me pareciste muy atractiva y traes una vibra increíble. ¿Te late que nos sentemos juntos a platicar un rato?',
          pt: 'Oi! Não gosto de ficar na vontade: te achei muito atraente e você tem uma energia incrível. Topa sentarmos juntos para conversar um pouco?',
          slang: [
            { term: 'quedarse con las ganas', meaningPt: 'ficar na vontade' },
            { term: '¿te late?', meaningPt: 'você topa? (México)' },
          ],
          replies: [
            '¡Me late! Gracias por atreverte a venir.',
            'Qué buen detalle, sí quiero platicar contigo.',
            'Me gusta la gente directa, ¿de qué parte eres?',
          ],
        },
      },
    },
  },
  es: {
    neighborhood: 'Chueca, Madrid',
    feminino: { name: 'Inés', role: 'Arquiteta em um café' },
    masculino: { name: 'Mateo', role: 'Editor em um café' },
    vibes: {
      romantico: {
        feminino: {
          scenarioTitle: 'Flerte romântico em Chueca',
          scenarioGoal: 'Elogiar com leveza espanhola e combinar umas cañas.',
          es: '¡Oye! No suelo tirar los tejos así de rápido, pero es que tienes una mirada preciosa y una energía que calma toda la tarde. ¿Te apetece que nos pidamos unas cañas y charlemos?',
          pt: 'Ei! Não costumo dar em cima tão rápido, mas é que você tem um olhar lindo e uma energia que acalma a tarde inteira. Topa pedirmos uns chopes e conversarmos?',
          slang: [
            { term: 'tirar los tejos', meaningPt: 'dar em cima / jogar charme (Espanha)' },
            { term: 'cañas', meaningPt: 'chopes pequenos (Espanha)' },
          ],
          replies: [
            '¡Qué encanto eres! Claro que me apetecen esas cañas.',
            'Me mola mucho cómo tiras los tejos, sin prisas.',
            'Tú también tienes una sonrisa que alegra el café entero.',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte romântico em Chueca',
          scenarioGoal: 'Elogiar com leveza espanhola e combinar umas cañas.',
          es: '¡Oye! Te confieso que me quedé mirándote un segundo de más porque tienes una sonrisa increíble. ¿Te apetece compartir mesa y ver adónde nos lleva la charla?',
          pt: 'Ei! Confesso que fiquei te olhando um segundo a mais porque você tem um sorriso incrível. Topa dividir a mesa e ver onde a conversa nos leva?',
          slang: [
            { term: '¿te apetece?', meaningPt: 'você tem vontade? / topa?' },
            { term: 'charla', meaningPt: 'conversa gostosa / papo' },
          ],
          replies: [
            'Me encanta tu sinceridad, siéntate conmigo.',
            '¡Vale! Con una conversación así la tarde mejora un montón.',
            '¿Siempre vienes a este café por las tardes?',
          ],
        },
      },
      'bem-humorado': {
        feminino: {
          scenarioTitle: 'Flerte bem-humorado em Chueca',
          scenarioGoal: 'Brincar com ironia leve e manter o clima descontraído.',
          es: '¡Oye! Necesito tu opinión de experta o experto: ¿este sitio tiene las mejores bravas de Madrid o solo vine aquí porque te vi desde la ventana? Prometo que me mola el buen humor.',
          pt: 'Ei! Preciso da sua opinião: esse lugar tem as melhores batatas bravas de Madri ou só vim aqui porque te vi da janela? Prometo que curto bom humor.',
          slang: [
            { term: 'molar', meaningPt: 'ser muito legal / atraente (Espanha)' },
            { term: 'bravas', meaningPt: 'batatas fritas picantes típicas de Madri' },
          ],
          replies: [
            '¡Jaja, me mola tu estrategia! Pide las bravas y lo comprobamos.',
            'Yo creo que fue una mezcla de las dos cosas.',
            'Vale, punto para ti por originalidad.',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte bem-humorado em Chueca',
          scenarioGoal: 'Brincar com ironia leve e manter o clima descontraído.',
          es: '¡Oye! Te juro que venía concentrado en mi café, pero me distrajiste con esa risa. ¿Me invitas a una excusa mejor o empezamos ya a tirarnos los tejos con dignidad?',
          pt: 'Ei! Juro que vim focado no meu café, mas você me distraiu com essa risada. Me dá uma desculpa melhor ou já começamos a dar em cima um do outro com dignidade?',
          slang: [
            { term: 'tirar los tejos', meaningPt: 'dar em cima / jogar charme' },
            { term: 'molar', meaningPt: 'ser legal / agradar' },
          ],
          replies: [
            '¡Jaja, me parece un planazo! Empezamos por una caña.',
            'Tienes mucho desparpajo, me mola.',
            'Si sabes recomendar tapas buenas, tienes media batalla ganada.',
          ],
        },
      },
      direto: {
        feminino: {
          scenarioTitle: 'Flerte direto em Chueca',
          scenarioGoal: 'Ser direta e encantadora ao propor um encontro em Madri.',
          es: '¡Hola! Voy al grano: me encantas, tienes un estilazo tremendo y me apetece conocerte. ¿Quedamos esta noche por el barrio o te quedas ya un rato aquí?',
          pt: 'Oi! Vou direto ao ponto: adorei você, tem um estilo incrível e estou com vontade de te conhecer. Marcamos hoje à noite pelo bairro ou você já fica um pouco aqui?',
          slang: [
            { term: 'ir al grano', meaningPt: 'ir direto ao ponto' },
            { term: 'estilazo', meaningPt: 'muito estilo / presença' },
          ],
          replies: [
            'Me gusta la gente clara. Mejor nos quedamos aquí ahora y luego vemos.',
            '¡Qué buen rollo! Esta noche por Chueca suena genial.',
            'Gracias por el piropo, ¿cómo te llamas?',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte direto em Chueca',
          scenarioGoal: 'Ser direto e encantador ao propor um encontro em Madri.',
          es: '¡Hola! Sin rodeos: me pareces guapísima y me molaría mucho invitarte a cenar o a tomar algo. ¿Te apetece que lo hagamos realidad hoy mismo?',
          pt: 'Oi! Sem rodeios: te acho linda demais e ia curtir muito te convidar para jantar ou tomar algo. Topa transformar isso em realidade hoje mesmo?',
          slang: [
            { term: 'molar', meaningPt: 'curtir / gostar muito (Espanha)' },
            { term: 'sin rodeos', meaningPt: 'sem rodeios, direto' },
          ],
          replies: [
            '¡Vale! Me encanta cuando alguien va sin rodeos.',
            'Primero unas cañas para romper el hielo y después ya veremos.',
            'Qué seguro de ti mismo, me parece estupendo.',
          ],
        },
      },
    },
  },
  co: {
    neighborhood: 'Chapinero Alto, Bogotá',
    feminino: { name: 'Salomé', role: 'Produtora cultural' },
    masculino: { name: 'Simón', role: 'Músico e produtor' },
    vibes: {
      romantico: {
        feminino: {
          scenarioTitle: 'Flerte romântico em Chapinero Alto',
          scenarioGoal: 'Usar carinho colombiano (usted suave) e convidar para um café ou salsa.',
          es: '¡Hola! Qué pena interrumpirle, pero es que tiene una energía muy linda y una sonrisa de película. Con mucho gusto le invitaría un tinto para que nos conozcamos mejor, ¿qué me dice?',
          pt: 'Oi! Desculpe te interromper, mas é que você tem uma energia muito linda e um sorriso de cinema. Com muito gosto te convidaria para um cafezinho para nos conhecermos melhor, o que me diz?',
          slang: [
            { term: 'tinto', meaningPt: 'cafezinho preto coado (Colômbia)' },
            { term: 'qué pena', meaningPt: 'com licença / desculpe o incômodo' },
          ],
          replies: [
            '¡Qué detalle tan hermoso! Un tinto con usted suena perfecto.',
            'Gracias, no es ninguna pena. Me encantaría charlar.',
            'Usted también tiene una calidez muy bacana.',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte romântico em Chapinero Alto',
          scenarioGoal: 'Usar carinho colombiano (usted suave) e convidar para um café ou salsa.',
          es: '¡Hola! Me perdona el atrevimiento, pero hace rato noté su sonrisa y no quería irme sin decirle que se ve increíble. ¿Me regala un ratico para conversar o bailar salsa más tarde?',
          pt: 'Oi! Me perdoa o atrevimento, mas faz tempo que notei seu sorriso e não queria ir embora sem dizer que você está incrível. Me dá um tempinho para conversar ou dançar salsa mais tarde?',
          slang: [
            { term: '¿me regala...?', meaningPt: 'forma carinhosa colombiana de pedir algo' },
            { term: 'ratico', meaningPt: 'um tempinho (diminutivo afetivo)' },
          ],
          replies: [
            'Claro que sí, con mucho gusto le regalo ese ratico.',
            'Me gusta cómo echa el cuento, tan respetuoso y lindo.',
            'A bailar salsa siempre me apunto, ¡de una!',
          ],
        },
      },
      'bem-humorado': {
        feminino: {
          scenarioTitle: 'Flerte bem-humorado em Chapinero Alto',
          scenarioGoal: "Entrar no jogo do 'echar el cuento' com leveza e bom humor.",
          es: '¡Hola! Dicen en Bogotá que si hace frío hay que buscar buena compañía y un buen tinto. ¿Usted ya pasó el examen para echar el cuento conmigo o me toca seguir buscando?',
          pt: 'Oi! Dizem em Bogotá que se faz frio é preciso buscar boa companhia e um bom cafezinho. Você já passou na prova para conversar com charme comigo ou preciso continuar procurando?',
          slang: [
            { term: 'echar el cuento', meaningPt: 'flertar / conversar com charme (Colômbia)' },
            { term: 'tinto', meaningPt: 'cafezinho preto' },
          ],
          replies: [
            '¡Jaja, creo que lo pasé con honores! Invíteme ese tinto.',
            'Me encanta tu humor. ¿Y si mejor pasamos al aguapanela?',
            'Uy, toca demostrarlo entonces. Cuéntame algo bacano.',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte bem-humorado em Chapinero Alto',
          scenarioGoal: "Entrar no jogo do 'echar el cuento' com leveza e bom humor.",
          es: '¡Quiubo! Con permiso, pero me dijeron que hoy era día de echar el cuento bonito y yo siempre sigo las reglas. ¿Qué tan churra o qué tan buena pareja de baile es usted?',
          pt: 'E aí! Com licença, mas me disseram que hoje era dia de jogar charme bonito e eu sempre sigo as regras. Quão incrível ou bom par de dança você é?',
          slang: [
            { term: 'churro/a', meaningPt: 'pessoa muito bonita / atraente (Colômbia)' },
            { term: 'echar el cuento', meaningPt: 'flertar com charme' },
          ],
          replies: [
            '¡Jaja, qué forma tan chévere de empezar! En salsa me defiendo.',
            '¡De una! Me encanta que sigas las reglas así.',
            'Bailando nos conocemos mejor, ¿vamos?',
          ],
        },
      },
      direto: {
        feminino: {
          scenarioTitle: 'Flerte direto em Chapinero Alto',
          scenarioGoal: 'Fazer um convite claro e afetuoso usando expressões colombianas.',
          es: '¡Hola! Te lo digo de frente: me gustaste muchísimo apenas te vi y tienes una presencia muy bacana. ¿De una nos tomamos algo juntos esta noche?',
          pt: 'Oi! Te falo na lata: gostei muito de você assim que te vi e você tem uma presença incrível. Bora tomar algo juntos hoje à noite?',
          slang: [
            { term: 'de una', meaningPt: 'na hora / topo agora mesmo (Colômbia)' },
            { term: 'bacano/a', meaningPt: 'muito legal / incrível' },
          ],
          replies: [
            '¡De una! Qué alegría que seas tan directa.',
            'Me cayó súper bien tu energía, sí acepto.',
            'Vamos por un cóctel cerca de aquí y seguimos hablando.',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte direto em Chapinero Alto',
          scenarioGoal: 'Fazer um convite claro e afetuoso usando expressões colombianas.',
          es: '¡Hola! Sin darle muchas vueltas: me pareciste muy churra y quería conocerte hoy mismo. ¿Nos vemos en una mesa y pedimos algo rico?',
          pt: 'Oi! Sem dar muita volta: achei você muito linda e queria te conhecer hoje mesmo. Nos sentamos em uma mesa e pedimos algo gostoso?',
          slang: [
            { term: 'churro/a', meaningPt: 'pessoa muito bonita / atraente' },
            { term: 'parchar', meaningPt: 'curtir junto / ficar de boa' },
          ],
          replies: [
            '¡Claro que sí! Qué rico parchar un rato contigo.',
            'Gracias por el piropo, vamos a pedir algo.',
            'Me gusta la gente decidida y amable.',
          ],
        },
      },
    },
  },
  cl: {
    neighborhood: 'Barrio Italia, Santiago',
    feminino: { name: 'Antonia', role: 'Fotógrafa' },
    masculino: { name: 'Benjamín', role: 'Chef de café' },
    vibes: {
      romantico: {
        feminino: {
          scenarioTitle: 'Flerte romântico em Barrio Italia',
          scenarioGoal: "Usar o charme chileno leve com 'me tincaste' e '-po'.",
          es: '¡Hola po! Perdona si te interrumpo, pero me tincaste al tiro cuando entraste con esa sonrisa tan linda. ¿Te quedas conmigo un ratito disfrutando la tarde?',
          pt: 'Oi! Desculpa te interromper, mas gostei de você na hora que entrou com esse sorriso tão lindo. Fica um pouquinho comigo curtindo a tarde?',
          slang: [
            { term: 'me tincaste', meaningPt: 'me interessei por você (Chile)' },
            { term: 'al tiro', meaningPt: 'imediatamente / na hora' },
          ],
          replies: [
            '¡Sí po, me quedo! Tú también me tincaste súper bien.',
            'Qué bacán tu forma de saludar, tan cálida.',
            'Me encanta este barrio, ¿siempre vienes por acá?',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte romântico em Barrio Italia',
          scenarioGoal: "Usar o charme chileno leve com 'me tincaste' e '-po'.",
          es: '¡Hola po! Te digo la firme, me tincaste muchísimo apenas te vi. Tienes una vibra tranquila que dan ganas de conversar horas. ¿Te invito un café o una piscola?',
          pt: 'Oi! Te falo a verdade, gostei muito de você assim que te vi. Você tem uma energia tranquila que dá vontade de conversar por horas. Te pago um café ou uma piscola?',
          slang: [
            { term: 'la firme', meaningPt: 'a verdade / falando sério (Chile)' },
            { term: 'piscola', meaningPt: 'drink chileno de pisco com refrigerante de cola' },
          ],
          replies: [
            '¡Qué lindo! Un café ahora y la piscola después.',
            'Me gusta cuando me hablan así, tan sincero.',
            'Conversamos tranquilos entonces, cuéntame de ti.',
          ],
        },
      },
      'bem-humorado': {
        feminino: {
          scenarioTitle: 'Flerte bem-humorado em Barrio Italia',
          scenarioGoal: "Brincar com gírias chilenas como 'jotear' e 'cachai'.",
          es: '¡Hola po! Te voy a jotear súper mal, aviso al tiro: me dijiste hola con la mirada o solo necesitabas ver si el café estaba rico, ¿cachai?',
          pt: 'Oi! Vou flertar péssimo, aviso logo: você me deu oi com o olhar ou só queria ver se o café estava bom, entendeu?',
          slang: [
            { term: 'jotear', meaningPt: 'flertar / dar em cima (Chile)' },
            { term: 'cachai', meaningPt: 'entendeu? / saca?' },
          ],
          replies: [
            '¡Jaja, para ser mal joteo estuvo bastante bacán!',
            'Sí po, cachai perfecto. El café estaba rico y la vista mejor.',
            'A ver si mejoras en el segundo intento.',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte bem-humorado em Barrio Italia',
          scenarioGoal: "Brincar com gírias chilenas como 'jotear' e 'cachai'.",
          es: '¡Hola po! Mis amigos me apostaron que no era capaz de venir a jotear contigo sin ponerme nervioso. ¿Me das una mano y me sonreís un poquito?',
          pt: 'Oi! Meus amigos apostaram que eu não era capaz de vir flertar com você sem ficar nervoso. Me dá uma força e sorri um pouquinho?',
          slang: [
            { term: 'jotear', meaningPt: 'flertar / paquerar (Chile)' },
            { term: 'dar una mano', meaningPt: 'dar uma força / ajudar' },
          ],
          replies: [
            '¡Jaja, toma tu sonrisa! Ya ganaste la apuesta.',
            'Qué divertido eres, siéntate conmigo al tiro.',
            'Ahora me debes una historia buena por ayudarte.',
          ],
        },
      },
      direto: {
        feminino: {
          scenarioTitle: 'Flerte direto em Barrio Italia',
          scenarioGoal: 'Ser direta e descontraída usando expressões chilenas.',
          es: '¡Hola! Sin vueltas po: me tincaste demasiado y no quería quedarme mirando. ¿Salimos a tomar algo juntos ahora o intercambiamos contacto?',
          pt: 'Oi! Sem enrolação: me interessei demais por você e não queria ficar só olhando. Saímos para tomar algo juntos agora ou trocamos contato?',
          slang: [
            { term: 'sin vueltas', meaningPt: 'sem enrolação, direto' },
            { term: 'me tincaste', meaningPt: 'gostei de você / me interessei' },
          ],
          replies: [
            '¡Qué bacán tu actitud! Vamos a tomar algo al tiro.',
            'Me gusta la gente directa. Toma mi número.',
            'Perfecto, caminemos por Barrio Italia un rato.',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte direto em Barrio Italia',
          scenarioGoal: 'Ser direto e descontraído usando expressões chilenas.',
          es: '¡Hola! Te hablo la firme: me encantas, tienes mucha onda. ¿Te tinca que nos juntemos a tomar una copa y ver si hay química?',
          pt: 'Oi! Te falo a verdade: adorei você, tem muito estilo. Topa nos encontrarmos para uma taça e ver se rola química?',
          slang: [
            { term: '¿te tinca?', meaningPt: 'você topa? / acha uma boa? (Chile)' },
            { term: 'la firme', meaningPt: 'a verdade, falando direto' },
          ],
          replies: [
            '¡Sí po, me tinca totalmente!',
            'Gracias por la sinceridad, vamos por esa copa.',
            'Buena química ya hay con ese saludo.',
          ],
        },
      },
    },
  },
  pe: {
    neighborhood: 'Barranco, Lima',
    feminino: { name: 'Alessia', role: 'Artista plástica' },
    masculino: { name: 'Rodrigo', role: 'Barista e músico' },
    vibes: {
      romantico: {
        feminino: {
          scenarioTitle: 'Flerte romântico em Barranco',
          scenarioGoal: 'Elogiar com delicadeza e charme peruano perto do mar.',
          es: '¡Hola! Qué paja coincidir contigo en Barranco. No es por florear, pero tienes una sonrisa tan linda que hasta la brisa de Lima se siente más cálida. ¿Brindamos un ratito?',
          pt: 'Oi! Que legal coincidir com você em Barranco. Não é por xavecar, mas você tem um sorriso tão lindo que até a brisa de Lima parece mais quente. Brindamos um pouco?',
          slang: [
            { term: 'florear', meaningPt: 'xavecar / flertar com charme (Peru)' },
            { term: 'qué paja', meaningPt: 'que legal / que demais (Peru)' },
          ],
          replies: [
            '¡Qué buen floreo! Claro que brindo contigo.',
            'Gracias, tú también tienes una vibra bien bonita.',
            'Me encanta caminar por Barranco al atardecer.',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte romântico em Barranco',
          scenarioGoal: 'Elogiar com delicadeza e charme peruano perto do mar.',
          es: '¡Hola! Prometo no florear de más, pero me quedé encantado con tu mirada desde hace rato. ¿Te animas a compartir una copa mirando las luces de Barranco?',
          pt: 'Oi! Prometo não xavecar demais, mas fiquei encantado com seu olhar faz um tempo. Topa dividir uma taça olhando as luzes de Barranco?',
          slang: [
            { term: 'florear', meaningPt: 'jogar charme / elogiar demais (Peru)' },
            { term: '¿te animas?', meaningPt: 'você anima? / topa?' },
          ],
          replies: [
            'Me animo totalmente, suena un plan bien paja.',
            'Si ese es tu floreo suave, me encanta.',
            '¿Qué recomiendas pedir para brindar aquí?',
          ],
        },
      },
      'bem-humorado': {
        feminino: {
          scenarioTitle: 'Flerte bem-humorado em Barranco',
          scenarioGoal: "Brincar com 'floreo' e manter uma conversa leve e divertida.",
          es: '¡Hola! Hoy salí con ganas de gilear con estilo, pero se me olvidó el guion en casa. ¿Me ayudas a improvisar con una chela bien helada?',
          pt: 'Oi! Hoje saí com vontade de flertar com estilo, mas esqueci o roteiro em casa. Me ajuda a improvisar com uma cerveja bem gelada?',
          slang: [
            { term: 'gilear', meaningPt: 'paquerar / xavecar (Peru)' },
            { term: 'chela', meaningPt: 'cerveja (Peru)' },
          ],
          replies: [
            '¡Jaja, me encantó tu sinceridad! Pide esas chelas.',
            'Improvisando siempre sale mejor el floreo.',
            'A ver si después te acuerdas del guion.',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte bem-humorado em Barranco',
          scenarioGoal: "Brincar com 'floreo' e manter uma conversa leve e divertida.",
          es: '¡Hola! Pregunta rápida antes de empezar a florearte: ¿eres más de pisco sour o de chela? Es información súper seria para ver qué invito.',
          pt: 'Oi! Pergunta rápida antes de eu começar a xavecar você: prefere pisco sour ou cerveja? É informação super séria para saber o que eu peço.',
          slang: [
            { term: 'florear', meaningPt: 'xavecar / fazer charme (Peru)' },
            { term: 'chela', meaningPt: 'cerveja' },
          ],
          replies: [
            '¡Pisco sour toda la vida! Ya pasaste la prueba.',
            'Jaja, qué buena entrada. Una chela bien fría me sirve.',
            'Si también sabes dónde hay buen ceviche, ya ganaste.',
          ],
        },
      },
      direto: {
        feminino: {
          scenarioTitle: 'Flerte direto em Barranco',
          scenarioGoal: 'Ser direta com educação e simpatia peruana.',
          es: '¡Hola! Te lo digo súper claro: me gustaste un montón y quiero conocerte. ¿Nos sentamos juntos un rato o cambiamos de bar ahora?',
          pt: 'Oi! Te falo super claro: gostei muito de você e quero te conhecer. Sentamos juntos um pouco ou mudamos de bar agora?',
          slang: [
            { term: 'un montón', meaningPt: 'muito / demais' },
            { term: 'qué paja', meaningPt: 'que legal / demais' },
          ],
          replies: [
            '¡Qué paja tu seguridad! Nos quedamos aquí primero.',
            'Me encanta cuando hablan así de claro.',
            'Vamos por un pisco sour y seguimos conversando.',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte direto em Barranco',
          scenarioGoal: 'Ser direto com educação e simpatia peruana.',
          es: '¡Hola! Sin floreo y directo al punto: tienes una vibra increíble y me gustaría invitarte a salir. ¿Empezamos hoy con un trago?',
          pt: 'Oi! Sem xaveco e direto ao ponto: você tem uma energia incrível e eu gostaria de te convidar para sair. Começamos hoje com um drink?',
          slang: [
            { term: 'sin floreo', meaningPt: 'sem enrolação / sem xaveco falso (Peru)' },
            { term: 'vibra', meaningPt: 'energia / astral' },
          ],
          replies: [
            '¡De una vez! Me cae bien la gente sin floreo.',
            'Acepto el trago hoy y vemos cómo fluye.',
            'Gracias por venir a saludarme, ¿cómo te llamas?',
          ],
        },
      },
    },
  },
  cu: {
    neighborhood: 'Vedado, Havana',
    feminino: { name: 'Yamila', role: 'Professora de dança' },
    masculino: { name: 'Ernesto', role: 'Músico e barista' },
    vibes: {
      romantico: {
        feminino: {
          scenarioTitle: 'Flerte romântico no Vedado',
          scenarioGoal: 'Elogiar com carinho e charme cubano perto do Malecón.',
          es: '¡Hola! Perdona que me acerque así, pero me encantó tu sonrisa desde que entraste. Esta noche en el Vedado se siente más linda con tu presencia. ¿Te quedas un rato conversando conmigo?',
          pt: 'Oi! Desculpa chegar assim, mas adorei seu sorriso desde que você entrou. Esta noite no Vedado fica mais bonita com a sua presença. Fica um pouco conversando comigo?',
          slang: [
            { term: 'asere', meaningPt: 'amigo, mano (Cuba)' },
            { term: '¿qué bolá?', meaningPt: 'e aí? / como vai? (Cuba)' },
          ],
          replies: [
            '¡Qué dulce! Claro que me quedo conversando contigo.',
            'Qué buena onda la tuya, me hiciste sonreír.',
            '¿Siempre vienes al Vedado por las noches?',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte romântico no Vedado',
          scenarioGoal: 'Elogiar com carinho e charme cubano perto do Malecón.',
          es: '¡Hola! Disculpa la franqueza, pero tienes una mirada que ilumina la noche. Me gustaría conocerte mejor y compartir un rato contigo frente al mar. ¿Te animas?',
          pt: 'Oi! Desculpa a franqueza, mas você tem um olhar que ilumina a noite. Gostaria de te conhecer melhor e dividir um tempo com você na frente do mar. Topa?',
          slang: [
            { term: 'franqueza', meaningPt: 'sinceridade, franqueza' },
            { term: 'compartir', meaningPt: 'dividir / curtir junto' },
          ],
          replies: [
            'Me gusta tu sinceridad, sí me animo.',
            'Qué lindo lo que dices, conversemos un poco más.',
            '¿Vamos a caminar por el Malecón después?',
          ],
        },
      },
      'bem-humorado': {
        feminino: {
          scenarioTitle: 'Flerte bem-humorado no Vedado',
          scenarioGoal: 'Quebrar o gelo com humor leve e gírias cubanas.',
          es: '¡Asere, qué bolá! Te advierto que bailo pésimo, pero dicen que el humor conquista. ¿Me das una oportunidad o me mandas de vuelta a la pista?',
          pt: 'Ei, mano, tudo bem! Já aviso que danço péssimo, mas dizem que o humor conquista. Me dá uma chance ou me manda de volta para a pista?',
          slang: [
            { term: 'asere', meaningPt: 'amigo, mano (Cuba)' },
            { term: '¿qué bolá?', meaningPt: 'e aí? / como vai? (Cuba)' },
          ],
          replies: [
            '¡Jaja, con esa actitud te doy la oportunidad!',
            'Si bailas pésimo, mejor conversemos con una fría.',
            'Qué buen sentido del humor, ¿cómo te llamas?',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte bem-humorado no Vedado',
          scenarioGoal: 'Quebrar o gelo com humor leve e gírias cubanas.',
          es: '¡Qué bolá! Tengo un plan infalible: te invito una fría y si la conversación no fluye, prometo desaparecer sin hacer espectáculo. ¿Aceptas el trato?',
          pt: 'E aí! Tenho um plano infalível: te pago uma cerveja gelada e, se a conversa não fluir, prometo desaparecer sem fazer escândalo. Aceita o trato?',
          slang: [
            { term: 'una fría', meaningPt: 'cerveja bem gelada (Cuba)' },
            { term: 'trato', meaningPt: 'acordo, combinado' },
          ],
          replies: [
            '¡Acepto el trato, pero la fría va primero!',
            'Jaja, qué buena propuesta. Ni se te ocurra desaparecer.',
            'Con ese humor ya tienes media conversación ganada.',
          ],
        },
      },
      direto: {
        feminino: {
          scenarioTitle: 'Flerte direto no Vedado',
          scenarioGoal: 'Demonstrar interesse com simpatia e já propor um próximo passo.',
          es: '¡Hola! Voy directo al punto: me pareciste súper interesante y me gustaría conocerte mejor. ¿Nos tomamos algo juntos esta noche o intercambiamos contacto?',
          pt: 'Oi! Vou direto ao ponto: achei você super interessante e gostaria de te conhecer melhor. Tomamos algo juntos hoje à noite ou trocamos contato?',
          slang: [
            { term: 'ir directo al punto', meaningPt: 'ir direto ao ponto' },
            { term: 'súper', meaningPt: 'super, muito' },
          ],
          replies: [
            'Me gusta la gente directa. Sí, tomemos algo.',
            '¡Qué buen ánimo! Te paso mi contacto.',
            'Vamos por una fría y seguimos hablando.',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte direto no Vedado',
          scenarioGoal: 'Demonstrar interesse com simpatia e já propor um próximo passo.',
          es: '¡Hola! Sin vueltas: me encantaste y me gustaría invitarte a salir. ¿Te animas a tomarnos algo juntos hoy y ver qué pasa?',
          pt: 'Oi! Sem rodeios: adorei você e gostaria de te convidar para sair. Topa tomarmos algo juntos hoje e ver no que dá?',
          slang: [
            { term: 'sin vueltas', meaningPt: 'sem rodeios, direto ao ponto' },
            { term: '¿te animas?', meaningPt: 'você topa? / se anima?' },
          ],
          replies: [
            '¡Me animo! ¿A dónde me llevas?',
            'Qué directo, me gusta. Acepto.',
            'Sí, pero primero dime cómo te llamas.',
          ],
        },
      },
    },
  },
  ve: {
    neighborhood: 'Altamira, Caracas',
    feminino: { name: 'Daniela', role: 'Artista visual' },
    masculino: { name: 'Luis Miguel', role: 'Chef de arepera' },
    vibes: {
      romantico: {
        feminino: {
          scenarioTitle: 'Flerte romântico em Altamira',
          scenarioGoal: 'Elogiar com doçura e charme venezuelano perto de El Ávila.',
          es: '¡Hola! Qué chévere encontrarte aquí. Me encantó tu sonrisa desde que entraste y tu energía me alegró la tarde. ¿Te quedas un rato conversando conmigo?',
          pt: 'Oi! Que legal te encontrar aqui. Adorei seu sorriso desde que você entrou e sua energia alegrou minha tarde. Fica um pouco conversando comigo?',
          slang: [
            { term: 'chévere', meaningPt: 'legal, bacana (Venezuela)' },
            { term: 'energía', meaningPt: 'energia, astral' },
          ],
          replies: [
            '¡Qué lindo! Claro que me quedo un rato.',
            'Tú también tienes una energía muy chévere.',
            '¿Siempre vienes a Altamira por las tardes?',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte romântico em Altamira',
          scenarioGoal: 'Elogiar com doçura e charme venezuelano perto de El Ávila.',
          es: '¡Épale! Perdona si soy muy directo, pero tienes una mirada increíble y quería conocerte. ¿Me regalas un rato de conversación?',
          pt: 'E aí! Desculpa se sou muito direto, mas você tem um olhar incrível e eu queria te conhecer. Me dá um tempinho de conversa?',
          slang: [
            { term: 'épale', meaningPt: 'ei / e aí (Venezuela)' },
            { term: 'un rato', meaningPt: 'um momento, um tempo' },
          ],
          replies: [
            'Claro que sí, me encanta conversar contigo.',
            'Qué chévere tu forma de acercarte, sigue.',
            '¿Me invitas un café o seguimos aquí?',
          ],
        },
      },
      'bem-humorado': {
        feminino: {
          scenarioTitle: 'Flerte bem-humorado em Altamira',
          scenarioGoal: 'Brincar com humor leve e gírias venezuelanas.',
          es: '¡Épale! Dicen que el mejor café de Caracas está aquí, pero creo que la vista mejora bastante contigo en la mesa. ¿Me ayudas a comprobarlo?',
          pt: 'E aí! Dizem que o melhor café de Caracas está aqui, mas acho que a vista melhora bastante com você na mesa. Me ajuda a comprovar?',
          slang: [
            { term: 'épale', meaningPt: 'ei / e aí (Venezuela)' },
            { term: 'chévere', meaningPt: 'legal, bacana' },
          ],
          replies: [
            '¡Jaja, qué buena excusa! Me quedo a comprobarlo.',
            'Eres bien chévere, ¿cómo te llamas?',
            'Entonces pide dos cafés y seguimos conversando.',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte bem-humorado em Altamira',
          scenarioGoal: 'Brincar com humor leve e gírias venezuelanas.',
          es: '¡Épale! Te confieso que vine por la arepa, pero me quedé por tu sonrisa. ¿Me recomiendas un relleno o me dejas invitarte el próximo café?',
          pt: 'E aí! Confesso que vim pela arepa, mas fiquei pelo seu sorriso. Me recomenda um recheio ou me deixa pagar o próximo café?',
          slang: [
            { term: 'arepa', meaningPt: 'pão redondo de milho (Venezuela)' },
            { term: 'relleno', meaningPt: 'recheio' },
          ],
          replies: [
            '¡Jaja, qué ocurrencia! Te recomiendo la reina pepiada.',
            'Esa invitación no la rechazo, acepto.',
            'Primero la arepa y después vemos el café.',
          ],
        },
      },
      direto: {
        feminino: {
          scenarioTitle: 'Flerte direto em Altamira',
          scenarioGoal: 'Ser clara e simpática ao propor um próximo passo.',
          es: '¡Hola! Te hablo claro: me pareciste súper lindo y me gustaría conocerte mejor. ¿Salimos a tomar algo hoy o prefieres que nos quedemos aquí?',
          pt: 'Oi! Falo claro: achei você super bonito e gostaria de te conhecer melhor. Saímos para tomar algo hoje ou prefere que fiquemos aqui?',
          slang: [
            { term: 'hablar claro', meaningPt: 'falar claro, ser direta' },
            { term: 'súper', meaningPt: 'super, muito' },
          ],
          replies: [
            'Me gusta la gente directa, vamos a tomar algo.',
            'Qué chévere tu seguridad, me apunto.',
            'Primero conversemos aquí y luego vemos.',
          ],
        },
        masculino: {
          scenarioTitle: 'Flerte direto em Altamira',
          scenarioGoal: 'Ser direto e simpático ao propor um próximo passo.',
          es: '¡Épale! Sin vueltas: me encantaste y me gustaría invitarte a salir. ¿Te animas a tomarnos algo juntos hoy?',
          pt: 'E aí! Sem rodeios: adorei você e gostaria de te convidar para sair. Topa tomarmos algo juntos hoje?',
          slang: [
            { term: 'sin vueltas', meaningPt: 'sem rodeios, direto' },
            { term: '¿te animas?', meaningPt: 'você topa? / se anima?' },
          ],
          replies: [
            '¡Me animo! ¿A dónde me llevas?',
            'Qué directo, me gusta. Acepto.',
            'Sí, pero primero dime cómo te llamas.',
          ],
        },
      },
    },
  },
}

export function buildFlirtPersona(
  country: CountryProfile,
  gender: FlirtGender,
  vibe: FlirtVibe,
): NativePersona {
  const profile = FLIRT_PROFILES[country.id]
  const person = profile[gender]
  const copy = profile.vibes[vibe][gender]
  return {
    id: `${country.id}-scn-flerte-${gender}-${vibe}`,
    name: person.name,
    role: person.role,
    neighborhood: profile.neighborhood,
    scenarioTitle: copy.scenarioTitle,
    scenarioGoal: copy.scenarioGoal,
    openingEs: copy.es,
    openingPt: copy.pt,
    openingSlang: copy.slang,
    starterReplies: copy.replies,
  }
}
