import type { CountryId } from "../types";

interface CountryFlagProps {
  countryId: CountryId;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: "h-5 w-5",
  md: "h-7 w-7",
  lg: "h-9 w-9",
};

export function CountryFlag({ countryId, size = "md", className = "" }: CountryFlagProps) {
  const dim = SIZE_MAP[size];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 overflow-hidden rounded-full ring-2 ring-white shadow-sm ${dim} ${className}`}
    >
      <svg viewBox="0 0 36 36" className="h-full w-full">
        {countryId === "ar" && (
          <>
            <rect width="36" height="12" y="0" fill="#38BDF8" />
            <rect width="36" height="12" y="12" fill="#FFFFFF" />
            <rect width="36" height="12" y="24" fill="#38BDF8" />
            <circle cx="18" cy="18" r="4" fill="#F59E0B" />
          </>
        )}
        {countryId === "mx" && (
          <>
            <rect width="12" height="36" x="0" fill="#10B981" />
            <rect width="12" height="36" x="12" fill="#FFFFFF" />
            <rect width="12" height="36" x="24" fill="#E11D48" />
            <circle cx="18" cy="18" r="3.6" fill="#B45309" />
          </>
        )}
        {countryId === "es" && (
          <>
            <rect width="36" height="9" y="0" fill="#DC2626" />
            <rect width="36" height="18" y="9" fill="#FBBF24" />
            <rect width="36" height="9" y="27" fill="#DC2626" />
            <rect x="9" y="14" width="5" height="8" rx="2" fill="#B91C1C" />
          </>
        )}
        {countryId === "co" && (
          <>
            <rect width="36" height="18" y="0" fill="#FACC15" />
            <rect width="36" height="9" y="18" fill="#2563EB" />
            <rect width="36" height="9" y="27" fill="#E11D48" />
          </>
        )}
        {countryId === "cl" && (
          <>
            <rect width="36" height="18" y="0" fill="#FFFFFF" />
            <rect width="36" height="18" y="18" fill="#E11D48" />
            <rect width="16" height="18" x="0" y="0" fill="#1D4ED8" />
            <circle cx="8" cy="9" r="3.2" fill="#FFFFFF" />
          </>
        )}
        {countryId === "pe" && (
          <>
            <rect width="12" height="36" x="0" fill="#E11D48" />
            <rect width="12" height="36" x="12" fill="#FFFFFF" />
            <rect width="12" height="36" x="24" fill="#E11D48" />
            <circle cx="18" cy="18" r="3.2" fill="#F59E0B" />
          </>
        )}
      </svg>
    </span>
  );
}
