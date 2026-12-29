import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Layers,
  List,
  RotateCw,
  Search,
  Shuffle,
  Trash2,
  Volume2,
} from "lucide-react";
import type { CountryId, CountryProfile, SavedPhrase } from "../types";
import { speakSpanish } from "../utils/speech";
import { getCountryTheme } from "../utils/themes";
import { CountryFlag } from "./CountryFlag";

interface NotebookViewProps {
  countries: CountryProfile[];
  savedPhrases: SavedPhrase[];
  onToggleMastered: (id: string) => void;
  onRemovePhrase: (id: string) => void;
  onAskTutorAbout: (question: string) => void;
}

export function NotebookView({
  countries,
  savedPhrases,
  onToggleMastered,
  onRemovePhrase,
  onAskTutorAbout,
}: NotebookViewProps) {
  const [countryFilter, setCountryFilter] = useState<CountryId | "all">("all");
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "flashcards">("list");
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [orderSeed, setOrderSeed] = useState<string[] | null>(null);

  const countryMap = new Map(countries.map((c) => [c.id, c]));

  const filtered = savedPhrases.filter((p) => {
    if (countryFilter !== "all" && p.countryId !== countryFilter) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        p.term.toLowerCase().includes(q) ||
        p.meaningPt.toLowerCase().includes(q) ||
        p.exampleEs.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const deck = orderSeed
    ? [...filtered].sort((a, b) => {
        const ia = orderSeed.indexOf(a.id);
        const ib = orderSeed.indexOf(b.id);
        return (ia === -1 ? 9999 : ia) - (ib === -1 ? 9999 : ib);
      })
    : filtered;

  useEffect(() => {
    setCardIndex(0);
    setFlipped(false);
  }, [countryFilter, query, viewMode]);

  const safeCardIndex = deck.length > 0 ? Math.min(cardIndex, deck.length - 1) : 0;
  const activeCard = deck[safeCardIndex];
  const activeCountry = activeCard ? countryMap.get(activeCard.countryId) : undefined;
  const activeTheme = activeCard ? getCountryTheme(activeCard.countryId) : getCountryTheme("ar");

  const handleShuffleDeck = () => {
    const ids = deck.map((p) => p.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setOrderSeed(ids);
    setCardIndex(0);
    setFlipped(false);
  };

  useEffect(() => {
    if (viewMode !== "flashcards" || !activeCard) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setFlipped((prev) => !prev);
      } else if (e.key === "ArrowRight") {
        setCardIndex((prev) => (prev + 1) % deck.length);
        setFlipped(false);
      } else if (e.key === "ArrowLeft") {
        setCardIndex((prev) => (prev - 1 + deck.length) % deck.length);
        setFlipped(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewMode, activeCard, deck.length]);

  const masteredCount = savedPhrases.filter((p) => p.mastered).length;

  return (
    <div className="mx-auto max-w-5xl space-y-7 pb-16 pt-2">
      <div className="flex flex-col gap-4 rounded-[26px] border-2 border-[#A7F3D0] bg-gradient-to-r from-[#ECFDF5] via-[#FFFBEB]/80 to-[#E0F2FE]/80 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold text-[#047857] tabular-nums">
            <span>{savedPhrases.length} salvas</span>
            <span aria-hidden="true" className="mx-2">
              ·
            </span>
            <span>{masteredCount} dominadas</span>
          </p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1E293B]">
            Seu caderno de expressões
          </h1>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <label htmlFor="notebook-search" className="sr-only">
            Buscar expressões salvas
          </label>
          <input
            id="notebook-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar palavra ou tradução..."
            className="w-full rounded-2xl border-2 border-white bg-white pl-10 pr-4 py-2.5 text-sm font-semibold text-[#1E293B] placeholder:text-[#94A3B8] shadow-xs focus-visible:border-[#0D9488] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFBF1]"
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#F1E4D8] bg-white p-1.5 w-fit shadow-xs">
          <button
            type="button"
            onClick={() => setCountryFilter("all")}
            aria-pressed={countryFilter === "all"}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
              countryFilter === "all"
                ? "bg-[#1E293B] text-white"
                : "text-[#475569] hover:bg-[#FFF3E6] hover:text-[#1E293B]"
            }`}
          >
            Todos os países
          </button>
          {countries.map((c) => {
            const ct = getCountryTheme(c.id);
            const active = countryFilter === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCountryFilter(c.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  active
                    ? `${ct.buttonBg} text-white`
                    : "text-[#475569] hover:bg-[#FFF3E6] hover:text-[#1E293B]"
                }`}
              >
                <CountryFlag countryId={c.id} size="sm" />
                <span>{c.name}</span>
              </button>
            );
          })}
        </div>

        {/* View mode toggle: Lista vs Flashcards */}
        <div
          role="tablist"
          aria-label="Modo de visualização do caderno"
          className="inline-flex items-center gap-1.5 rounded-2xl border border-[#F1E4D8] bg-white p-1.5 w-fit shadow-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "list"}
            onClick={() => setViewMode("list")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
              viewMode === "list"
                ? "bg-[#0D9488] text-white"
                : "text-[#475569] hover:bg-[#FFF3E6] hover:text-[#1E293B]"
            }`}
          >
            <List className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Lista</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "flashcards"}
            onClick={() => setViewMode("flashcards")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
              viewMode === "flashcards"
                ? "bg-[#0D9488] text-white"
                : "text-[#475569] hover:bg-[#FFF3E6] hover:text-[#1E293B]"
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Flashcards</span>
          </button>
        </div>
      </div>

      {deck.length === 0 ? (
        <div className="rounded-[26px] border-2 border-dashed border-[#CBD5E1] bg-white/90 px-6 py-14 text-center space-y-3">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-[#FEF3C7] text-[#D97706]">
            <BookOpen className="h-7 w-7" aria-hidden="true" />
          </span>
          <p className="font-display text-2xl font-bold text-[#1E293B]">
            {savedPhrases.length === 0
              ? "Seu caderno ainda está vazio"
              : "Nenhuma expressão encontrada com este filtro"}
          </p>
          <p className="mx-auto max-w-md text-sm font-medium text-[#475569]">
            {savedPhrases.length === 0
              ? "Salve gírias na aba Países, no comparador, durante os exercícios ou direto das conversas com nativos."
              : "Tente limpar a busca ou selecionar outro país."}
          </p>
        </div>
      ) : viewMode === "flashcards" && activeCard ? (
        <div className="mx-auto max-w-2xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#64748B]">
            <span className="tabular-nums">
              Carta {safeCardIndex + 1} de {deck.length}
            </span>
            <button
              type="button"
              onClick={handleShuffleDeck}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#F1E4D8] bg-white px-3 py-1.5 text-xs font-bold text-[#334155] hover:bg-[#FFF9F2]"
            >
              <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Embaralhar</span>
            </button>
          </div>

          {/* Interactive Flip Card */}
          <div
            data-testid="flashcard-stage"
            className="relative"
          >
            <div
              role="button"
              tabIndex={0}
              aria-label={
                flipped
                  ? "Voltar para a frente da carta"
                  : "Virar carta para ver a tradução"
              }
              onClick={() => setFlipped((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  setFlipped((prev) => !prev);
                }
              }}
              className={`flex min-h-[290px] w-full cursor-pointer flex-col justify-between rounded-[30px] border-2 p-7 sm:p-9 text-center transition-all duration-200 select-none shadow-[0_16px_38px_-18px_rgba(30,41,59,0.24)] ${
                flipped
                  ? `${activeTheme.softBorder} bg-gradient-to-br ${activeTheme.heroGradient}`
                  : "border-[#F1E4D8] bg-white hover:border-[#CBD5E1]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#64748B]">
                  <CountryFlag countryId={activeCard.countryId} size="sm" />
                  <span className={activeTheme.textAccent}>
                    {activeCountry?.name ?? activeCard.countryId}
                  </span>
                  {activeCard.mastered && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#047857]">Dominada</span>
                    </>
                  )}
                </div>

                <span className="text-xs font-bold text-[#64748B]">
                  {flipped ? "Verso · Significado" : "Frente · Espanhol"}
                </span>
              </div>

              <div className="my-6 space-y-3">
                {!flipped ? (
                  <>
                    <p className="font-display text-4xl sm:text-5xl font-bold text-[#1E293B]">
                      {activeCard.term}
                    </p>
                    <p className="text-xs font-semibold text-[#64748B]">
                      Toque na carta ou pressione Espaço para virar
                    </p>
                  </>
                ) : (
                  <>
                    <p className={`font-display text-3xl sm:text-4xl font-bold ${activeTheme.textAccent}`}>
                      {activeCard.meaningPt}
                    </p>
                    <p className="mx-auto max-w-lg text-base font-semibold text-[#1E293B]">
                      “{activeCard.exampleEs}”
                    </p>
                    <p className="text-xs font-bold text-[#64748B]">
                      {activeCard.term} · {activeCountry?.dialect}
                    </p>
                  </>
                )}
              </div>

              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakSpanish(
                      activeCard.term,
                      activeCountry?.speechLocale ?? "es-ES"
                    );
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/95 px-3.5 py-2 text-xs font-bold text-[#334155] shadow-xs hover:text-[#0284C7]"
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ouvir</span>
                </button>
                <span className="inline-flex items-center gap-1 rounded-xl bg-white/90 px-3 py-2 text-xs font-bold text-[#475569] shadow-xs">
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{flipped ? "Ver frente" : "Virar carta"}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Flashcard Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setCardIndex((prev) => (prev - 1 + deck.length) % deck.length);
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#E2E8F0] bg-white px-4 py-2.5 text-xs font-bold text-[#334155] hover:bg-[#FFF9F2]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Anterior</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleMastered(activeCard.id)}
              aria-pressed={activeCard.mastered}
              className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-5 py-2.5 text-xs font-bold transition-colors ${
                activeCard.mastered
                  ? "border-[#6EE7B7] bg-[#ECFDF5] text-[#065F46]"
                  : `${activeTheme.buttonBg} border-transparent text-white ${activeTheme.buttonShadow}`
              }`}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{activeCard.mastered ? "Dominada" : "Marcar dominada"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCardIndex((prev) => (prev + 1) % deck.length);
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#E2E8F0] bg-white px-4 py-2.5 text-xs font-bold text-[#334155] hover:bg-[#FFF9F2]"
            >
              <span>Próxima</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {deck.map((item) => {
            const country = countryMap.get(item.countryId);
            const ct = getCountryTheme(item.countryId);
            return (
              <article
                key={item.id}
                className={`flex flex-col gap-4 rounded-[24px] border-2 bg-white p-5 sm:flex-row sm:items-center sm:justify-between shadow-[0_6px_20px_-14px_rgba(30,41,59,0.2)] ${ct.softBorder}`}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#64748B]">
                    <CountryFlag countryId={item.countryId} size="sm" />
                    <span className={ct.textAccent}>{country?.name ?? item.countryId}</span>
                    {item.source && !item.source.startsWith(country?.name ?? "__") && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{item.source}</span>
                      </>
                    )}
                    {item.mastered && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#047857]">Dominada</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#1E293B]">
                    {item.term}
                  </h2>
                  <p className={`text-sm font-bold ${ct.textAccent}`}>{item.meaningPt}</p>
                  <p className="text-sm font-medium text-[#475569]">“{item.exampleEs}”</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => speakSpanish(item.term, country?.speechLocale ?? "es-ES")}
                    aria-label={`Ouvir ${item.term}`}
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${ct.softBg} ${ct.textAccent} hover:brightness-95`}
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleMastered(item.id)}
                    aria-pressed={item.mastered}
                    className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                      item.mastered
                        ? "border-[#6EE7B7] bg-[#ECFDF5] text-[#065F46]"
                        : "border-[#F1E4D8] bg-[#FFF9F2] text-[#334155] hover:bg-[#FFF3E6]"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{item.mastered ? "Dominada" : "Marcar dominada"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAskTutorAbout(
                        `Crie 2 frases naturais em ${country?.name ?? "espanhol"} usando "${item.term}".`
                      )
                    }
                    className={`rounded-xl border-2 px-3.5 py-2 text-xs font-bold whitespace-nowrap bg-white ${ct.softBorder} ${ct.textAccent} hover:brightness-95`}
                  >
                    Ver exemplos
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemovePhrase(item.id)}
                    aria-label={`Excluir "${item.term}" do caderno`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#F1E4D8] bg-white text-[#64748B] hover:border-[#FDA4AF] hover:bg-[#FFF1F2] hover:text-[#BE123C]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
