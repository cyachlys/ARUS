/**
 * Pengelolaan persetujuan cookie / penyimpanan lokal.
 * - necessary   : selalu aktif (sesi masuk, simpan persetujuan ini, data inti aplikasi)
 * - preferences : opsional (tema, ukuran tulisan, bahasa, status tutorial)
 * Tidak ada kategori analitik/iklan karena ARUS tidak memakainya.
 */
const KEY = 'arus_consent_v1';
export const CONSENT_VERSION = 1;

export function getConsent() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const c = JSON.parse(raw);
    return c && c.version === CONSENT_VERSION ? c : null;
  } catch (e) {
    return null;
  }
}

export function saveConsent({ preferences }) {
  const c = {
    version: CONSENT_VERSION,
    necessary: true,
    preferences: Boolean(preferences),
    decidedAt: new Date().toISOString(),
  };
  localStorage.setItem(KEY, JSON.stringify(c));
  window.dispatchEvent(new CustomEvent('arus_consent_change', { detail: c }));
  return c;
}

export function hasPreferencesConsent() {
  const c = getConsent();
  return Boolean(c && c.preferences);
}

export function clearConsent() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new CustomEvent('arus_consent_change', { detail: null }));
}
