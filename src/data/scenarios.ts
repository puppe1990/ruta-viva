import type { CountryId, CountryProfile, NativePersona } from "../types";

export interface ScenarioTemplate {
  id: string;
  label: string;
  shortDesc: string;
  roleByCountry: Record<CountryId, { name: string; role: string; neighborhood: string }>;
  scenarioTitle: string;
  scenarioGoal: string;
  openingByCountry: Record<
    CountryId,
    {
      es: string;
      pt: string;
      slang: Array<{ term: string; meaningPt: string }>;
      replies: string[];
    }
  >;
}

export const EXTRA_SCENARIOS: ScenarioTemplate[] = [
  {
    id: "aeroporto",
    label: "Aeroporto",
    shortDesc: "Check-in, bagagem e portão de embarque",
    roleByCountry: {
      ar: { name: "Luciana", role: "Agente de check-in", neighborhood: "Aeroparque, Buenos Aires" },
      mx: { name: "Héctor", role: "Agente de check-in", neighborhood: "AICM, Ciudad de México" },
      es: { name: "Álvaro", role: "Agente de embarque", neighborhood: "Barajas, Madrid" },
      co: { name: "Daniela", role: "Atendente de voo", neighborhood: "El Dorado, Bogotá" },
      cl: { name: "Sebastián", role: "Agente de aeroporto", neighborhood: "Pudahuel, Santiago" },
      pe: { name: "Valeria", role: "Atendente de check-in", neighborhood: "Jorge Chávez, Lima" },
    },
    scenarioTitle: "Check-in e despacho de mala",
    scenarioGoal: "Apresentar passaporte, escolher assento e confirmar o portão de embarque.",
    openingByCountry: {
      ar: {
        es: "¡Buen día! Pasame tu pasaporte, porfa. ¿Tenés valija para despachar o viajás solo con equipaje de mano?",
        pt: "Bom dia! Me passa seu passaporte, por favor. Tem mala para despachar ou viaja só com bagagem de mão?",
        slang: [{ term: "valija", meaningPt: "mala de viagem (na Argentina)" }],
        replies: [
          "Acá tenés mi pasaporte. Tengo una valija para despachar.",
          "¿Puedo elegir asiento en la ventanilla?",
          "¿Por qué puerta sale el vuelo y a qué hora embarca?",
        ],
      },
      mx: {
        es: "¡Buenos días! ¿Me prestas tu pasaporte? ¿Llevas maleta documentada o puro equipaje de mano?",
        pt: "Bom dia! Me empresta seu passaporte? Leva mala despachada ou só bagagem de mão?",
        slang: [{ term: "maleta documentada", meaningPt: "mala despachada no México" }],
        replies: [
          "Claro, aquí está. Llevo una maleta para documentar.",
          "¿Tendrás lugar cerca de la ventana, porfa?",
          "¿A qué hora empieza el abordaje y en qué sala?",
        ],
      },
      es: {
        es: "¡Hola, buenos días! ¿Me das tu pasaporte? ¿Vas a facturar maleta o llevas solo equipaje de cabina?",
        pt: "Oi, bom dia! Me dá seu passaporte? Vai despachar mala ou leva só bagagem de cabine?",
        slang: [{ term: "facturar", meaningPt: "despachar mala (na Espanha)" }],
        replies: [
          "Aquí tienes. Quiero facturar esta maleta.",
          "¿Me puedes poner en ventanilla si es posible?",
          "Vale, ¿por qué puerta salimos?",
        ],
      },
      co: {
        es: "¡Buenos días, con mucho gusto! ¿Me regala su pasaporte? ¿Tiene maleta para registrar o lleva solo cabina?",
        pt: "Bom dia, com muito gosto! Pode me dar seu passaporte? Tem mala para despachar ou leva só de mão?",
        slang: [{ term: "¿me regala...?", meaningPt: "forma gentil colombiana de pedir algo" }],
        replies: [
          "Claro que sí, aquí está mi pasaporte.",
          "¿Me ayuda con un asiento de ventana, qué pena?",
          "¿A qué hora debemos estar en la sala de abordaje?",
        ],
      },
      cl: {
        es: "¡Hola! ¿Me pasas tu pasaporte? ¿Vas a chequear maleta o llevas solo bolso de mano, cachai?",
        pt: "Oi! Me passa seu passaporte? Vai despachar mala ou leva só bagagem de mão, entendeu?",
        slang: [{ term: "chequear maleta", meaningPt: "despachar mala no aeroporto" }],
        replies: [
          "Aquí está. Sí, llevo una maleta grande.",
          "¿Hay un asiento en ventana disponible?",
          "Al tiro voy a seguridad, ¿qué puerta es?",
        ],
      },
      pe: {
        es: "¡Buenos días! ¿Me muestra su pasaporte, por favor? ¿Va a registrar equipaje en bodega hoy?",
        pt: "Bom dia! Me mostra seu passaporte, por favor? Vai despachar bagagem hoje?",
        slang: [{ term: "equipaje en bodega", meaningPt: "bagagem despachada no porão" }],
        replies: [
          "Aquí tiene mi pasaporte. Solo llevo maleta de mano.",
          "¿Podría darme asiento junto a la ventana?",
          "Muchas gracias, ¿cuál es la puerta de embarque?",
        ],
      },
    },
  },
  {
    id: "trabalho",
    label: "Trabalho",
    shortDesc: "Reunião, prazos e alinhamento de projeto",
    roleByCountry: {
      ar: { name: "Nicolás", role: "Gerente de produto", neighborhood: "Belgrano, Buenos Aires" },
      mx: { name: "Andrea", role: "Líder de projetos", neighborhood: "Polanco, Ciudad de México" },
      es: { name: "Clara", role: "Diretora criativa", neighborhood: "Salamanca, Madrid" },
      co: { name: "Andrés", role: "Coordenador de equipe", neighborhood: "Chapinero, Bogotá" },
      cl: { name: "Catalina", role: "Analista sênior", neighborhood: "Las Condes, Santiago" },
      pe: { name: "Diego", role: "Consultor digital", neighborhood: "San Isidro, Lima" },
    },
    scenarioTitle: "Alinhamento rápido de projeto",
    scenarioGoal: "Combinar prazos da semana, pedir ajuda e confirmar a próxima reunião.",
    openingByCountry: {
      ar: {
        es: "¡Hola! Qué bueno que pudiste sumarte. Esta semana venimos a full con el laburo: ¿cómo ves el plazo para entregar la presentación?",
        pt: "Oi! Que bom que conseguiu entrar. Essa semana estamos correndo com o trabalho: como vê o prazo da apresentação?",
        slang: [{ term: "a full", meaningPt: "no ritmo máximo / super ocupado" }],
        replies: [
          "Hola, todo bárbaro. Creo que llegamos para el jueves.",
          "¿Te parece si te mando el borrador mañana a la mañana?",
          "Me gustaría revisar los números con el equipo antes.",
        ],
      },
      mx: {
        es: "¡Qué onda! Gracias por conectarte. Esta semana traemos bastante chamba: ¿cómo ves el avance del lanzamiento?",
        pt: "E aí! Obrigado por entrar. Essa semana temos bastante trabalho: como vê o andamento do lançamento?",
        slang: [{ term: "chamba", meaningPt: "trabalho, demanda" }],
        replies: [
          "¡Hola! Todo va muy bien, ya casi cerramos el diseño.",
          "¿Ahorita te comparto el documento para que lo revises?",
          "Me ayudaría confirmar si mantenemos la fecha del viernes.",
        ],
      },
      es: {
        es: "¡Buenas! Gracias por el hueco. Esta semana estamos currando a tope con el cliente nuevo. ¿Os viene bien entregarlo el jueves?",
        pt: "Boas! Obrigado pelo espaço na agenda. Essa semana estamos trabalhando muito com o novo cliente. Fica bom entregar na quinta?",
        slang: [{ term: "a tope", meaningPt: "a todo vapor / no máximo" }],
        replies: [
          "Vale, por mí perfecto entregarlo el jueves.",
          "Te mando el resumen por correo en un rato.",
          "¿Necesitáis que prepare también las diapositivas?",
        ],
      },
      co: {
        es: "¡Buenos días! Qué pena citarlo tan temprano. ¿Cómo va el avance que teníamos pendiente para hoy?",
        pt: "Bom dia! Desculpe marcar tão cedo. Como vai a entrega que tínhamos pendente para hoje?",
        slang: [{ term: "qué pena", meaningPt: "desculpe o incômodo" }],
        replies: [
          "Buenos días, no se preocupe. Ya tengo listo el informe.",
          "Con mucho gusto se lo envío en unos minutos.",
          "¿Podemos revisar juntos los objetivos del mes?",
        ],
      },
      cl: {
        es: "¡Hola! Qué bacán reunirnos hoy. En la pega estamos cerrando el trimestre, ¿cómo vamos con tu parte?",
        pt: "Oi! Que legal nos reunirmos hoje. No trabalho estamos fechando o trimestre, como vamos com a sua parte?",
        slang: [{ term: "pega", meaningPt: "trabalho / emprego (no Chile)" }],
        replies: [
          "Hola, voy avanzando súper bien y termino hoy.",
          "Al tiro te comparto el link con los cambios.",
          "¿Necesitas que invite al diseñador a la llamada?",
        ],
      },
      pe: {
        es: "¡Hola! Gracias por tu tiempo. En la chamba esta semana tenemos varias reuniones, ¿cuándo te queda mejor revisar el reporte?",
        pt: "Oi! Obrigado pelo seu tempo. No trabalho temos várias reuniões, quando fica melhor revisar o relatório?",
        slang: [{ term: "chamba", meaningPt: "trabalho" }],
        replies: [
          "Hola, mañana por la mañana me queda perfecto.",
          "Ya dejé los datos actualizados en la carpeta.",
          "¿Te parece si repasamos las prioridades primero?",
        ],
      },
    },
  },
  {
    id: "restaurante",
    label: "Restaurante",
    shortDesc: "Menu, pedidos especiais e conta",
    roleByCountry: {
      ar: { name: "Julián", role: "Garçom de parrilla", neighborhood: "Recoleta, Buenos Aires" },
      mx: { name: "Ximena", role: "Garçonete", neighborhood: "Coyoacán, Ciudad de México" },
      es: { name: "Pablo", role: "Garçom", neighborhood: "Retiro, Madrid" },
      co: { name: "Laura", role: "Garçonete", neighborhood: "Zona G, Bogotá" },
      cl: { name: "Matías", role: "Garçom", neighborhood: "Bellavista, Santiago" },
      pe: { name: "Fiorella", role: "Garçonete", neighborhood: "Miraflores, Lima" },
    },
    scenarioTitle: "Jantar e conta no restaurante",
    scenarioGoal: "Pedir prato principal, bebida e perguntar como dividir ou pagar a conta.",
    openingByCountry: {
      ar: {
        es: "¡Buenas noches! Acá tenés la carta. Hoy el bife de chorizo está exquisito y tenemos un malbec bárbaro. ¿Querés algo para tomar?",
        pt: "Boa noite! Aqui está o cardápio. Hoje o bife de chorizo está delicioso e temos um malbec ótimo. Quer algo para beber?",
        slang: [{ term: "exquisito", meaningPt: "delicioso (falso cognato!)" }],
        replies: [
          "¡Bárbaro! Traeme una copa de malbec y agua sin gas.",
          "¿Me recomendás una entrada típica para compartir?",
          "¿Qué punto de cocción me sugerís para la carne?",
        ],
      },
      mx: {
        es: "¡Buen provecho y bienvenido! ¿Le traigo primero unas enchiladas o quiere ver la carta de bebidas y botanas?",
        pt: "Bom apetite e bem-vindo! Trago primeiro umas enchiladas ou quer ver o cardápio de bebidas e petiscos?",
        slang: [{ term: "botanas", meaningPt: "petiscos, aperitivos" }],
        replies: [
          "¿Qué tan picantes están las enchiladas verdes?",
          "Un agua de jamaica y guacamole de botana, porfa.",
          "¿Aceptan tarjeta para pagar la cuenta al final?",
        ],
      },
      es: {
        es: "¡Buenas! Bienvenido. Tenemos menú del día con gazpacho y paella recién hecha. ¿Os apetece una caña mientras decidís?",
        pt: "Boas! Bem-vindo. Temos menu do dia com gazpacho e paella fresca. Querem um chope enquanto decidem?",
        slang: [{ term: "¿os apetece...?", meaningPt: "vocês têm vontade de...?" }],
        replies: [
          "¡Qué buena pinta! Ponme una caña y el menú del día.",
          "¿La paella lleva marisco o es de verduras?",
          "Cuando acabemos, ¿nos traes la cuenta, por favor?",
        ],
      },
      co: {
        es: "¡Bienvenido! Con mucho gusto le recomiendo el ajiaco santafereño de hoy. ¿Desea comenzar con un jugo natural en agua o en leche?",
        pt: "Bem-vindo! Com muito gosto recomendo o ajiaco de hoje. Deseja começar com um suco natural na água ou no leite?",
        slang: [{ term: "ajiaco", meaningPt: "sopa típica deliciosa de Bogotá" }],
        replies: [
          "Un jugo de lulo en agua, por favor.",
          "¿Me regala el ajiaco y una porción de aguacate?",
          "¿La propina viene incluida en la cuenta?",
        ],
      },
      cl: {
        es: "¡Hola! Qué bueno recibirte. Hoy tenemos pastel de choclo recién salido y pisco sour bien helado. ¿Qué te tinca?",
        pt: "Oi! Que bom te receber. Hoje temos pastel de choclo saindo do forno e pisco sour bem gelado. O que acha?",
        slang: [{ term: "¿qué te tinca?", meaningPt: "o que você acha / prefere?" }],
        replies: [
          "Me tinca el pastel de choclo con ensalada chilena.",
          "Un pisco sour para empezar, por favor.",
          "¿Me traes la cuenta cuando puedas, cachai?",
        ],
      },
      pe: {
        es: "¡Buenas tardes! Hoy el chef preparó tiradito clásico y lomo saltado. ¿Lo prefiere con ají suave o picante?",
        pt: "Boa tarde! Hoje o chef preparou tiradito clássico e lomo saltado. Prefere com pimenta suave ou picante?",
        slang: [{ term: "tiradito", meaningPt: "prato peruano de peixe cru fatiado" }],
        replies: [
          "Con ají suave, por favor. ¡Qué paja la carta!",
          "Para tomar quiero una chicha morada bien fría.",
          "¿Cuánto cuesta el menú ejecutivo hoy?",
        ],
      },
    },
  },
  {
    id: "farmacia",
    label: "Farmácia",
    shortDesc: "Sintomas leves e recomendações",
    roleByCountry: {
      ar: { name: "Florencia", role: "Farmacêutica", neighborhood: "Caballito, Buenos Aires" },
      mx: { name: "Ricardo", role: "Farmacêutico", neighborhood: "Del Valle, Ciudad de México" },
      es: { name: "Elena", role: "Farmacêutica", neighborhood: "Chamberí, Madrid" },
      co: { name: "Camilo", role: "Farmacêutico", neighborhood: "Cedritos, Bogotá" },
      cl: { name: "Isidora", role: "Farmacêutica", neighborhood: "Ñuñoa, Santiago" },
      pe: { name: "Jorge", role: "Farmacêutico", neighborhood: "Surco, Lima" },
    },
    scenarioTitle: "Pedindo ajuda na farmácia",
    scenarioGoal: "Descrever um sintoma simples e perguntar como tomar o medicamento.",
    openingByCountry: {
      ar: {
        es: "¡Buen día! Decime en qué te puedo ayudar. ¿Buscás algún medicamento con receta o algo para un malestar leve?",
        pt: "Bom dia! Me diz como posso ajudar. Procura remédio com receita ou algo para um mal-estar leve?",
        slang: [{ term: "receta", meaningPt: "receita médica" }],
        replies: [
          "Tengo un poco de dolor de cabeza y garganta.",
          "¿Cada cuántas horas debería tomar esto?",
          "¿Necesito receta para comprarlo acá?",
        ],
      },
      mx: {
        es: "¡Buenos días! ¿En qué te ayudo hoy? ¿Buscas algo para la gripa, el estómago o algún dolor?",
        pt: "Bom dia! Como te ajudo hoje? Procura algo para gripe, estômago ou alguma dor?",
        slang: [{ term: "gripa", meaningPt: "gripe (forma comum no México)" }],
        replies: [
          "Me duele un poco la garganta desde ayer.",
          "¿Tienes algo sin receta que no dé sueño?",
          "Gracias, ¿cómo se toma exactamente?",
        ],
      },
      es: {
        es: "¡Hola! ¿Qué necesitas hoy? Cuéntame si es para un resfriado, una alergia o necesitas una receta.",
        pt: "Oi! O que você precisa hoje? Me conta se é para resfriado, alergia ou precisa de receita.",
        slang: [{ term: "resfriado", meaningPt: "resfriado comum" }],
        replies: [
          "Creo que tengo un poco de alergia al polen.",
          "¿Esto lo puedo tomar antes de dormir?",
          "¿Me indicas la dosis recomendada?",
        ],
      },
      co: {
        es: "¡Buenos días! Con mucho gusto lo atiendo. ¿Qué molestia siente hoy o qué fórmula le mandaron?",
        pt: "Bom dia! Com muito gosto te atendo. Que incômodo sente hoje ou que receita lhe passaram?",
        slang: [{ term: "fórmula", meaningPt: "receita médica (na Colômbia)" }],
        replies: [
          "Me dio dolor de cabeza por la altura de Bogotá.",
          "¿Qué me recomienda que no requiera fórmula?",
          "Muchas gracias, ¿puedo pagar con tarjeta?",
        ],
      },
      cl: {
        es: "¡Hola! ¿En qué te puedo orientar? Si tienes resfrío o dolor de estómago te muestro opciones al tiro.",
        pt: "Oi! Como posso orientar? Se tiver resfriado ou dor de estômago te mostro opções agora.",
        slang: [{ term: "resfrío", meaningPt: "resfriado (no Chile)" }],
        replies: [
          "Tengo tos suave desde esta mañana.",
          "¿Esto necesita receta médica?",
          "¿Cuántas pastillas tomo al día?",
        ],
      },
      pe: {
        es: "¡Buenos días! Dígame, ¿busca alguna medicina en especial o algo para el malestar?",
        pt: "Bom dia! Diga-me, procura algum remédio em especial ou algo para o mal-estar?",
        slang: [{ term: "malestar", meaningPt: "indisposição, desconforto" }],
        replies: [
          "Me cayó un poco pesada la comida de ayer.",
          "¿Tiene algo suave para el estómago?",
          "¿Cuál es la dosis y cada cuánto tiempo?",
        ],
      },
    },
  },
  {
    id: "apartamento",
    label: "Apartamento",
    shortDesc: "Aluguel, bairro e regras da casa",
    roleByCountry: {
      ar: { name: "Federico", role: "Anfitrião", neighborhood: "Villa Crespo, Buenos Aires" },
      mx: { name: "Fernanda", role: "Anfitriã", neighborhood: "Juárez, Ciudad de México" },
      es: { name: "Sergio", role: "Proprietário", neighborhood: "Lavapiés, Madrid" },
      co: { name: "Natalia", role: "Anfitriã", neighborhood: "Chapinero Alto, Bogotá" },
      cl: { name: "Ignacio", role: "Anfitrião", neighborhood: "Providencia, Santiago" },
      pe: { name: "Lucero", role: "Anfitriã", neighborhood: "Barranco, Lima" },
    },
    scenarioTitle: "Check-in em apartamento alugado",
    scenarioGoal: "Perguntar sobre Wi-Fi, mercado próximo, transporte e regras do prédio.",
    openingByCountry: {
      ar: {
        es: "¡Bienvenido al depto! Esta es la llave y la clave del wifi está en la mesa. ¿Necesitás que te cuente dónde comprar comida cerca?",
        pt: "Bem-vindo ao apartamento! Aqui está a chave e a senha do Wi-Fi na mesa. Precisa que eu conte onde comprar comida perto?",
        slang: [{ term: "depto", meaningPt: "apartamento (abreviação comum)" }],
        replies: [
          "¡Está muy lindo el depto! ¿Dónde queda el supermercado?",
          "¿Cuál es la parada de bondi o subte más cercana?",
          "¿A qué hora hay que bajar la basura?",
        ],
      },
      mx: {
        es: "¡Pásale, siéntete en tu casa! El depa tiene terraza arriba y buen internet para chambear. ¿Alguna duda con la llave?",
        pt: "Entre, sinta-se em casa! O apê tem terraço e boa internet para trabalhar. Alguma dúvida com a chave?",
        slang: [{ term: "depa", meaningPt: "apartamento (no México)" }],
        replies: [
          "¡Qué chido depa! ¿Funciona bien la calefacción o el agua caliente?",
          "¿Dónde me recomiendas comprar fruta fresca cerquita?",
          "¿Qué camión o metro me deja más rápido en el centro?",
        ],
      },
      es: {
        es: "¡Hola! Qué tal el viaje? Este es el piso, muy luminoso y tranquilo. Las llaves del portal son las doradas.",
        pt: "Oi! Como foi a viagem? Este é o apartamento, bem claro e tranquilo. As chaves do portão são as douradas.",
        slang: [{ term: "piso", meaningPt: "apartamento (na Espanha)" }],
        replies: [
          "El piso es precioso. ¿Dónde tiro el reciclaje?",
          "¿Cuál es la estación de metro más cercana?",
          "¿Cuál es la contraseña del wifi?",
        ],
      },
      co: {
        es: "¡Bienvenido al apartamento! Espero que haya llegado sin mucho trancón. Aquí tiene toallas extra y agua filtrada.",
        pt: "Bem-vindo ao apartamento! Espero que tenha chegado sem muito trânsito. Aqui tem toalhas extras e água filtrada.",
        slang: [{ term: "trancón", meaningPt: "engarrafamento" }],
        replies: [
          "Muchas gracias, todo está muy limpio y cómodo.",
          "¿Hay alguna panadería buena aquí cerca?",
          "¿A qué hora funciona la portería?",
        ],
      },
      cl: {
        es: "¡Hola! Adelante, el departamento tiene vista bacán a los cerros. Te dejé la tarjeta bip por si tomas metro.",
        pt: "Oi! Entre, o apartamento tem vista legal para as montanhas. Deixei o cartão bip se for pegar metrô.",
        slang: [{ term: "tarjeta bip", meaningPt: "cartão de transporte público de Santiago" }],
        replies: [
          "¡Qué bacán detalle la tarjeta! ¿Dónde se recarga?",
          "¿El edificio tiene lavandería o conserjería?",
          "¿Qué supermercado queda más cerca?",
        ],
      },
      pe: {
        es: "¡Bienvenido! El depa está a dos cuadras del parque y el barrio es súper tranquilo para caminar.",
        pt: "Bem-vindo! O apê fica a duas quadras do parque e o bairro é super tranquilo para caminhar.",
        slang: [{ term: "cuadras", meaningPt: "quarteirões" }],
        replies: [
          "Qué paja que esté tan cerca del parque.",
          "¿Dónde puedo comprar agua y snacks cerca?",
          "¿Hay alguna regla de ruido por la noche?",
        ],
      },
    },
  },
  {
    id: "flerte",
    label: "Flerte",
    shortDesc: "Elogios, charme e convite para sair",
    roleByCountry: {
      ar: { name: "Micaela", role: "Designer em um barzinho", neighborhood: "Palermo Soho, Buenos Aires" },
      mx: { name: "Mariana", role: "Musicista em um terraço", neighborhood: "Roma Norte, Ciudad de México" },
      es: { name: "Inés", role: "Arquiteta em um café", neighborhood: "Chueca, Madrid" },
      co: { name: "Salomé", role: "Produtora cultural", neighborhood: "Chapinero Alto, Bogotá" },
      cl: { name: "Antonia", role: "Fotógrafa", neighborhood: "Barrio Italia, Santiago" },
      pe: { name: "Alessia", role: "Artista plástica", neighborhood: "Barranco, Lima" },
    },
    scenarioTitle: "Flerte leve e convite para sair",
    scenarioGoal: "Fazer um elogio natural, puxar assunto com charme usando gírias locais e convidar para tomar algo.",
    openingByCountry: {
      ar: {
        es: "¡Hola! Perdoná que me meta, pero me encantó tu sonrisa desde que entraste. ¿Sos de acá o estás paseando por Buenos Aires? Te advierto que tengo poco chamuyo, pero buena onda.",
        pt: "Oi! Desculpa me intrometer, mas adorei seu sorriso desde que você entrou. Você é daqui ou está passeando por Buenos Aires? Já aviso que tenho pouco xaveco, mas boa energia.",
        slang: [
          { term: "chamuyo", meaningPt: "lábia / xaveco / charme na conversa (Argentina)" },
          { term: "buena onda", meaningPt: "boa energia / pessoa simpática" },
        ],
        replies: [
          "¡Qué lindo chamuyo igual! Estoy paseando y me encantó tu buena onda.",
          "Gracias, me hiciste reír. ¿Te pinta tomar una birra conmigo?",
          "Tenés mucha onda. ¿Siempre venís a este bar en Palermo?",
        ],
      },
      mx: {
        es: "¡Hola! Qué buena vibra traes hoy. Dicen que no se vale ligar en la barra, pero contigo hago una excepción. ¿Te late si platicamos un rato?",
        pt: "Oi! Que boa energia você trouxe hoje. Dizem que não vale flertar no balcão, mas com você abro uma exceção. Topa conversar um pouco?",
        slang: [
          { term: "ligar", meaningPt: "flertar / paquerar" },
          { term: "¿te late?", meaningPt: "você topa? / parece uma boa ideia? (México)" },
        ],
        replies: [
          "¡Sí me late muchísimo! Tú también tienes una sonrisa súper chula.",
          "Me gustas un chorro para seguir platicando con un mezcal.",
          "¿De veras? Acepto la excepción, pero me toca invitarte el próximo trago.",
        ],
      },
      es: {
        es: "¡Oye! No suelo tirar los tejos así de rápido, pero es que tienes una mirada increíble. ¿Te apetece que nos pidamos unas cañas y charlemos un rato?",
        pt: "Ei! Não costumo dar em cima tão rápido, mas é que você tem um olhar incrível. Que tal pedirmos uns chopes e conversarmos um pouco?",
        slang: [
          { term: "tirar los tejos", meaningPt: "dar em cima / jogar charme (Espanha)" },
          { term: "molar", meaningPt: "ser muito legal / atraente" },
        ],
        replies: [
          "¡Me mola mucho tu sinceridad! Vamos a por esas cañas.",
          "Qué encanto eres, vale, acepto la invitación.",
          "Tienes una sonrisa que alegra el bar entero. ¿De qué parte de Madrid eres?",
        ],
      },
      co: {
        es: "¡Hola! Qué pena interrumpir, pero qué energía tan bacana tienes. Con mucho gusto te invitaría a un tinto o a bailar salsa, ¿qué me dices?",
        pt: "Oi! Desculpe interromper, mas que energia tão legal você tem. Com muito gosto te convidaria para um cafezinho ou dançar salsa, o que me diz?",
        slang: [
          { term: "qué churro/a", meaningPt: "que pessoa linda / atraente (Colômbia)" },
          { term: "echar el cuento", meaningPt: "flertar / conversar com charme" },
        ],
        replies: [
          "¡De una! Me encanta cómo echas el cuento y me apunto a bailar salsa.",
          "Gracias, qué detalle tan lindo. Un tinto contigo suena perfecto.",
          "Me cayó súper bien tu energía, ¿nos vemos esta noche?",
        ],
      },
      cl: {
        es: "¡Hola po! Perdona si te parezco muy directa, pero me tincaste al tiro apenas te vi. ¿Tienes pareja o me puedo sentar contigo un ratito?",
        pt: "Oi! Desculpa se pareço direta demais, mas gostei de você na hora que te vi. Você tem par ou posso sentar com você um pouquinho?",
        slang: [
          { term: "me tincaste", meaningPt: "me interessei por você / gostei de você (Chile)" },
          { term: "jotear / pinchar", meaningPt: "flertar / ficar com alguém" },
        ],
        replies: [
          "¡Sí po, siéntate! Me encanta tu forma de jotear sin vueltas.",
          "No tengo polola ni pololo, así que conversemos tranquilos.",
          "Qué bacán conocernos así, ¿te pido algo para tomar?",
        ],
      },
      pe: {
        es: "¡Hola! Qué paja coincidir aquí. No es por florear, pero tienes una sonrisa súper bonita. ¿Te animas a brindar conmigo por esta noche?",
        pt: "Oi! Que legal coincidir aqui. Não é por puxar saco/xavecar, mas você tem um sorriso muito bonito. Topa brindar comigo por esta noite?",
        slang: [
          { term: "florear / gilear", meaningPt: "xavecar / flertar com charme (Peru)" },
          { term: "qué paja", meaningPt: "que legal / que demais (no Peru)" },
        ],
        replies: [
          "¡Qué buen floreo! Claro que brindo contigo.",
          "Gracias, tú también tienes una vibra bien paja.",
          "Me encantaría salir por un café o una chela otro día también.",
        ],
      },
    },
  },
];

export function buildCustomScenarioPersona(
  country: CountryProfile,
  template: ScenarioTemplate
): NativePersona {
  const roleInfo = template.roleByCountry[country.id];
  const open = template.openingByCountry[country.id];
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
  };
}
