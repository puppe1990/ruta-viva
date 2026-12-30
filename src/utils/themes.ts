import type { CountryId } from '../types'

export interface CountryTheme {
  accentHex: string
  accentDarkHex: string
  softBg: string
  softBorder: string
  textAccent: string
  buttonBg: string
  buttonHover: string
  buttonShadow: string
  badgeBg: string
  heroGradient: string
  avatarBg: string
  barBg: string
  ringActive: string
}

export const COUNTRY_THEMES: Record<CountryId, CountryTheme> = {
  ar: {
    accentHex: '#0284C7',
    accentDarkHex: '#0369A1',
    softBg: 'bg-[#E0F2FE]',
    softBorder: 'border-[#7DD3FC]',
    textAccent: 'text-[#0369A1]',
    buttonBg: 'bg-[#0284C7]',
    buttonHover: 'hover:bg-[#0369A1]',
    buttonShadow: 'shadow-[0_3px_0_0_#075985]',
    badgeBg: 'bg-[#E0F2FE]/80 text-[#0369A1]',
    heroGradient: 'from-[#E0F2FE] via-[#F0F9FF] to-[#FEF3C7]/70',
    avatarBg: 'bg-gradient-to-br from-[#38BDF8] to-[#0284C7]',
    barBg: 'bg-[#0284C7]',
    ringActive: 'border-[#0284C7] ring-2 ring-[#7DD3FC]',
  },
  mx: {
    accentHex: '#E11D48',
    accentDarkHex: '#BE123C',
    softBg: 'bg-[#FFE4E6]',
    softBorder: 'border-[#FDA4AF]',
    textAccent: 'text-[#BE123C]',
    buttonBg: 'bg-[#E11D48]',
    buttonHover: 'hover:bg-[#BE123C]',
    buttonShadow: 'shadow-[0_3px_0_0_#9F1239]',
    badgeBg: 'bg-[#FFE4E6]/85 text-[#BE123C]',
    heroGradient: 'from-[#FFE4E6] via-[#FFF1F2] to-[#D1FAE5]/75',
    avatarBg: 'bg-gradient-to-br from-[#FB7185] to-[#E11D48]',
    barBg: 'bg-[#E11D48]',
    ringActive: 'border-[#E11D48] ring-2 ring-[#FDA4AF]',
  },
  es: {
    accentHex: '#EA580C',
    accentDarkHex: '#C2410C',
    softBg: 'bg-[#FFEDD5]',
    softBorder: 'border-[#FDBA74]',
    textAccent: 'text-[#C2410C]',
    buttonBg: 'bg-[#EA580C]',
    buttonHover: 'hover:bg-[#C2410C]',
    buttonShadow: 'shadow-[0_3px_0_0_#9A3412]',
    badgeBg: 'bg-[#FFEDD5]/90 text-[#C2410C]',
    heroGradient: 'from-[#FFEDD5] via-[#FFF7ED] to-[#FEF08A]/70',
    avatarBg: 'bg-gradient-to-br from-[#FB923C] to-[#EA580C]',
    barBg: 'bg-[#EA580C]',
    ringActive: 'border-[#EA580C] ring-2 ring-[#FDBA74]',
  },
  co: {
    accentHex: '#2563EB',
    accentDarkHex: '#1D4ED8',
    softBg: 'bg-[#FEF3C7]',
    softBorder: 'border-[#FCD34D]',
    textAccent: 'text-[#1D4ED8]',
    buttonBg: 'bg-[#2563EB]',
    buttonHover: 'hover:bg-[#1D4ED8]',
    buttonShadow: 'shadow-[0_3px_0_0_#1E40AF]',
    badgeBg: 'bg-[#FEF3C7] text-[#92400E]',
    heroGradient: 'from-[#FEF3C7] via-[#FFFBEB] to-[#DBEAFE]/80',
    avatarBg: 'bg-gradient-to-br from-[#60A5FA] to-[#2563EB]',
    barBg: 'bg-[#2563EB]',
    ringActive: 'border-[#2563EB] ring-2 ring-[#FCD34D]',
  },
  cl: {
    accentHex: '#DB2777',
    accentDarkHex: '#BE185D',
    softBg: 'bg-[#FCE7F3]',
    softBorder: 'border-[#F9A8D4]',
    textAccent: 'text-[#BE185D]',
    buttonBg: 'bg-[#DB2777]',
    buttonHover: 'hover:bg-[#BE185D]',
    buttonShadow: 'shadow-[0_3px_0_0_#9D174D]',
    badgeBg: 'bg-[#FCE7F3] text-[#BE185D]',
    heroGradient: 'from-[#FCE7F3] via-[#FDF2F8] to-[#E0F2FE]/80',
    avatarBg: 'bg-gradient-to-br from-[#F472B6] to-[#DB2777]',
    barBg: 'bg-[#DB2777]',
    ringActive: 'border-[#DB2777] ring-2 ring-[#F9A8D4]',
  },
  pe: {
    accentHex: '#0D9488',
    accentDarkHex: '#0F766E',
    softBg: 'bg-[#CCFBF1]',
    softBorder: 'border-[#5EEAD4]',
    textAccent: 'text-[#0F766E]',
    buttonBg: 'bg-[#0D9488]',
    buttonHover: 'hover:bg-[#0F766E]',
    buttonShadow: 'shadow-[0_3px_0_0_#115E59]',
    badgeBg: 'bg-[#CCFBF1] text-[#0F766E]',
    heroGradient: 'from-[#CCFBF1] via-[#F0FDFA] to-[#FFE4E6]/75',
    avatarBg: 'bg-gradient-to-br from-[#2DD4BF] to-[#0D9488]',
    barBg: 'bg-[#0D9488]',
    ringActive: 'border-[#0D9488] ring-2 ring-[#5EEAD4]',
  },
  cu: {
    accentHex: '#DC2626',
    accentDarkHex: '#B91C1C',
    softBg: 'bg-[#FEE2E2]',
    softBorder: 'border-[#FCA5A5]',
    textAccent: 'text-[#B91C1C]',
    buttonBg: 'bg-[#DC2626]',
    buttonHover: 'hover:bg-[#B91C1C]',
    buttonShadow: 'shadow-[0_3px_0_0_#991B1B]',
    badgeBg: 'bg-[#FEE2E2] text-[#B91C1C]',
    heroGradient: 'from-[#DBEAFE] via-[#EFF6FF] to-[#FEE2E2]/80',
    avatarBg: 'bg-gradient-to-br from-[#F87171] to-[#DC2626]',
    barBg: 'bg-[#DC2626]',
    ringActive: 'border-[#DC2626] ring-2 ring-[#FCA5A5]',
  },
  ve: {
    accentHex: '#CA8A04',
    accentDarkHex: '#A16207',
    softBg: 'bg-[#FEF9C3]',
    softBorder: 'border-[#FDE047]',
    textAccent: 'text-[#A16207]',
    buttonBg: 'bg-[#CA8A04]',
    buttonHover: 'hover:bg-[#A16207]',
    buttonShadow: 'shadow-[0_3px_0_0_#854D0E]',
    badgeBg: 'bg-[#FEF9C3] text-[#A16207]',
    heroGradient: 'from-[#FEF9C3] via-[#FEFCE8] to-[#DBEAFE]/80',
    avatarBg: 'bg-gradient-to-br from-[#FACC15] to-[#CA8A04]',
    barBg: 'bg-[#CA8A04]',
    ringActive: 'border-[#CA8A04] ring-2 ring-[#FDE047]',
  },
}

export function getCountryTheme(id: CountryId): CountryTheme {
  return COUNTRY_THEMES[id]
}
