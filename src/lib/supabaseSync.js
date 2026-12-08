import { supabase, isSupabaseConfigured } from './supabase';

// Storage keys matching store.js
export const KEY_USERS = 'arus_users_v3';
export const KEY_SESSION = 'arus_session_v3';
export const KEY_SENSOR = 'arus_sensor_v3';
export const KEY_THRESHOLDS = 'arus_thresholds_v3';
export const KEY_SHELTERS = 'arus_shelters_v3';
export const KEY_ALERTS = 'arus_alerts_v3';
export const KEY_HELP_REQUESTS = 'arus_help_requests_v3';

// -----------------------------------------------------------------------------
// ROW MAPPERS (PostgreSQL snake_case <-> App camelCase)
// -----------------------------------------------------------------------------

export function mapProfileFromDb(row) {
  return {
    id: row.id,
    name: row.name,
    titleRole: row.title_role || (row.role === 'admin' ? 'Ketua RW 03' : 'Warga'),
    phone: row.phone,
    email: row.email || undefined,
    passwordHash: row.password_hash,
    role: row.role,
    area: row.area,
    rt: row.rt || 'RT 01',
    needs: row.needs || { elderlyOrDisabled: false, noSmartphone: false },
    safetyStatus: row.safety_status || 'safe',
    consent: row.consent || null,
    registeredAt: row.registered_at
  };
}

export function mapProfileToDb(user) {
  return {
    id: user.id,
    name: user.name,
    title_role: user.titleRole || (user.role === 'admin' ? 'Ketua RW 03' : 'Warga'),
    phone: user.phone,
    email: user.email || null,
    password_hash: user.passwordHash,
    role: user.role || 'user',
    area: user.area || 'RW 03',
    rt: user.rt || 'RT 01',
    needs: user.needs || { elderlyOrDisabled: false, noSmartphone: false },
    safety_status: user.safetyStatus || 'safe',
    consent: user.consent || null,
    registered_at: user.registeredAt || new Date().toISOString()
  };
}

export function mapSensorFromDb(row) {
  return {
    waterLevel: row.water_level,
    isRaining: row.is_raining,
    lastUpdated: row.last_updated
  };
}

export function mapThresholdsFromDb(row) {
  return {
    waspada: row.waspada,
    siaga: row.siaga,
    bahaya: row.bahaya
  };
}

export function mapShelterFromDb(row) {
  return {
    id: row.id,
    name: row.name,
    area: row.area,
    address: row.address,
    capacity: row.capacity,
    elevation: row.elevation || '',
    contact: row.contact || '',
    notes: row.notes || ''
  };
}

export function mapShelterToDb(shelter) {
  return {
    id: shelter.id,
    name: shelter.name,
    area: shelter.area || 'RW 03',
    address: shelter.address,
    capacity: Number(shelter.capacity) || 100,
    elevation: shelter.elevation || null,
    contact: shelter.contact || null,
    notes: shelter.notes || null
  };
}

export function mapAlertFromDb(row) {
  return {
    id: row.id,
    timestamp: row.timestamp,
    level: row.level,
    waterLevel: row.water_level,
    titleId: row.title_id,
    messageId: row.message_id,
    titleEn: row.title_en,
    messageEn: row.message_en,
    shelter: row.shelter,
    recipientsTotal: row.recipients_total,
    routedSpecial: row.routed_special
  };
}

export function mapAlertToDb(alert) {
  return {
    id: alert.id,
    timestamp: alert.timestamp,
    level: alert.level,
    water_level: Number(alert.waterLevel) || 0,
    title_id: alert.titleId,
    message_id: alert.messageId,
    title_en: alert.titleEn || null,
    message_en: alert.messageEn || null,
    shelter: alert.shelter || null,
    recipients_total: Number(alert.recipientsTotal) || 0,
    routed_special: Number(alert.routedSpecial) || 0
  };
}

export function mapHelpFromDb(row) {
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.user_name,
    userPhone: row.user_phone,
    area: row.area,
    rt: row.rt || 'RT 01',
    needs: row.needs || {},
    notes: row.notes,
    timestamp: row.timestamp,
    status: row.status,
    handledBy: row.handled_by || undefined,
    handledAt: row.handled_at || undefined,
    note: row.note || undefined
  };
}

export function mapHelpToDb(req) {
  return {
    id: req.id,
    user_id: req.userId,
    user_name: req.userName,
    user_phone: req.userPhone,
    area: req.area,
    rt: req.rt || 'RT 01',
    needs: req.needs || {},
    notes: req.notes || null,
    timestamp: req.timestamp,
    status: req.status || 'pending',
    handled_by: req.handledBy || null,
    handled_at: req.handledAt || null,
    note: req.note || null
  };
}

// -----------------------------------------------------------------------------
// INITIAL HYDRATION & REFRESH HELPERS
// -----------------------------------------------------------------------------

export async function fetchAllFromSupabase() {
  if (!isSupabaseConfigured || !supabase) return null;

  try {
    const [
      profilesRes,
      sensorRes,
      thresholdsRes,
      sheltersRes,
      alertsRes,
      helpRes
    ] = await Promise.all([
      supabase.from('profiles').select('*').order('registered_at', { ascending: true }),
      supabase.from('sensor_state').select('*').eq('id', 1).maybeSingle(),
      supabase.from('thresholds').select('*').eq('id', 1).maybeSingle(),
      supabase.from('shelters').select('*').order('created_at', { ascending: true }),
      supabase.from('alerts').select('*').order('timestamp', { ascending: false }).limit(50),
      supabase.from('help_requests').select('*').order('timestamp', { ascending: false })
    ]);

    return {
      users: profilesRes.data ? profilesRes.data.map(mapProfileFromDb) : null,
      sensor: sensorRes.data ? mapSensorFromDb(sensorRes.data) : null,
      thresholds: thresholdsRes.data ? mapThresholdsFromDb(thresholdsRes.data) : null,
      shelters: sheltersRes.data ? sheltersRes.data.map(mapShelterFromDb) : null,
      alerts: alertsRes.data ? alertsRes.data.map(mapAlertFromDb) : null,
      helpRequests: helpRes.data ? helpRes.data.map(mapHelpFromDb) : null
    };
  } catch (err) {
    console.warn('[ARUS Supabase] Failed initial fetch, using local cache:', err);
    return null;
  }
}

export async function refreshTableFromSupabase(tableName) {
  if (!isSupabaseConfigured || !supabase) return null;

  try {
    switch (tableName) {
      case 'profiles': {
        const { data } = await supabase.from('profiles').select('*').order('registered_at', { ascending: true });
        if (data) {
          const mapped = data.map(mapProfileFromDb);
          localStorage.setItem(KEY_USERS, JSON.stringify(mapped));
          return mapped;
        }
        break;
      }
      case 'sensor_state': {
        const { data } = await supabase.from('sensor_state').select('*').eq('id', 1).maybeSingle();
        if (data) {
          const mapped = mapSensorFromDb(data);
          localStorage.setItem(KEY_SENSOR, JSON.stringify(mapped));
          return mapped;
        }
        break;
      }
      case 'thresholds': {
        const { data } = await supabase.from('thresholds').select('*').eq('id', 1).maybeSingle();
        if (data) {
          const mapped = mapThresholdsFromDb(data);
          localStorage.setItem(KEY_THRESHOLDS, JSON.stringify(mapped));
          return mapped;
        }
        break;
      }
      case 'shelters': {
        const { data } = await supabase.from('shelters').select('*').order('created_at', { ascending: true });
        if (data) {
          const mapped = data.map(mapShelterFromDb);
          localStorage.setItem(KEY_SHELTERS, JSON.stringify(mapped));
          return mapped;
        }
        break;
      }
      case 'alerts': {
        const { data } = await supabase.from('alerts').select('*').order('timestamp', { ascending: false }).limit(50);
        if (data) {
          const mapped = data.map(mapAlertFromDb);
          localStorage.setItem(KEY_ALERTS, JSON.stringify(mapped));
          return mapped;
        }
        break;
      }
      case 'help_requests': {
        const { data } = await supabase.from('help_requests').select('*').order('timestamp', { ascending: false });
        if (data) {
          const mapped = data.map(mapHelpFromDb);
          localStorage.setItem(KEY_HELP_REQUESTS, JSON.stringify(mapped));
          return mapped;
        }
        break;
      }
      default:
        break;
    }
  } catch (err) {
    console.warn(`[ARUS Supabase] Failed to refresh table ${tableName}:`, err);
  }
  return null;
}

let realtimeChannel = null;

export function startRealtimeSync(onTableChange) {
  if (!isSupabaseConfigured || !supabase || realtimeChannel) return;

  const tables = ['profiles', 'sensor_state', 'thresholds', 'shelters', 'alerts', 'help_requests'];
  const channel = supabase.channel('arus-realtime');

  tables.forEach((table) => {
    channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table },
      async () => {
        await refreshTableFromSupabase(table);
        if (onTableChange) onTableChange(table);
      }
    );
  });

  realtimeChannel = channel.subscribe();
}

export function runSupabaseWrite(label, promise) {
  if (!isSupabaseConfigured || !supabase) return;
  Promise.resolve(promise)
    .then((res) => {
      if (res?.error) {
        console.warn(`[ARUS Supabase] ${label} error:`, res.error.message);
      }
    })
    .catch((err) => {
      console.warn(`[ARUS Supabase] ${label} failed:`, err);
    });
}
