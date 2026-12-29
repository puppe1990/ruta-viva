import type { CountryId } from "../types";

export type ComparatorCategory = "Todas" | "Gíria" | "Cotidiano" | "Transporte" | "Comida" | "Saudação";

export interface ComparatorEntry {
  id: string;
  conceptPt: string;
  category: Exclude<ComparatorCategory, "Todas">;
  notePt: string;
  terms: Record<
    CountryId,
    {
      term: string;
      exampleEs: string;
    }
  >;
}

export const SLANG_COMPARATOR: ComparatorEntry[] = [
  {
    id: "cmp-legal",
    conceptPt: "Legal / Bacana / Demais",
    category: "Gíria",
    notePt: "Uma das gírias que mais muda de um país para o outro — ótima para soar local logo na primeira conversa.",
    terms: {
      ar: { term: "Copado / Bárbaro", exampleEs: "¡Qué copado el café que elegiste!" },
      mx: { term: "Chido / Padre", exampleEs: "¡Qué chido quedó tu departamento!" },
      es: { term: "Guay / Mola", exampleEs: "¡Qué guay este plan, mola mucho!" },
      co: { term: "Bacano / Chévere", exampleEs: "¡Qué bacano conocer Bogotá contigo!" },
      cl: { term: "Bacán", exampleEs: "La vista de los Andes está súper bacán." },
      pe: { term: "Qué paja / Chévere", exampleEs: "¡Qué paja tu cámara, toma fotos lindas!" },
    },
  },
  {
    id: "cmp-trabalho",
    conceptPt: "Trabalhar",
    category: "Cotidiano",
    notePt: "No dia a dia informal, cada região troca 'trabajar' por um verbo próprio.",
    terms: {
      ar: { term: "Laburar", exampleEs: "Mañana arranco a laburar a las ocho." },
      mx: { term: "Chambear", exampleEs: "Hoy me toca chambear hasta tarde." },
      es: { term: "Currar", exampleEs: "Estoy currando desde casa esta semana." },
      co: { term: "Camellar", exampleEs: "Ando camellando fuerte en un proyecto." },
      cl: { term: "Hacer pega", exampleEs: "Conseguí una pega nueva en Providencia." },
      pe: { term: "Chambear", exampleEs: "Ya salgo de chambear y nos vemos." },
    },
  },
  {
    id: "cmp-onibus",
    conceptPt: "Ônibus urbano",
    category: "Transporte",
    notePt: "Evita confusão na hora de pedir direção para o ponto de ônibus em cada capital.",
    terms: {
      ar: { term: "Bondi / Colectivo", exampleEs: "Tomate el bondi que va para Palermo." },
      mx: { term: "Camión", exampleEs: "El camión pasa por Reforma cada diez minutos." },
      es: { term: "Autobús", exampleEs: "Voy a coger el autobús en la esquina." },
      co: { term: "Bus", exampleEs: "El bus se demoró un poco por el trancón." },
      cl: { term: "Micro", exampleEs: "La micro te deja cerca del centro." },
      pe: { term: "Combi / Micro", exampleEs: "Tomamos una combi hacia Miraflores." },
    },
  },
  {
    id: "cmp-cerveja",
    conceptPt: "Cerveja / Chope",
    category: "Comida",
    notePt: "No bar, pedir pelo nome local rende sempre um sorriso do garçom.",
    terms: {
      ar: { term: "Birra", exampleEs: "¿Nos tomamos una birra bien fría?" },
      mx: { term: "Chela", exampleEs: "Tráeme dos chelas con limón, porfa." },
      es: { term: "Caña", exampleEs: "¿Me pones una caña y una tapa?" },
      co: { term: "Pola", exampleEs: "¿Nos tomamos una pola después del trabajo?" },
      cl: { term: "Chela", exampleEs: "Vamos por una chela a Lastarria." },
      pe: { term: "Chela", exampleEs: "Dos chelas heladas para el ceviche." },
    },
  },
  {
    id: "cmp-amigo",
    conceptPt: "Amigo / Cara / Parceiro",
    category: "Saudação",
    notePt: "Vocativos carinhosos que aparecem o tempo todo entre colegas e jovens.",
    terms: {
      ar: { term: "Che / Pibe", exampleEs: "¡Che, cuánto tiempo sin verte!" },
      mx: { term: "Compa / Güey", exampleEs: "Gracias, compa, eres el mejor." },
      es: { term: "Tío / Tía", exampleEs: "¡Oye, tía, qué sorpresa verte aquí!" },
      co: { term: "Parcero / Parce", exampleEs: "Todo bien, parcero, ¿cómo va todo?" },
      cl: { term: "Compadre / Gallo", exampleEs: "Buena, compadre, nos vemos el sábado." },
      pe: { term: "Pata", exampleEs: "Él es mi pata de toda la vida." },
    },
  },
  {
    id: "cmp-festa",
    conceptPt: "Festa / Rolê",
    category: "Gíria",
    notePt: "A vida noturna ganha nomes cheios de personalidade em cada região.",
    terms: {
      ar: { term: "Joda / Previa", exampleEs: "Esta noche hay previa antes de salir." },
      mx: { term: "Peda / Fiesta", exampleEs: "El viernes nos vamos de fiesta a Roma." },
      es: { term: "Fiesta / Marcha", exampleEs: "Madrid tiene muchísima marcha el finde." },
      co: { term: "Rumba / Farra", exampleEs: "¡Qué rumba tan buena la de anoche!" },
      cl: { term: "Carrete", exampleEs: "¿Hay carrete en tu casa el viernes?" },
      pe: { term: "Tono / Juerga", exampleEs: "Me invitaron a un tono en Barranco." },
    },
  },
  {
    id: "cmp-dinheiro",
    conceptPt: "Dinheiro / Grana",
    category: "Cotidiano",
    notePt: "Muito usado no comércio de rua e ao dividir a conta.",
    terms: {
      ar: { term: "Guita / Plata", exampleEs: "No tengo mucha guita en efectivo." },
      mx: { term: "Lana / Feria", exampleEs: "¿Traes feria para el camión?" },
      es: { term: "Pasta", exampleEs: "Ese piso cuesta un montón de pasta." },
      co: { term: "Plata", exampleEs: "¿Tiene plata suelta para el taxi?" },
      cl: { term: "Plata / Lucas", exampleEs: "Me salió veinte lucas la cena." },
      pe: { term: "Plata / Lucas", exampleEs: "No traje suficiente plata hoy." },
    },
  },
  {
    id: "cmp-transito",
    conceptPt: "Engarrafamento",
    category: "Transporte",
    notePt: "Atenção especial ao Chile: lá 'taco' significa trânsito travado, não comida!",
    terms: {
      ar: { term: "Quilombo de tránsito", exampleEs: "Por Corrientes hay un quilombo terrible." },
      mx: { term: "Tráfico pesado", exampleEs: "Ahorita hay tráfico en Insurgentes." },
      es: { term: "Atasco", exampleEs: "Llegamos tarde por un atasco en la M-30." },
      co: { term: "Trancón", exampleEs: "Qué pena la demora, había un trancón." },
      cl: { term: "Taco", exampleEs: "En hora punta se arma tremendo taco." },
      pe: { term: "Tráfico / Tranca", exampleEs: "El tráfico de Lima está fuerte hoy." },
    },
  },
  {
    id: "cmp-abacate",
    conceptPt: "Abacate",
    category: "Comida",
    notePt: "Um clássico da mesa hispânica: do Cone Sul até a América Central muda completamente.",
    terms: {
      ar: { term: "Palta", exampleEs: "Tostadas con palta y huevo para desayunar." },
      mx: { term: "Aguacate", exampleEs: "El guacamole lleva aguacate bien maduro." },
      es: { term: "Aguacate", exampleEs: "Pedí una ensalada con aguacate." },
      co: { term: "Aguacate", exampleEs: "El sancocho siempre va con aguacate." },
      cl: { term: "Palta", exampleEs: "Un completo con mucha palta, porfa." },
      pe: { term: "Palta", exampleEs: "Me encanta el pan con palta al desayuno." },
    },
  },
  {
    id: "cmp-oi",
    conceptPt: "E aí? / Como vai?",
    category: "Saudação",
    notePt: "Jeitos naturais de abrir uma conversa descontraída sem soar robótico.",
    terms: {
      ar: { term: "¿Cómo andás?", exampleEs: "¡Hola, che! ¿Cómo andás hoy?" },
      mx: { term: "¿Qué onda?", exampleEs: "¡Qué onda! ¿Todo bien por acá?" },
      es: { term: "¿Qué pasa / Qué tal?", exampleEs: "¡Qué tal vas esta semana, tío?" },
      co: { term: "¿Quiubo, pues?", exampleEs: "¡Quiubo, parcero! ¿Cómo ha estado?" },
      cl: { term: "¿Cómo estai?", exampleEs: "¡Hola po! ¿Cómo estai?" },
      pe: { term: "¿Qué tal, pata?", exampleEs: "¡Hola, pata! ¿Qué tal tu día?" },
    },
  },
  {
    id: "cmp-ok",
    conceptPt: "Combinado / Ok / Tudo bem",
    category: "Cotidiano",
    notePt: "Pequenas palavras que dão ritmo nativo para confirmar planos.",
    terms: {
      ar: { term: "De diez / Dale", exampleEs: "Nos vemos a las ocho. — ¡Dale, de diez!" },
      mx: { term: "Órale / Va", exampleEs: "¿Pasamos por tacos? — ¡Órale, va!" },
      es: { term: "Vale", exampleEs: "Te llamo luego, ¿vale?" },
      co: { term: "Listo / De una", exampleEs: "Salimos ya. — ¡Listo, de una!" },
      cl: { term: "Ya po", exampleEs: "¿Vamos a tomar once? — ¡Ya po!" },
      pe: { term: "Ya, dale", exampleEs: "Te espero afuera. — ¡Ya, dale!" },
    },
  },
  {
    id: "cmp-bagunca",
    conceptPt: "Bagunça / Confusão",
    category: "Gíria",
    notePt: "Use para descrever uma rua lotada, um quarto desarrumado ou uma situação caótica.",
    terms: {
      ar: { term: "Quilombo", exampleEs: "Mi escritorio está hecho un quilombo." },
      mx: { term: "Desmadre", exampleEs: "La fila del concierto era un desmadre." },
      es: { term: "Lío / Follón", exampleEs: "Se armó un follón increíble en la plaza." },
      co: { term: "Despelote", exampleEs: "Con la lluvia se volvió un despelote." },
      cl: { term: "Despelote", exampleEs: "La fiesta terminó en un despelote." },
      pe: { term: "Lío / Chongo", exampleEs: "Qué chongo se armó con el cambio de hora." },
    },
  },
];
