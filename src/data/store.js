/**
 * ARUS - Central Data Store Module
 * 
 * ============================================================================
 * ARCHITECTURE & FUTURE BACKEND INTEGRATION:
 * ============================================================================
 * Currently uses browser localStorage to simulate offline/local storage.
 * To swap with Firebase Firestore:
 *   - Replace localStorage calls with Firestore collection queries:
 *     collection(db, 'residents'), collection(db, 'alerts'), collection(db, 'help_requests')
 * To swap with Supabase:
 *   - Use createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
 *   - Replace store operations with supabase.from('...').select/insert/update/delete.
 * ============================================================================
 */

import { hasPreferencesConsent } from '../utils/consent';
import { uploadEvidence } from '../lib/incidentReports';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  fetchAllFromSupabase,
  startRealtimeSync,
  runSupabaseWrite,
  mapProfileFromDb,
  mapProfileToDb,
  mapShelterToDb,
  mapAlertToDb,
  mapHelpToDb
} from '../lib/supabaseSync';

// Storage keys
const KEY_USERS = 'arus_users_v3';
const KEY_SESSION = 'arus_session_v3';
const KEY_SENSOR = 'arus_sensor_v3';
const KEY_THRESHOLDS = 'arus_thresholds_v3';
const KEY_SHELTERS = 'arus_shelters_v3';
const KEY_ALERTS = 'arus_alerts_v3';
const KEY_HELP_REQUESTS = 'arus_help_requests_v3';
const KEY_PREFS = 'arus_prefs_v3';

// Default Thresholds
export const DEFAULT_THRESHOLDS = {
  waspada: 150, // 150 - 199 cm (Siaga 3)
  siaga: 200,   // 200 - 249 cm (Siaga 2)
  bahaya: 250   // 250+ cm (Siaga 1 - Evakuasi Darurat)
};

// Evacuation Points / Shelters
export const DEFAULT_SHELTERS = [
  {
    id: 'shelter-1',
    name: 'Masjid Jami Al-Ikhlas RW 03',
    area: 'RW 03',
    address: 'Jl. Melati Bahagia No. 45',
    capacity: 180,
    elevation: '+22 mdpl',
    contact: 'Pak RT 02 (0812-3456-7890)',
    notes: 'Lantai 2 luas, air bersih, pengeras suara aktif.'
  },
  {
    id: 'shelter-2',
    name: 'SDN 01 Harapan Bangsa',
    area: 'RW 01 & RW 02',
    address: 'Jl. Raya Sungai Asri No. 12',
    capacity: 250,
    elevation: '+18 mdpl',
    contact: 'Pak Hartono (0812-8899-0011)',
    notes: 'Dapur umum, pos medis darurat, toilet ramah lansia.'
  },
  {
    id: 'shelter-3',
    name: 'Balai Warga RW 03',
    area: 'RW 03',
    address: 'Kompleks Balai RW 03 RT 02',
    capacity: 120,
    elevation: '+19 mdpl',
    contact: 'Ibu Sri (0818-4455-6677)',
    notes: 'Posko pangan balita dan lansia.'
  }
];

// Event emitter for instant live cross-component sync
const listeners = new Set();
export function subscribeStore(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function notifyStore(action, payload) {
  listeners.forEach(cb => {
    try { cb(action, payload); } catch (e) { console.error(e); }
  });
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('arus_store_update', { detail: { action, payload } }));
  }
}

// Listen to window storage events from other tabs
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key && e.key.startsWith('arus_')) {
      notifyStore('storage_sync', { key: e.key });
    }
  });
}

/**
 * Seed initial accounts and defaults
 */
export async function initializeStore() {
  if (!localStorage.getItem(KEY_THRESHOLDS)) {
    localStorage.setItem(KEY_THRESHOLDS, JSON.stringify(DEFAULT_THRESHOLDS));
  }

  if (!localStorage.getItem(KEY_SHELTERS)) {
    localStorage.setItem(KEY_SHELTERS, JSON.stringify(DEFAULT_SHELTERS));
  }

  if (!localStorage.getItem(KEY_SENSOR)) {
    localStorage.setItem(KEY_SENSOR, JSON.stringify({
      waterLevel: 95,
      isRaining: false,
      lastUpdated: new Date().toISOString()
    }));
  }

  if (!localStorage.getItem(KEY_ALERTS)) {
    const seedAlerts = [
      {
        id: 'alt-initial-01',
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
        level: 'WASPADA',
        waterLevel: 165,
        titleId: 'WASPADA: Air naik 165 cm.',
        messageId: 'Air mulai naik. Amankan surat berharga dan obat keluarga.',
        titleEn: 'WATCH: Water rising to 165 cm.',
        messageEn: 'Water is rising. Secure vital documents and family medicines.',
        shelter: 'Masjid Jami Al-Ikhlas RW 03',
        recipientsTotal: 4,
        routedSpecial: 3
      }
    ];
    localStorage.setItem(KEY_ALERTS, JSON.stringify(seedAlerts));
  }

  if (hasPreferencesConsent() && !localStorage.getItem(KEY_PREFS)) {
    localStorage.setItem(KEY_PREFS, JSON.stringify({
      theme: 'system',
      textSize: 'normal',
      lang: 'id',
      tutorialCompleted: false
    }));
  }
}

// -----------------------------------------------------------------------------
// AUTHENTICATION
// -----------------------------------------------------------------------------

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(KEY_SESSION);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function getUsers() {
  try {
    const raw = localStorage.getItem(KEY_USERS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}
export async function updateProfile(updates) {
  if (!isSupabaseConfigured || !supabase) {
    return { success: false, error: 'Koneksi Supabase belum tersedia.' };
  }

  const { data: authData, error: authError } = await supabase.auth.getUser();
  const authUser = authData?.user;
  if (authError || !authUser) {
    return { success: false, error: 'Sesi login tidak ditemukan. Silakan login kembali.' };
  }

  // Explicit allow-list: role, title_role, safety_status, id, email and consent
  // are intentionally not accepted from the profile form.
  const safeUpdates = {
    name: String(updates?.name || '').trim(),
    phone: String(updates?.phone || '').trim(),
    area: String(updates?.area || 'RW 03').trim(),
    rt: String(updates?.rt || 'RT 01').trim(),
    needs: {
      elderlyOrDisabled: Boolean(updates?.needs?.elderlyOrDisabled),
      noSmartphone: Boolean(updates?.needs?.noSmartphone)
    }
  };

  const { data: row, error } = await supabase
    .from('profiles')
    .update(safeUpdates)
    .eq('id', authUser.id)
    .select('*')
    .single();

  if (error) {
    console.error('Error updating profile:', error);
    return { success: false, error: error.message || 'Profil gagal diperbarui.' };
  }

  const updatedUser = mapProfileFromDb(row);
  const users = getUsers();
  const index = users.findIndex(u => u.id === authUser.id);
  if (index >= 0) users[index] = { ...users[index], ...updatedUser };
  else users.push(updatedUser);
  localStorage.setItem(KEY_USERS, JSON.stringify(users));
  localStorage.setItem(KEY_SESSION, JSON.stringify(updatedUser));
  notifyStore('profile_updated', updatedUser);
  return { success: true, user: updatedUser };
}

export async function fetchResidents() {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .neq('role', 'admin')
    .order('registered_at', { ascending: true });

  if (error) {
    console.error('Error fetching residents:', error);
    return [];
  }

  return data || [];
}

export async function login(identifier, password) {
  if (!isSupabaseConfigured) {
    return { success: false, error: 'Supabase belum dikonfigurasi.' };
  }

  const cleanId = identifier.trim().toLowerCase();

  // Supabase Auth currently uses email/password
  if (!cleanId.includes('@')) {
    return {
      success: false,
      error: 'Silakan masuk menggunakan email.'
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanId,
    password
  });

  if (error) {
    return { success: false, error: error.message };
  }

  const authUser = data.user;

  // Fetch the authenticated user's own profile
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authUser.id)
    .single();

  if (profileError) {
    await supabase.auth.signOut();
    return {
      success: false,
      error: 'Profil pengguna tidak ditemukan.'
    };
  }

  const sessionUser = {
    id: authUser.id,
    name: profile.name || authUser.user_metadata?.name || 'Warga',
    titleRole: profile.title_role || 'Warga',
    phone: profile.phone || '',
    email: authUser.email,
    role: profile.role || 'user',
    area: profile.area || 'RW 03',
    rt: profile.rt || 'RT 01',
    needs: profile.needs || {
      elderlyOrDisabled: false,
      noSmartphone: false
    }
  };

  localStorage.setItem(KEY_SESSION, JSON.stringify(sessionUser));
  notifyStore('auth_login', sessionUser);

  return { success: true, user: sessionUser };
}

export async function logout() {
  if (isSupabaseConfigured) {
    const { error } = await supabase.auth.signOut();

    if (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  localStorage.removeItem(KEY_SESSION);
  notifyStore('auth_logout');

  return { success: true };
}

export async function signup({
  name,
  email,
  phone,
  password,
  area,
  rt,
  needs,
  consent
}) {
  if (!isSupabaseConfigured) {
    return { success: false, error: 'Supabase belum dikonfigurasi.' };
  }

  const cleanEmail = email.trim().toLowerCase();

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: {
        name: name.trim(),
        phone: phone.trim(),
        area: area || 'RW 03',
        rt: rt ? rt.trim() : 'RT 01',
        needs: needs || {
          elderlyOrDisabled: false,
          noSmartphone: false
        }
      }
    }
  });

  if (error) {
    return { success: false, error: error.message };
  }

  // Signup may require email confirmation
  if (!data.session) {
    return {
      success: true,
      needsEmailConfirmation: true,
      message: 'Pendaftaran berhasil! Silakan cek email untuk verifikasi akun.'
    };
  }

  return {
    success: true,
    needsEmailConfirmation: false,
    user: data.user
  };
}

// -----------------------------------------------------------------------------
// SENSOR & THRESHOLDS
// -----------------------------------------------------------------------------

export function getSensorState() {
  try {
    const raw = localStorage.getItem(KEY_SENSOR);
    return raw ? JSON.parse(raw) : { waterLevel: 95, isRaining: false };
  } catch (e) {
    return { waterLevel: 95, isRaining: false };
  }
}

function persistSensorState(next) {
  localStorage.setItem(KEY_SENSOR, JSON.stringify(next));
  notifyStore('sensor_state_change', next);

  // Supabase is the shared source of truth; localStorage is only an optimistic cache.
  if (isSupabaseConfigured && supabase) {
    supabase.from('sensor_state').upsert({
      id: 1,
      water_level: next.waterLevel,
      is_raining: next.isRaining,
      last_updated: next.lastUpdated || new Date().toISOString()
    }, { onConflict: 'id' }).then(({ error }) => {
      if (error) console.error('[ARUS] Gagal menyimpan sensor state ke Supabase:', error.message);
    }).catch((error) => console.error('[ARUS] Sensor state write failed:', error));
  }
  return next;
}

export function setWaterLevel(level) {
  const numericLevel = Number(level);
  if (!Number.isFinite(numericLevel)) return getSensorState();
  const current = getSensorState();
  return persistSensorState({
    ...current,
    waterLevel: Math.min(1000, Math.max(0, Math.round(numericLevel))),
    lastUpdated: new Date().toISOString()
  });
}

export function setIsRaining(isRaining) {
  const current = getSensorState();
  return persistSensorState({
    ...current,
    isRaining: Boolean(isRaining),
    lastUpdated: new Date().toISOString()
  });
}

export function getThresholds() {
  try {
    const raw = localStorage.getItem(KEY_THRESHOLDS);
    return raw ? JSON.parse(raw) : DEFAULT_THRESHOLDS;
  } catch (e) {
    return DEFAULT_THRESHOLDS;
  }
}

function validateThresholds(newThresholds) {
  const values = [newThresholds?.waspada, newThresholds?.siaga, newThresholds?.bahaya].map(Number);
  if (values.some(value => !Number.isInteger(value) || value <= 0 || value > 1000)) {
    throw new Error('Ambang batas harus berupa bilangan bulat antara 1–1000 cm.');
  }
  if (!(values[0] < values[1] && values[1] < values[2])) {
    throw new Error('Urutan ambang batas harus Waspada < Siaga < Bahaya.');
  }
  return { waspada: values[0], siaga: values[1], bahaya: values[2] };
}

/**
 * Supabase is the source of truth for thresholds.
 * Local storage is only a read cache for fast startup/offline display.
 */
export async function fetchThresholds() {
  if (!isSupabaseConfigured || !supabase) return getThresholds();

  const { data, error } = await supabase
    .from('thresholds')
    .select('waspada, siaga, bahaya')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    console.error('[ARUS] Gagal mengambil threshold dari Supabase:', error.message);
    return getThresholds();
  }

  if (!data) return getThresholds();

  try {
    const synced = validateThresholds(data);
    localStorage.setItem(KEY_THRESHOLDS, JSON.stringify(synced));
    return synced;
  } catch (validationError) {
    console.error('[ARUS] Data threshold Supabase tidak valid:', validationError);
    return getThresholds();
  }
}

export async function updateThresholds(newThresholds) {
  const updated = validateThresholds(newThresholds);

  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Koneksi Supabase belum tersedia. Threshold tidak disimpan secara lokal agar data antar-role tetap konsisten.');
  }

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData?.user) {
    throw new Error('Sesi login tidak ditemukan. Silakan login kembali sebagai Admin.');
  }

  // RLS is the final authority: only the Admin profile can update this row.
  const { data, error } = await supabase
    .from('thresholds')
    .upsert({ id: 1, ...updated, updated_at: new Date().toISOString() }, { onConflict: 'id' })
    .select('waspada, siaga, bahaya')
    .single();

  if (error) {
    console.error('[ARUS] Gagal menyimpan threshold ke Supabase:', error.message);
    throw new Error(error.code === '42501'
      ? 'Akses ditolak. Hanya Admin yang dapat mengubah threshold.'
      : `Threshold gagal disimpan: ${error.message}`);
  }

  const saved = validateThresholds(data);
  localStorage.setItem(KEY_THRESHOLDS, JSON.stringify(saved));
  notifyStore('thresholds_updated', saved);
  return saved;
}

// -----------------------------------------------------------------------------
// SHELTERS (EVACUATION POINTS)
// -----------------------------------------------------------------------------

export function getEvacuationPoints() {
  try {
    const raw = localStorage.getItem(KEY_SHELTERS);
    return raw ? JSON.parse(raw) : DEFAULT_SHELTERS;
  } catch {
    return DEFAULT_SHELTERS;
  }
}

/**
 * Supabase is the source of truth for shelters.
 * Existing browser-local entries are imported only when their IDs do not
 * already exist in Supabase, so existing database rows are never overwritten.
 */
export async function fetchShelters() {
  if (!isSupabaseConfigured || !supabase) return getEvacuationPoints();

  const importMarker = 'arus_shelters_imported_to_supabase_v1';
  if (localStorage.getItem(importMarker) !== 'true') {
    // Import legacy browser data only from an authenticated Admin session.
    // Regular users and SAR members never attempt database writes here.
    const { data: authData } = await supabase.auth.getUser();
    const authUser = authData?.user;
    if (authUser) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', authUser.id)
        .maybeSingle();

      if (profile?.role === 'admin') {
        const localShelters = getEvacuationPoints();
        if (localShelters.length) {
          const { error: importError } = await supabase
            .from('shelters')
            .upsert(localShelters.map(mapShelterToDb), {
              onConflict: 'id',
              ignoreDuplicates: true
            });
          if (importError) {
            console.error('Error importing local shelters (existing database rows were not overwritten):', importError);
          } else {
            localStorage.setItem(importMarker, 'true');
          }
        } else {
          localStorage.setItem(importMarker, 'true');
        }
      }
    }
  }

  const { data, error } = await supabase
    .from('shelters')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching shelters:', error);
    return getEvacuationPoints();
  }

  const mapped = (data || []).map(row => ({
    id: row.id,
    name: row.name,
    area: row.area,
    address: row.address,
    capacity: row.capacity,
    elevation: row.elevation || '',
    contact: row.contact || '',
    notes: row.notes || ''
  }));
  localStorage.setItem(KEY_SHELTERS, JSON.stringify(mapped));
  return mapped;
}

export async function saveEvacuationPoint(shelterData) {
  const name = String(shelterData?.name || '').trim();
  const address = String(shelterData?.address || '').trim();
  const capacity = Number(shelterData?.capacity);
  const contact = String(shelterData?.contact || '').trim();
  if (name.length < 3 || name.length > 100) throw new Error('Nama posko harus 3–100 karakter.');
  if (address.length < 5 || address.length > 250) throw new Error('Alamat posko wajib diisi (5–250 karakter).');
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 100000) throw new Error('Kapasitas harus bilangan bulat 1–100000.');
  if (contact && !/^[0-9+()\-\s]{6,25}$/.test(contact)) throw new Error('Nomor kontak posko tidak valid.');
  if (!isSupabaseConfigured || !supabase) {
    console.error('Supabase is not configured; shelter was not saved.');
    return null;
  }

  const existingId = shelterData.id;
  const payload = mapShelterToDb({
    ...shelterData,
    id: existingId || `shelter-${Date.now().toString(36)}`
  });

  const query = existingId
    ? supabase.from('shelters').update(payload).eq('id', existingId)
    : supabase.from('shelters').insert(payload);

  const { data, error } = await query.select().single();
  if (error) {
    console.error('Error saving shelter:', error);
    return null;
  }

  const mapped = {
    id: data.id,
    name: data.name,
    area: data.area,
    address: data.address,
    capacity: data.capacity,
    elevation: data.elevation || '',
    contact: data.contact || '',
    notes: data.notes || ''
  };
  const latest = await fetchShelters();
  notifyStore('shelters_updated', latest);
  return mapped;
}

export async function deleteEvacuationPoint(id) {
  if (!isSupabaseConfigured || !supabase) {
    console.error('Supabase is not configured; shelter was not deleted.');
    return false;
  }

  const { error } = await supabase.from('shelters').delete().eq('id', id);
  if (error) {
    console.error('Error deleting shelter:', error);
    return false;
  }

  const latest = await fetchShelters();
  notifyStore('shelters_updated', latest);
  return true;
}

// -----------------------------------------------------------------------------
// HELP REQUESTS ("Saya Aman" & "Butuh Bantuan")
// -----------------------------------------------------------------------------

export function getHelpRequests() {
  try { return JSON.parse(localStorage.getItem(KEY_HELP_REQUESTS) || '[]'); }
  catch { return []; }
}

export async function fetchHelpRequests() {
  if (!isSupabaseConfigured || !supabase) return getHelpRequests();
  const { data, error } = await supabase.from('help_requests').select('*').order('timestamp', { ascending: false });
  if (error) { console.error('Error fetching help requests:', error); return getHelpRequests(); }
  const mapped = (data || []).map(r => ({ ...r, userId: r.user_id, userName: r.user_name, userPhone: r.user_phone, handledBy: r.handled_by, handledAt: r.handled_at }));
  localStorage.setItem(KEY_HELP_REQUESTS, JSON.stringify(mapped));
  return mapped;
}

export async function requestHelp(user, payload = {}) {
  if (!isSupabaseConfigured || !supabase || !user?.id) throw new Error('Sesi atau koneksi Supabase tidak tersedia. Silakan login ulang dan coba lagi.');
  const address = String(payload.address || '').trim();
  const description = String(payload.description || '').trim();
  const area = String(payload.area || user.area || 'RW 03').trim();
  const rt = String(payload.rt || user.rt || 'RT 01').trim();
  const peopleCount = payload.peopleCount === '' || payload.peopleCount == null ? null : Number(payload.peopleCount);
  if (address.length < 5 || address.length > 250) throw new Error('Alamat harus 5–250 karakter.');
  if (description.length < 10 || description.length > 1000) throw new Error('Deskripsi harus 10–1000 karakter.');
  if (area.length > 80 || rt.length > 30) throw new Error('Wilayah atau RT melebihi batas karakter.');
  if (peopleCount !== null && (!Number.isInteger(peopleCount) || peopleCount < 1 || peopleCount > 1000)) throw new Error('Jumlah orang harus bilangan bulat 1–1000.');
  if (payload.latitude != null && (!Number.isFinite(Number(payload.latitude)) || Math.abs(Number(payload.latitude)) > 90)) throw new Error('Koordinat latitude tidak valid.');
  if (payload.longitude != null && (!Number.isFinite(Number(payload.longitude)) || Math.abs(Number(payload.longitude)) > 180)) throw new Error('Koordinat longitude tidak valid.');
  if (typeof payload === 'string') payload = { description: payload };
  let photoPaths = [];
  try {
    const files = (payload.photos || (payload.photo ? [payload.photo] : [])).filter(Boolean);
    if (files.length > 3) throw new Error('Maksimal 3 foto per permintaan.');
    for (const file of files) photoPaths.push(await uploadEvidence(file, user.id, 'help-request'));
  } catch (error) {
    console.error('Help evidence upload failed:', error);
    if (photoPaths.length) { const { deleteEvidence } = await import('../lib/incidentReports'); await deleteEvidence(photoPaths).catch(() => {}); }
    throw new Error(error?.message || 'Foto gagal diunggah. Periksa format dan ukuran foto, lalu coba lagi.');
  }
  const request = {
    user_id: user.id, user_name: user.name || 'Warga', user_phone: user.phone || '',
    area, rt, needs: user.needs || {},
    notes: description, timestamp: new Date().toISOString(), status: 'pending',
    address, latitude: payload.latitude == null ? null : Number(payload.latitude), longitude: payload.longitude == null ? null : Number(payload.longitude),
    photo_path: photoPaths[0] || null, photo_paths: photoPaths, people_count: peopleCount,
    special_needs: payload.specialNeeds || ''
  };
  const result = await supabase.from('help_requests').insert(request).select().single();
  if (result.error) { console.error('Error submitting help request:', result.error); if (photoPaths.length) { const { deleteEvidence } = await import('../lib/incidentReports'); await deleteEvidence(photoPaths).catch(() => {}); } throw new Error(result.error.message || 'Permintaan bantuan gagal disimpan. Periksa koneksi dan coba lagi.'); }
  notifyStore('help_request_created', result.data);
  return result.data;
}

export async function markUserSafe(userId) {
  if (!isSupabaseConfigured || !supabase) return false;
  const { data, error } = await supabase.rpc('mark_user_safe');
  if (error) { console.error('Error marking user safe:', error); return false; }
  notifyStore('user_marked_safe', { userId });
  return data === true;
}

export async function resolveHelpRequest(requestId, adminName = 'Pengurus RT/RW') {
  if (!isSupabaseConfigured || !supabase) return false;
  const { data, error } = await supabase.rpc('admin_resolve_help_request', {
    p_request_id: String(requestId),
    p_admin_name: adminName
  });
  if (error || data !== true) {
    console.error('Error resolving help request:', error || 'Not authorized or request not found');
    return false;
  }
  notifyStore('help_request_resolved', { requestId });
  return true;
}

// ALERTS: authoritative Supabase storage with local cache for offline/read fallback.
export function getAlerts() {
  try { return JSON.parse(localStorage.getItem(KEY_ALERTS) || '[]'); }
  catch { return []; }
}

export async function fetchAlerts() {
  if (!isSupabaseConfigured || !supabase) return getAlerts();
  const { data, error } = await supabase.from('alerts').select('*').order('timestamp', { ascending: false }).limit(50);
  if (error) { console.error('Error fetching alerts:', error); return getAlerts(); }
  const mapped = (data || []).map(a => ({ id: a.id, timestamp: a.timestamp, level: a.level, waterLevel: a.water_level, titleId: a.title_id, messageId: a.message_id, titleEn: a.title_en, messageEn: a.message_en, shelter: a.shelter, recipientsTotal: a.recipients_total, routedSpecial: a.routed_special }));
  localStorage.setItem(KEY_ALERTS, JSON.stringify(mapped));
  return mapped;
}

export async function addAlert(alertData, options = {}) {
  if (!isSupabaseConfigured || !supabase) { console.error('Supabase not configured; alert not saved.'); return null; }
  const newAlert = { id: 'alt-' + Date.now().toString(36), timestamp: new Date().toISOString(), ...alertData };
  const { data, error } = await supabase.from('alerts').insert({
    id: newAlert.id, timestamp: newAlert.timestamp, level: newAlert.level, water_level: Number(newAlert.waterLevel) || 0,
    title_id: newAlert.titleId, message_id: newAlert.messageId, title_en: newAlert.titleEn || null,
    message_en: newAlert.messageEn || null, shelter: newAlert.shelter || null,
    recipients_total: Number(newAlert.recipientsTotal) || 0, routed_special: Number(newAlert.routedSpecial) || 0
  }).select().single();
  if (error) { console.error('Error saving alert:', error); return null; }
  const mapped = { id: data.id, timestamp: data.timestamp, level: data.level, waterLevel: data.water_level, titleId: data.title_id, messageId: data.message_id, titleEn: data.title_en, messageEn: data.message_en, shelter: data.shelter, recipientsTotal: data.recipients_total, routedSpecial: data.routed_special };

  // Only an explicit Admin broadcast may trigger phone push notifications.
  // Automatic threshold logs from the simulated water sensor are intentionally log-only.
  if (options.sendPush === true) {
    try {
      const { data: pushData, error: pushError } = await supabase.functions.invoke('send-push-notification', {
        body: {
          alertId: mapped.id,
          level: mapped.level,
          title: mapped.titleId,
          body: `${mapped.messageId}${mapped.shelter ? `\nTitik evakuasi: ${mapped.shelter}` : ''}`,
          url: '/?page=alerts',
          timestamp: mapped.timestamp
        }
      });
      mapped.pushResult = pushError
        ? { status: 'failed', message: pushError.message || 'Push service unavailable' }
        : (pushData || { status: 'unknown' });
    } catch (pushError) {
      mapped.pushResult = { status: 'failed', message: pushError?.message || 'Push service unavailable' };
    }
  }

  const alerts = [mapped, ...getAlerts().filter(a => a.id !== mapped.id)].slice(0, 50);
  localStorage.setItem(KEY_ALERTS, JSON.stringify(alerts));
  notifyStore('new_alert', mapped);
  return mapped;
}

// -----------------------------------------------------------------------------
// USER PREFERENCES (Theme, Text Size, Language, Tutorial)
// -----------------------------------------------------------------------------

export function getPreferences() {
  try {
    const raw = localStorage.getItem(KEY_PREFS);
    return raw ? JSON.parse(raw) : { theme: 'system', textSize: 'normal', lang: 'id', tutorialCompleted: false };
  } catch (e) {
    return { theme: 'system', textSize: 'normal', lang: 'id', tutorialCompleted: false };
  }
}

export function updatePreferences(partial) {
  const current = getPreferences();
  const updated = { ...current, ...partial };
  // Preferensi hanya disimpan permanen bila pengguna mengizinkan (banner cookie)
  if (hasPreferencesConsent()) {
    localStorage.setItem(KEY_PREFS, JSON.stringify(updated));
  }
  notifyStore('prefs_updated', updated);
  return updated;
}

// -----------------------------------------------------------------------------
// SUCCESS INDICATOR & METRICS
// -----------------------------------------------------------------------------

/**
 * CATATAN: successPercentage adalah ESTIMASI SIMULASI (bukan pengukuran pengiriman nyata).
 * Belum ada pelacakan penerimaan pesan; angka ini hanya contoh perhitungan untuk prototipe.
 */
export function calculateMetrics(residentsSource = []) {
  // Dashboard resident metrics must use rows fetched from Supabase profiles.
  // Do not fall back to localStorage: that cache may be stale or empty.
  const users = Array.isArray(residentsSource)
    ? residentsSource.filter(user => user.role !== 'admin')
    : [];
  const helpRequests = getHelpRequests();
  const pendingHelp = helpRequests.filter(r => r.status === 'pending');

  const total = users.length;
  const vulnerableCount = users.filter(user =>
    user.needs?.elderlyOrDisabled === true || user.needs?.noSmartphone === true
  ).length;
  const digitalCount = users.filter(user => user.needs?.noSmartphone !== true).length;
  const physicalEscortCount = vulnerableCount;

  const warnedEarlyCount = Math.max(0, total - Math.min(pendingHelp.length, 1));
  const successPercentage = total > 0 ? Math.round((warnedEarlyCount / total) * 100) : 100;

  return {
    totalResidents: total,
    vulnerableCount,
    digitalCount,
    physicalEscortCount,
    pendingHelpCount: pendingHelp.length,
    successPercentage,
    targetPercentage: 90,
    isTargetMet: successPercentage >= 90
  };
}

// -----------------------------------------------------------------------------
// HAK SUBJEK DATA: AKSES / UNDUH & HAPUS
// -----------------------------------------------------------------------------

export function exportUserData(userId) {
  const user = getUsers().find(u => u.id === userId);
  if (!user) return null;
  const { passwordHash, ...profile } = user; // hash sandi tidak diekspor
  return {
    exportedAt: new Date().toISOString(),
    profile,
    helpRequests: getHelpRequests().filter(r => r.userId === userId)
  };
}

/**
 * Hapus akun dan seluruh data pribadi terkait (profil, tiket bantuan, sesi).
 * Akun pengurus (admin) tidak dapat dihapus dari sini.
 */
export function deleteAccount(userId) {
  const users = getUsers();
  const target = users.find(u => u.id === userId);
  if (!target) return { success: false, error: 'Akun tidak ditemukan.' };
  if (target.role === 'admin') {
    return { success: false, error: 'Akun pengurus tidak dapat dihapus dari aplikasi. Hubungi penyelenggara.' };
  }

  localStorage.setItem(KEY_USERS, JSON.stringify(users.filter(u => u.id !== userId)));
  localStorage.setItem(KEY_HELP_REQUESTS, JSON.stringify(getHelpRequests().filter(r => r.userId !== userId)));
  localStorage.removeItem(KEY_SESSION);
  notifyStore('account_deleted', { userId });
  return { success: true };
}


export async function createCommunityFloodReport(user, payload) {
  try {
    const { submitFloodReport } = await import('../lib/incidentReports');
    const result = await submitFloodReport(user, payload);
    notifyStore('incident_report_created', result);
    return result;
  } catch (error) {
    console.error('Community flood report failed:', error);
    throw error;
  }
}
