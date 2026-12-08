import { useEffect, useState } from 'react';
import { CloudRain, Cloud, Sun, RefreshCw, MapPin, Droplets, Thermometer, Waves } from 'lucide-react';

const BMKG_URL = 'https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=32.16.09.2010';

export default function BMKGWeatherCard({ lang = 'id', audience = 'user' }) {
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastChecked, setLastChecked] = useState(null);

  useEffect(() => {
    let active = true;

    const loadForecast = async () => {
      try {
        const response = await fetch(BMKG_URL);
        if (!response.ok) throw new Error(`BMKG (${response.status})`);
        const result = await response.json();
        const entries = (result.data || [])
          .flatMap((day) => day.cuaca || [])
          .flat()
          .filter(Boolean)
          .sort((a, b) => new Date(a.local_datetime) - new Date(b.local_datetime));

        const now = Date.now();
        const next = entries.find((item) => new Date(item.local_datetime).getTime() >= now) || entries[0];
        if (!next) throw new Error('Prakiraan belum tersedia');

        if (active) {
          setForecast({
            location: result.lokasi?.desa || 'Mekarmukti',
            temperature: next.t,
            condition: next.weather_desc || next.weather_desc_en || 'Tidak diketahui',
            rainfall: next.tp,
            humidity: next.hu,
            time: next.local_datetime,
          });
          setError('');
          setLastChecked(new Date());
        }
      } catch (err) {
        if (active) setError(err.message || 'Gagal mengambil prakiraan BMKG.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadForecast();
    const timer = setInterval(loadForecast, 30 * 60 * 1000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const title = lang === 'id' ? 'Prakiraan Cuaca BMKG' : 'BMKG Weather Forecast';
  const subtitle = audience === 'sar'
    ? (lang === 'id' ? 'Informasi cuaca pendukung koordinasi respons' : 'Weather information supporting response coordination')
    : (lang === 'id' ? 'Informasi cuaca untuk kesiapsiagaan wilayah' : 'Weather information for community preparedness');

  return (
    <section className="p-5 sm:p-6 rounded-3xl border border-sky-200/70 dark:border-sky-900 bg-sky-50/80 dark:bg-sky-950/30 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-100 dark:bg-sky-900/60 flex items-center justify-center">
            <CloudRain className="w-6 h-6 text-sky-700 dark:text-sky-300" />
          </div>
          <div>
            <h3 className="font-bold text-base text-forest-950 dark:text-ivory-50">{title}</h3>
            <p className="text-xs text-forest-700 dark:text-ivory-300">{subtitle}</p>
          </div>
        </div>
        <span className="text-[10px] font-bold rounded-full px-2.5 py-1 bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200">BMKG</span>
      </div>

      {loading ? (
        <p className="text-sm text-forest-700 dark:text-ivory-300">Memuat prakiraan cuaca...</p>
      ) : error && !forecast ? (
        <div className="rounded-xl bg-white/70 dark:bg-black/20 p-3 text-sm text-amber-800 dark:text-amber-200">
          Prakiraan BMKG belum dapat dimuat. Periksa koneksi lalu coba lagi dengan memuat ulang halaman.
          <p className="text-xs mt-1 opacity-80">{error}</p>
        </div>
      ) : forecast ? (
        <>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-forest-600 dark:text-ivory-300 flex items-center gap-1"><MapPin className="w-3 h-3" /> {forecast.location}, Cikarang Utara</p>
              <p className="text-lg font-extrabold text-forest-950 dark:text-ivory-50 mt-1">{forecast.condition}</p>
              <p className="text-xs text-forest-600 dark:text-ivory-300">{lang === 'id' ? 'Waktu prakiraan' : 'Forecast time'}: {new Date(forecast.time).toLocaleString(lang === 'id' ? 'id-ID' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' })}</p>
            </div>
            <div className="text-right">
              <Cloud className="w-8 h-8 ml-auto text-sky-600 dark:text-sky-300" />
              <p className="text-3xl font-black text-forest-950 dark:text-ivory-50">{forecast.temperature ?? '-'}°C</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <WeatherMetric icon={Droplets} label={lang === 'id' ? 'Curah hujan' : 'Rainfall'} value={`${forecast.rainfall ?? '-'} mm`} />
            <WeatherMetric icon={Thermometer} label={lang === 'id' ? 'Kelembapan' : 'Humidity'} value={`${forecast.humidity ?? '-'}%`} />
            <WeatherMetric icon={Waves} label={lang === 'id' ? 'Sumber data' : 'Data source'} value="BMKG" />
          </div>
          <div className="flex items-center justify-between gap-2 text-[10px] text-forest-600 dark:text-ivory-400">
            <span>{lang === 'id' ? 'Prakiraan diperbarui otomatis tiap 30 menit saat halaman aktif.' : 'Forecast refreshes every 30 minutes while this page is active.'}</span>
            {lastChecked && <span className="flex items-center gap-1 shrink-0"><RefreshCw className="w-3 h-3" /> {lastChecked.toLocaleTimeString(lang === 'id' ? 'id-ID' : 'en-US', { hour: '2-digit', minute: '2-digit' })}</span>}
          </div>
          <p className="text-[10px] text-forest-500 dark:text-ivory-400">{lang === 'id' ? 'Informasi prakiraan cuaca merupakan pendukung kesiapsiagaan, bukan pengukuran ketinggian air atau penentu status banjir.' : 'Weather forecasts support preparedness; they do not measure river levels or determine flood status.'}</p>
        </>
      ) : null}
    </section>
  );
}

function WeatherMetric({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl bg-white/75 dark:bg-black/20 p-3">
      <p className="text-[11px] text-forest-600 dark:text-ivory-400 flex items-center gap-1"><Icon className="w-3 h-3" /> {label}</p>
      <p className="font-bold text-sm text-forest-950 dark:text-ivory-50 mt-1">{value}</p>
    </div>
  );
}
