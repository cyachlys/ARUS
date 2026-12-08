import React, { useState } from 'react';
import {
  Eye, EyeOff, LogIn, UserPlus, Waves, AlertCircle, ShieldCheck,
  Clock, Radio, CloudRain, KeyRound, ArrowLeft, CheckCircle2
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export default function AuthScreens({
  mode = 'login', // 'login' | 'signup'
  onSwitchMode,
  onLogin,
  onSignup,
  onOpenDoc,
  lang = 'id'
}) {
  const isId = lang === 'id';
  const [view, setView] = useState(mode); // 'login' | 'signup' | 'forgot'
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  // Forgot password state
  const [resetEmail, setResetEmail] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');

  // Sign-up State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [area, setArea] = useState('RW 03');
  const [rt, setRt] = useState('RT 01');
  const [isElderlyOrDisabled, setIsElderlyOrDisabled] = useState(false);
  const [hasNoSmartphone, setHasNoSmartphone] = useState(false);

  // Persetujuan & usia
  const [registrant, setRegistrant] = useState(''); // 'adult' | 'minor'
  const [guardianOk, setGuardianOk] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreeSpecial, setAgreeSpecial] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Sync external mode prop
  React.useEffect(() => {
    setView(mode);
  }, [mode]);

  const switchTo = (next) => {
    setError('');
    setResetSuccess('');
    setView(next);
    if (next === 'login' || next === 'signup') {
      onSwitchMode?.(next);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim()) {
      setError(isId ? 'Email wajib diisi.' : 'Email is required.');
      return;
    }
    if (!loginPassword) {
      setError(isId ? 'Kata sandi wajib diisi.' : 'Password is required.');
      return;
    }

    setLoading(true);
    const res = await onLogin(identifier, loginPassword);
    setLoading(false);

    if (!res.success) {
      setError(res.error || (isId ? 'Akun tidak cocok.' : 'Invalid credentials.'));
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResetSuccess('');

    const clean = resetEmail.trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setError(isId ? 'Masukkan alamat email yang valid.' : 'Please enter a valid email address.');
      return;
    }
    if (!isSupabaseConfigured || !supabase) {
      setError(isId ? 'Koneksi Supabase belum tersedia.' : 'Supabase connection is not configured.');
      return;
    }

    setLoading(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(clean, {
        redirectTo: window.location.origin,
      });
      if (resetError) {
        setError(resetError.message);
      } else {
        setResetSuccess(
          isId
            ? 'Tautan atur ulang kata sandi telah dikirim ke email Anda. Periksa kotak masuk atau folder spam.'
            : 'A password reset link has been sent to your email. Please check your inbox or spam folder.'
        );
      }
    } catch (err) {
      setError(err.message || (isId ? 'Gagal mengirim tautan reset.' : 'Failed to send reset link.'));
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(isId ? 'Masukkan alamat email yang valid.' : 'Please enter a valid email address.');
      return;
    }
    if (!name.trim()) {
      setError(isId ? 'Nama lengkap wajib diisi.' : 'Full name is required.');
      return;
    }
    if (!phone.trim()) {
      setError(isId ? 'Nomor HP wajib diisi.' : 'Phone number is required.');
      return;
    }
    if (!signupPassword || signupPassword.length < 8) {
      setError(isId ? 'Kata sandi minimal 8 karakter.' : 'Password must be at least 8 characters.');
      return;
    }
    if (!registrant) {
      setError(isId ? 'Pilih usia pendaftar.' : 'Please choose the registrant age.');
      return;
    }
    if (registrant === 'minor' && !guardianOk) {
      setError(isId ? 'Pendaftaran anak wajib disetujui orang tua/wali.' : 'Registering a child requires parent/guardian consent.');
      return;
    }
    if ((isElderlyOrDisabled || hasNoSmartphone) && !agreeSpecial) {
      setError(isId ? 'Centang persetujuan untuk data kebutuhan khusus, atau kosongkan kebutuhan khusus.' : 'Consent to special-needs data is required, or untick the special needs.');
      return;
    }
    if (!agreeTerms) {
      setError(isId ? 'Anda perlu menyetujui Kebijakan Privasi dan Ketentuan Layanan.' : 'You must agree to the Privacy Policy and Terms of Service.');
      return;
    }

    setLoading(true);
    try {
      const res = await onSignup({
        name,
        email,
        phone,
        password: signupPassword,
        area,
        rt,
        needs: {
          elderlyOrDisabled: isElderlyOrDisabled,
          noSmartphone: hasNoSmartphone
        },
        consent: {
          docVersion: '2026-11-25',
          acceptedAt: new Date().toISOString(),
          privacyAndTerms: true,
          specialData: Boolean((isElderlyOrDisabled || hasNoSmartphone) && agreeSpecial),
          registrant,
          guardianConsent: registrant === 'minor' ? guardianOk : null
        }
      });

      if (!res.success) {
        setError(res.error || (isId ? 'Gagal mendaftar.' : 'Signup failed.'));
        return;
      }

      if (res.needsEmailConfirmation) {
        setResetSuccess(
          isId
            ? 'Pendaftaran berhasil! Silakan cek email Anda untuk verifikasi sebelum login.'
            : 'Registration successful! Please check your email to verify your account before logging in.'
        );
        switchTo('login');
        return;
      }

      switchTo('login');
    } catch (err) {
      setError(err.message || (isId ? 'Terjadi kesalahan saat mendaftar.' : 'An error occurred during signup.'));
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full px-4 py-3 rounded-2xl bg-white/80 dark:bg-forest-900/60 border border-forest-900/12 dark:border-white/12 text-sm text-forest-950 dark:text-ivory-50 placeholder:text-forest-600/50 dark:placeholder:text-ivory-400/50 focus-visible:ring-2 focus-visible:ring-forest-600 transition-colors';

  return (
    <div className="min-h-[82vh] flex items-center justify-center py-6 sm:py-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">

        {/* LEFT EDITORIAL SHOWCASE */}
        <section className="lg:col-span-5 glass-panel rounded-3xl p-7 sm:p-9 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-forest-400/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-16 w-56 h-56 rounded-full bg-coral-400/12 blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-forest-600 to-forest-800 text-ivory-50 flex items-center justify-center shadow-glow-forest">
                <Waves className="w-6 h-6" />
              </div>
              <div>
                <span className="font-display text-2xl font-bold tracking-tight text-forest-950 dark:text-ivory-50 block leading-none">
                  ARUS
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-forest-600 dark:text-forest-300">
                  {isId ? 'Peringatan Dini Banjir' : 'Flood Early Warning'}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] leading-[1.12] text-forest-950 dark:text-ivory-50">
                {isId ? (
                  <>
                    Menjaga setiap <em className="italic font-normal text-forest-600 dark:text-forest-300">arus</em>, melindungi setiap <em className="italic font-normal text-coral-600 dark:text-coral-400">warga</em>.
                  </>
                ) : (
                  <>
                    Reading every <em className="italic font-normal text-forest-600 dark:text-forest-300">current</em>, protecting every <em className="italic font-normal text-coral-600 dark:text-coral-400">life</em>.
                  </>
                )}
              </h1>
              <p className="text-sm text-forest-700/90 dark:text-ivory-300 leading-relaxed">
                {isId
                  ? 'Platform pemantauan tinggi muka air sungai, prakiraan cuaca BMKG Nusantara, dan koordinasi evakuasi bersama Tim SAR.'
                  : 'Real-time river monitoring, BMKG archipelago weather forecasts, and coordinated emergency rescue with SAR.'}
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-8 space-y-2.5">
            <FeaturePill
              icon={Clock}
              title={isId ? 'Jendela Keselamatan 30 Menit' : '30-Minute Safety Window'}
              desc={isId ? 'Peringatan dini berjenjang sebelum luapan mencapai permukiman.' : 'Tiered early warnings before floodwater reaches homes.'}
            />
            <FeaturePill
              icon={CloudRain}
              title={isId ? 'Prakiraan BMKG Nusantara' : 'BMKG Archipelago Forecast'}
              desc={isId ? 'Peta interaktif Indonesia dengan data cuaca resmi terkini.' : 'Interactive Indonesia map powered by official BMKG forecasts.'}
            />
            <FeaturePill
              icon={Radio}
              title={isId ? 'Koordinasi Warga, RT/RW & SAR' : 'Community, Admin & SAR Sync'}
              desc={isId ? 'Laporan banjir terverifikasi dan pelacakan GPS penyelamatan.' : 'Verified flood reports and live GPS rescue tracking.'}
            />
          </div>
        </section>

        {/* RIGHT AUTH FORM CARD */}
        <section className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-9 flex flex-col justify-center">
          <div className="mb-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-forest-600 dark:text-forest-300">
              {view === 'login'
                ? (isId ? 'Akses Portal ARUS' : 'ARUS Portal Access')
                : view === 'signup'
                  ? (isId ? 'Registrasi Warga' : 'Resident Registration')
                  : (isId ? 'Pemulihan Akun' : 'Account Recovery')}
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl text-forest-950 dark:text-ivory-50">
              {view === 'login' ? (
                isId ? <>Masuk ke <em className="italic font-normal text-forest-600 dark:text-forest-300">Akun Anda</em></> : <>Sign in to <em className="italic font-normal text-forest-600 dark:text-forest-300">Your Account</em></>
              ) : view === 'signup' ? (
                isId ? <>Daftar Akun <em className="italic font-normal text-forest-600 dark:text-forest-300">Warga Baru</em></> : <>Create <em className="italic font-normal text-forest-600 dark:text-forest-300">Resident Account</em></>
              ) : (
                isId ? <>Atur Ulang <em className="italic font-normal text-forest-600 dark:text-forest-300">Kata Sandi</em></> : <>Reset <em className="italic font-normal text-forest-600 dark:text-forest-300">Your Password</em></>
              )}
            </h2>
            <p className="text-xs sm:text-sm text-forest-700/85 dark:text-ivory-300 mt-1">
              {view === 'login'
                ? (isId ? 'Anda akan diarahkan otomatis sesuai peran akun Anda.' : 'You will be redirected automatically based on your account role.')
                : view === 'signup'
                  ? (isId ? 'Daftarkan data keluarga agar bantuan darurat lebih cepat menjangkau Anda.' : 'Register your household details for faster emergency assistance.')
                  : (isId ? 'Masukkan email terdaftar untuk menerima tautan pemulihan kata sandi.' : 'Enter your registered email to receive a password reset link.')}
            </p>
          </div>

          {error && (
            <div role="alert" className="mb-4 p-3.5 rounded-2xl bg-coral-50 dark:bg-coral-950/60 border border-coral-300 dark:border-coral-800 text-coral-800 dark:text-coral-200 text-xs font-semibold flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-coral-600" />
              <span>{error}</span>
            </div>
          )}

          {resetSuccess && (
            <div role="status" className="mb-4 p-3.5 rounded-2xl bg-forest-50 dark:bg-forest-950/60 border border-forest-300 dark:border-forest-700 text-forest-800 dark:text-forest-200 text-xs font-semibold flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-forest-600" />
              <span>{resetSuccess}</span>
            </div>
          )}

          {/* LOGIN FORM */}
          {view === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-id" className="block text-xs font-bold text-forest-900 dark:text-ivory-200 mb-1.5">
                  Email
                </label>
                <input
                  id="login-id"
                  autoComplete="username"
                  type="email"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="nama@email.com"
                  className={inputClass}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-pass" className="text-xs font-bold text-forest-900 dark:text-ivory-200">
                    {isId ? 'Kata Sandi' : 'Password'}
                  </label>
                  <button
                    type="button"
                    onClick={() => switchTo('forgot')}
                    className="text-xs font-semibold text-forest-700 hover:text-coral-600 dark:text-forest-300 dark:hover:text-coral-400 transition-colors"
                  >
                    {isId ? 'Lupa Kata Sandi?' : 'Forgot Password?'}
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="login-pass"
                    autoComplete="current-password"
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-forest-600 hover:text-forest-800 dark:text-ivory-300 dark:hover:text-ivory-50 p-1"
                    aria-label={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-5 rounded-2xl bg-forest-600 hover:bg-forest-700 disabled:opacity-60 text-ivory-50 text-sm font-bold shadow-glow-forest transition-all flex items-center justify-center gap-2 touch-target btn-tactile"
              >
                <LogIn className="w-4 h-4" />
                <span>{loading ? (isId ? 'Memeriksa...' : 'Signing in...') : (isId ? 'Masuk Sekarang' : 'Sign In')}</span>
              </button>
            </form>
          )}

          {/* FORGOT PASSWORD FORM */}
          {view === 'forgot' && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <label htmlFor="reset-email" className="block text-xs font-bold text-forest-900 dark:text-ivory-200 mb-1.5">
                  {isId ? 'Email Terdaftar' : 'Registered Email'}
                </label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-5 rounded-2xl bg-forest-600 hover:bg-forest-700 disabled:opacity-60 text-ivory-50 text-sm font-bold shadow-glow-forest transition-all flex items-center justify-center gap-2 touch-target btn-tactile"
              >
                <KeyRound className="w-4 h-4" />
                <span>{loading ? (isId ? 'Mengirim...' : 'Sending...') : (isId ? 'Kirim Tautan Reset' : 'Send Reset Link')}</span>
              </button>

              <button
                type="button"
                onClick={() => switchTo('login')}
                className="w-full py-2.5 text-xs font-bold text-forest-700 dark:text-ivory-200 hover:text-forest-950 flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{isId ? 'Kembali ke Halaman Masuk' : 'Back to Sign In'}</span>
              </button>
            </form>
          )}

          {/* SIGNUP FORM */}
          {view === 'signup' && (
            <form onSubmit={handleSignupSubmit} noValidate className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="su-name" className="block text-xs font-bold text-forest-900 dark:text-ivory-200 mb-1">
                    {isId ? 'Nama Lengkap *' : 'Full Name *'}
                  </label>
                  <input
                    id="su-name"
                    autoComplete="name"
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Ibu Rahmawati"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="su-phone" className="block text-xs font-bold text-forest-900 dark:text-ivory-200 mb-1">
                    {isId ? 'Nomor Telepon / HP *' : 'Phone Number *'}
                  </label>
                  <input
                    id="su-phone"
                    autoComplete="tel"
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="081234567890"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="su-email" className="block text-xs font-bold text-forest-900 dark:text-ivory-200 mb-1">
                  Email *
                </label>
                <input
                  id="su-email"
                  autoComplete="email"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="su-rw" className="block text-xs font-bold text-forest-900 dark:text-ivory-200 mb-1">
                    Wilayah RW
                  </label>
                  <select
                    id="su-rw"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className={inputClass}
                  >
                    <option value="RW 01">RW 01</option>
                    <option value="RW 02">RW 02</option>
                    <option value="RW 03">RW 03</option>
                    <option value="RW 04">RW 04</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="su-rt" className="block text-xs font-bold text-forest-900 dark:text-ivory-200 mb-1">
                    Blok RT
                  </label>
                  <input
                    id="su-rt"
                    type="text"
                    value={rt}
                    onChange={(e) => setRt(e.target.value)}
                    placeholder="RT 02"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="su-pass" className="block text-xs font-bold text-forest-900 dark:text-ivory-200 mb-1">
                  {isId ? 'Buat Kata Sandi *' : 'Create Password *'}
                </label>
                <div className="relative">
                  <input
                    id="su-pass"
                    autoComplete="new-password"
                    required
                    type={showSignupPassword ? 'text' : 'password'}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignupPassword((p) => !p)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-forest-600 hover:text-forest-800 dark:text-ivory-300 dark:hover:text-ivory-50 p-1"
                    aria-label={showSignupPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                  >
                    {showSignupPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Inclusions */}
              <div className="p-3.5 rounded-2xl bg-ivory-200/60 dark:bg-forest-900/50 border border-forest-900/10 dark:border-white/10 space-y-2">
                <span className="text-xs font-bold text-forest-900 dark:text-ivory-200 block">
                  Kebutuhan Bantuan Khusus (Inklusi, opsional):
                </span>

                <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={isElderlyOrDisabled}
                    onChange={(e) => setIsElderlyOrDisabled(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded accent-forest-600"
                  />
                  <span className="text-forest-800 dark:text-ivory-200">
                    Lansia atau Penyandang Disabilitas (Perlu bantuan fisik)
                  </span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={hasNoSmartphone}
                    onChange={(e) => setHasNoSmartphone(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded accent-forest-600"
                  />
                  <span className="text-forest-800 dark:text-ivory-200">
                    Tidak memiliki smartphone (Perlu pengeras suara & kunjungan RT)
                  </span>
                </label>
              </div>

              {/* Usia pendaftar */}
              <fieldset className="p-3.5 rounded-2xl bg-ivory-200/60 dark:bg-forest-900/50 border border-forest-900/10 dark:border-white/10 space-y-2">
                <legend className="text-xs font-bold text-forest-900 dark:text-ivory-200 px-1">
                  {isId ? 'Usia pendaftar *' : 'Registrant age *'}
                </legend>
                <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                  <input type="radio" name="registrant" value="adult" checked={registrant === 'adult'} onChange={() => setRegistrant('adult')} className="w-4 h-4 mt-0.5 accent-forest-600" />
                  <span className="text-forest-800 dark:text-ivory-200">{isId ? 'Saya berusia 18 tahun ke atas' : 'I am 18 or older'}</span>
                </label>
                <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                  <input type="radio" name="registrant" value="minor" checked={registrant === 'minor'} onChange={() => setRegistrant('minor')} className="w-4 h-4 mt-0.5 accent-forest-600" />
                  <span className="text-forest-800 dark:text-ivory-200">{isId ? 'Saya mendaftarkan anak di bawah 18 tahun (sebagai orang tua/wali)' : 'I am registering a child under 18 (as parent/guardian)'}</span>
                </label>
                {registrant === 'minor' && (
                  <label className="flex items-start gap-2.5 cursor-pointer text-xs pt-1">
                    <input type="checkbox" checked={guardianOk} onChange={(e) => setGuardianOk(e.target.checked)} className="w-4 h-4 mt-0.5 accent-forest-600" />
                    <span className="text-forest-800 dark:text-ivory-200">
                      {isId
                        ? 'Saya orang tua/wali sah anak ini dan menyetujui pemrosesan data pribadi anak untuk peringatan banjir.'
                        : 'I am this child\'s legal parent/guardian and consent to processing the child\'s data for flood warnings.'}
                    </span>
                  </label>
                )}
              </fieldset>

              {(isElderlyOrDisabled || hasNoSmartphone) && (
                <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                  <input type="checkbox" checked={agreeSpecial} onChange={(e) => setAgreeSpecial(e.target.checked)} className="w-4 h-4 mt-0.5 accent-forest-600" />
                  <span className="text-forest-800 dark:text-ivory-200">
                    {isId
                      ? 'Saya setuju data kebutuhan khusus di atas diproses dan dilihat pengurus RT/RW hanya untuk membantu evakuasi.'
                      : 'I agree the special-needs data above is processed and seen by RT/RW officers only to help with evacuation.'}
                  </span>
                </label>
              )}

              <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                <input type="checkbox" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} className="w-4 h-4 mt-0.5 accent-forest-600" aria-required="true" />
                <span className="text-forest-800 dark:text-ivory-200">
                  {isId ? 'Saya telah membaca dan menyetujui ' : 'I have read and agree to the '}
                  <button type="button" onClick={() => onOpenDoc && onOpenDoc('privacy')} className="underline underline-offset-2 font-bold">{isId ? 'Kebijakan Privasi' : 'Privacy Policy'}</button>
                  {isId ? ' dan ' : ' and '}
                  <button type="button" onClick={() => onOpenDoc && onOpenDoc('terms')} className="underline underline-offset-2 font-bold">{isId ? 'Ketentuan Layanan' : 'Terms of Service'}</button>. *
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-5 rounded-2xl bg-forest-600 hover:bg-forest-700 disabled:opacity-60 text-ivory-50 text-sm font-bold shadow-glow-forest transition-all flex items-center justify-center gap-2 touch-target btn-tactile"
              >
                <UserPlus className="w-4 h-4" />
                <span>{loading ? (isId ? 'Mendaftarkan...' : 'Creating account...') : (isId ? 'Daftar Sekarang' : 'Create Account')}</span>
              </button>
            </form>
          )}

          {/* Switch Mode Footer */}
          {view !== 'forgot' && (
            <div className="mt-6 pt-5 border-t border-forest-900/10 dark:border-white/10 text-center text-xs text-forest-700 dark:text-ivory-300">
              {view === 'login' ? (
                <p>
                  {isId ? 'Belum punya akun warga?' : 'Need a resident account?'}{' '}
                  <button
                    type="button"
                    onClick={() => switchTo('signup')}
                    className="font-bold text-coral-600 hover:text-coral-700 dark:text-coral-400 underline underline-offset-2 ml-1"
                  >
                    {isId ? 'Daftar Akun Baru' : 'Sign Up'}
                  </button>
                </p>
              ) : (
                <p>
                  {isId ? 'Sudah punya akun?' : 'Already have an account?'}{' '}
                  <button
                    type="button"
                    onClick={() => switchTo('login')}
                    className="font-bold text-coral-600 hover:text-coral-700 dark:text-coral-400 underline underline-offset-2 ml-1"
                  >
                    {isId ? 'Masuk di Sini' : 'Sign In'}
                  </button>
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function FeaturePill({ icon: Icon, title, desc }) {
  return (
    <div className="rounded-2xl bg-white/65 dark:bg-white/5 border border-forest-900/10 dark:border-white/10 p-3.5 flex items-start gap-3">
      <div className="w-9 h-9 rounded-xl bg-forest-600/10 dark:bg-forest-400/15 text-forest-700 dark:text-forest-300 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4" />
      </div>
      <div>
        <h3 className="text-xs font-bold text-forest-950 dark:text-ivory-50">{title}</h3>
        <p className="text-[11px] text-forest-700/85 dark:text-ivory-300 leading-snug mt-0.5">{desc}</p>
      </div>
    </div>
  );
}
