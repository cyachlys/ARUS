import React, { useState } from 'react';
import { Waves, HeartHandshake, Megaphone, ArrowRight } from 'lucide-react';

export default function WelcomeTutorial({ isOpen, onClose, lang = 'id' }) {
  const [step, setStep] = useState(0);

  if (!isOpen) return null;

  const steps = [
    {
      icon: Waves,
      iconColor: 'bg-forest-600',
      title: lang === 'id' ? '1. Pantau Air Cepat' : '1. Fast Water Tracking',
      desc: lang === 'id' 
        ? 'Status debit air sungai langsung muncul di layar utama Anda.' 
        : 'River status displays directly on your home screen.'
    },
    {
      icon: HeartHandshake,
      iconColor: 'bg-coral-600',
      title: lang === 'id' ? '2. Tombol Butuh Bantuan' : '2. One-Tap Help Button',
      desc: lang === 'id' 
        ? 'Bila banjir datang, tekan tombol bantuan agar pengurus RT segera datang.' 
        : 'If flood strikes, tap help button for immediate RT assistance.'
    },
    {
      icon: Megaphone,
      iconColor: 'bg-amber-500',
      title: lang === 'id' ? '3. Pengeras Suara Masjid' : '3. Loudspeaker Alerts',
      desc: lang === 'id' 
        ? 'Warga lansia dan tanpa HP didata agar pengurus bisa menjangkau mereka lewat pengeras suara musala atau kunjungan.' 
        : 'Elderly and non-smartphone residents are registered so officers can reach them via local loudspeakers or visits.'
    }
  ];

  const current = steps[step];
  const Icon = current.icon;

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(s => s + 1);
    } else {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-sm glass-panel rounded-3xl p-6 shadow-2xl border border-white/60 dark:border-forest-700 text-center space-y-4">
        
        {/* Step Indicator dots */}
        <div className="flex justify-center gap-1.5 mb-2">
          {steps.map((_, i) => (
            <div 
              key={i} 
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === step ? 'w-6 bg-coral-500' : 'w-2 bg-ivory-300 dark:bg-forest-800'
              }`}
            />
          ))}
        </div>

        {/* Feature Icon */}
        <div className={`w-14 h-14 ${current.iconColor} text-ivory-50 rounded-2xl mx-auto flex items-center justify-center shadow-lg btn-tactile`}>
          <Icon className="w-7 h-7" />
        </div>

        {/* Short Text */}
        <div>
          <h2 className="text-base font-bold text-forest-950 dark:text-ivory-50 font-display">
            {current.title}
          </h2>
          <p className="text-xs text-forest-700/90 dark:text-ivory-300 mt-1 leading-relaxed">
            {current.desc}
          </p>
        </div>

        {/* Actions */}
        <div className="pt-2 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-forest-600 hover:text-forest-700 dark:text-ivory-400 btn-tactile"
          >
            {lang === 'id' ? 'Lewati' : 'Skip'}
          </button>

          <button
            onClick={handleNext}
            className="py-2.5 px-5 rounded-2xl bg-forest-700 hover:bg-forest-800 text-ivory-50 text-xs font-bold shadow-md flex items-center gap-1.5 transition-all touch-target btn-tactile"
          >
            <span>{step === steps.length - 1 ? (lang === 'id' ? 'Mulai' : 'Get Started') : (lang === 'id' ? 'Lanjut' : 'Next')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </div>
  );
}
