import { supabase } from './supabase';

const BUCKET = 'arus-evidence';

export async function uploadEvidence(file, userId, prefix = 'evidence') {
  if (!supabase || !file || !userId) throw new Error('File, akun, atau koneksi Supabase tidak tersedia.');
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) throw new Error('Format foto harus JPG, PNG, atau WEBP.');
  if (!Number.isFinite(file.size) || file.size <= 0 || file.size > 8 * 1024 * 1024) throw new Error('Ukuran foto harus lebih dari 0 dan maksimal 8 MB.');
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const path = `${userId}/${prefix}-${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  return path;
}

export async function deleteEvidence(paths = []) {
  const cleanPaths = paths.filter(Boolean);
  if (!supabase || cleanPaths.length === 0) return;
  const { error } = await supabase.storage.from(BUCKET).remove(cleanPaths);
  if (error) throw error;
}

export async function getEvidenceUrl(path) {
  if (!supabase || !path) return null;
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 60 * 20);
  if (error) return null;
  return data.signedUrl;
}

export async function submitFloodReport(user, payload) {
  if (!supabase || !user?.id) throw new Error('Sesi pengguna atau koneksi Supabase tidak tersedia. Silakan login ulang dan coba lagi.');
  const address = String(payload?.address || '').trim();
  const description = String(payload?.description || '').trim();
  const area = String(payload?.area || user.area || 'RW 03').trim();
  const rt = String(payload?.rt || user.rt || 'RT 01').trim();
  const waterLevel = payload?.waterLevel === '' || payload?.waterLevel == null ? null : Number(payload.waterLevel);
  if (address.length < 5 || address.length > 250) throw new Error('Alamat harus 5–250 karakter.');
  if (description.length < 10 || description.length > 1000) throw new Error('Deskripsi harus 10–1000 karakter.');
  if (area.length > 80 || rt.length > 30) throw new Error('Wilayah atau RT melebihi batas karakter.');
  if (waterLevel !== null && (!Number.isFinite(waterLevel) || waterLevel < 0 || waterLevel > 1000)) throw new Error('Ketinggian air harus 0–1000 cm.');
  if (payload.latitude != null && (!Number.isFinite(Number(payload.latitude)) || Math.abs(Number(payload.latitude)) > 90)) throw new Error('Koordinat latitude tidak valid.');
  if (payload.longitude != null && (!Number.isFinite(Number(payload.longitude)) || Math.abs(Number(payload.longitude)) > 180)) throw new Error('Koordinat longitude tidak valid.');
  const files = (payload.photos || (payload.photo ? [payload.photo] : [])).filter(Boolean);
  if (files.length > 3) throw new Error('Maksimal 3 foto per laporan.');
  const uploadedPaths = [];
  try {
    for (const file of files) uploadedPaths.push(await uploadEvidence(file, user.id, 'flood-report'));
    const { data, error } = await supabase.from('incident_reports').insert({
      reporter_id: user.id,
      reporter_name: user.name || 'Warga',
      reporter_phone: user.phone || '',
      area,
      rt,
      address,
      latitude: payload.latitude,
      longitude: payload.longitude,
      water_level_cm: waterLevel,
      description,
      photo_path: uploadedPaths[0] || null,
      photo_paths: uploadedPaths,
      status: 'pending',
      sent_to_sar: false,
      is_emergency: Boolean(payload.isEmergency),
      created_at: new Date().toISOString()
    }).select().single();
    if (error) throw error;
    return data;
  } catch (error) {
    if (uploadedPaths.length) await deleteEvidence(uploadedPaths).catch(cleanupError => console.error('Evidence cleanup failed:', cleanupError));
    if (error?.message) throw error;
    throw new Error('Laporan gagal disimpan. Periksa koneksi internet atau izin akun, lalu coba lagi.');
  }
}

export async function updateIncidentReport(reportId, updates) {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  const { data, error } = await supabase.from('incident_reports').update(updates).eq('id', reportId).select().single();
  if (error) throw error;
  return data;
}
