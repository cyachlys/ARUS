import React, { useEffect, useMemo, useState } from 'react';
import {
  Cloud, CloudRain, Sun, Droplets, Thermometer, Wind,
  MapPin, RefreshCw, Clock, Compass, AlertCircle
} from 'lucide-react';

/**
 * Curated Indonesian provinces & cities/regencies with real BMKG adm4 codes.
 * Clicking a province on the SVG map or choosing from the selector loads
 * the corresponding BMKG public forecast.
 */
export const INDONESIA_PROVINCES = [
  {
    id: 'aceh',
    name: 'Aceh',
    island: 'Sumatra',
    pin: [76, 62],
    path: 'M52,44 L86,38 L108,66 L82,88 L56,66 Z',
    cities: [
      { name: 'Kota Banda Aceh (Baiturrahman)', adm4: '11.71.01.2001' },
      { name: 'Kab. Aceh Besar (Kota Jantho)', adm4: '11.06.10.2001' },
    ],
  },
  {
    id: 'sumut',
    name: 'Sumatera Utara',
    island: 'Sumatra',
    pin: [112, 102],
    path: 'M82,88 L108,66 L138,100 L122,134 L94,116 Z',
    cities: [
      { name: 'Kota Medan (Medan Kota)', adm4: '12.71.01.1001' },
      { name: 'Kab. Deli Serdang (Lubuk Pakam)', adm4: '12.07.28.1001' },
    ],
  },
  {
    id: 'sumbar',
    name: 'Sumatera Barat',
    island: 'Sumatra',
    pin: [130, 156],
    path: 'M106,126 L136,136 L146,174 L120,178 L104,152 Z',
    cities: [
      { name: 'Kota Padang (Padang Selatan)', adm4: '13.71.01.1001' },
      { name: 'Kota Bukittinggi (Guguk Panjang)', adm4: '13.75.01.1001' },
    ],
  },
  {
    id: 'riau',
    name: 'Riau & Kep. Riau',
    island: 'Sumatra',
    pin: [162, 134],
    path: 'M138,100 L176,112 L182,150 L146,158 L136,136 Z',
    cities: [
      { name: 'Kota Pekanbaru (Sukajadi)', adm4: '14.71.01.1001' },
      { name: 'Kota Batam (Belakang Padang)', adm4: '21.71.01.1001' },
    ],
  },
  {
    id: 'sumsel',
    name: 'Sumatera Selatan & Jambi',
    island: 'Sumatra',
    pin: [188, 198],
    path: 'M146,174 L188,162 L218,198 L194,226 L158,208 Z',
    cities: [
      { name: 'Kota Palembang (Ilir Barat II)', adm4: '16.71.01.1001' },
      { name: 'Kota Jambi (Telanaipura)', adm4: '15.71.01.1001' },
    ],
  },
  {
    id: 'lampung',
    name: 'Lampung & Bengkulu',
    island: 'Sumatra',
    pin: [204, 246],
    path: 'M158,208 L194,226 L224,254 L202,272 L172,248 Z',
    cities: [
      { name: 'Kota Bandar Lampung (Telukbetung Selatan)', adm4: '18.71.01.1001' },
      { name: 'Kota Bengkulu (Selebar)', adm4: '17.71.01.1001' },
    ],
  },
  {
    id: 'jakarta',
    name: 'DKI Jakarta & Banten',
    island: 'Jawa',
    pin: [248, 286],
    path: 'M226,278 L260,276 L266,298 L228,302 Z',
    cities: [
      { name: 'Jakarta Pusat (Gambir)', adm4: '31.71.01.1001' },
      { name: 'Jakarta Selatan (Kebayoran Baru)', adm4: '31.74.07.1001' },
      { name: 'Kota Tangerang (Tangerang)', adm4: '36.71.01.1001' },
    ],
  },
  {
    id: 'jabar',
    name: 'Jawa Barat',
    island: 'Jawa',
    pin: [286, 296],
    path: 'M260,276 L310,282 L314,310 L266,304 Z',
    cities: [
      { name: 'Kab. Bekasi (Mekarmukti, Cikarang Utara)', adm4: '32.16.09.2010' },
      { name: 'Kota Bandung (Sukasari)', adm4: '32.73.01.1001' },
      { name: 'Kota Bogor (Bogor Selatan)', adm4: '32.71.01.1001' },
    ],
  },
  {
    id: 'jateng',
    name: 'Jawa Tengah & DIY',
    island: 'Jawa',
    pin: [338, 304],
    path: 'M310,282 L366,288 L368,318 L314,312 Z',
    cities: [
      { name: 'Kota Semarang (Semarang Tengah)', adm4: '33.74.01.1001' },
      { name: 'Kota Yogyakarta (Tegalrejo)', adm4: '34.71.01.1001' },
      { name: 'Kota Surakarta (Laweyan)', adm4: '33.72.01.1001' },
    ],
  },
  {
    id: 'jatim',
    name: 'Jawa Timur',
    island: 'Jawa',
    pin: [396, 310],
    path: 'M366,288 L434,296 L432,324 L368,318 Z',
    cities: [
      { name: 'Kota Surabaya (Karang Pilang)', adm4: '35.78.01.1001' },
      { name: 'Kota Malang (Blimbing)', adm4: '35.73.01.1001' },
    ],
  },
  {
    id: 'bali_nt',
    name: 'Bali & Nusa Tenggara',
    island: 'Bali & NT',
    pin: [506, 324],
    path: 'M442,308 L474,312 L472,328 L440,324 Z M482,312 L534,316 L532,334 L480,328 Z M544,316 L618,320 L612,344 L542,336 Z',
    cities: [
      { name: 'Kota Denpasar (Denpasar Selatan)', adm4: '51.71.01.1001' },
      { name: 'Kota Mataram (Ampenan)', adm4: '52.71.01.1001' },
      { name: 'Kota Kupang (Alak)', adm4: '53.71.01.1001' },
    ],
  },
  {
    id: 'kalbar',
    name: 'Kalimantan Barat',
    island: 'Kalimantan',
    pin: [324, 152],
    path: 'M292,126 L354,116 L362,178 L308,188 L286,158 Z',
    cities: [
      { name: 'Kota Pontianak (Pontianak Selatan)', adm4: '61.71.01.1001' },
      { name: 'Kota Singkawang (Singkawang Tengah)', adm4: '61.72.01.1001' },
    ],
  },
  {
    id: 'kalteng_sel',
    name: 'Kalimantan Tengah & Selatan',
    island: 'Kalimantan',
    pin: [392, 186],
    path: 'M362,150 L416,154 L424,218 L368,214 L358,182 Z',
    cities: [
      { name: 'Kota Banjarmasin (Banjarmasin Selatan)', adm4: '63.71.01.1001' },
      { name: 'Kota Palangka Raya (Pahandut)', adm4: '62.71.01.1001' },
    ],
  },
  {
    id: 'kaltim_utara',
    name: 'Kalimantan Timur & Utara',
    island: 'Kalimantan',
    pin: [436, 126],
    path: 'M384,78 L448,74 L462,148 L416,154 L376,120 Z',
    cities: [
      { name: 'Kota Balikpapan (Balikpapan Timur)', adm4: '64.71.01.1001' },
      { name: 'Kota Samarinda (Palaran)', adm4: '64.72.01.1001' },
    ],
  },
  {
    id: 'sulut_tengah',
    name: 'Sulawesi Utara, Tengah & Gorontalo',
    island: 'Sulawesi',
    pin: [562, 114],
    path: 'M514,108 L592,86 L608,116 L548,142 L516,158 L496,136 Z',
    cities: [
      { name: 'Kota Manado (Bunaken)', adm4: '71.71.01.1001' },
      { name: 'Kota Palu (Palu Timur)', adm4: '72.71.01.1001' },
    ],
  },
  {
    id: 'sulsel_tra',
    name: 'Sulawesi Selatan & Tenggara',
    island: 'Sulawesi',
    pin: [528, 212],
    path: 'M496,158 L548,154 L574,206 L552,238 L508,236 L496,198 Z',
    cities: [
      { name: 'Kota Makassar (Mariso)', adm4: '73.71.01.1001' },
      { name: 'Kota Kendari (Mandonga)', adm4: '74.71.01.1001' },
    ],
  },
  {
    id: 'maluku',
    name: 'Maluku & Maluku Utara',
    island: 'Maluku',
    pin: [678, 178],
    path: 'M652,110 L682,114 L678,150 L650,146 Z M660,176 L714,174 L718,214 L662,212 Z',
    cities: [
      { name: 'Kota Ambon (Nusaniwe)', adm4: '81.71.01.1001' },
      { name: 'Kota Ternate (Pulau Ternate)', adm4: '82.71.01.1001' },
    ],
  },
  {
    id: 'papua',
    name: 'Papua & Papua Barat',
    island: 'Papua',
    pin: [844, 184],
    path: 'M746,142 L808,136 L836,162 L928,166 L936,246 L868,256 L820,218 L776,204 L742,172 Z',
    cities: [
      { name: 'Kota Jayapura (Jayapura Utara)', adm4: '91.71.01.1001' },
      { name: 'Kota Sorong (Sorong)', adm4: '92.71.01.1001' },
    ],
  },
];

export default function IndonesiaWeatherMap({ lang = 'id', audience = 'user', compact = false }) {
  const isId = lang === 'id';
  const [selectedProvId, setSelectedProvId] = useState('jabar');
  const [hoveredProvId, setHoveredProvId] = useState(null);
  const [selectedCityAdm4, setSelectedCityAdm4] = useState('32.16.09.2010');

  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastChecked, setLastChecked] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const selectedProvince = useMemo(
    () => INDONESIA_PROVINCES.find((p) => p.id === selectedProvId) || INDONESIA_PROVINCES[7],
    [selectedProvId]
  );

  const selectedCity = useMemo(
    () => selectedProvince.cities.find((c) => c.adm4 === selectedCityAdm4) || selectedProvince.cities[0],
    [selectedProvince, selectedCityAdm4]
  );

  const handleSelectProvince = (provId) => {
    const prov = INDONESIA_PROVINCES.find((p) => p.id === provId);
    if (!prov) return;
    setSelectedProvId(provId);
    setSelectedCityAdm4(prov.cities[0].adm4);
  };

  useEffect(() => {
    let active = true;
    const adm4 = selectedCity?.adm4;
    if (!adm4) return undefined;

    const loadForecast = async () => {
      if (active) {
        setLoading(true);
        setError('');
      }
      try {
        const response = await fetch(`https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=${encodeURIComponent(adm4)}`);
        if (!response.ok) throw new Error(`BMKG (${response.status})`);
        const result = await response.json();
        const entries = (result.data || [])
          .flatMap((day) => day.cuaca || [])
          .flat()
          .filter(Boolean)
          .sort((a, b) => new Date(a.local_datetime) - new Date(b.local_datetime));

        const now = Date.now();
        const next = entries.find((item) => new Date(item.local_datetime).getTime() >= now) || entries[0];
        if (!next) throw new Error(isId ? 'Prakiraan belum tersedia' : 'Forecast unavailable');

        if (active) {
          setForecast({
            desa: result.lokasi?.desa || selectedCity.name,
            kecamatan: result.lokasi?.kecamatan || '',
            kotkab: result.lokasi?.kotkab || '',
            provinsi: result.lokasi?.provinsi || selectedProvince.name,
            temperature: next.t,
            condition: isId ? (next.weather_desc || next.weather_desc_en) : (next.weather_desc_en || next.weather_desc),
            rainfall: next.tp,
            humidity: next.hu,
            windSpeed: next.ws,
            windDir: next.wd,
            time: next.local_datetime,
          });
          setError('');
          setLastChecked(new Date());
        }
      } catch (err) {
        if (active) {
          setError(err.message || (isId ? 'Gagal mengambil prakiraan BMKG.' : 'Failed to fetch BMKG forecast.'));
        }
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
  }, [selectedCity?.adm4, selectedProvince.name, refreshKey, isId]);

  const hoveredProv = hoveredProvId ? INDONESIA_PROVINCES.find((p) => p.id === hoveredProvId) : null;

  const getWeatherIcon = (cond = '') => {
    const lower = cond.toLowerCase();
    if (lower.includes('hujan') || lower.includes('rain') || lower.includes('petir')) return CloudRain;
    if (lower.includes('cerah') || lower.includes('clear') || lower.includes('sunny')) return Sun;
    return Cloud;
  };
  const WeatherIcon = getWeatherIcon(forecast?.condition);

  return (
    <section
      className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5 relative overflow-hidden"
      aria-label={isId ? 'Peta Cuaca Interaktif Indonesia BMKG' : 'Interactive Indonesia BMKG Weather Map'}
    >
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-forest-900/10 dark:border-white/10">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-forest-600 dark:text-forest-300">
            <Compass className="w-3.5 h-3.5 text-coral-500" />
            <span>{isId ? 'Pemantauan Cuaca Nusantara · BMKG' : 'Archipelago Weather Intelligence · BMKG'}</span>
          </div>
          <h3 className="mt-1 font-display text-2xl sm:text-3xl text-forest-950 dark:text-ivory-50">
            {isId ? (
              <>Peta Prakiraan <em className="italic font-normal text-forest-600 dark:text-forest-300">Indonesia</em></>
            ) : (
              <>Interactive <em className="italic font-normal text-forest-600 dark:text-forest-300">Indonesia</em> Forecast</>
            )}
          </h3>
          <p className="text-xs text-forest-700/85 dark:text-ivory-300 mt-0.5">
            {audience === 'sar'
              ? (isId ? 'Klik provinsi dan pilih kota/kabupaten untuk memantau cuaca pendukung operasi SAR.' : 'Click a province and select a city to monitor weather for SAR operations.')
              : (isId ? 'Klik provinsi pada peta atau pilih kota/kabupaten untuk melihat prakiraan cuaca BMKG terkini.' : 'Click a province on the map or pick a city to view live BMKG weather forecasts.')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRefreshKey((k) => k + 1)}
          disabled={loading}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-ivory-100/90 hover:bg-white dark:bg-forest-900/70 dark:hover:bg-forest-800 border border-forest-900/10 dark:border-white/10 text-xs font-semibold text-forest-800 dark:text-ivory-100 flex items-center gap-1.5 transition-all btn-tactile disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-forest-600 dark:text-forest-300 ${loading ? 'animate-spin' : ''}`} />
          <span>{isId ? 'Perbarui' : 'Refresh'}</span>
        </button>
      </div>

      {/* Interactive Map + Forecast Split */}
      <div className={`grid grid-cols-1 ${compact ? 'lg:grid-cols-12' : 'lg:grid-cols-12'} gap-5 items-stretch`}>
        {/* Left: Interactive SVG Indonesia Map */}
        <div className="lg:col-span-7 rounded-2xl bg-gradient-to-br from-forest-50/70 via-ivory-100/60 to-forest-100/40 dark:from-forest-950/70 dark:via-forest-900/40 dark:to-forest-950/80 border border-forest-900/10 dark:border-white/10 p-3 sm:p-4 flex flex-col justify-between relative">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-semibold text-forest-700 dark:text-ivory-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-coral-500 animate-pulse" />
              {hoveredProv ? hoveredProv.name : `${selectedProvince.name} (${selectedProvince.island})`}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/80 dark:bg-forest-900/80 text-forest-700 dark:text-forest-300 border border-forest-900/10 dark:border-white/10">
              {INDONESIA_PROVINCES.length} {isId ? 'Wilayah' : 'Regions'}
            </span>
          </div>

          <div className="w-full overflow-hidden">
            <svg
              viewBox="0 0 980 380"
              className="w-full h-auto select-none"
              role="img"
              aria-label={isId ? 'Peta interaktif provinsi Indonesia' : 'Interactive map of Indonesian provinces'}
            >
              {/* Subtle ocean grid lines */}
              <defs>
                <pattern id="arusOceanGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.4" className="text-forest-600/10 dark:text-forest-300/10" />
                </pattern>
              </defs>
              <rect width="980" height="380" fill="url(#arusOceanGrid)" rx="16" />

              {/* Equator subtle dashed line */}
              <line x1="20" y1="158" x2="960" y2="158" stroke="currentColor" strokeDasharray="4 6" strokeWidth="0.8" className="text-forest-600/20 dark:text-forest-300/20" />

              {/* Province Regions */}
              {INDONESIA_PROVINCES.map((prov) => {
                const isSelected = prov.id === selectedProvId;
                const isHovered = prov.id === hoveredProvId;
                return (
                  <g
                    key={prov.id}
                    onClick={() => handleSelectProvince(prov.id)}
                    onMouseEnter={() => setHoveredProvId(prov.id)}
                    onMouseLeave={() => setHoveredProvId(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectProvince(prov.id);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`${prov.name}`}
                    aria-pressed={isSelected}
                    className="cursor-pointer focus:outline-none"
                  >
                    <path
                      d={prov.path}
                      className={`transition-all duration-200 ${
                        isSelected
                          ? 'fill-forest-600 stroke-forest-900 dark:fill-forest-500 dark:stroke-ivory-100'
                          : isHovered
                            ? 'fill-forest-400/85 stroke-forest-700 dark:fill-forest-600/80 dark:stroke-forest-300'
                            : 'fill-forest-200/85 stroke-forest-600/40 dark:fill-forest-800/80 dark:stroke-forest-500/40'
                      }`}
                      strokeWidth={isSelected ? 2.2 : 1.2}
                      strokeLinejoin="round"
                    />
                    {/* Pin marker */}
                    {isSelected ? (
                      <g transform={`translate(${prov.pin[0]}, ${prov.pin[1]})`}>
                        <circle r="11" className="fill-coral-500/25 animate-ping" />
                        <circle r="5.5" className="fill-coral-500 stroke-white" strokeWidth="2" />
                      </g>
                    ) : (
                      <circle
                        cx={prov.pin[0]}
                        cy={prov.pin[1]}
                        r={isHovered ? 4 : 2.6}
                        className={`transition-all ${
                          isHovered ? 'fill-coral-500' : 'fill-forest-700/60 dark:fill-forest-300/70'
                        }`}
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Province & City Selectors */}
          <div className="mt-3 pt-3 border-t border-forest-900/10 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="bmkg-prov-select" className="block text-[10px] font-bold uppercase tracking-wider text-forest-700 dark:text-ivory-300 mb-1">
                {isId ? 'Provinsi' : 'Province'}
              </label>
              <select
                id="bmkg-prov-select"
                value={selectedProvId}
                onChange={(e) => handleSelectProvince(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-forest-900/80 border border-forest-900/15 dark:border-white/15 text-xs font-semibold text-forest-950 dark:text-ivory-50"
              >
                {INDONESIA_PROVINCES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bmkg-city-select" className="block text-[10px] font-bold uppercase tracking-wider text-forest-700 dark:text-ivory-300 mb-1">
                {isId ? 'Kota / Kabupaten' : 'City / Regency'}
              </label>
              <select
                id="bmkg-city-select"
                value={selectedCity.adm4}
                onChange={(e) => setSelectedCityAdm4(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/90 dark:bg-forest-900/80 border border-forest-900/15 dark:border-white/15 text-xs font-semibold text-forest-950 dark:text-ivory-50"
              >
                {selectedProvince.cities.map((c) => (
                  <option key={c.adm4} value={c.adm4}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Right: BMKG Live Forecast Card */}
        <div className="lg:col-span-5 rounded-2xl bg-white/75 dark:bg-forest-950/60 border border-forest-900/10 dark:border-white/10 p-4 sm:p-5 flex flex-col justify-between space-y-4">
          {loading ? (
            <div className="space-y-4 py-4">
              <div className="h-4 w-36 rounded-lg skeleton-shimmer" />
              <div className="h-12 w-28 rounded-xl skeleton-shimmer" />
              <div className="grid grid-cols-2 gap-2.5">
                <div className="h-16 rounded-xl skeleton-shimmer" />
                <div className="h-16 rounded-xl skeleton-shimmer" />
                <div className="h-16 rounded-xl skeleton-shimmer" />
                <div className="h-16 rounded-xl skeleton-shimmer" />
              </div>
            </div>
          ) : error && !forecast ? (
            <div className="rounded-2xl bg-coral-50/90 dark:bg-coral-950/40 border border-coral-200 dark:border-coral-800 p-4 space-y-2 text-xs text-coral-800 dark:text-coral-200">
              <div className="flex items-center gap-2 font-bold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{isId ? 'Prakiraan BMKG belum dapat dimuat' : 'Unable to load BMKG forecast'}</span>
              </div>
              <p className="opacity-85">{error}</p>
              <button
                type="button"
                onClick={() => setRefreshKey((k) => k + 1)}
                className="px-3 py-1.5 rounded-lg bg-coral-600 text-white font-bold text-[11px]"
              >
                {isId ? 'Coba Lagi' : 'Retry'}
              </button>
            </div>
          ) : forecast ? (
            <>
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold text-forest-600 dark:text-forest-300 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-coral-500 shrink-0" />
                      <span>{forecast.desa}{forecast.kotkab ? `, ${forecast.kotkab}` : ''}</span>
                    </p>
                    <h4 className="font-display text-2xl sm:text-3xl text-forest-950 dark:text-ivory-50 mt-1">
                      {forecast.condition}
                    </h4>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="w-11 h-11 rounded-2xl bg-forest-50 dark:bg-forest-900/70 border border-forest-200/70 dark:border-forest-700 flex items-center justify-center ml-auto">
                      <WeatherIcon className="w-6 h-6 text-forest-600 dark:text-forest-300" />
                    </div>
                  </div>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-extrabold font-mono tracking-tight text-forest-950 dark:text-ivory-50">
                    {forecast.temperature ?? '-'}°C
                  </span>
                  <span className="text-xs font-semibold text-forest-600 dark:text-ivory-300">
                    {forecast.provinsi}
                  </span>
                </div>

                {/* Weather Metrics */}
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <MetricBox
                    icon={Droplets}
                    label={isId ? 'Curah Hujan' : 'Rainfall'}
                    value={`${forecast.rainfall ?? '-'} mm`}
                  />
                  <MetricBox
                    icon={Thermometer}
                    label={isId ? 'Kelembapan' : 'Humidity'}
                    value={`${forecast.humidity ?? '-'}%`}
                  />
                  <MetricBox
                    icon={Wind}
                    label={isId ? 'Angin' : 'Wind'}
                    value={forecast.windSpeed != null ? `${forecast.windSpeed} km/j ${forecast.windDir || ''}` : 'BMKG'}
                  />
                  <MetricBox
                    icon={Clock}
                    label={isId ? 'Prakiraan' : 'Forecast Time'}
                    value={new Date(forecast.time).toLocaleTimeString(isId ? 'id-ID' : 'en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-forest-900/10 dark:border-white/10 space-y-1 text-[11px] text-forest-600 dark:text-ivory-400">
                <div className="flex items-center justify-between gap-2">
                  <span>
                    {new Date(forecast.time).toLocaleDateString(isId ? 'id-ID' : 'en-US', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                  {lastChecked && (
                    <span className="font-mono">
                      Sync {lastChecked.toLocaleTimeString(isId ? 'id-ID' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
                <p className="text-[10px] opacity-85">
                  {isId
                    ? 'Sumber: API Publik BMKG. Prakiraan cuaca mendukung kesiapsiagaan dan tidak menggantikan sensor tinggi muka air.'
                    : 'Source: BMKG Public API. Weather forecasts support preparedness and do not replace river water-level sensors.'}
                </p>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function MetricBox({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl bg-ivory-100/80 dark:bg-forest-900/50 border border-forest-900/10 dark:border-white/10 p-2.5">
      <p className="text-[10px] font-semibold text-forest-600 dark:text-ivory-400 flex items-center gap-1">
        <Icon className="w-3 h-3 text-forest-600 dark:text-forest-300" />
        <span>{label}</span>
      </p>
      <p className="font-bold text-sm font-mono text-forest-950 dark:text-ivory-50 mt-0.5 truncate">{value}</p>
    </div>
  );
}
