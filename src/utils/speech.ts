export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speakSpanish(
  text: string,
  locale: string = "es-ES",
  rate: number = 0.94
): boolean {
  if (!canSpeak() || !text.trim()) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale;
    utterance.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    const exactMatch = voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase());
    const regionMatch = voices.find((v) =>
      v.lang.toLowerCase().startsWith(locale.split("-")[0].toLowerCase())
    );
    if (exactMatch) {
      utterance.voice = exactMatch;
    } else if (regionMatch) {
      utterance.voice = regionMatch;
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
