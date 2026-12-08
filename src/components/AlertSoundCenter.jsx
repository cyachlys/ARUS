import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, X, ShieldAlert } from 'lucide-react';
import { supabase } from '../lib/supabase';

const PREF_KEY = 'arus_alert_sound_enabled_v1';

export default function AlertSoundCenter({ currentUser, lang = 'id' }) {
  const [enabled, setEnabled] = useState(() => localStorage.getItem(PREF_KEY) === 'true');
  const [activeAlert, setActiveAlert] = useState(null);
  const audioRef = useRef(null);
  const timerRef = useRef(null);
  const seenRef = useRef(new Set());
  const isId = lang === 'id';

  const stopAlarm = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    if (audioRef.current) {
      try { audioRef.current.close(); } catch {}
      audioRef.current = null;
    }
    setActiveAlert(null);
  };

  const playAlarmBurst = async () => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioRef.current || audioRef.current.state === 'closed') audioRef.current = new AudioContextClass();
      if (audioRef.current.state === 'suspended') await audioRef.current.resume();
      const ctx = audioRef.current;
      const now = ctx.currentTime;
      // Three alternating siren pulses; repeats while the alert banner is active.
      [880, 660, 880, 660, 880, 660].forEach((frequency, index) => {
        const start = now + index * 0.22;
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.55, start + 0.025);
        gain.gain.setValueAtTime(0.55, start + 0.14);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.19);
        oscillator.connect(gain); gain.connect(ctx.destination);
        oscillator.start(start); oscillator.stop(start + 0.2);
      });
    } catch (error) {
      console.warn('ARUS alarm audio blocked by browser:', error);
    }
  };

  const enableSound = async () => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        const ctx = new AudioContextClass();
        await ctx.resume();
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        gain.gain.value = 0.0001;
        oscillator.connect(gain); gain.connect(ctx.destination);
        oscillator.start(); oscillator.stop(ctx.currentTime + 0.03);
        await ctx.close();
      }
      if ('Notification' in window && Notification.permission === 'default') {
        try { await Notification.requestPermission(); } catch {}
      }
      localStorage.setItem(PREF_KEY, 'true');
      setEnabled(true);
    } catch (error) {
      console.warn('Unable to enable ARUS sound:', error);
    }
  };

  useEffect(() => {
    if (!currentUser || !['user', 'sar'].includes(currentUser.role) || !supabase) return undefined;
    const channel = supabase.channel(`arus-alert-sound-${currentUser.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'alerts' }, (payload) => {
        const row = payload.new;
        if (!row?.id || seenRef.current.has(row.id)) return;
        seenRef.current.add(row.id);
        const title = row.title_id || (isId ? 'Peringatan banjir baru' : 'New flood alert');
        const message = row.message_id || '';
        setActiveAlert({ id: row.id, title, message, level: row.level || 'WASPADA' });
        if (enabled) {
          playAlarmBurst();
          if (timerRef.current) window.clearInterval(timerRef.current);
          timerRef.current = window.setInterval(playAlarmBurst, 1800);
        }
        if ('Notification' in window && Notification.permission === 'granted') {
          try { new Notification('ARUS · ' + title, { body: message || 'Segera periksa aplikasi ARUS.', tag: `arus-${row.id}`, requireInteraction: true }); } catch {}
        }
      }).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [currentUser?.id, currentUser?.role, enabled, isId]);

  useEffect(() => () => stopAlarm(), []);

  if (!currentUser || !['user', 'sar'].includes(currentUser.role)) return null;

  return (
    <>
      {/* Compact Alarm Sound Toggle Pill */}
      <button
        type="button"
        onClick={enabled ? () => { localStorage.setItem(PREF_KEY, 'false'); setEnabled(false); stopAlarm(); } : enableSound}
        style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
        className={`fixed right-3 sm:right-5 bottom-[4.75rem] lg:bottom-5 z-[60] flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold shadow-glass border backdrop-blur-md transition-all btn-tactile ${
          enabled
            ? 'bg-forest-700/95 text-ivory-50 border-forest-400/50 hover:bg-forest-800'
            : 'bg-amber-400/95 text-forest-950 border-amber-200/80 hover:bg-amber-400'
        }`}
        aria-label={enabled ? (isId ? 'Matikan suara alarm' : 'Turn off alarm sound') : (isId ? 'Aktifkan suara alarm' : 'Enable alarm sound')}
      >
        {enabled ? <Volume2 className="w-3.5 h-3.5 shrink-0" /> : <VolumeX className="w-3.5 h-3.5 shrink-0" />}
        <span>
          {enabled
            ? (isId ? 'Alarm Aktif' : 'Alarm On')
            : (isId ? 'Aktifkan Alarm' : 'Enable Alarm')}
        </span>
      </button>

      {activeAlert && (
        <div
          role="alertdialog"
          aria-live="assertive"
          className="fixed inset-x-3 top-16 sm:top-20 z-[100] mx-auto max-w-lg rounded-2xl border-2 border-coral-400 bg-coral-700/95 backdrop-blur-md p-4 text-white shadow-2xl"
        >
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-white/15 p-2 shrink-0">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-coral-100">
                {isId ? 'PERINGATAN DARURAT BARU' : 'NEW EMERGENCY ALERT'} · {activeAlert.level}
              </p>
              <h2 className="mt-0.5 text-base font-bold">{activeAlert.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-coral-50">{activeAlert.message}</p>
              <p className="mt-1.5 text-[11px] font-semibold text-coral-100">
                {isId ? 'Segera buka menu Pesan untuk membaca instruksi lengkap.' : 'Open Messages to read full instructions.'}
              </p>
            </div>
            <button
              type="button"
              onClick={stopAlarm}
              className="rounded-xl bg-white px-2.5 py-1.5 text-xs font-extrabold text-coral-700 shrink-0 btn-tactile"
            >
              {isId ? 'Matikan' : 'Stop'} <X className="ml-0.5 inline h-3 w-3" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
