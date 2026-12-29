import { Award, Check, Stamp } from "lucide-react";
import type { CountryId } from "../types";
import type { CountryPassportEntry, PassportSummary } from "../utils/passport";
import { getCountryTheme } from "../utils/themes";
import { CountryFlag } from "./CountryFlag";

interface PassportSectionProps {
  entries: CountryPassportEntry[];
  summary: PassportSummary;
  selectedCountryId: CountryId;
  onSelectCountry: (id: CountryId) => void;
}

const STAMP_ROTATIONS = [
  "-rotate-3",
  "rotate-2",
  "-rotate-2",
  "rotate-3",
  "-rotate-1",
  "rotate-2",
];

export function PassportSection({
  entries,
  summary,
  selectedCountryId,
  onSelectCountry,
}: PassportSectionProps) {
  return (
    <section
      id="passaporte"
      aria-labelledby="passport-heading"
      className="rounded-[28px] border-2 border-[#FDE68A] bg-gradient-to-br from-[#FFFBEB] via-[#FFFDF9] to-[#FEF3C7]/70 p-6 sm:p-8 space-y-6 shadow-[0_12px_32px_-18px_rgba(180,83,9,0.22)]"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#B45309]">
            <Stamp className="h-4 w-4" aria-hidden="true" />
            <span>Passaporte Ruta Viva</span>
          </div>
          <h2
            id="passport-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B]"
          >
            Colecione os carimbos de cada país
          </h2>
          <p className="text-sm font-medium text-[#475569]">
            Faça um exercício, um quiz, salve uma gíria ou converse com um nativo para carimbar o destino.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border-2 border-[#FDE68A] bg-white px-4 py-3 shrink-0 shadow-xs">
          <div className="text-center">
            <p className="font-display text-xl font-bold text-[#B45309] tabular-nums">
              {summary.stampedCountries}/{summary.totalCountries}
            </p>
            <p className="text-[11px] font-bold text-[#64748B]">Carimbados</p>
          </div>
          <div className="h-8 w-px bg-[#FDE68A]" aria-hidden="true" />
          <div className="text-center">
            <p className="font-display text-xl font-bold text-[#047857] tabular-nums">
              {summary.goldCountries}
            </p>
            <p className="text-[11px] font-bold text-[#64748B]">Selo ouro</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map((entry, idx) => {
          const theme = getCountryTheme(entry.countryId);
          const isSelected = entry.countryId === selectedCountryId;
          const rotation = entry.isStamped ? STAMP_ROTATIONS[idx % STAMP_ROTATIONS.length] : "";

          return (
            <button
              key={entry.countryId}
              type="button"
              onClick={() => onSelectCountry(entry.countryId)}
              className={`flex flex-col justify-between gap-4 rounded-[24px] border-2 bg-white p-5 text-left transition-all hover:-translate-y-0.5 shadow-xs ${
                isSelected ? theme.ringActive : "border-[#FDE68A]/70 hover:border-[#FCD34D]"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <CountryFlag countryId={entry.countryId} size="md" />
                    <span className="font-display text-xl font-bold text-[#1E293B]">
                      {entry.countryName}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#64748B]">
                    {entry.featuredCity} · {entry.completedCount}/{entry.totalMilestones} missões
                  </p>
                </div>

                {/* Vintage Passport Stamp */}
                <div
                  className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed text-center transition-all ${rotation} ${
                    entry.isGold
                      ? "border-[#D97706] bg-[#FEF3C7] text-[#B45309] ring-2 ring-[#FDE68A]"
                      : entry.isStamped
                        ? `${theme.softBorder} ${theme.softBg} ${theme.textAccent}`
                        : "border-[#CBD5E1] bg-[#F8FAFC] text-[#94A3B8]"
                  }`}
                >
                  {entry.isGold ? (
                    <Award className="h-5 w-5" aria-hidden="true" />
                  ) : entry.isStamped ? (
                    <Stamp className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <span className="text-[10px] font-bold uppercase tracking-wide">Pendente</span>
                  )}
                  <span className="mt-0.5 max-w-[68px] truncate font-mono text-[9px] font-bold uppercase tracking-wider">
                    {entry.stampTitle}
                  </span>
                  {entry.isGold && (
                    <span className="text-[9px] font-bold uppercase tracking-wide">Ouro</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1.5 border-t border-[#F3E8DD] pt-3">
                {entry.milestones.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-center ${
                      m.done ? "bg-[#ECFDF5] text-[#047857]" : "bg-[#F8FAFC] text-[#94A3B8]"
                    }`}
                  >
                    <span
                      className={`inline-flex h-4 w-4 items-center justify-center rounded-full ${
                        m.done ? "bg-[#10B981] text-white" : "border border-[#CBD5E1] bg-white"
                      }`}
                    >
                      {m.done && <Check className="h-2.5 w-2.5" aria-hidden="true" />}
                    </span>
                    <span className="text-[10px] font-bold leading-none">{m.label}</span>
                  </div>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
