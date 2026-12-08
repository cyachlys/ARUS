/**
 * ARUS - Alert Rules & Action Protocols
 * 
 * PALETTE: Forest Green, Ivory, and Coral
 * - Normal: Forest Green (#2D6A4F)
 * - Waspada: Warm Amber (#E5A93C)
 * - Siaga: Warm Tangerine (#E87A3E)
 * - Bahaya: Coral Flame (#EE5A48)
 * 
 * CONTENT RULES:
 * - Max 15 words per sentence.
 * - Everyday Indonesian ("Air naik").
 * - Action first: Level + what to do + where to go.
 */

import { DEFAULT_THRESHOLDS } from '../data/store';

export const ALERT_LEVELS = {
  NORMAL: {
    id: 'NORMAL',
    severity: 0,
    labelId: 'Normal',
    labelEn: 'Normal',
    shortTitleId: 'NORMAL: Kondisi Aman',
    shortTitleEn: 'NORMAL: Safe Condition',
    actionId: 'Kondisi air sungai aman. Rutinitas berjalan normal.',
    actionEn: 'River level is safe. Routine conditions proceed normally.',
    colorHex: '#0C7C7B', // Ocean Teal
    bgClass: 'bg-forest-50/80 dark:bg-forest-950/60 text-forest-900 dark:text-forest-100 border-forest-200 dark:border-forest-800',
    badgeClass: 'bg-forest-600 text-ivory-50 shadow-sm',
    accentBorder: 'border-forest-400',
    iconName: 'ShieldCheck'
  },
  WASPADA: {
    id: 'WASPADA',
    severity: 1,
    labelId: 'Waspada',
    labelEn: 'Watch',
    shortTitleId: 'WASPADA: Air Mulai Naik',
    shortTitleEn: 'WATCH: Water Rising',
    actionId: 'Air mulai naik. Amankan surat berharga dan obat keluarga.',
    actionEn: 'Water is rising. Secure important documents and family medicines.',
    colorHex: '#E5A93C', // Warm Amber
    bgClass: 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 border-amber-300 dark:border-amber-800',
    badgeClass: 'bg-amber-500 text-forest-950 shadow-sm font-black',
    accentBorder: 'border-amber-400',
    iconName: 'AlertTriangle'
  },
  SIAGA: {
    id: 'SIAGA',
    severity: 2,
    labelId: 'Siaga',
    labelEn: 'Alert',
    shortTitleId: 'SIAGA: Air Meluap ke Jalan',
    shortTitleEn: 'ALERT: Water Overflow',
    actionId: 'Air meluap ke jalan. Antar lansia dan anak ke posko.',
    actionEn: 'Water overflowing streets. Escort elderly and children to shelter.',
    colorHex: '#E87A3E', // Tangerine Orange
    bgClass: 'bg-orange-50/80 dark:bg-orange-950/40 text-orange-950 dark:text-orange-100 border-orange-300 dark:border-orange-800',
    badgeClass: 'bg-orange-600 text-ivory-50 shadow-sm',
    accentBorder: 'border-orange-500',
    iconName: 'AlertTriangle'
  },
  BAHAYA: {
    id: 'BAHAYA',
    severity: 3,
    labelId: 'Bahaya',
    labelEn: 'Danger',
    shortTitleId: 'BAHAYA: Banjir Darurat',
    shortTitleEn: 'DANGER: Flood Emergency',
    actionId: 'BAHAYA. Matikan listrik. Segera evakuasi ke titik aman sekarang.',
    actionEn: 'DANGER. Switch off power. Evacuate immediately to designated shelter.',
    colorHex: '#E5402F', // Coral Flame
    bgClass: 'bg-coral-50/85 dark:bg-coral-950/50 text-coral-950 dark:text-coral-100 border-coral-400 dark:border-coral-800',
    badgeClass: 'bg-coral-600 text-ivory-50 shadow-glow-coral animate-pulse',
    accentBorder: 'border-coral-500',
    iconName: 'AlertCircle'
  }
};

/**
 * Determine alert tier based on water level and thresholds
 */
export function getAlertTier(cm, customThresholds = DEFAULT_THRESHOLDS) {
  const level = Number(cm);
  const t = customThresholds || DEFAULT_THRESHOLDS;
  
  if (level >= t.bahaya) return ALERT_LEVELS.BAHAYA;
  if (level >= t.siaga) return ALERT_LEVELS.SIAGA;
  if (level >= t.waspada) return ALERT_LEVELS.WASPADA;
  return ALERT_LEVELS.NORMAL;
}

/**
 * Calculate estimated time until danger level
 */
export function calculateTimeToDanger(currentCm, dangerThreshold = 250, rateCmPerMin = 2.5) {
  const current = Number(currentCm);
  const target = Number(dangerThreshold) || 250;

  if (current >= target) {
    return {
      minutesRemaining: 0,
      isDangerReached: true,
      isMoreThan30Mins: false,
      shortLabelId: 'Air telah mencapai batas bahaya evakuasi.',
      shortLabelEn: 'Danger evacuation level already breached.'
    };
  }

  const distance = target - current;
  const minutes = Math.round(distance / rateCmPerMin);
  const isMoreThan30Mins = minutes >= 30;

  return {
    minutesRemaining: minutes,
    isDangerReached: false,
    isMoreThan30Mins,
    shortLabelId: isMoreThan30Mins 
      ? `Masih aman: tersisa ~${minutes} menit ke batas bahaya.` 
      : `Kritis: tersisa hanya ~${minutes} menit sebelum batas bahaya!`,
    shortLabelEn: isMoreThan30Mins 
      ? `Safe window: ~${minutes} mins until danger level.` 
      : `Urgent: only ~${minutes} mins left before danger level!`
  };
}

/**
 * Generate formatted WhatsApp alert message (Max 2 lines, action-first)
 */
export function formatWhatsAppMessage({
  tier = ALERT_LEVELS.NORMAL,
  waterLevel = 95,
  shelterName = 'Masjid Al-Ikhlas RW 03',
  lang = 'id'
}) {
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (lang === 'id') {
    if (tier.id === 'BAHAYA') {
      return `📢 *BAHAYA (Air ${waterLevel} cm - ${time})*\nSegera evakuasi ke ${shelterName}. Matikan saklar listrik utama sekarang.`;
    }
    if (tier.id === 'SIAGA') {
      return `⚠️ *SIAGA (Air ${waterLevel} cm - ${time})*\nAir meluap ke jalan. Antar lansia dan anak ke ${shelterName}.`;
    }
    if (tier.id === 'WASPADA') {
      return `ℹ️ *WASPADA (Air ${waterLevel} cm - ${time})*\nAir sungai naik. Amankan surat berharga dan obat keluarga.`;
    }
    return `✅ *NORMAL (Air ${waterLevel} cm - ${time})*\nKondisi air sungai aman. Situasi lingkungan terkendali.`;
  }

  // English
  if (tier.id === 'BAHAYA') {
    return `📢 *DANGER (Water ${waterLevel} cm - ${time})*\nEvacuate immediately to ${shelterName}. Switch off main electricity now.`;
  }
  if (tier.id === 'SIAGA') {
    return `⚠️ *ALERT (Water ${waterLevel} cm - ${time})*\nWater overflowing. Escort elderly and children to ${shelterName}.`;
  }
  if (tier.id === 'WASPADA') {
    return `ℹ️ *WATCH (Water ${waterLevel} cm - ${time})*\nRiver rising. Safeguard vital documents and medicines.`;
  }
  return `✅ *NORMAL (Water ${waterLevel} cm - ${time})*\nRiver level is safe. Community status stable.`;
}
