import { getConsent } from './utils/consent';
import { supabase } from './lib/supabase';
import React, { useState, useEffect, useRef } from 'react';
import AppHeader from './components/AppHeader';
import AlertSoundCenter from './components/AlertSoundCenter';
import AuthScreens from './components/AuthScreens';
import WelcomeTutorial from './components/WelcomeTutorial';
import FloatingGlassBottomBar from './components/FloatingGlassBottomBar';
import SkeletonLoader from './components/SkeletonLoader';
import ToastContainer from './components/ToastContainer';
import SiteFooter from './components/SiteFooter';
import LegalModal from './components/legal/LegalModal';
import CookieConsent from './components/CookieConsent';

// User Screens
import UserHome from './components/user/UserHome';
import UserAlertsInbox from './components/user/UserAlertsInbox';
import UserGuide from './components/user/UserGuide';
import UserProfile from './components/user/UserProfile';
import SARDashboard from './components/sar/SARDashboard';

// Admin Screens
import AdminDashboard from './components/admin/AdminDashboard';
import AdminAlerts from './components/admin/AdminAlerts';
import AdminResidents from './components/admin/AdminResidents';
import AdminSuccessKPI from './components/admin/AdminSuccessKPI';
import AdminSettings from './components/admin/AdminSettings';

// Data Store & Utils
import {
  initializeStore, fetchResidents, fetchHelpRequests, getCurrentUser, login, signup, logout,
  updateProfile, getSensorState, setWaterLevel, setIsRaining,
  getThresholds, fetchThresholds, updateThresholds, getEvacuationPoints, fetchShelters,
  saveEvacuationPoint, deleteEvacuationPoint, getAlerts, fetchAlerts, addAlert,
  getHelpRequests, requestHelp, markUserSafe, resolveHelpRequest,
  getPreferences, updatePreferences, calculateMetrics,
  subscribeStore, deleteAccount, exportUserData, createCommunityFloodReport
} from './data/store';

import { getAlertTier, calculateTimeToDanger } from './utils/alertRules';
import { notificationService } from './utils/notificationService';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [isInitialized, setIsInitialized] = useState(false);
  const [isPageTransitioning, setIsPageTransitioning] = useState(false);

  // Active page state
  const [activePage, setActivePage] = useState('home');
  const [activeSection, setActiveSection] = useState('sec-home');

  // Sensor state
  const [sensor, setSensor] = useState({ waterLevel: 95, isRaining: false });
  const [thresholds, setThresholds] = useState(getThresholds());
  const [shelters, setShelters] = useState(getEvacuationPoints());
  const [alerts, setAlerts] = useState(getAlerts());
  const [helpRequests, setHelpRequests] = useState([]);
  const [residents, setResidents] = useState([]);
  

  // Preferences: Theme, TextSize, Lang, Tutorial
  const [theme, setTheme] = useState('system');
  const [textSize, setTextSize] = useState('normal');
  const [lang, setLang] = useState('id');
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  // Legal documents & cookie consent
  const [legalDoc, setLegalDoc] = useState(null);
  const [cookieOpen, setCookieOpen] = useState(() => !getConsent());

  // In-app toasts
  const [toasts, setToasts] = useState([]);
  const prevSeverityRef = useRef(0);

  // Initialize Store and load user session
  useEffect(() => {
    async function init() {
      await initializeStore();

       // Load initial app data
        setSensor(getSensorState());
        setThresholds(getThresholds());
        setShelters(await fetchShelters());
        setAlerts(await fetchAlerts());
        const initialHelpRequests = await fetchHelpRequests();
        setHelpRequests(initialHelpRequests);

        const supabaseResidents = await fetchResidents();
        setResidents(supabaseResidents);
        const { data: { session } } = await supabase.auth.getSession();

let user = null;

if (session?.user) {
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .single();

  if (!error && profile) {
    user = {
      id: session.user.id,
      name: profile.name || session.user.user_metadata?.name || 'Warga',
      titleRole: profile.title_role || 'Warga',
      phone: profile.phone || '',
      email: session.user.email,
      role: profile.role || 'user',
      area: profile.area || 'RW 03',
      rt: profile.rt || 'RT 01',
      needs: profile.needs || {
        elderlyOrDisabled: false,
        noSmartphone: false
      }
    };
  }
}

setCurrentUser(user);

      // Load shared thresholds from Supabase; localStorage is only a startup cache.
      if (user) {
        const sharedThresholds = await fetchThresholds();
        setThresholds(sharedThresholds);
      }

      if (user) {
        const requestedPage = new URLSearchParams(window.location.search).get('page');
        const initialPage = user.role === 'user' && requestedPage === 'alerts' ? 'alerts' : user.role === 'admin' ? 'dashboard' : user.role === 'sar' ? 'sar-dashboard' : 'home';
        setActivePage(initialPage);
        setActiveSection(`sec-${initialPage}`);
      }

      setSensor(getSensorState());
      setThresholds(getThresholds());
      setShelters(await fetchShelters());
      setAlerts(getAlerts());
      setHelpRequests(getHelpRequests());
      const residentsData = await fetchResidents();
      setResidents(residentsData);

      const prefs = getPreferences();
      setTheme(prefs.theme || 'system');
      setTextSize(prefs.textSize || 'normal');
      setLang(prefs.lang || 'id');

      if (user && !prefs.tutorialCompleted && user.role !== 'admin') {
        setIsTutorialOpen(true);
      }

      setIsInitialized(true);
    }
    init();

    // Store subscription for INSTANT real-time sync
    const unsubscribe = subscribeStore((action, payload) => {
      setSensor(getSensorState());
      setThresholds(getThresholds());
      fetchShelters().then(setShelters);
      setAlerts(getAlerts());
      fetchResidents().then(setResidents);
      fetchHelpRequests().then(setHelpRequests);

    });

    // Keep sensor state synchronized across Admin, User, and SAR sessions.
  const sensorChannel = supabase
    .channel('arus-sensor-state-live')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'sensor_state' }, async () => {
      const { data, error } = await supabase.from('sensor_state').select('*').eq('id', 1).maybeSingle();
      if (!error && data) {
        const syncedSensor = {
          waterLevel: Number(data.water_level) || 0,
          isRaining: Boolean(data.is_raining),
          lastUpdated: data.last_updated
        };
        localStorage.setItem('arus_sensor_v3', JSON.stringify(syncedSensor));
        setSensor(syncedSensor);
      }
    })
    .subscribe();

  // Keep threshold values identical across Admin, User, and SAR devices.
  const thresholdChannel = supabase
    .channel('arus-thresholds-live')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'thresholds', filter: 'id=eq.1' }, async () => {
      const sharedThresholds = await fetchThresholds();
      setThresholds(sharedThresholds);
    })
    .subscribe();

  // Listen for Supabase auth changes
const { data: authListener } = supabase.auth.onAuthStateChange(
  (event) => {
    if (event === 'SIGNED_OUT') {
      setCurrentUser(null);
      setAuthMode('login');
    }
  }
);

// Cleanup
return () => {
  unsubscribe();
  authListener.subscription.unsubscribe();
  supabase.removeChannel(sensorChannel);
  supabase.removeChannel(thresholdChannel);
};
}, []);

  // Bahasa halaman untuk pembaca layar
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Setelah pengguna mengizinkan cookie preferensi, simpan pilihan yang sedang aktif
  useEffect(() => {
    const onConsent = (e) => {
      if (e.detail?.preferences) {
        updatePreferences({ theme, textSize, lang });
      }
    };
    window.addEventListener('arus_consent_change', onConsent);
    return () => window.removeEventListener('arus_consent_change', onConsent);
  }, [theme, textSize, lang]);

  // Theme Sync on HTML element
  useEffect(() => {
    const root = document.documentElement;
    const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Text Size Sync on HTML element
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('text-size-normal', 'text-size-large', 'text-size-xlarge');
    root.classList.add(`text-size-${textSize}`);
  }, [textSize]);

  // Heavy Rain Simulator Loop
  useEffect(() => {
    let timer = null;
    if (sensor.isRaining) {
      timer = setInterval(() => {
        setWaterLevel(Math.min(sensor.waterLevel + Math.floor(Math.random() * 4) + 3, 300));
      }, 1500);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [sensor.isRaining, sensor.waterLevel]);

  const alertTier = getAlertTier(sensor.waterLevel, thresholds);
  const timeToDanger = calculateTimeToDanger(sensor.waterLevel, thresholds.bahaya, sensor.isRaining ? 3.5 : 2.0);
  const metrics = calculateMetrics(residents);

  // Toast Notification Trigger
  const showToast = (title, message, type = 'info', severity = 0) => {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 4);
    setToasts(prev => [{ id, title, message, type, severity }, ...prev.slice(0, 3)]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  };

  // Threshold Escalation Audio & Alert Logger
  useEffect(() => {
    if (!isInitialized) return;
    const currentSeverity = alertTier.severity;
    const prevSeverity = prevSeverityRef.current;

    if (currentSeverity > prevSeverity && currentSeverity > 0) {
      notificationService.playAlertTone(currentSeverity >= 3 ? 'alarm' : currentSeverity === 2 ? 'warning' : 'notice');

      const title = `${alertTier.labelId.toUpperCase()}: Air ${sensor.waterLevel} cm!`;
      const msg = alertTier.actionId;

      showToast(title, msg, currentSeverity >= 3 ? 'danger' : 'warning', currentSeverity);

      addAlert({
        level: alertTier.id,
        waterLevel: sensor.waterLevel,
        titleId: title,
        messageId: msg,
        titleEn: `${alertTier.labelEn.toUpperCase()}: Water ${sensor.waterLevel} cm!`,
        messageEn: alertTier.actionEn,
        shelter: shelters[0]?.name || 'Masjid Jami Al-Ikhlas RW 03',
        recipientsTotal: metrics.totalResidents,
        routedSpecial: metrics.vulnerableCount
      });
    }

    prevSeverityRef.current = currentSeverity;
  }, [alertTier, sensor.waterLevel, isInitialized]);

  // Auth Handlers
  const handleLogin = async (id, pass) => {
    const res = await login(id, pass);
    if (res.success) {
      setCurrentUser(res.user);
      const requestedPage = new URLSearchParams(window.location.search).get('page');
      const initialPage = res.user.role === 'user' && requestedPage === 'alerts' ? 'alerts' : res.user.role === 'admin' ? 'dashboard' : res.user.role === 'sar' ? 'sar-dashboard' : 'home';
      setActivePage(initialPage);
      setActiveSection(`sec-${initialPage}`);
      showToast('Berhasil Masuk', `Selamat datang, ${res.user.name}.`, 'success');
    }
    return res;
  };

  const handleSignup = async (data) => {
    const res = await signup(data);
    if (res.success) {
      setCurrentUser(res.user);
      setActivePage('home');
      setActiveSection('sec-home');
      setIsTutorialOpen(true);
      showToast('Pendaftaran Berhasil', 'Akun warga Anda aktif.', 'success');
    }
    return res;
  };

  const handleLogout = () => {
    setIsLogoutConfirmOpen(true);
  };

  const confirmLogout = async () => {
    setIsLogoutConfirmOpen(false);
    await logout();
    setCurrentUser(null);
    setAuthMode('login');
    showToast('Telah Keluar', 'Sesi Anda telah diakhiri dengan aman.', 'info');
  };

  // Navigation Handler with brief skeleton shimmer
  const handleNavigate = (page, sectionId) => {
    const adminPages = ['dashboard', 'residents', 'kpi', 'settings'];
    const sarPages = ['sar-dashboard', 'sar-history'];
    if (adminPages.includes(page) && currentUser?.role !== 'admin') return;
    if (sarPages.includes(page) && currentUser?.role !== 'sar') return;
    if (currentUser?.role === 'sar' && !sarPages.includes(page)) return;

    if (page !== activePage) {
      setIsPageTransitioning(true);
      setActivePage(page);
      setActiveSection(sectionId || `sec-${page}`);
      setTimeout(() => setIsPageTransitioning(false), 200);
    } else {
      setActiveSection(sectionId || `sec-${page}`);
    }
  };

  // Hak subjek data: hapus akun & unduh data
  const handleDeleteAccount = () => {
    const res = deleteAccount(currentUser.id);
    if (res.success) {
      setCurrentUser(null);
      setAuthMode('login');
      showToast('Akun Dihapus', 'Akun dan data pribadi Anda sudah dihapus.', 'success');
    } else {
      showToast('Tidak Dapat Menghapus', res.error, 'warning');
    }
    return res;
  };

  const handleExportData = () => {
    const data = exportUserData(currentUser.id);
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data-saya-arus.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  // Preference Handlers
  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    updatePreferences({ theme: newTheme });
  };

  const handleTextSizeChange = (newSize) => {
    setTextSize(newSize);
    updatePreferences({ textSize: newSize });
  };

  const handleLangToggle = () => {
    const nextLang = lang === 'id' ? 'en' : 'id';
    setLang(nextLang);
    updatePreferences({ lang: nextLang });
  };

  const isDarkCanvas = theme === 'dark' || (theme === 'system' && typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center ambient-canvas-light dark:ambient-canvas-dark text-forest-700 dark:text-ivory-300 text-sm">
        <div className="w-64 space-y-3">
          <div className="h-6 w-32 rounded-lg skeleton-shimmer mx-auto" />
          <div className="h-24 w-full rounded-2xl skeleton-shimmer" />
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkCanvas ? 'ambient-canvas-dark' : 'ambient-canvas-light'}`}>

      {/* Lompat ke konten utama (hanya terlihat saat difokus keyboard) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-forest-700 focus:text-ivory-50 focus:text-sm focus:font-bold"
      >
        {lang === 'id' ? 'Lompat ke konten utama' : 'Skip to main content'}
      </a>

      <div className="min-h-screen flex flex-col">

      {/* Sticky Horizontal Top Navbar */}
      <AppHeader
        currentUser={currentUser}
        activePage={activePage}
        onNavigate={handleNavigate}
        pendingHelpCount={helpRequests.filter(r => r.status === 'pending').length}
        alertTier={alertTier}
        waterLevel={sensor.waterLevel}
        theme={theme}
        onThemeChange={handleThemeChange}
        textSize={textSize}
        onTextSizeChange={handleTextSizeChange}
        lang={lang}
        onLangToggle={handleLangToggle}
        onLogout={handleLogout}
      />

      {/* Main Container */}
      <main id="main-content" tabIndex={-1} className="flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 pt-4 sm:pt-7 pb-28 lg:pb-12 relative outline-none">
        
        {/* VIEW 1: AUTHENTICATION */}
        {!currentUser ? (
          <AuthScreens
            mode={authMode}
            onSwitchMode={(m) => setAuthMode(m)}
            onLogin={handleLogin}
            onSignup={handleSignup}
            onOpenDoc={setLegalDoc}
            lang={lang}
          />
        ) : (
          /* VIEW 2: AUTHENTICATED APP */
          <>
            {isPageTransitioning ? (
              <div className="pt-2">
                <SkeletonLoader type={activePage === 'dashboard' || activePage === 'home' ? 'gauge' : 'card'} count={2} />
              </div>
            ) : (
              <>
                {/* USER PAGES (Resident Role) */}
                {currentUser.role === 'user' && (
                  <>
                    {activePage === 'home' && (
                      <UserHome
                        user={currentUser}
                        waterLevel={sensor.waterLevel}
                        alertTier={alertTier}
                        timeToDanger={timeToDanger}
                        onMarkSafe={async () => {
  const result = await markUserSafe(currentUser.id);

  if (result) {
    const updatedRequests = await fetchHelpRequests();
    setHelpRequests(updatedRequests);
  }

  return result;
}}
                        onRequestHelp={async (payload) => {
  const result = await requestHelp(currentUser, payload);

  if (result) {
    const updatedRequests = await fetchHelpRequests();
    setHelpRequests(updatedRequests);
  }

  return result;
}}
                        onSubmitFloodReport={async (payload) => {
  const result = await createCommunityFloodReport(currentUser, payload);
  return result;
}}
                        onOpenShelters={() => handleNavigate('guide', 'sec-guide')}
                        onOpenTutorial={() => setIsTutorialOpen(true)}
                        shelters={shelters}
                        lang={lang}
                      />
                    )}

                    {activePage === 'alerts' && (
                      <UserAlertsInbox
                        alerts={alerts}
                        userId={currentUser.id}
                        helpRequests={helpRequests.filter(r => r.userId === currentUser.id)}
                        lang={lang}
                        onToggleLang={handleLangToggle}
                      />
                    )}

                    {activePage === 'guide' && (
                      <UserGuide
                        shelters={shelters}
                        lang={lang}
                      />
                    )}

                    {activePage === 'profile' && (
                      <UserProfile
                        user={currentUser}
                        onUpdateProfile={async (data) => {
                          const result = await updateProfile(data);
                          if (result.success) setCurrentUser(result.user);
                          return result;
                        }}
                        onLogout={handleLogout}
                        textSize={textSize}
                        onTextSizeChange={handleTextSizeChange}
                        lang={lang}
                        onLangToggle={handleLangToggle}
                        onDeleteAccount={handleDeleteAccount}
                        onExportData={handleExportData}
                      />
                    )}
                  </>
                )}

                {/* ADMIN PAGES (RT/RW Leader Role) */}
                {currentUser.role === 'admin' && (
                  <>
                    {activePage === 'dashboard' && (
                      <AdminDashboard
                        waterLevel={sensor.waterLevel}
                        alertTier={alertTier}
                        timeToDanger={timeToDanger}
                        isRaining={sensor.isRaining}
                        onToggleRain={() => setIsRaining(!sensor.isRaining)}
                        onStartSimulation={() => setIsRaining(true)}
                        onStopSimulation={() => setIsRaining(false)}
                        onChangeLevel={(val) => setWaterLevel(val)}
                        onResetLevel={() => {
                          setIsRaining(false);
                          setWaterLevel(95);
                        }}
                        thresholds={thresholds}
                        metrics={metrics}
                        lang={lang}
                      />
                    )}

                    {activePage === 'alerts' && (
                      <AdminAlerts
                        alerts={alerts}
                        onSendManualAlert={async (payload) => {
                          const saved = await addAlert(payload, { sendPush: true });
                          if (saved) setAlerts(await fetchAlerts());
                          return saved;
                        }}
                        metrics={metrics}
                        waterLevel={sensor.waterLevel}
                        shelters={shelters}
                        lang={lang}
                      />
                    )}

                    {activePage === 'residents' && (
                      <AdminResidents
  residents={residents}
  helpRequests={helpRequests}
  onResolveHelp={async (id) => {
    const success = await resolveHelpRequest(id, currentUser.name);

    if (success) {
      const updatedRequests = await fetchHelpRequests();
      setHelpRequests(updatedRequests);
    }
  }}
  lang={lang}
/>
                    )}

                    {activePage === 'kpi' && (
                      <AdminSuccessKPI
                        metrics={metrics}
                        lang={lang}
                      />
                    )}

                    {activePage === 'settings' && (
                      <AdminSettings
                        thresholds={thresholds}
                        onUpdateThresholds={async (t) => {
                          const saved = await updateThresholds(t);
                          setThresholds(saved);
                          return saved;
                        }}
                        shelters={shelters}
                        onSaveShelter={async (s) => {
                          const saved = await saveEvacuationPoint(s);
                          if (saved) setShelters(await fetchShelters());
                          return saved;
                        }}
                        onDeleteShelter={async (id) => {
                          const deleted = await deleteEvacuationPoint(id);
                          if (deleted) setShelters(await fetchShelters());
                          return deleted;
                        }}
                        lang={lang}
                      />
                    )}
                  </>
                )}

                {currentUser.role === 'sar' && (
                  <>
                    {activePage === 'sar-dashboard' && <SARDashboard lang={lang} shelters={shelters} />}
                    {activePage === 'sar-history' && <SARDashboard lang={lang} initialFilter="completed" shelters={shelters} />}
                  </>
                )}
              </>
            )}

            {/* Floating Glassmorphic Bottom Bar */}
            <FloatingGlassBottomBar
              role={currentUser.role}
              activePage={activePage}
              onNavigate={handleNavigate}
              pendingHelpCount={helpRequests.filter(r => r.status === 'pending').length}
            />
          </>
        )}

        <SiteFooter
          lang={lang}
          onOpenDoc={setLegalDoc}
          onOpenCookieSettings={() => setCookieOpen(true)}
        />

      </main>

      </div>

      {isLogoutConfirmOpen && (
        <div
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsLogoutConfirmOpen(false);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 2147483000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            background: 'rgba(8, 24, 19, 0.72)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="arus-logout-confirm-title"
            aria-describedby="arus-logout-confirm-description"
            style={{
              width: '100%',
              maxWidth: '380px',
              padding: '26px',
              borderRadius: '22px',
              background: theme === 'dark' ? '#10251e' : '#fffdf5',
              color: theme === 'dark' ? '#fffdf5' : '#173b2d',
              border: '1px solid rgba(120, 150, 130, 0.35)',
              boxShadow: '0 24px 80px rgba(0,0,0,0.35)',
            }}
          >
            <h2 id="arus-logout-confirm-title" style={{ margin: 0, fontSize: '19px', fontWeight: 800 }}>
              {lang === 'id' ? 'Yakin ingin keluar akun?' : 'Are you sure you want to log out?'}
            </h2>
            <p id="arus-logout-confirm-description" style={{ margin: '10px 0 0', fontSize: '14px', lineHeight: 1.6, opacity: 0.82 }}>
              {lang === 'id' ? 'Apakah kamu yakin ingin keluar dari akun ARUS?' : 'Do you really want to log out of your ARUS account?'}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '24px' }}>
              <button
                type="button"
                autoFocus
                onClick={() => setIsLogoutConfirmOpen(false)}
                style={{
                  minHeight: '46px', borderRadius: '12px', border: '1px solid #9aafa3',
                  background: 'transparent', color: 'inherit', fontWeight: 700, cursor: 'pointer',
                }}
              >
                {lang === 'id' ? 'Tidak' : 'No'}
              </button>
              <button
                type="button"
                onClick={confirmLogout}
                style={{
                  minHeight: '46px', borderRadius: '12px', border: 'none',
                  background: '#b94338', color: '#fff', fontWeight: 800, cursor: 'pointer',
                }}
              >
                {lang === 'id' ? 'Ya' : 'Yes'}
              </button>
            </div>
          </section>
        </div>
      )}

      <LegalModal docId={legalDoc} onClose={() => setLegalDoc(null)} lang={lang} />
      <CookieConsent
        open={cookieOpen}
        onClose={() => setCookieOpen(false)}
        onOpenDoc={setLegalDoc}
        lang={lang}
      />

      {/* Welcome Tutorial Modal */}
      <WelcomeTutorial
        isOpen={isTutorialOpen}
        onClose={() => {
          setIsTutorialOpen(false);
          updatePreferences({ tutorialCompleted: true });
        }}
        lang={lang}
      />

      {/* In-app Toast Container */}
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts(t => t.filter(x => x.id !== id))}
      />

      {/* Global Alarm Sound Toggle & Emergency Banner (outside backdrop-filter header for iOS Safari) */}
      <AlertSoundCenter currentUser={currentUser} lang={lang} />

    </div>
  );
}
