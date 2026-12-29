import { useState } from "react";
import {
  ArrowRight,
  Award,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  Flame,
  MessageCircle,
  Target,
  Volume2,
} from "lucide-react";
import type {
  AppView,
  CountryId,
  CountryProfile,
  RegionalExpression,
  SavedPhrase,
  StudyLevel,
} from "../types";
import { getCountryPrep } from "../data/countries";
import { getExercisesByCountry } from "../data/exercises";
import type { ComparatorCategory } from "../data/slangComparator";
import { computeLevel, countCompletedForCountry } from "../utils/learning";
import type { CountryPassportEntry, PassportSummary } from "../utils/passport";
import { speakSpanish } from "../utils/speech";
import { getCountryTheme } from "../utils/themes";
import { CountryFlag } from "./CountryFlag";
import { CountryImage } from "./CountryImage";
import { PassportSection } from "./PassportSection";
import { SlangComparatorSection } from "./SlangComparatorSection";

interface CountriesViewProps {
  countries: CountryProfile[];
  selectedCountry: CountryProfile;
  level: StudyLevel;
  streakDays: number;
  totalXp: number;
  completedIds: string[];
  savedPhrases: SavedPhrase[];
  passportEntries: CountryPassportEntry[];
  passportSummary: PassportSummary;
  onSelectCountry: (id: CountryId) => void;
  onChangeLevel: (level: StudyLevel) => void;
  onNavigate: (view: AppView) => void;
  onStartQuickQuiz: () => void;
  onStartMixedQuiz: (topic?: ComparatorCategory) => void;
  onToggleSavePhrase: (phrase: Omit<SavedPhrase, "mastered" | "savedAt">) => void;
  onAskTutorAbout: (question: string) => void;
}

const LEVELS: StudyLevel[] = ["Iniciante", "Intermediário", "Avançado"];

const EXPRESSION_CARD_ACCENTS = [
  "border-[#BAE6FD] bg-[#F0F9FF]/75",
  "border-[#FECDD3] bg-[#FFF1F2]/75",
  "border-[#FDE68A] bg-[#FFFBEB]/80",
  "border-[#A7F3D0] bg-[#ECFDF5]/75",
  "border-[#E9D5FF] bg-[#FAF5FF]/80",
  "border-[#FED7AA] bg-[#FFF7ED]/80",
];

export function CountriesView({
  countries,
  selectedCountry,
  level,
  streakDays,
  totalXp,
  completedIds,
  savedPhrases,
  passportEntries,
  passportSummary,
  onSelectCountry,
  onChangeLevel,
  onNavigate,
  onStartQuickQuiz,
  onStartMixedQuiz,
  onToggleSavePhrase,
  onAskTutorAbout,
}: CountriesViewProps) {
  const [expressionFilter, setExpressionFilter] = useState<string>("Todas");
  const levelInfo = computeLevel(totalXp);
  const prep = getCountryPrep(selectedCountry.id);
  const theme = getCountryTheme(selectedCountry.id);
  const activeExercises = getExercisesByCountry(selectedCountry.id);
  const doneTodayForActive = countCompletedForCountry(completedIds, activeExercises);

  const categories = [
    "Todas",
    ...Array.from(new Set(selectedCountry.expressions.map((e) => e.category))),
  ];

  const filteredExpressions =
    expressionFilter === "Todas"
      ? selectedCountry.expressions
      : selectedCountry.expressions.filter((e) => e.category === expressionFilter);

  const isSaved = (id: string) => savedPhrases.some((p) => p.id === id);

  const handleSaveExpression = (exp: RegionalExpression) => {
    onToggleSavePhrase({
      id: exp.id,
      countryId: selectedCountry.id,
      term: exp.term,
      meaningPt: exp.meaningPt,
      exampleEs: exp.exampleEs,
      source: exp.category,
    });
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Colorful Split Postcard Hero */}
      <section
        className={`grid gap-8 rounded-[28px] border-2 bg-gradient-to-br p-6 sm:p-8 lg:grid-cols-12 lg:items-stretch shadow-[0_12px_36px_-18px_rgba(30,41,59,0.2)] ${theme.softBorder} ${theme.heroGradient}`}
      >
        <div className="flex flex-col justify-between lg:col-span-6 py-1">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 text-sm font-bold text-[#475569]">
              <CountryFlag countryId={selectedCountry.id} size="md" />
              <span className={theme.textAccent}>{selectedCountry.dialect}</span>
              <span aria-hidden="true" className="text-[#94A3B8]">
                ·
              </span>
              <span>{selectedCountry.featuredCity}</span>
            </div>

            <h1 className="mt-4 font-display text-[clamp(2.25rem,4.2vw,3.5rem)] font-bold leading-[1.06] tracking-tight text-[#1E293B]">
              Espanhol vivo{" "}
              <span className={theme.textAccent}>{prep.de}</span>
            </h1>

            <p className="mt-3 max-w-xl text-base font-medium leading-relaxed text-[#334155]">
              {selectedCountry.tagline}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3.5 rounded-2xl border-2 border-white bg-white/85 p-4 shadow-xs backdrop-blur-xs">
              <button
                type="button"
                onClick={() => speakSpanish(selectedCountry.greeting, selectedCountry.speechLocale)}
                aria-label={`Ouvir saudação típica: ${selectedCountry.greeting}`}
                className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${theme.buttonBg}`}
              >
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <p className="font-display text-lg font-semibold text-[#1E293B]">
                  {selectedCountry.greeting}
                </p>
                <p className="text-xs font-semibold text-[#475569]">
                  {selectedCountry.greetingPt}
                  <span aria-hidden="true" className="mx-1.5 text-[#94A3B8]">
                    ·
                  </span>
                  {selectedCountry.pronounStyle}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate("exercicios")}
                className={`inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold text-white whitespace-nowrap transition-all hover:brightness-105 active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${theme.buttonBg} ${theme.buttonShadow}`}
              >
                <span>Exercícios de hoje</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate("conversacao")}
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-white bg-white px-5 py-3 text-sm font-bold text-[#1E293B] whitespace-nowrap shadow-[0_3px_0_0_#E2E8F0] transition-all hover:bg-[#FFF9F2] active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
              >
                <MessageCircle className={`h-4 w-4 ${theme.textAccent}`} aria-hidden="true" />
                <span>Conversar com nativo</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-[#475569]">Seu nível:</span>
              <div
                role="group"
                aria-label="Selecionar nível de espanhol"
                className="inline-flex items-center gap-1 rounded-2xl bg-white/80 p-1 shadow-xs"
              >
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => onChangeLevel(lvl)}
                    aria-pressed={level === lvl}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                      level === lvl
                        ? `${theme.buttonBg} text-white`
                        : "text-[#475569] hover:text-[#1E293B]"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-full min-h-[290px] overflow-hidden rounded-[24px] border-4 border-white bg-white shadow-[0_14px_30px_-14px_rgba(30,41,59,0.28)] lg:rotate-[0.8deg] transition-transform duration-300 hover:rotate-0">
            <CountryImage
              src={selectedCountry.imageUrl}
              alt={selectedCountry.imageAlt}
              label={selectedCountry.featuredCity}
              className="h-full w-full lg:h-full aspect-[4/3] lg:aspect-auto"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-5 pt-16">
              <p className="font-display text-base font-semibold text-white">
                {selectedCountry.featuredCity}, {selectedCountry.name}
              </p>
              <p className="mt-1 text-xs font-medium leading-relaxed text-white/95">
                {selectedCountry.accentNote}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Joyful Pastel 4-Tile Progress Strip */}
      <section aria-label="Resumo do seu progresso" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border-2 border-[#FDE68A] bg-[#FFFBEB] p-5 flex items-start gap-3.5 shadow-[0_4px_14px_-8px_rgba(217,119,6,0.25)]">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FDE68A] text-[#B45309]">
            <Flame className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#92400E]">Sequência diária</p>
            <p className="mt-0.5 font-display text-2xl font-bold text-[#1E293B] tabular-nums">
              {streakDays} {streakDays === 1 ? "dia" : "dias"}
            </p>
            <p className="text-xs font-semibold text-[#B45309]">
              {streakDays > 0 ? "Ritmo ótimo!" : "Comece hoje"}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border-2 border-[#BAE6FD] bg-[#F0F9FF] p-5 flex items-start gap-3.5 shadow-[0_4px_14px_-8px_rgba(2,132,199,0.25)]">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#BAE6FD] text-[#0369A1]">
            <Target className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#075985]">Hoje {prep.em}</p>
            <p className="mt-0.5 font-display text-2xl font-bold text-[#1E293B] tabular-nums">
              {doneTodayForActive}/{activeExercises.length}
            </p>
            <p className="text-xs font-semibold text-[#0284C7]">Exercícios feitos</p>
          </div>
        </div>

        <div className="rounded-2xl border-2 border-[#E9D5FF] bg-[#FAF5FF] p-5 flex items-start gap-3.5 shadow-[0_4px_14px_-8px_rgba(126,34,206,0.22)]">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E9D5FF] text-[#7E22CE]">
            <Award className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#6B21A8]">Nível atual</p>
            <p className="mt-0.5 font-display text-2xl font-bold text-[#1E293B] tabular-nums">
              Nível {levelInfo.levelNumber}
            </p>
            <p className="text-xs font-semibold text-[#7E22CE] tabular-nums">
              {totalXp} XP · {levelInfo.title}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border-2 border-[#A7F3D0] bg-[#ECFDF5] p-5 flex items-start gap-3.5 shadow-[0_4px_14px_-8px_rgba(4,120,87,0.22)]">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#A7F3D0] text-[#047857]">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#065F46]">Caderno pessoal</p>
            <p className="mt-0.5 font-display text-2xl font-bold text-[#1E293B] tabular-nums">
              {savedPhrases.length}
            </p>
            <p className="text-xs font-semibold text-[#047857]">
              {savedPhrases.length === 1 ? "Expressão salva" : "Expressões salvas"}
            </p>
          </div>
        </div>
      </section>

      {/* Country Selector Grid */}
      <section aria-labelledby="country-grid-heading" className="space-y-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="country-grid-heading"
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B]"
            >
              Escolha o país que quer explorar
            </h2>
            <p className="mt-1 text-sm font-medium text-[#475569]">
              Cada destino muda as cores, os exercícios, as gírias e os nativos da conversa.
            </p>
          </div>
          <p className="text-xs font-bold text-[#64748B] tabular-nums whitespace-nowrap shrink-0">
            {countries.length} destinos coloridos
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {countries.map((country) => {
            const cTheme = getCountryTheme(country.id);
            const isSelected = country.id === selectedCountry.id;
            const cExercises = getExercisesByCountry(country.id);
            const cDone = countCompletedForCountry(completedIds, cExercises);
            const cPct = cExercises.length > 0 ? Math.round((cDone / cExercises.length) * 100) : 0;

            return (
              <article
                key={country.id}
                className={`group flex flex-col overflow-hidden rounded-[24px] border-2 bg-white transition-all duration-200 hover:-translate-y-1 shadow-[0_8px_24px_-14px_rgba(30,41,59,0.22)] ${
                  isSelected
                    ? cTheme.ringActive
                    : "border-[#F1E4D8] hover:border-[#CBD5E1]"
                }`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1F5F9]">
                  <CountryImage
                    src={country.imageUrl}
                    alt={country.imageAlt}
                    label={country.name}
                    className="h-full w-full transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                  <div className="absolute left-3.5 top-3.5">
                    <CountryFlag countryId={country.id} size="lg" />
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between text-xs font-bold text-[#64748B]">
                    <span>{country.capital}</span>
                    <span className={`tabular-nums ${cTheme.textAccent}`}>
                      {cDone}/{cExercises.length} hoje
                    </span>
                  </div>

                  <h3 className="mt-1.5 font-display text-2xl font-bold text-[#1E293B]">
                    {country.name}
                  </h3>

                  <p className={`mt-1 text-sm font-bold ${cTheme.textAccent}`}>
                    {country.greeting}
                  </p>

                  <p className="mt-2 flex-1 text-sm font-medium leading-relaxed text-[#475569]">
                    {country.tagline}
                  </p>

                  <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                    <div
                      className={`h-full rounded-full transition-[width] duration-300 ${cTheme.barBg}`}
                      style={{ width: `${Math.max(cPct, isSelected ? 10 : 0)}%` }}
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 pt-1">
                    <span className="text-xs font-semibold text-[#64748B] truncate">
                      {country.dialect}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectCountry(country.id);
                        setExpressionFilter("Todas");
                      }}
                      aria-pressed={isSelected}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 transition-all active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${
                        isSelected
                          ? `${cTheme.softBg} ${cTheme.textAccent}`
                          : `${cTheme.buttonBg} ${cTheme.buttonHover} text-white ${cTheme.buttonShadow}`
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span>{isSelected ? "Selecionado" : "Explorar"}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Regional Expressions Guide */}
      <section aria-labelledby="expressions-heading" className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="expressions-heading"
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B]"
            >
              Guia prático {prep.de}
            </h2>
            <p className="mt-1 text-sm font-medium text-[#475569]">
              Ouça a pronúncia, compare com outros países e salve no seu caderno.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onStartQuickQuiz}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white whitespace-nowrap transition-all hover:brightness-105 active:translate-y-[1px] ${theme.buttonBg} ${theme.buttonShadow}`}
            >
              <span>Testar no quiz rápido</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <div
              role="group"
              aria-label="Filtrar expressões por categoria"
              className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-white p-1.5 border border-[#F1E4D8] shadow-xs"
            >
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setExpressionFilter(cat)}
                  aria-pressed={expressionFilter === cat}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                    expressionFilter === cat
                      ? `${theme.buttonBg} text-white`
                      : "text-[#475569] hover:bg-[#FFF3E6] hover:text-[#1E293B]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredExpressions.map((exp, idx) => {
            const saved = isSaved(exp.id);
            const cardTint = EXPRESSION_CARD_ACCENTS[idx % EXPRESSION_CARD_ACCENTS.length];
            return (
              <article
                key={exp.id}
                className={`flex flex-col justify-between rounded-[22px] border-2 p-5 transition-transform duration-200 hover:-translate-y-0.5 ${cardTint}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[#64748B]">
                        {exp.category}
                        <span aria-hidden="true" className="mx-1.5">
                          ·
                        </span>
                        <span className="font-mono font-medium">{exp.phonetic}</span>
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-bold text-[#1E293B]">
                        {exp.term}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => speakSpanish(exp.term, selectedCountry.speechLocale)}
                        aria-label={`Ouvir ${exp.term}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#475569] shadow-xs transition-colors hover:text-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
                      >
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveExpression(exp)}
                        aria-label={
                          saved
                            ? `Remover "${exp.term}" do caderno`
                            : `Salvar "${exp.term}" no caderno`
                        }
                        aria-pressed={saved}
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-xl shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                          saved
                            ? `${theme.buttonBg} text-white`
                            : "bg-white text-[#475569] hover:text-[#E11D48]"
                        }`}
                      >
                        {saved ? (
                          <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Bookmark className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <p className={`mt-2 text-sm font-bold ${theme.textAccent}`}>
                    {exp.meaningPt}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#1E293B]">
                    “{exp.exampleEs}”
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#475569]">{exp.examplePt}</p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/80 pt-3">
                  <p className="text-xs font-medium text-[#475569] leading-snug">
                    {exp.otherCountries}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onAskTutorAbout(
                        `Me explique melhor como usar "${exp.term}" ${prep.em} e compare com outros países.`
                      )
                    }
                    className={`rounded-lg bg-white px-2.5 py-1 text-xs font-bold whitespace-nowrap shrink-0 shadow-xs transition-colors hover:brightness-95 ${theme.textAccent}`}
                  >
                    Explicar
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* False Friends & Cultural Notes */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[24px] border-2 border-[#FED7AA] bg-[#FFF7ED]/90 p-6 space-y-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#9A3412]">
              Falsos cognatos em destaque
            </h2>
            <p className="mt-1 text-sm font-medium text-[#7C2D12]/80">
              Palavras que confundem quem fala português ao viajar {prep.para}.
            </p>
          </div>

          <div className="space-y-3">
            {selectedCountry.falseFriends.map((ff) => (
              <div
                key={ff.id}
                className="rounded-2xl border border-[#FFEDD5] bg-white p-4 space-y-1.5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-[#1E293B]">
                    {ff.spanish}
                  </h3>
                  <span className="text-xs font-bold text-[#B45309]">
                    Parece: {ff.soundsLikePt}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#EA580C]">
                  Significa: {ff.realMeaningPt}
                </p>
                <p className="text-sm font-medium text-[#334155]">“{ff.exampleEs}”</p>
                <p className="text-xs font-medium text-[#64748B]">{ff.tipPt}</p>
              </div>
            ))}
          </div>
        </div>

        <div className={`rounded-[24px] border-2 p-6 space-y-4 ${theme.softBorder} ${theme.softBg}/65`}>
          <div>
            <h2 className={`font-display text-2xl font-bold ${theme.textAccent}`}>
              Dicas culturais e sotaque
            </h2>
            <p className="mt-1 text-sm font-medium text-[#334155]">
              {selectedCountry.description}
            </p>
          </div>

          <ul className="space-y-3">
            {selectedCountry.culturalTips.map((tip, index) => (
              <li
                key={index}
                className="flex gap-3.5 rounded-2xl bg-white p-4 text-sm font-medium leading-relaxed text-[#334155] shadow-xs"
              >
                <span
                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl font-display text-xs font-bold text-white tabular-nums ${theme.buttonBg}`}
                >
                  {index + 1}
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Cross-Country Slang Comparator */}
      <SlangComparatorSection
        countries={countries}
        selectedCountryId={selectedCountry.id}
        savedPhrases={savedPhrases}
        onToggleSavePhrase={onToggleSavePhrase}
        onStartMixedQuiz={onStartMixedQuiz}
      />

      {/* Travel Passport with Country Stamps */}
      <PassportSection
        entries={passportEntries}
        summary={passportSummary}
        selectedCountryId={selectedCountry.id}
        onSelectCountry={(id) => {
          onSelectCountry(id);
          setExpressionFilter("Todas");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    </div>
  );
}
