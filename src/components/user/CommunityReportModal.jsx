import React, { useState } from 'react';
import { Camera, MapPin, Send, X, Loader2, AlertTriangle } from 'lucide-react';

export default function CommunityReportModal({ mode = 'flood', user, onSubmit, onClose, lang = 'id' }) {
  const isHelp = mode === 'help';
  const [photos, setPhotos] = useState([]);
  const [photoInputKey, setPhotoInputKey] = useState(0);
  const [address, setAddress] = useState('');
  const [area, setArea] = useState(user?.area || 'RW 03');
  const [rt, setRt] = useState(user?.rt || 'RT 01');
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [waterLevel, setWaterLevel] = useState('');
  const [description, setDescription] = useState('');
  const [peopleCount, setPeopleCount] = useState('');
  const [specialNeeds, setSpecialNeeds] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const id = lang === 'id';

  const locate = () => {
    setError('');
    if (!navigator.geolocation) { setError('Browser tidak mendukung GPS. Isi alamat secara manual.'); return; }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setLatitude(coords.latitude); setLongitude(coords.longitude); },
      (err) => setError(err.code === 1 ? 'Izin lokasi ditolak. Silakan isi alamat secara manual.' : 'Lokasi tidak berhasil didapat. Isi alamat secara manual.'),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  };

  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (loading) return;
    if (address.trim().length < 5 || address.trim().length > 250) { setError('Alamat/lokasi harus 5–250 karakter.'); return; }
    if (!description.trim() || description.trim().length < 10 || description.trim().length > 1000) { setError('Deskripsi harus 10–1000 karakter.'); return; }
    if (area.trim().length > 80 || rt.trim().length > 30) { setError('Wilayah maksimal 80 karakter dan RT maksimal 30 karakter.'); return; }
    if (waterLevel !== '' && (!Number.isFinite(Number(waterLevel)) || Number(waterLevel) < 0 || Number(waterLevel) > 1000)) { setError('Ketinggian air harus 0–1000 cm.'); return; }
    if (isHelp && peopleCount !== '' && (!Number.isInteger(Number(peopleCount)) || Number(peopleCount) < 1 || Number(peopleCount) > 1000)) { setError('Jumlah orang harus bilangan bulat 1–1000.'); return; }
    if (specialNeeds.trim().length > 300) { setError('Kebutuhan khusus maksimal 300 karakter.'); return; }
    if (photos.length > 3) { setError('Maksimal 3 foto per laporan.'); return; }
    if (isHelp && photos.length === 0) { setError('Mohon lampirkan minimal satu foto kondisi untuk membantu Tim SAR.'); return; }
    setLoading(true);
    try {
      const result = await onSubmit({ photos, photo: photos[0] || null, address: address.trim(), area: area.trim(), rt: rt.trim(), latitude, longitude, waterLevel: waterLevel === '' ? '' : Number(waterLevel), description: description.trim(), peopleCount: peopleCount === '' ? '' : Number(peopleCount), specialNeeds: specialNeeds.trim() });
      if (result === false || result == null) throw new Error('Data belum berhasil disimpan. Periksa koneksi internet dan coba lagi.');
      onClose();
    } catch (err) { setError(err.message || 'Laporan gagal dikirim. Coba lagi.'); }
    finally { setLoading(false); }
  };

  return <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true">
    <div className="w-full max-w-lg max-h-[94vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-forest-950 p-5 sm:p-6 shadow-2xl space-y-4">
      <div className="flex items-start justify-between gap-3"><div><div className="text-xs font-bold uppercase tracking-wide text-coral-700">{isHelp ? 'Emergency Help Request' : 'Community Flood Report'}</div><h2 className="text-xl font-extrabold text-forest-950 dark:text-ivory-50">{isHelp ? 'Permintaan Bantuan Darurat' : 'Laporkan Kondisi Banjir'}</h2><p className="text-xs mt-1 text-forest-600 dark:text-ivory-300">{isHelp ? 'Informasi ini akan diteruskan kepada Admin dan Tim SAR.' : 'Laporan akan diperiksa Admin. Jika terverifikasi, informasinya dapat dibagikan ke SAR untuk kesiapsiagaan, bukan sebagai permintaan evakuasi.'}</p></div><button type="button" onClick={onClose} className="p-2 rounded-xl hover:bg-black/5" aria-label="Tutup"><X className="w-5 h-5"/></button></div>
      <form onSubmit={submit} className="space-y-3">
        <div className="block text-xs font-bold text-forest-800 dark:text-ivory-100">Foto kondisi {isHelp ? '(wajib)' : '(opsional)'}
          <label className={`mt-1.5 flex items-center gap-3 rounded-2xl border-2 border-dashed border-forest-200 dark:border-forest-700 p-4 ${photos.length >= 3 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}><Camera className="w-6 h-6 text-coral-600"/><span className="text-xs text-forest-700 dark:text-ivory-200">{photos.length >= 3 ? 'Maksimal 3 foto sudah dipilih' : 'Ambil foto dengan kamera HP atau pilih beberapa foto dari galeri'}<span className="block text-[10px] opacity-70">Maksimal 3 foto · JPG/PNG/WEBP · 8 MB per foto</span></span><input key={photoInputKey} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" multiple disabled={photos.length >= 3} onChange={e=>{ const picked=Array.from(e.target.files || []); const remaining=3-photos.length; const valid=picked.slice(0,remaining); const allowedTypes=['image/jpeg','image/png','image/webp']; const invalid=picked.find(f=>!allowedTypes.includes(f.type) || f.size<=0 || f.size>8*1024*1024); if(invalid){setError(!allowedTypes.includes(invalid.type)?'Format foto harus JPG, PNG, atau WEBP.':'Ukuran setiap foto harus lebih dari 0 dan maksimal 8 MB.');} else if(picked.length>remaining){setError('Maksimal 3 foto. Hanya foto yang masih tersedia yang ditambahkan.');} else {setError('');} if(valid.length) setPhotos(prev=>[...prev,...valid.filter(f=>allowedTypes.includes(f.type) && f.size>0 && f.size<=8*1024*1024)]); setPhotoInputKey(k=>k+1); }}/></label>
        </div>
        {photos.length > 0 && <div className="grid grid-cols-3 gap-2">{photos.map((photo,index)=><div key={`${photo.name}-${photo.lastModified}-${index}`} className="relative min-w-0"><img src={URL.createObjectURL(photo)} alt={`Pratinjau foto ${index+1}`} className="w-full h-24 sm:h-28 object-cover rounded-xl"/><button type="button" onClick={()=>setPhotos(prev=>prev.filter((_,i)=>i!==index))} disabled={loading} aria-label={`Hapus foto ${index+1}`} title="Hapus foto sebelum dikirim" className="absolute top-1.5 right-1.5 rounded-full bg-red-600 text-white p-1.5 shadow disabled:opacity-50"><X className="w-3.5 h-3.5"/></button><span className="block mt-1 truncate text-[10px] text-forest-600 dark:text-ivory-300">Foto {index+1}</span></div>)}</div>}
        <p className="text-[10px] text-forest-500 dark:text-ivory-400">Foto hanya bisa dihapus sebelum laporan dikirim. Setelah terkirim, bukti foto menjadi bagian dari laporan.</p>
        <div className="grid grid-cols-2 gap-2"><label className="text-xs font-bold">Wilayah<input value={area} maxLength={80} onChange={e=>setArea(e.target.value)} className="mt-1 w-full rounded-xl border border-forest-200 dark:border-forest-700 bg-transparent p-3 text-sm"/></label><label className="text-xs font-bold">RT<input value={rt} maxLength={30} onChange={e=>setRt(e.target.value)} className="mt-1 w-full rounded-xl border border-forest-200 dark:border-forest-700 bg-transparent p-3 text-sm"/></label></div>
        <label className="block text-xs font-bold">Alamat lengkap / patokan lokasi *<textarea required rows="2" value={address} maxLength={250} onChange={e=>setAddress(e.target.value)} placeholder="Nama jalan, nomor rumah, patokan, kelurahan..." className="mt-1 w-full rounded-xl border border-forest-200 dark:border-forest-700 bg-transparent p-3 text-sm"/></label>
        <div className="flex flex-wrap items-center gap-2"><button type="button" onClick={locate} className="inline-flex items-center gap-2 rounded-xl bg-forest-100 dark:bg-forest-800 px-3 py-2 text-xs font-bold text-forest-800 dark:text-ivory-100"><MapPin className="w-4 h-4"/> Ambil titik GPS</button><span className="text-[10px] text-forest-600 dark:text-ivory-300">{latitude != null ? `GPS: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}` : 'GPS opsional; alamat tetap wajib'}</span></div>
        {!isHelp && <label className="block text-xs font-bold">Perkiraan ketinggian air (cm)<input type="number" min="0" max="1000" value={waterLevel} step="1" onChange={e=>setWaterLevel(e.target.value)} placeholder="Contoh: 100" className="mt-1 w-full rounded-xl border border-forest-200 dark:border-forest-700 bg-transparent p-3 text-sm"/></label>}
        {isHelp && <div className="grid grid-cols-2 gap-2"><label className="text-xs font-bold">Jumlah orang<input type="number" min="1" value={peopleCount} max="1000" step="1" onChange={e=>setPeopleCount(e.target.value)} placeholder="Contoh: 4" className="mt-1 w-full rounded-xl border border-forest-200 dark:border-forest-700 bg-transparent p-3 text-sm"/></label><label className="text-xs font-bold">Kebutuhan khusus<input value={specialNeeds} maxLength={300} onChange={e=>setSpecialNeeds(e.target.value)} placeholder="Lansia, bayi, dll." className="mt-1 w-full rounded-xl border border-forest-200 dark:border-forest-700 bg-transparent p-3 text-sm"/></label></div>}
        <label className="block text-xs font-bold">{isHelp ? 'Kondisi dan bantuan yang dibutuhkan *' : 'Kondisi banjir sebenarnya *'}<textarea required rows="3" value={description} onChange={e=>setDescription(e.target.value)} placeholder={isHelp ? 'Contoh: Air sudah setinggi dada, 4 orang terjebak di lantai 2...' : 'Contoh: Air di jalan utama sudah 100 cm, padahal status aplikasi masih WASPADA...'} className="mt-1 w-full rounded-xl border border-forest-200 dark:border-forest-700 bg-transparent p-3 text-sm"/></label>
        {error && <div role="alert" className="rounded-xl bg-red-50 text-red-700 p-3 text-xs">{error}</div>}
        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 p-3 text-[10px] text-amber-900 dark:text-amber-200 flex gap-2"><AlertTriangle className="w-4 h-4 shrink-0"/> {isHelp ? 'Jika dalam bahaya langsung, jangan menunggu aplikasi. Hubungi layanan darurat setempat juga.' : 'Laporan akan menunggu verifikasi Admin. Jika valid, laporan dapat dibagikan ke SAR sebagai informasi kesiapsiagaan, bukan tugas penyelamatan otomatis.'}</div>
        <button disabled={loading} className="w-full min-h-12 rounded-xl bg-coral-700 hover:bg-coral-800 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60">{loading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Send className="w-4 h-4"/>}{isHelp ? 'Kirim Permintaan ke Tim SAR' : 'Kirim Laporan Banjir'}</button>
      </form>
    </div>
  </div>;
}
