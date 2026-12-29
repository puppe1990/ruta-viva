import { useState } from "react";
import { MapPin } from "lucide-react";

interface CountryImageProps {
  src: string;
  alt: string;
  label: string;
  className?: string;
}

export function CountryImage({ src, alt, label, className = "" }: CountryImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#E2E8F0] via-[#F1F5F9] to-[#DBEAFE] text-[#0F4C81] ${className}`}
        role="img"
        aria-label={alt}
      >
        <MapPin className="h-6 w-6" aria-hidden="true" />
        <span className="text-sm font-medium text-[#0F172A]">{label}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
